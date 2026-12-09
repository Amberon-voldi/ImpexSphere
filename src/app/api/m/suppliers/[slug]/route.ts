import { fail, guard, json } from "@/lib/mobileApi";
import { getSupplier } from "@/lib/queries";

export const dynamic = "force-dynamic";

/** A supplier profile with its live offers (public fields only). */
export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  return guard(async () => {
    const s = await getSupplier((await params).slug);
    if (!s) return fail("Supplier not found.", 404);
    return json({
      supplier: {
        slug: s.slug,
        name: s.name,
        city: s.city,
        state: s.state,
        about: s.about,
        level: s.level,
        sinceYear: s.sinceYear,
        rating: s.rating,
        responseHours: s.responseHours,
        completedTrades: s.completedTrades,
        capabilities: s.capabilities,
        certifications: s.certifications,
        isSample: s.isSample,
      },
      listings: s.listings,
    });
  });
}
