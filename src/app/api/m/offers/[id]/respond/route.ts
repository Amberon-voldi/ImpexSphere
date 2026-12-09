import { respondToOffer } from "@/app/actions/offers";
import { body, stateResponse, toForm, withUser } from "@/lib/mobileApi";

/** Buyer accepts or declines a shared offer: { decision: "accept" | "decline", note? }. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  return withUser(async () => {
    const b = await body(req);
    return stateResponse(await respondToOffer(undefined, toForm({ id: (await params).id, decision: b.decision, note: b.note })));
  });
}
