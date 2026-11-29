import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = (process.env.SITE_URL ?? "https://impexsphere.com").replace(/\/$/, "");
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/dashboard", "/account", "/messages", "/api/", "/login", "/signup", "/reset-password", "/forgot-password"] }],
    sitemap: `${base}/sitemap.xml`,
  };
}
