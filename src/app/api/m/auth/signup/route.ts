import { registerUser } from "@/lib/accounts";
import { issueSession, userForToken } from "@/lib/auth";
import { body, fail, guard, json, publicUser, toForm } from "@/lib/mobileApi";

/** Mobile sign-up (buyer or supplier). Same rules as the website; returns a session token. */
export async function POST(req: Request) {
  return guard(async () => {
    const b = await body(req);
    const { name, email, password, phone, role, company, city, state, terms } = b;
    const r = await registerUser(toForm({ name, email, password, phone, role, company, city, state, terms: terms === true }));
    if ("error" in r) return fail(r.error);
    const { token, expiresAt } = await issueSession(r.userId);
    const user = await userForToken(token);
    if (!user) return fail("Your account was created. Please sign in.", 500);
    return json({ token, expiresAt: expiresAt.toISOString(), user: publicUser(user) });
  });
}
