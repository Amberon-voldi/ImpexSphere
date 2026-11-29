import type { MetadataRoute } from "next";
import { getActiveListings, getOpenRfqs, getSuppliers } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.SITE_URL ?? "https://impexsphere.com").replace(/\/$/, "");
  const now = new Date();
  const pages: MetadataRoute.Sitemap = ["", "/marketplace", "/prices", "/suppliers", "/rfq", "/sell", "/about", "/contact"].map((p) => ({
    url: `${base}${p}`,
    lastModified: now,
    changeFrequency: p === "/marketplace" || p === "/prices" ? "daily" : "weekly",
    priority: p === "" ? 1 : 0.8,
  }));
  try {
    const [listings, suppliers, rfqs] = await Promise.all([getActiveListings(), getSuppliers(), getOpenRfqs(200)]);
    return [
      ...pages,
      ...listings.map((l) => ({ url: `${base}/marketplace/${l.slug}`, lastModified: new Date(l.updatedAt), changeFrequency: "daily" as const, priority: 0.7 })),
      ...suppliers.map((s) => ({ url: `${base}/suppliers/${s.slug}`, changeFrequency: "weekly" as const, priority: 0.6 })),
      ...rfqs.map((r) => ({ url: `${base}/rfq/${r.ref}`, lastModified: new Date(r.createdAt), changeFrequency: "daily" as const, priority: 0.5 })),
    ];
  } catch {
    return pages;
  }
}
