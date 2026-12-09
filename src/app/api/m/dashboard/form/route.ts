import { incoterms, specTemplates } from "@/lib/content";
import { json, withUser } from "@/lib/mobileApi";
import { allCategories } from "@/lib/supplierData";

export const dynamic = "force-dynamic";

/** Options for the listing editor: categories, Incoterms and suggested specification rows per category. */
export async function GET() {
  return withUser(async () => json({ categories: await allCategories(), incoterms, specTemplates }), ["supplier", "admin"]);
}
