import { getSupplierRow, rfqsForSupplier, supplierAnalytics, supplierListings, supplierOffers, supplierQuoteRequests, supplierStats } from "@/lib/supplierData";
import { fail, json, withUser } from "@/lib/mobileApi";
import { formatOffer } from "@/lib/offerFormat";

export const dynamic = "force-dynamic";

/** Everything the supplier dashboard shows: company status, stats, listings, quote requests, buying requests and offers. */
export async function GET() {
  return withUser(async (user) => {
    if (!user.supplier) return fail("This account has no supplier company.", 403);
    const id = user.supplier.id;
    const [company, stats, listings, quotes, rfqs, offers, analytics] = await Promise.all([
      getSupplierRow(id),
      supplierStats(id),
      supplierListings(id),
      supplierQuoteRequests(id, 50),
      rfqsForSupplier(id),
      supplierOffers(id),
      supplierAnalytics(id),
    ]);
    return json({
      company: company && { name: company.name, slug: company.slug, status: company.status, level: company.level, city: company.city, state: company.state },
      stats,
      analytics,
      listings,
      quotes,
      rfqs: rfqs.map(({ categoryId: _, ...r }) => r),
      offers: offers.map((x) => ({
        id: x.o.id,
        ref: x.o.ref,
        status: x.o.status,
        summary: formatOffer(x.o),
        createdAt: x.o.createdAt,
        on: x.rfqRef ? `${x.rfqRef} · ${x.rfqCommodity}` : (x.listingTitle ?? "Quote request"),
        threadId: x.offerThread ?? x.quoteThread,
      })),
    });
  }, ["supplier", "admin"]);
}
