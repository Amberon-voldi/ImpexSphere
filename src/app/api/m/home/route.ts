import { getActiveListings, getCategories, getOpenRfqs, getStats } from "@/lib/queries";
import { guard, json } from "@/lib/mobileApi";

export const dynamic = "force-dynamic";

/** Home screen: headline stats, categories, featured/latest offers and open buying requests. */
export async function GET() {
  return guard(async () => {
    const [stats, categories, listings, rfqs] = await Promise.all([getStats(), getCategories(), getActiveListings(), getOpenRfqs(6)]);
    return json({ stats, categories, listings: listings.slice(0, 10), rfqs });
  });
}
