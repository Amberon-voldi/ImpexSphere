import "server-only";
import { and, asc, count, desc, eq, inArray, sql } from "drizzle-orm";
import { categories, enquiries, getDb, listings, offers, rfqs, suppliers, threads } from "@/db";

/** Listing rows for one supplier, with quote-request counts. */
export async function supplierListings(supplierId: string) {
  return getDb()
    .select({
      id: listings.id,
      slug: listings.slug,
      title: listings.title,
      price: listings.priceInrKg,
      stockKg: listings.stockKg,
      moqKg: listings.moqKg,
      status: listings.status,
      views: listings.views,
      updatedAt: listings.updatedAt,
      category: { slug: categories.slug, name: categories.name, hue: categories.hue },
      quotes: sql<number>`(select count(*)::int from impexsphere.enquiries e where e.listing_id = ${listings.id})`,
    })
    .from(listings)
    .innerJoin(categories, eq(listings.categoryId, categories.id))
    .where(eq(listings.supplierId, supplierId))
    .orderBy(desc(listings.updatedAt));
}

/** Quote requests on a supplier's listings. Buyer contact details are deliberately not selected. */
export async function supplierQuoteRequests(supplierId: string, limit = 100) {
  return getDb()
    .select({
      id: enquiries.id,
      createdAt: enquiries.createdAt,
      status: enquiries.status,
      quantity: enquiries.quantity,
      country: enquiries.country,
      incoterm: enquiries.incoterm,
      message: enquiries.message,
      service: enquiries.service,
      listing: { id: listings.id, title: listings.title, slug: listings.slug, price: listings.priceInrKg },
      threadId: threads.id,
      quotes: sql<number>`(select count(*)::int from impexsphere.offers o where o.enquiry_id = ${enquiries.id})`,
      unread: sql<number>`0`,
    })
    .from(enquiries)
    .innerJoin(listings, eq(enquiries.listingId, listings.id))
    .leftJoin(threads, eq(threads.enquiryId, enquiries.id))
    .where(and(eq(listings.supplierId, supplierId), eq(enquiries.kind, "listing_quote")))
    .orderBy(desc(enquiries.createdAt))
    .limit(limit);
}

/** Open buying requests, ones matching the supplier's categories first. */
export async function rfqsForSupplier(supplierId: string) {
  const db = getDb();
  const cats = await db.selectDistinct({ id: listings.categoryId }).from(listings).where(eq(listings.supplierId, supplierId));
  const catIds = cats.map((c) => c.id);
  const rows = await db
    .select({
      id: rfqs.id,
      ref: rfqs.ref,
      commodity: rfqs.commodity,
      specs: rfqs.specs,
      quantity: rfqs.quantity,
      destination: rfqs.destination,
      incoterm: rfqs.incoterm,
      targetPrice: rfqs.targetPrice,
      deliveryBy: rfqs.deliveryBy,
      createdAt: rfqs.createdAt,
      categoryId: rfqs.categoryId,
      category: { name: categories.name, hue: categories.hue },
    })
    .from(rfqs)
    .leftJoin(categories, eq(rfqs.categoryId, categories.id))
    .where(eq(rfqs.status, "open"))
    .orderBy(desc(rfqs.createdAt))
    .limit(100);
  const mine = await db
    .select({ id: offers.id, rfqId: offers.rfqId, ref: offers.ref, status: offers.status, createdAt: offers.createdAt, threadId: threads.id })
    .from(offers)
    .leftJoin(threads, eq(threads.offerId, offers.id))
    .where(and(eq(offers.supplierId, supplierId), sql`${offers.rfqId} is not null`));
  const sent = new Map(mine.map((m) => [m.rfqId, m]));
  return rows
    .map((r) => ({ ...r, match: !!r.categoryId && catIds.includes(r.categoryId), offer: sent.get(r.id) ?? null }))
    .sort((a, b) => Number(b.match) - Number(a.match));
}

export async function supplierStats(supplierId: string) {
  const db = getDb();
  const [l] = await db
    .select({
      active: sql<number>`count(*) filter (where ${listings.status} = 'active')::int`,
      total: count(),
      views: sql<number>`coalesce(sum(${listings.views}), 0)::int`,
      stock: sql<number>`coalesce(sum(${listings.stockKg}) filter (where ${listings.status} = 'active'), 0)::int`,
      stale: sql<number>`count(*) filter (where ${listings.status} = 'active' and ${listings.updatedAt} < now() - interval '14 days')::int`,
    })
    .from(listings)
    .where(eq(listings.supplierId, supplierId));
  const [q] = await db
    .select({ n: count() })
    .from(enquiries)
    .innerJoin(listings, eq(enquiries.listingId, listings.id))
    .where(and(eq(listings.supplierId, supplierId), sql`${enquiries.createdAt} > now() - interval '30 days'`));
  return { ...l, quotes30: q.n };
}

export async function allCategories() {
  return getDb()
    .select({ slug: categories.slug, name: categories.name, hue: categories.hue, group: categories.group })
    .from(categories)
    .orderBy(asc(categories.sortOrder));
}

export async function getSupplierRow(id: string) {
  const [s] = await getDb().select().from(suppliers).where(eq(suppliers.id, id)).limit(1);
  return s;
}

/** All offers this supplier has sent, newest first. */
export async function supplierOffers(supplierId: string) {
  return getDb()
    .select({
      o: offers,
      rfqRef: rfqs.ref,
      rfqCommodity: rfqs.commodity,
      listingTitle: listings.title,
      offerThread: sql<string | null>`(select t.id from impexsphere.threads t where t.offer_id = ${offers.id})`,
      quoteThread: sql<string | null>`(select t.id from impexsphere.threads t where t.enquiry_id = ${offers.enquiryId})`,
    })
    .from(offers)
    .leftJoin(rfqs, eq(offers.rfqId, rfqs.id))
    .leftJoin(enquiries, eq(offers.enquiryId, enquiries.id))
    .leftJoin(listings, eq(enquiries.listingId, listings.id))
    .where(eq(offers.supplierId, supplierId))
    .orderBy(desc(offers.createdAt));
}

export { inArray };

/** Views per day (last 30 days) across a supplier's listings, plus per-listing totals. */
export async function supplierAnalytics(supplierId: string) {
  const db = getDb();
  const [daily, perListing] = await Promise.all([
    db.execute<{ d: string; views: number }>(sql`
      select to_char(g.day, 'YYYY-MM-DD') as d, coalesce(sum(v.views), 0)::int as views
      from generate_series(date_trunc('day', now() at time zone 'utc') - interval '29 days', date_trunc('day', now() at time zone 'utc'), interval '1 day') as g(day)
      left join impexsphere.listing_view_days v
        on v.day at time zone 'utc' = g.day
       and v.listing_id in (select id from impexsphere.listings where supplier_id = ${supplierId})
      group by g.day order by g.day`),
    db.execute<{ id: string; title: string; views30: number; quotes30: number; samples30: number }>(sql`
      select l.id, l.title,
        coalesce((select sum(v.views) from impexsphere.listing_view_days v where v.listing_id = l.id and v.day > now() - interval '30 days'), 0)::int as views30,
        (select count(*) from impexsphere.enquiries e where e.listing_id = l.id and e.kind = 'listing_quote' and coalesce(e.service, '') <> 'sample' and e.created_at > now() - interval '30 days')::int as quotes30,
        (select count(*) from impexsphere.enquiries e where e.listing_id = l.id and e.service = 'sample' and e.created_at > now() - interval '30 days')::int as samples30
      from impexsphere.listings l where l.supplier_id = ${supplierId}
      order by views30 desc, l.updated_at desc limit 8`),
  ]);
  return { daily: [...daily], perListing: [...perListing] };
}
