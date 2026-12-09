import { updateProfile } from "@/app/actions/auth";
import { unreadCount } from "@/lib/messaging";
import { body, json, publicUser, stateResponse, toForm, withUser } from "@/lib/mobileApi";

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
