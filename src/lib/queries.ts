import "server-only";
import { revalidateTag, unstable_cache, updateTag } from "next/cache";
import { and, asc, desc, eq, ne, sql, type SQL } from "drizzle-orm";
import { categories, getDb, listings, rfqs, suppliers } from "@/db";
import type { CardListing, CategoryInfo, SupplierCard, PublicRfq } from "./types";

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

function toCards(rows: CardRow[]): CardListing[] {
  return rows.map((r) => ({ ...r, updatedAt: r.updatedAt.toISOString() }));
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

  const relatedRows = await baseListingQuery(eq(listings.categoryId, row.categoryId), ne(listings.id, row.id)).limit(4);
  return {
    ...row,
    updatedAt: row.updatedAt.toISOString(),
    related: toCards(relatedRows),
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
      categorySlugs: sql<string[]>`coalesce(array_agg(distinct ${categories.slug}) filter (where ${categories.slug} is not null), '{}')`,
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

// ---------- Cached public data ----------
// Public marketplace data is the same for every visitor, so it's cached for
// 60 seconds (tag "market"). Supplier and admin actions refresh it at once
// with updateTag("market").
export const MARKET_TAG = "market";

/** Refreshes cached marketplace data now. `updateTag` only works in server actions, so API routes (mobile app) expire the tag instead. */
export function refreshMarket() {
  try {
    updateTag(MARKET_TAG);
  } catch {
    revalidateTag(MARKET_TAG, { expire: 0 });
  }
}
const opts = { revalidate: 60, tags: [MARKET_TAG] };
export const getActiveListings = unstable_cache(_activeListings, ["active-listings"], opts);
export const getCategories = unstable_cache(getCategoriesUncached, ["categories"], opts);
export const getListing = unstable_cache(getListingUncached, ["listing"], opts);
export const getSuppliers = unstable_cache(getSuppliersUncached, ["suppliers-v2"], opts);
export const getSupplier = unstable_cache(getSupplierUncached, ["supplier"], opts);
export const getOpenRfqs = unstable_cache(getOpenRfqsUncached, ["open-rfqs"], opts);
export const getOpenRfq = unstable_cache(getOpenRfqUncached, ["open-rfq"], opts);
export const getStats = unstable_cache(getStatsUncached, ["stats"], opts);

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
