import { count, desc, eq, sql } from "drizzle-orm";
import { enquiries, getDb, listings, offers, rfqs, suppliers, users } from "@/db";
import { json, withUser } from "@/lib/mobileApi";

export const dynamic = "force-dynamic";

/** Trade desk overview: counts and what needs attention. */
export async function GET() {
  return withUser(async () => {
    const db = getDb();
    const [[u], [s], [l], [r], [e], [o], recent, pendingSup, pendingRfq] = await Promise.all([
      db.select({ n: count(), week: sql<number>`count(*) filter (where ${users.createdAt} > now() - interval '7 days')::int` }).from(users),
      db.select({ n: count(), pending: sql<number>`count(*) filter (where ${suppliers.status} = 'pending')::int` }).from(suppliers),
      db.select({ n: sql<number>`count(*) filter (where ${listings.status} = 'active')::int` }).from(listings),
      db.select({ n: sql<number>`count(*) filter (where ${rfqs.status} = 'open')::int`, pending: sql<number>`count(*) filter (where ${rfqs.status} = 'pending')::int` }).from(rfqs),
      db.select({ n: sql<number>`count(*) filter (where ${enquiries.status} = 'new')::int`, week: sql<number>`count(*) filter (where ${enquiries.createdAt} > now() - interval '7 days')::int` }).from(enquiries),
      db.select({ toReview: sql<number>`count(*) filter (where ${offers.status} = 'submitted')::int` }).from(offers),
      db.select({ id: enquiries.id, kind: enquiries.kind, company: enquiries.company, commodity: enquiries.commodity, status: enquiries.status, createdAt: enquiries.createdAt }).from(enquiries).orderBy(desc(enquiries.createdAt)).limit(8),
      db.select({ id: suppliers.id, name: suppliers.name, city: suppliers.city, createdAt: suppliers.createdAt }).from(suppliers).where(eq(suppliers.status, "pending")).orderBy(desc(suppliers.createdAt)).limit(5),
      db.select({ id: rfqs.id, ref: rfqs.ref, commodity: rfqs.commodity, company: rfqs.buyerCompany, createdAt: rfqs.createdAt }).from(rfqs).where(eq(rfqs.status, "pending")).orderBy(desc(rfqs.createdAt)).limit(5),
    ]);
    return json({
      counts: {
        users: u.n, usersWeek: u.week, suppliers: s.n, suppliersPending: s.pending, listingsActive: l.n,
        rfqsOpen: r.n, rfqsPending: r.pending, enquiriesNew: e.n, enquiriesWeek: e.week, offersToReview: o.toReview,
      },
      recent,
      pendingSuppliers: pendingSup,
      pendingRfqs: pendingRfq,
    });
  }, ["admin"]);
}
