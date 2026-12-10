const DEFAULT_SITE = "https://impexsphere.com";

/**
 * The public URL of the site, for links in emails, metadata and sitemaps.
 * In production a localhost SITE_URL is ignored, so links never point at localhost.
 */
export function publicSiteUrl() {
  const env = process.env.SITE_URL?.trim().replace(/\/$/, "");
  if (!env) return DEFAULT_SITE;
  if (process.env.NODE_ENV === "production" && /^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])(:|\/|$)/i.test(env)) return DEFAULT_SITE;
  return env;
}
