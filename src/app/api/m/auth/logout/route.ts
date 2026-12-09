import { destroySession } from "@/lib/auth";
import { guard, json } from "@/lib/mobileApi";

export async function POST() {
  return guard(async () => {
    await destroySession();
    return json({ ok: true });
  });
}
