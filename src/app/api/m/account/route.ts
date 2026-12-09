import { and, desc, eq, sql } from "drizzle-orm";
import { enquiries, getDb, listings, rfqs, threads } from "@/db";
import { json, withUser } from "@/lib/mobileApi";

export const dynamic = "force-dynamic";

/** A buyer's buying requests and quote/sample requests. */
export async function GET() {
  return withUser(async (user) => {
    const db = getDb();
    const [myRfqs, myQuotes] = await Promise.all([
      db
        .select({
          ref: rfqs.ref,
          commodity: rfqs.commodity,
          quantity: rfqs.quantity,
          destination: rfqs.destination,
          status: rfqs.status,
          createdAt: rfqs.createdAt,
          offers: sql<number>`(select count(*)::int from impexsphere.offers o where o.rfq_id = impexsphere.rfqs.id and o.status in ('shared','accepted','declined'))`,
        })
        .from(rfqs)
        .where(eq(rfqs.userId, user.id))
        .orderBy(desc(rfqs.createdAt))
        .limit(50),
      db
        .select({
          id: enquiries.id,
          commodity: enquiries.commodity,
          quantity: enquiries.quantity,
          service: enquiries.service,
          status: enquiries.status,
          createdAt: enquiries.createdAt,
          slug: listings.slug,
          threadId: threads.id,
          quotes: sql<number>`(select count(*)::int from impexsphere.offers o where o.enquiry_id = ${enquiries.id} and o.status in ('shared','accepted','declined'))`,
        })
        .from(enquiries)
        .leftJoin(listings, eq(enquiries.listingId, listings.id))
        .leftJoin(threads, eq(threads.enquiryId, enquiries.id))
        .where(and(eq(enquiries.userId, user.id), eq(enquiries.kind, "listing_quote")))
        .orderBy(desc(enquiries.createdAt))
        .limit(50),
    ]);
    return json({ rfqs: myRfqs, quotes: myQuotes });
  });
}
