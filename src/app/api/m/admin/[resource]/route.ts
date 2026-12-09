import { and, count, desc, eq, inArray, sql, type SQL } from "drizzle-orm";
import { categories, enquiries, getDb, listings, offers, rfqs, suppliers, threads, users } from "@/db";
import { offerViews, threadIdsForOffers } from "@/lib/messaging";
import { fail, json, withUser } from "@/lib/mobileApi";

export const dynamic = "force-dynamic";

const STATUSES = {
  enquiries: ["new", "in_progress", "closed", "spam"],
  rfqs: ["pending", "open", "closed", "spam"],
  suppliers: ["pending", "approved", "suspended"],
  listings: ["active", "draft", "paused", "sold_out"],
  offers: ["submitted", "shared", "accepted", "declined", "rejected", "withdrawn"],
  users: [],
} as const;
type Resource = keyof typeof STATUSES;

const tally = (rows: { status: string; n: number }[]) => Object.fromEntries(rows.map((r) => [r.status, r.n]));

/** Admin lists, filtered by ?status=. Same data as the website's admin console. */
export async function GET(req: Request, { params }: { params: Promise<{ resource: string }> }) {
  return withUser(async (me) => {
    const resource = (await params).resource as Resource;
    if (!(resource in STATUSES)) return fail("Not found.", 404);
    const q = new URL(req.url).searchParams;
    const status = q.get("status") ?? "";
    const valid = (STATUSES[resource] as readonly string[]).includes(status);
    const db = getDb();

    if (resource === "enquiries") {
      const where: SQL[] = [];
      if (valid) where.push(eq(enquiries.status, status as "new"));
      const kind = q.get("kind");
      if (kind && ["listing_quote", "rfq_offer", "supplier_application", "contact"].includes(kind)) where.push(eq(enquiries.kind, kind as "contact"));
      const [rows, counts] = await Promise.all([
        db
          .select({ e: enquiries, listingTitle: listings.title, listingSlug: listings.slug, rfqRef: rfqs.ref, supplierName: suppliers.name, threadId: sql<string | null>`(select t.id from impexsphere.threads t where t.enquiry_id = ${enquiries.id})` })
          .from(enquiries)
          .leftJoin(listings, eq(enquiries.listingId, listings.id))
          .leftJoin(rfqs, eq(enquiries.rfqId, rfqs.id))
          .leftJoin(suppliers, eq(listings.supplierId, suppliers.id))
          .where(where.length ? and(...where) : undefined)
          .orderBy(desc(enquiries.createdAt))
          .limit(200),
        db.select({ status: enquiries.status, n: count() }).from(enquiries).groupBy(enquiries.status),
      ]);
      return json({
        counts: tally(counts),
        items: rows.map(({ e, ...x }) => {
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          const { userAgent, ip, ...rest } = e;
          return { ...rest, ...x };
        }),
      });
    }

    if (resource === "rfqs") {
      const [rows, counts] = await Promise.all([
        db
          .select({ r: rfqs, category: categories.name, offers: sql<number>`(select count(*)::int from impexsphere.offers o where o.rfq_id = ${rfqs.id})` })
          .from(rfqs)
          .leftJoin(categories, eq(rfqs.categoryId, categories.id))
          .where(valid ? eq(rfqs.status, status as "open") : undefined)
          .orderBy(desc(rfqs.createdAt))
          .limit(200),
        db.select({ status: rfqs.status, n: count() }).from(rfqs).groupBy(rfqs.status),
      ]);
      return json({
        counts: tally(counts),
        items: rows.map(({ r, ...x }) => {
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          const { userAgent, ip, ...rest } = r;
          return { ...rest, ...x };
        }),
      });
    }

    if (resource === "suppliers") {
      const [rows, counts] = await Promise.all([
        db
          .select({
            s: suppliers,
            listings: sql<number>`(select count(*)::int from impexsphere.listings l where l.supplier_id = impexsphere.suppliers.id)`,
            accounts: sql<string[]>`coalesce((select array_agg(u.email) from impexsphere.users u where u.supplier_id = impexsphere.suppliers.id), '{}')`,
          })
          .from(suppliers)
          .where(valid ? eq(suppliers.status, status as "pending") : undefined)
          .orderBy(sql`case ${suppliers.status} when 'pending' then 0 when 'approved' then 1 else 2 end`, desc(suppliers.createdAt))
          .limit(300),
        db.select({ status: suppliers.status, n: count() }).from(suppliers).groupBy(suppliers.status),
      ]);
      return json({ counts: tally(counts), items: rows.map(({ s, ...x }) => ({ ...s, ...x })) });
    }

    if (resource === "listings") {
      const [rows, counts] = await Promise.all([
        db
          .select({
            id: listings.id, slug: listings.slug, title: listings.title, price: listings.priceInrKg, stockKg: listings.stockKg, status: listings.status,
            featured: listings.featured, views: listings.views, updatedAt: listings.updatedAt, isSample: listings.isSample,
            supplier: { name: suppliers.name, status: suppliers.status }, category: { name: categories.name, hue: categories.hue },
          })
          .from(listings)
          .innerJoin(suppliers, eq(listings.supplierId, suppliers.id))
          .innerJoin(categories, eq(listings.categoryId, categories.id))
          .where(valid ? eq(listings.status, status as "active") : undefined)
          .orderBy(desc(listings.updatedAt))
          .limit(300),
        db.select({ status: listings.status, n: count() }).from(listings).groupBy(listings.status),
      ]);
      return json({ counts: tally(counts), items: rows });
    }

    if (resource === "offers") {
      const [rows, counts] = await Promise.all([
        db
          .select()
          .from(offers)
          .where(valid ? eq(offers.status, status as "submitted") : undefined)
          .orderBy(sql`case ${offers.status} when 'submitted' then 0 when 'accepted' then 1 else 2 end`, desc(offers.createdAt))
          .limit(200),
        db.select({ status: offers.status, n: count() }).from(offers).groupBy(offers.status),
      ]);
      const [views, threadIds] = await Promise.all([offerViews(rows), threadIdsForOffers(rows)]);
      const subjects = new Map<string, string>();
      const ids = [...new Set(views.map((v) => threadIds.get(v.id)).filter((x): x is string => !!x))];
      if (ids.length) {
        const ts = await db.select({ id: threads.id, subject: threads.subject }).from(threads).where(inArray(threads.id, ids));
        for (const t of ts) subjects.set(t.id, t.subject);
      }
      return json({
        counts: tally(counts),
        items: views.map((v) => {
          const threadId = threadIds.get(v.id) ?? null;
          return { ...v, threadId, subject: threadId ? (subjects.get(threadId) ?? null) : null };
        }),
      });
    }

    // users
    const rows = await db
      .select({
        id: users.id, email: users.email, name: users.name, phone: users.phone, role: users.role, disabled: users.disabled,
        emailVerifiedAt: users.emailVerifiedAt, lastLoginAt: users.lastLoginAt, createdAt: users.createdAt, supplier: suppliers.name,
      })
      .from(users)
      .leftJoin(suppliers, eq(users.supplierId, suppliers.id))
      .orderBy(desc(users.createdAt))
      .limit(500);
    return json({ counts: {}, items: rows.map((r) => ({ ...r, me: r.id === me.id })) });
  }, ["admin"]);
}
