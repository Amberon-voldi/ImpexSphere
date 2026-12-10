import type { MetadataRoute } from "next";
import { publicSiteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  const base = publicSiteUrl();
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/dashboard", "/account", "/messages", "/api/", "/login", "/signup", "/reset-password", "/forgot-password"] }],
    sitemap: `${base}/sitemap.xml`,
  };
}
