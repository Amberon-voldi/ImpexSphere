import "server-only";
import { unstable_cache } from "next/cache";
import { and, asc, desc, eq, gte, inArray, ne, sql, type SQL } from "drizzle-orm";
import { categories, getDb, listingPrices, listings, rfqs, suppliers } from "@/db";
import type { CardListing, CategoryInfo, SupplierCard, PublicRfq } from "./types";

const DAY = 24 * 3600 * 1000;

async function sparklines(ids: string[], days = 30) {
  const map = new Map<string, number[]>();
  if (!ids.length) return map;
  const rows = await getDb()
    .select({ id: listingPrices.listingId, p: listingPrices.priceInrKg })
    .from(listingPrices)
    .where(and(inArray(listingPrices.listingId, ids), gte(listingPrices.recordedOn, new Date(Date.now() - days * DAY))))
    .orderBy(asc(listingPrices.recordedOn));
  for (const r of rows) {
    const a = map.get(r.id) ?? [];
    a.push(r.p);
    map.set(r.id, a);
  }
  return map;
}

const approvedSupplier = sql`${listings.supplierId} in (select id from impexsphere.suppliers where status = 'approved')`;

const cardSelect = {
  id: listings.id,
  slug: listings.slug,
  title: listings.title,
  form: listings.form,
  origin: listings.origin,
  grade: listings.grade,
  price: listings.priceInrKg,
  moqKg: listings.moqKg,
  stockKg: listings.stockKg,
  leadTimeDays: listings.leadTimeDays,
  incoterms: listings.incoterms,
  certifications: listings.certifications,
  labReport: listings.labReport,
  featured: listings.featured,
  views: listings.views,
  isSample: listings.isSample,
  updatedAt: listings.updatedAt,
  supplier: {
    slug: suppliers.slug,
    name: suppliers.name,
    city: suppliers.city,
    state: suppliers.state,
    level: suppliers.level,
    rating: suppliers.rating,
  },
  category: {
    slug: categories.slug,
    name: categories.name,
    hue: categories.hue,
    shape: categories.shape,
  },
};

type CardRow = Awaited<ReturnType<typeof baseListingQuery>>[number];

async function toCards(rows: CardRow[]): Promise<CardListing[]> {
  const spark = await sparklines(rows.map((r) => r.id));
  return rows.map((r) => {
    const s = spark.get(r.id) ?? [r.price];
    const first = s[0] ?? r.price;
    return {
      ...r,
      updatedAt: r.updatedAt.toISOString(),
      spark: s,
      change: first ? ((r.price - first) / first) * 100 : 0,
    };
  });
}

function baseListingQuery(...extra: SQL[]) {
  return getDb()
    .select(cardSelect)
    .from(listings)
    .innerJoin(suppliers, eq(listings.supplierId, suppliers.id))
    .innerJoin(categories, eq(listings.categoryId, categories.id))
    .where(and(eq(listings.status, "active"), eq(suppliers.status, "approved"), ...extra))
    .orderBy(desc(listings.featured), desc(listings.updatedAt));
}

async function _activeListings() {
  return toCards(await baseListingQuery());
}

async function getCategoriesUncached(): Promise<CategoryInfo[]> {
  const rows = await getDb()
    .select({
      slug: categories.slug,
      name: categories.name,
      group: categories.group,
      blurb: categories.blurb,
      hue: categories.hue,
      shape: categories.shape,
      count: sql<number>`count(${listings.id})::int`,
      minPrice: sql<number | null>`min(${listings.priceInrKg})::float`,
    })
    .from(categories)
    .leftJoin(listings, and(eq(listings.categoryId, categories.id), eq(listings.status, "active"), approvedSupplier))
    .groupBy(categories.id)
    .orderBy(asc(categories.sortOrder));
  return rows;
}

async function getListingUncached(slug: string) {
  const db = getDb();
  const [row] = await db
    .select({
      ...cardSelect,
      summary: listings.summary,
      variety: listings.variety,
      packing: listings.packing,
      specs: listings.specs,
      status: listings.status,
      supplierFull: {
        about: suppliers.about,
        sinceYear: suppliers.sinceYear,
        responseHours: suppliers.responseHours,
        completedTrades: suppliers.completedTrades,
        certifications: suppliers.certifications,
        capabilities: suppliers.capabilities,
      },
      categoryId: listings.categoryId,
    })
    .from(listings)
    .innerJoin(suppliers, eq(listings.supplierId, suppliers.id))
    .innerJoin(categories, eq(listings.categoryId, categories.id))
    .where(and(eq(listings.slug, slug), ne(listings.status, "draft"), eq(suppliers.status, "approved")))
    .limit(1);
  if (!row) return null;

  const [history, relatedRows] = await Promise.all([
    db
      .select({ p: listingPrices.priceInrKg, d: listingPrices.recordedOn })
      .from(listingPrices)
      .where(eq(listingPrices.listingId, row.id))
      .orderBy(asc(listingPrices.recordedOn)),
    baseListingQuery(eq(listings.categoryId, row.categoryId), ne(listings.id, row.id)).limit(4),
  ]);

  const first = history[0]?.p ?? row.price;
  return {
    ...row,
    updatedAt: row.updatedAt.toISOString(),
    history: history.map((h) => ({ p: h.p, d: h.d.toISOString() })),
    change: first ? ((row.price - first) / first) * 100 : 0,
    related: await toCards(relatedRows),
  };
}

async function getSuppliersUncached(): Promise<SupplierCard[]> {
  const rows = await getDb()
    .select({
      slug: suppliers.slug,
      name: suppliers.name,
      city: suppliers.city,
      state: suppliers.state,
      about: suppliers.about,
      level: suppliers.level,
      sinceYear: suppliers.sinceYear,
      rating: suppliers.rating,
      responseHours: suppliers.responseHours,
      completedTrades: suppliers.completedTrades,
      certifications: suppliers.certifications,
      isSample: suppliers.isSample,
      listingCount: sql<number>`count(${listings.id})::int`,
      categories: sql<string[]>`coalesce(array_agg(distinct ${categories.name}) filter (where ${categories.name} is not null), '{}')`,
      hues: sql<string[]>`coalesce(array_agg(distinct ${categories.hue}) filter (where ${categories.hue} is not null), '{}')`,
    })
    .from(suppliers)
    .leftJoin(listings, and(eq(listings.supplierId, suppliers.id), eq(listings.status, "active")))
    .leftJoin(categories, eq(listings.categoryId, categories.id))
    .where(eq(suppliers.status, "approved"))
    .groupBy(suppliers.id)
    .orderBy(sql`case ${suppliers.level} when 'trusted' then 0 when 'verified' then 1 else 2 end`, desc(suppliers.completedTrades));
  return rows;
}

async function getSupplierUncached(slug: string) {
  const [s] = await getDb()
    .select()
    .from(suppliers)
    .where(and(eq(suppliers.slug, slug), eq(suppliers.status, "approved")))
    .limit(1);
  if (!s) return null;
  const cards = await toCards(await baseListingQuery(eq(listings.supplierId, s.id)));
  return { ...s, listings: cards };
}

async function getOpenRfqsUncached(limit = 50): Promise<PublicRfq[]> {
  const rows = await getDb()
    .select({
      ref: rfqs.ref,
      commodity: rfqs.commodity,
      specs: rfqs.specs,
      quantity: rfqs.quantity,
      destination: rfqs.destination,
      incoterm: rfqs.incoterm,
      targetPrice: rfqs.targetPrice,
      deliveryBy: rfqs.deliveryBy,
      createdAt: rfqs.createdAt,
      isSample: rfqs.isSample,
      category: { slug: categories.slug, name: categories.name, hue: categories.hue },
    })
    .from(rfqs)
    .leftJoin(categories, eq(rfqs.categoryId, categories.id))
    .where(eq(rfqs.status, "open"))
    .orderBy(desc(rfqs.createdAt))
    .limit(limit);
  return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }));
}

async function getStatsUncached() {
  const [r] = await getDb().execute<{
    listings: number;
    suppliers: number;
    rfqs: number;
    stock: number;
    states: number;
  }>(sql`
    select
      (select count(*)::int from impexsphere.listings l join impexsphere.suppliers s on s.id = l.supplier_id
         where l.status = 'active' and s.status = 'approved') as listings,
      (select count(*)::int from impexsphere.suppliers where status = 'approved') as suppliers,
      (select count(*)::int from impexsphere.rfqs where status = 'open') as rfqs,
      (select coalesce(sum(l.stock_kg), 0)::float / 1000 from impexsphere.listings l join impexsphere.suppliers s on s.id = l.supplier_id
         where l.status = 'active' and s.status = 'approved') as stock,
      (select count(distinct state)::int from impexsphere.suppliers where status = 'approved') as states
  `);
  return r;
}

/** Runs a loader and reports failure instead of crashing the page (e.g. database unreachable). */
export async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<{ data: T; error: boolean }> {
  try {
    return { data: await fn(), error: false };
  } catch (err) {
    console.error("Data load failed", err);
    return { data: fallback, error: true };
  }
}

async function getOpenRfqUncached(ref: string): Promise<PublicRfq | null> {
  const rows = await getDb()
    .select({
      ref: rfqs.ref,
      commodity: rfqs.commodity,
      specs: rfqs.specs,
      quantity: rfqs.quantity,
      destination: rfqs.destination,
      incoterm: rfqs.incoterm,
      targetPrice: rfqs.targetPrice,
      deliveryBy: rfqs.deliveryBy,
      createdAt: rfqs.createdAt,
      isSample: rfqs.isSample,
      category: { slug: categories.slug, name: categories.name, hue: categories.hue },
    })
    .from(rfqs)
    .leftJoin(categories, eq(rfqs.categoryId, categories.id))
    .where(and(eq(rfqs.ref, ref), eq(rfqs.status, "open")))
    .limit(1);
  const r = rows[0];
  return r ? { ...r, createdAt: r.createdAt.toISOString() } : null;
}

export type PriceIndexCategory = {
  slug: string;
  name: string;
  hue: string;
  shape: string;
  listings: number;
  current: number;
  low: number;
  high: number;
  series: { d: string; v: number }[];
};

/** Daily average indicative price per category over the last 60 days (approved suppliers, active listings). */
async function getPriceIndexUncached(): Promise<PriceIndexCategory[]> {
  const db = getDb();
  const [cats, days] = await Promise.all([
    db.execute<{ slug: string; name: string; hue: string; shape: string; listings: number; current: number; low: number; high: number }>(sql`
      select c.slug, c.name, c.hue, c.shape, count(l.id)::int as listings,
             avg(l.price_inr_kg)::float as current, min(l.price_inr_kg)::float as low, max(l.price_inr_kg)::float as high
      from impexsphere.categories c
      join impexsphere.listings l on l.category_id = c.id and l.status = 'active'
      join impexsphere.suppliers s on s.id = l.supplier_id and s.status = 'approved'
      group by c.id order by c.sort_order`),
    db.execute<{ slug: string; d: string; v: number }>(sql`
      select c.slug, to_char(date_trunc('day', lp.recorded_on at time zone 'utc'), 'YYYY-MM-DD') as d, avg(lp.price_inr_kg)::float as v
      from impexsphere.listing_prices lp
      join impexsphere.listings l on l.id = lp.listing_id and l.status = 'active'
      join impexsphere.suppliers s on s.id = l.supplier_id and s.status = 'approved'
      join impexsphere.categories c on c.id = l.category_id
      where lp.recorded_on > now() - interval '61 days'
      group by 1, 2 order by 2`),
  ]);
  return [...cats].map((c) => ({ ...c, series: [...days].filter((d) => d.slug === c.slug).map(({ d, v }) => ({ d, v: Math.round(v * 100) / 100 })) }));
}

// ---------- Cached public data ----------
// Public marketplace data is the same for every visitor, so it's cached for
// 60 seconds (tag "market"). Supplier and admin actions refresh it at once
// with updateTag("market").
export const MARKET_TAG = "market";
const opts = { revalidate: 60, tags: [MARKET_TAG] };
export const getActiveListings = unstable_cache(_activeListings, ["active-listings"], opts);
export const getCategories = unstable_cache(getCategoriesUncached, ["categories"], opts);
export const getListing = unstable_cache(getListingUncached, ["listing"], opts);
export const getSuppliers = unstable_cache(getSuppliersUncached, ["suppliers"], opts);
export const getSupplier = unstable_cache(getSupplierUncached, ["supplier"], opts);
export const getOpenRfqs = unstable_cache(getOpenRfqsUncached, ["open-rfqs"], opts);
export const getOpenRfq = unstable_cache(getOpenRfqUncached, ["open-rfq"], opts);
export const getStats = unstable_cache(getStatsUncached, ["stats"], opts);
export const getPriceIndex = unstable_cache(getPriceIndexUncached, ["price-index"], { revalidate: 300, tags: [MARKET_TAG] });

/** Counts a listing view (not cached; call after the response is sent). */
export async function countView(listingId: string) {
  const db = getDb();
  await db
    .update(listings)
    .set({ views: sql`${listings.views} + 1` })
    .where(eq(listings.id, listingId));
  await db.execute(sql`
    insert into impexsphere.listing_view_days (listing_id, day, views)
    values (${listingId}, date_trunc('day', now() at time zone 'utc') at time zone 'utc', 1)
    on conflict (listing_id, day) do update set views = impexsphere.listing_view_days.views + 1`);
}
