import "server-only";
import { NextResponse } from "next/server";
import { getCurrentUser, type SessionUser } from "./auth";

/**
 * Helpers for the mobile app's JSON API (/api/m/*). The app signs in with a
 * bearer token (see sessionToken in auth.ts) and reuses the same server
 * actions as the website, so validation and permissions stay in one place.
 */

export const json = (data: unknown, status = 200) => NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
export const fail = (error: string, status = 400) => json({ error }, status);

export async function body(req: Request): Promise<Record<string, unknown>> {
  try {
    const b = await req.json();
    return b && typeof b === "object" ? b : {};
  } catch {
    return {};
  }
}

/** A JSON body as FormData, for calling the website's server actions. Arrays become repeated fields; `true` becomes "on" (a ticked checkbox). */
export function toForm(b: Record<string, unknown>) {
  const f = new FormData();
  for (const [k, v] of Object.entries(b)) {
    if (v === undefined || v === null) continue;
    if (Array.isArray(v)) {
      for (const x of v) if (x !== undefined && x !== null && typeof x !== "object") f.append(k, String(x));
    } else if (typeof v === "boolean") {
      if (v) f.set(k, "on");
    } else if (typeof v !== "object") f.set(k, String(v));
  }
  return f;
}

const LISTING_FIELDS = [
  "title", "category", "form", "origin", "variety", "grade", "summary", "price", "moq", "stock", "leadTime",
  "packing", "incoterms", "certifications", "labReport", "status",
] as const;

/** Listing body → the website editor's form fields. specs: [[name, value], …]. */
export function listingForm(b: Record<string, unknown>, id?: string) {
  const fields = Object.fromEntries(LISTING_FIELDS.map((k) => [k, b[k]]));
  const specs = Array.isArray(b.specs) ? (b.specs as unknown[]).filter((r): r is [string, string] => Array.isArray(r) && r.length === 2) : [];
  return toForm({ ...fields, id, specKey: specs.map((r) => String(r[0])), specValue: specs.map((r) => String(r[1])) });
}

type Handler = (user: SessionUser) => Promise<Response>;

/** Runs a handler for a signed-in user (401 otherwise). */
export async function withUser(fn: Handler, roles?: SessionUser["role"][]) {
  const user = await getCurrentUser();
  if (!user) return fail("Please sign in.", 401);
  if (roles && !roles.includes(user.role)) return fail("You don't have access to this.", 403);
  return guard(() => fn(user));
}

/**
 * Runs a server action (or anything that may call redirect()) from an API route.
 * Server actions redirect on success or when access is missing; those become JSON.
 */
export async function guard(fn: () => Promise<Response>): Promise<Response> {
  try {
    return await fn();
  } catch (err) {
    const digest = (err as { digest?: unknown })?.digest;
    if (typeof digest === "string" && digest.startsWith("NEXT_REDIRECT")) {
      const to = digest.split(";")[2] ?? "";
      if (to.startsWith("/login")) return fail("Please sign in.", 401);
      if (to === "/account" || to === "/admin") return fail("You don't have access to this.", 403);
      return json({ ok: true });
    }
    console.error("Mobile API error", err);
    return fail("Something went wrong. Please try again.", 500);
  }
}

/** A server action's FormState as a response. */
export function stateResponse(s: { error?: string; ok?: string } | undefined, extra?: Record<string, unknown>) {
  if (s?.error) return fail(s.error);
  return json({ ok: s?.ok ?? true, ...extra });
}

export function publicUser(u: SessionUser) {
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    phone: u.phone,
    role: u.role,
    emailVerified: !!u.emailVerifiedAt,
    supplier: u.supplier,
  };
}
