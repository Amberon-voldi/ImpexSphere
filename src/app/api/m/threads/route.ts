import { inbox, unreadCount } from "@/lib/messaging";
import { json, withUser } from "@/lib/mobileApi";

export const dynamic = "force-dynamic";

/** Conversations this user can see, newest first, with unread counts. */
export async function GET() {
  return withUser(async (user) => {
    const [threads, unread] = await Promise.all([inbox(user), unreadCount(user)]);
    return json({
      unread,
      threads: threads.map((t) => ({
        id: t.id,
        subject: t.subject,
        lastMessageAt: t.lastMessageAt,
        supplierName: t.supplierName,
        offerStatus: t.offerStatus,
        unread: t.unread,
        preview: t.preview,
        previewRole: t.previewRole,
        as: t.as,
      })),
    });
  });
}
