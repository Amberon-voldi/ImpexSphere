import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { unreadCount } from "@/lib/messaging";

export const dynamic = "force-dynamic";

/** Unread message count for the header badge. */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ unread: 0 });
  const unread = await unreadCount(user).catch(() => 0);
  return NextResponse.json({ unread }, { headers: { "Cache-Control": "no-store" } });
}
