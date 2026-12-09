import { and, eq } from "drizzle-orm";
import { deleteListing, quickUpdateListing, saveListing } from "@/app/actions/supplier";
import { categories, getDb, listings } from "@/db";
import { body, fail, json, listingForm, stateResponse, toForm, withUser } from "@/lib/mobileApi";

export const dynamic = "force-dynamic";

/** One of the supplier's own listings, with everything the editor needs. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  return withUser(async (user) => {
    const id = (await params).id;
    if (!user.supplier || !/^[0-9a-f-]{36}$/i.test(id)) return fail("Listing not found.", 404);
    const [l] = await getDb()
      .select({ l: listings, category: categories.slug })
      .from(listings)
      .innerJoin(categories, eq(listings.categoryId, categories.id))
      .where(and(eq(listings.id, id), eq(listings.supplierId, user.supplier.id)))
      .limit(1);
    if (!l) return fail("Listing not found.", 404);
    const x = l.l;
    return json({
      listing: {
        id: x.id, slug: x.slug, title: x.title, category: l.category, form: x.form, origin: x.origin, variety: x.variety, grade: x.grade,
        summary: x.summary, price: x.priceInrKg, moq: x.moqKg, stock: x.stockKg, leadTime: x.leadTimeDays, packing: x.packing,
        incoterms: x.incoterms, certifications: x.certifications, labReport: x.labReport, status: x.status, specs: x.specs,
      },
    });
  }, ["supplier", "admin"]);
}

/** Full edit. */
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  return withUser(async () => stateResponse(await saveListing(undefined, listingForm(await body(req), (await params).id))), ["supplier", "admin"]);
}

/** Quick price / stock / status update: { price, stock, status }. */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  return withUser(async () => {
    const b = await body(req);
    return stateResponse(await quickUpdateListing(undefined, toForm({ id: (await params).id, price: b.price, stock: b.stock, status: b.status })));
  }, ["supplier", "admin"]);
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  return withUser(async () => {
    await deleteListing(toForm({ id: (await params).id }));
    return json({ ok: true });
  }, ["supplier", "admin"]);
}
