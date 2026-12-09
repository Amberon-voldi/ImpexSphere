"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { getDb, sessions, users } from "@/db";
import { authenticate, deleteAccount as removeAccount, registerUser, sendVerification } from "@/lib/accounts";
import {
  consumeToken,
  createSession,
  destroyOtherSessions,
  destroySession,
  hashPassword,
  issueToken,
  passwordProblem,
  recordAttempt,
  requestMeta,
  requireUser,
  safeNext,
  siteUrl,
  tooManyAttempts,
  verifyPassword,
} from "@/lib/auth";
import { actionEmail, emailConfigured, sendEmail } from "@/lib/email";
import { EMAIL_RE } from "@/lib/validate";

export type FormState = { error?: string; ok?: string; values?: Record<string, string> } | undefined;

const str = (f: FormData, k: string, max = 300) => String(f.get(k) ?? "").trim().slice(0, max);

export async function signUp(_: FormState, f: FormData): Promise<FormState> {
  const r = await registerUser(f);
  if ("error" in r) return r;
  await createSession(r.userId);
  redirect(r.role === "admin" ? "/admin" : r.role === "supplier" ? "/dashboard" : "/account");
}

export async function signIn(_: FormState, f: FormData): Promise<FormState> {
  const r = await authenticate(f);
  if ("error" in r) return r;
  await createSession(r.userId);
  redirect(safeNext(f.get("next"), r.role === "admin" ? "/admin" : r.role === "supplier" ? "/dashboard" : "/account"));
}

export async function signOut() {
  await destroySession();
  redirect("/");
}

export async function requestPasswordReset(_: FormState, f: FormData): Promise<FormState> {
  const email = str(f, "email", 200).toLowerCase();
  if (!EMAIL_RE.test(email)) return { error: "Please enter a valid email address.", values: { email } };
  if (!emailConfigured()) return { error: "Password reset by email isn't available yet. Please contact us and we'll help you get back in.", values: { email } };

  const { ip } = await requestMeta();
  if (await tooManyAttempts("reset", ip ?? "unknown", 5, 15)) return { error: "Too many requests. Please try again in 15 minutes." };
  await recordAttempt("reset", ip ?? "unknown", false);

  const [u] = await getDb().select({ id: users.id, disabled: users.disabled }).from(users).where(eq(users.email, email)).limit(1);
  if (u && !u.disabled) {
    try {
      const token = await issueToken(u.id, "reset_password", 1);
      const url = `${await siteUrl()}/reset-password?token=${token}`;
      await sendEmail({
        to: email,
        subject: "Reset your ImpexSphere password",
        ...actionEmail("Reset your password", "Use the link below to choose a new password. It expires in one hour.", "Choose a new password", url),
      });
    } catch (err) {
      console.error("Reset email failed", err);
    }
  }
  // Same answer whether or not the account exists.
  return { ok: "If an account exists for that email, we've sent a link to reset the password." };
}

export async function resetPassword(_: FormState, f: FormData): Promise<FormState> {
  const token = str(f, "token", 200);
  const password = String(f.get("password") ?? "");
  const pwErr = passwordProblem(password);
  if (pwErr) return { error: pwErr };
  const userId = await consumeToken(token, "reset_password");
  if (!userId) return { error: "This reset link is invalid or has expired. Request a new one." };
  const db = getDb();
  await db.update(users).set({ passwordHash: await hashPassword(password), updatedAt: new Date() }).where(eq(users.id, userId));
  await db.delete(sessions).where(eq(sessions.userId, userId));
  await createSession(userId);
  redirect("/account?reset=1");
}

export async function resendVerification(): Promise<FormState> {
  const user = await requireUser();
  if (user.emailVerifiedAt) return { ok: "Your email is already confirmed." };
  if (!emailConfigured()) return { error: "Email isn't set up on this site yet." };
  if (await tooManyAttempts("verify", user.id, 3, 60)) return { error: "We've sent a few already. Please check your inbox and spam folder." };
  await recordAttempt("verify", user.id, false);
  await sendVerification(user.id, user.email);
  return { ok: `We've sent a new confirmation link to ${user.email}.` };
}

export async function updateProfile(_: FormState, f: FormData): Promise<FormState> {
  const user = await requireUser();
  const name = str(f, "name", 120);
  if (!name) return { error: "Please enter your name." };
  await getDb()
    .update(users)
    .set({ name, phone: str(f, "phone", 40) || null, updatedAt: new Date() })
    .where(eq(users.id, user.id));
  return { ok: "Profile saved." };
}

export async function changePassword(_: FormState, f: FormData): Promise<FormState> {
  const user = await requireUser();
  const current = String(f.get("current") ?? "");
  const next = String(f.get("password") ?? "");
  const [u] = await getDb().select({ hash: users.passwordHash }).from(users).where(eq(users.id, user.id)).limit(1);
  if (!u || !(await verifyPassword(current, u.hash))) return { error: "Your current password is incorrect." };
  const pwErr = passwordProblem(next);
  if (pwErr) return { error: pwErr };
  await getDb().update(users).set({ passwordHash: await hashPassword(next), updatedAt: new Date() }).where(eq(users.id, user.id));
  await destroyOtherSessions(user.id);
  return { ok: "Password changed. Other devices have been signed out." };
}

/** Deletes the signed-in account after checking the password (see deleteAccount in lib/accounts). */
export async function deleteAccount(_: FormState, f: FormData): Promise<FormState> {
  const user = await requireUser(undefined, "/delete-account");
  if (str(f, "confirm", 20).toUpperCase() !== "DELETE") return { error: "Type DELETE to confirm." };
  const r = await removeAccount(user.id, String(f.get("password") ?? ""));
  if ("error" in r) return r;
  await destroySession();
  redirect("/delete-account?done=1");
}
