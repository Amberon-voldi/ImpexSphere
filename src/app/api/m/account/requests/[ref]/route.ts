import { and, eq, inArray } from "drizzle-orm";
import { categories, getDb, offers, rfqs } from "@/db";
import { BUYER_VISIBLE, offerViews, threadIdsForOffers } from "@/lib/messaging";
import { fail, json, withUser } from "@/lib/mobileApi";

export const dynamic = "force-dynamic";

/** One of the buyer's buying requests with the offers shared on it, cheapest (US$/MT) first. */
export async function GET(_: Request, { params }: { params: Promise<{ ref: string }> }) {
  return withUser(async (user) => {
    const { ref } = await params;
    const db = getDb();
    const [r] = await db
      .select({ r: rfqs, category: categories.name })
      .from(rfqs)
      .leftJoin(categories, eq(rfqs.categoryId, categories.id))
      .where(and(eq(rfqs.ref, ref), eq(rfqs.userId, user.id)))
      .limit(1);
    if (!r) return fail("Buying request not found.", 404);
    const rows = await db.select().from(offers).where(and(eq(offers.rfqId, r.r.id), inArray(offers.status, [...BUYER_VISIBLE])));
    const [views, threadIds] = await Promise.all([offerViews(rows), threadIdsForOffers(rows)]);
    views.sort((a, b) => a.usdMt - b.usdMt);
    return json({
      rfq: {
        ref: r.r.ref,
        commodity: r.r.commodity,
        specs: r.r.specs,
        quantity: r.r.quantity,
        destination: r.r.destination,
        incoterm: r.r.incoterm,
        targetPrice: r.r.targetPrice,
        deliveryBy: r.r.deliveryBy,
        status: r.r.status,
        createdAt: r.r.createdAt.toISOString(),
        category: r.category,
      },
      offers: views.map(({ adminNote: _, ...o }) => ({ ...o, threadId: threadIds.get(o.id) ?? null })),
    });
  });
}
