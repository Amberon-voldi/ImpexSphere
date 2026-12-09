import { withdrawOffer } from "@/app/actions/offers";
import { json, toForm, withUser } from "@/lib/mobileApi";

/** Supplier withdraws an offer that hasn't been accepted or declined. */
export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  return withUser(async () => {
    await withdrawOffer(toForm({ id: (await params).id }));
    return json({ ok: true });
  }, ["supplier", "admin"]);
}
