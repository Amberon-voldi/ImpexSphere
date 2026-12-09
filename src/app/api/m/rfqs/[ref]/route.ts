import { and, eq } from "drizzle-orm";
import { getDb, offers, rfqs, threads } from "@/db";
import { getCurrentUser } from "@/lib/auth";
import { fail, guard, json } from "@/lib/mobileApi";
import { getOpenRfq } from "@/lib/queries";

export const dynamic = "force-dynamic";

/** An open buying request. For a supplier, also the offer they already sent on it. */
export async function GET(_: Request, { params }: { params: Promise<{ ref: string }> }) {
  return guard(async () => {
    const rfq = await getOpenRfq((await params).ref);
    if (!rfq) return fail("This buying request is no longer open.", 404);
    const user = await getCurrentUser();
    let myOffer = null;
    if (user?.supplier) {
      const [o] = await getDb()
        .select({ id: offers.id, ref: offers.ref, status: offers.status, threadId: threads.id })
        .from(offers)
        .innerJoin(rfqs, eq(offers.rfqId, rfqs.id))
        .leftJoin(threads, eq(threads.offerId, offers.id))
        .where(and(eq(rfqs.ref, rfq.ref), eq(offers.supplierId, user.supplier.id)))
        .limit(1);
      myOffer = o ?? null;
    }
    return json({ rfq, myOffer });
  });
}
