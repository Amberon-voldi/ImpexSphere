import { authenticate } from "@/lib/accounts";
import { issueSession, userForToken } from "@/lib/auth";
import { body, fail, guard, json, publicUser, toForm } from "@/lib/mobileApi";

/** Mobile sign-in: returns a session token for the Authorization header. */
export async function POST(req: Request) {
  return guard(async () => {
    const b = await body(req);
    const r = await authenticate(toForm({ email: b.email, password: b.password }));
    if ("error" in r) return fail(r.error);
    const { token, expiresAt } = await issueSession(r.userId);
    const user = await userForToken(token);
    if (!user) return fail("Couldn't sign you in. Please try again.", 500);
    return json({ token, expiresAt: expiresAt.toISOString(), user: publicUser(user) });
  });
}
