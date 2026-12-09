import "server-only";
import { and, eq, inArray, ne, or, sql } from "drizzle-orm";
import { authAttempts, enquiries, getDb, rfqs, suppliers, users } from "@/db";
import { hashPassword, isAdminEmail, issueToken, passwordProblem, recordAttempt, requestMeta, siteUrl, tooManyAttempts, verifyPassword } from "@/lib/auth";
import { actionEmail, sendEmail } from "@/lib/email";
import { refreshMarket } from "@/lib/queries";
import { EMAIL_RE } from "@/lib/validate";
import { slugify, uniqueSlug } from "@/lib/slug";

/** Shared by the web sign-in forms (server actions) and the mobile API. */
type Fail = { error: string; values?: Record<string, string> };
export type AuthResult = Fail | { userId: string; role: "buyer" | "supplier" | "admin"; email: string };

const str = (f: FormData, k: string, max = 300) => String(f.get(k) ?? "").trim().slice(0, max);
const keep = (f: FormData, ...keys: string[]) => Object.fromEntries(keys.map((k) => [k, str(f, k)]));

// A real hash, so sign-in takes the same time whether or not the email exists.
let dummyHash: Promise<string> | undefined;

export async function sendVerification(userId: string, email: string) {
  try {
    const token = await issueToken(userId, "verify_email", 48);
    const url = `${await siteUrl()}/verify-email?token=${token}`;
    await sendEmail({
      to: email,
      subject: "Confirm your ImpexSphere email",
      ...actionEmail("Confirm your email", "Confirm this address to finish setting up your ImpexSphere account.", "Confirm email", url),
    });
  } catch (err) {
    console.error("Verification email failed", err);
  }
}

/** Validates and creates an account (and a pending supplier company for suppliers). Doesn't sign in. */
export async function registerUser(f: FormData): Promise<AuthResult> {
  const values = keep(f, "name", "email", "phone", "role", "company", "city", "state");
  const name = str(f, "name", 120);
  const email = str(f, "email", 200).toLowerCase();
  const password = String(f.get("password") ?? "");
  const role = str(f, "role") === "supplier" ? "supplier" : "buyer";
  const phone = str(f, "phone", 40) || null;

  if (!name || !email) return { error: "Please enter your name and email.", values };
  if (!EMAIL_RE.test(email)) return { error: "Please enter a valid email address.", values };
  const pwErr = passwordProblem(password);
  if (pwErr) return { error: pwErr, values };
  if (f.get("terms") !== "on") return { error: "Please accept the terms to continue.", values };

  const company = str(f, "company", 160);
  const city = str(f, "city", 80);
  const state = str(f, "state", 80);
  if (role === "supplier" && (!company || !city || !state)) return { error: "Please enter your company name, city and state.", values };

  const { ip } = await requestMeta();
  const ipKey = ip ?? "unknown";
  if (await tooManyAttempts("signup", ipKey, 10, 60)) return { error: "Too many sign-ups from this network. Please try again later.", values };
  await recordAttempt("signup", ipKey, false);

  const db = getDb();
  const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (existing) return { error: "An account with this email already exists. Try signing in.", values };

  const passwordHash = await hashPassword(password);
  let userId: string;
  try {
    userId = await db.transaction(async (tx) => {
      let supplierId: string | null = null;
      if (role === "supplier") {
        const slug = await uniqueSlug(slugify(company), async (s) => {
          const [r] = await tx.select({ id: suppliers.id }).from(suppliers).where(eq(suppliers.slug, s)).limit(1);
          return !!r;
        });
        const [sup] = await tx
          .insert(suppliers)
          .values({ slug, name: company, city, state, status: "pending", level: "listed", contactEmail: email })
          .returning({ id: suppliers.id });
        supplierId = sup.id;
      }
      const [u] = await tx
        .insert(users)
        .values({ email, passwordHash, name, phone, role: isAdminEmail(email) ? "admin" : role, supplierId })
        .returning({ id: users.id });
      return u.id;
    });
  } catch (err) {
    console.error("Sign-up failed", err);
    return { error: "We couldn't create your account. Please try again.", values };
  }

  await sendVerification(userId, email);
  return { userId, email, role: isAdminEmail(email) ? "admin" : role };
}

/** Checks credentials with rate limiting. Doesn't create a session. */
export async function authenticate(f: FormData): Promise<AuthResult> {
  const email = str(f, "email", 200).toLowerCase();
  const password = String(f.get("password") ?? "");
  const values = { email };
  if (!email || !password) return { error: "Please enter your email and password.", values };

  const { ip } = await requestMeta();
  if ((await tooManyAttempts("login", email, 8, 15)) || (await tooManyAttempts("login-ip", ip ?? "unknown", 40, 15)))
    return { error: "Too many sign-in attempts. Please wait 15 minutes and try again.", values };

  const [u] = await getDb()
    .select({ id: users.id, hash: users.passwordHash, role: users.role, disabled: users.disabled })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);
  dummyHash ??= hashPassword("not-a-real-password");
  const ok = await verifyPassword(password, u?.hash ?? (await dummyHash));
  if (!u || !ok || u.disabled) {
    await recordAttempt("login", email, false);
    await recordAttempt("login-ip", ip ?? "unknown", false);
    return { error: u?.disabled && ok ? "This account has been disabled. Contact us for help." : "Email or password is incorrect.", values };
  }
  await recordAttempt("login", email, true);
  return { userId: u.id, role: u.role, email };
}


/**
 * Permanently deletes an account (Google Play and App Store require this).
 *
 * - The account, its sessions, sign-in tokens, read markers and alerts are deleted.
 * - Name, email, phone, IP address and device details on the person's buying requests
 *   and enquiries (also ones sent while signed out with the same email) are erased;
 *   their open buying requests are closed.
 * - Messages they wrote stay in conversations, no longer linked to them, so the other
 *   side's record makes sense.
 * - A supplier company with no other accounts is hidden from the marketplace (suspended)
 *   and its trade email removed. Company records are kept for trade and tax records.
 *
 * Admin accounts can't delete themselves, so the trade desk can't be locked out by accident.
 */
export async function deleteAccount(userId: string, password: string): Promise<{ error: string } | { ok: true }> {
  const [u] = await getDb()
    .select({ id: users.id, email: users.email, hash: users.passwordHash, role: users.role, supplierId: users.supplierId })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  if (!u) return { error: "Account not found." };
  if (await tooManyAttempts("delete", u.id, 5, 15)) return { error: "Too many attempts. Please wait 15 minutes and try again." };
  if (!(await verifyPassword(password, u.hash))) {
    await recordAttempt("delete", u.id, false);
    return { error: "That password is incorrect." };
  }
  if (u.role === "admin") return { error: "Admin accounts can't be deleted here. Remove the email from ADMIN_EMAILS and ask another admin." };

  await getDb().transaction(async (tx) => {
    const now = new Date();
    await tx
      .update(rfqs)
      .set({
        buyerName: "Deleted account",
        buyerCompany: "",
        buyerEmail: "",
        buyerPhone: null,
        ip: null,
        userAgent: null,
        status: sql`case when ${rfqs.status} in ('pending', 'open') then 'closed'::impexsphere.rfq_status else ${rfqs.status} end`,
        updatedAt: now,
      })
      .where(or(eq(rfqs.userId, u.id), eq(rfqs.buyerEmail, u.email)));
    await tx
      .update(enquiries)
      .set({ name: "Deleted account", company: "", email: "", phone: null, ip: null, userAgent: null, updatedAt: now })
      .where(or(eq(enquiries.userId, u.id), eq(enquiries.email, u.email)));

    if (u.supplierId) {
      const others = await tx
        .select({ id: users.id })
        .from(users)
        .where(and(eq(users.supplierId, u.supplierId), ne(users.id, u.id)))
        .limit(1);
      if (!others.length)
        await tx.update(suppliers).set({ status: "suspended", contactEmail: null, updatedAt: now }).where(eq(suppliers.id, u.supplierId));
    }

    await tx.delete(authAttempts).where(inArray(authAttempts.key, [u.email, u.id]));
    // Cascades to sessions, auth tokens, read markers and alerts; links elsewhere become null.
    await tx.delete(users).where(eq(users.id, u.id));
  });
  // Their requests or company may have been on public pages.
  refreshMarket();
  return { ok: true };
}
