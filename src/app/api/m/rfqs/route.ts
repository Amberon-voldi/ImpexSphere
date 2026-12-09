import { guard, json } from "@/lib/mobileApi";
import { getCategories, getOpenRfqs } from "@/lib/queries";

export const dynamic = "force-dynamic";

/** Open buying requests, plus categories for the post-a-request form. */
export async function GET() {
  return guard(async () => {
    const [rfqs, categories] = await Promise.all([getOpenRfqs(100), getCategories()]);
    return json({ rfqs, categories: categories.map((c) => ({ slug: c.slug, name: c.name, hue: c.hue, group: c.group })) });
  });
}
