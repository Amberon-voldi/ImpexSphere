import { getActiveListings, getCategories } from "@/lib/queries";
import { guard, json } from "@/lib/mobileApi";

export const dynamic = "force-dynamic";

/** Every live listing (the app filters and sorts on the device, like the website's marketplace). */
export async function GET() {
  return guard(async () => {
    const [listings, categories] = await Promise.all([getActiveListings(), getCategories()]);
    return json({ listings, categories });
  });
}
