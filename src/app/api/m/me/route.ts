import { updateProfile } from "@/app/actions/auth";
import { deleteAccount } from "@/lib/accounts";
import { unreadCount } from "@/lib/messaging";
import { body, fail, json, publicUser, stateResponse, toForm, withUser } from "@/lib/mobileApi";

export const dynamic = "force-dynamic";

/** The signed-in user and their unread message count. */
export async function GET() {
  return withUser(async (user) => json({ user: publicUser(user), unread: await unreadCount(user).catch(() => 0) }));
}

/** Update name and phone. */
export async function PATCH(req: Request) {
  return withUser(async () => {
    const b = await body(req);
    return stateResponse(await updateProfile(undefined, toForm({ name: b.name, phone: b.phone })));
  });
}

/** Permanently delete the account. Body: { password }. Signs out everywhere. */
export async function DELETE(req: Request) {
  return withUser(async (user) => {
    const b = await body(req);
    const r = await deleteAccount(user.id, String(b.password ?? ""));
    return "error" in r ? fail(r.error) : json({ ok: true });
  });
}
