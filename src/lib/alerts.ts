import "server-only";
import { and, eq, gte, isNotNull, isNull, lte } from "drizzle-orm";
import { getDb, listings, priceAlerts, users } from "@/db";
import { siteUrl } from "./auth";
import { actionEmail, sendEmail } from "./email";
import { inr } from "./format";

/**
 * Called after a listing's price changes. Emails buyers whose alert target the
 * new price has reached, and re-arms alerts once the price rises back above target.
 */
export async function checkPriceAlerts(listingId: string, newPrice: number) {
  const db = getDb();
  // Re-arm alerts that already fired once the price has risen back above their target.
  await db
    .update(priceAlerts)
    .set({ triggeredAt: null, triggeredPrice: null })
    .where(and(eq(priceAlerts.listingId, listingId), isNotNull(priceAlerts.triggeredAt), lte(priceAlerts.targetPrice, newPrice - 0.005)));

  const due = await db
    .select({ id: priceAlerts.id, target: priceAlerts.targetPrice, email: users.email, name: users.name, title: listings.title, slug: listings.slug })
    .from(priceAlerts)
    .innerJoin(users, eq(priceAlerts.userId, users.id))
    .innerJoin(listings, eq(priceAlerts.listingId, listings.id))
    .where(
      and(
        eq(priceAlerts.listingId, listingId),
        isNull(priceAlerts.triggeredAt),
        gte(priceAlerts.targetPrice, newPrice),
        eq(users.disabled, false),
        eq(listings.status, "active"),
      ),
    );
  if (!due.length) return 0;

  const base = await siteUrl().catch(() => process.env.SITE_URL ?? "");
  for (const a of due) {
    await db.update(priceAlerts).set({ triggeredAt: new Date(), triggeredPrice: newPrice }).where(eq(priceAlerts.id, a.id));
    await sendEmail({
      to: a.email,
      subject: `Price alert: ${a.title} is now ${inr(newPrice)}/kg`,
      ...actionEmail(
        `${a.title} dropped to ${inr(newPrice)}/kg`,
        `Your alert was set for ${inr(a.target)}/kg or less. Prices are indicative; request a firm quote to lock it in.`,
        "View listing",
        `${base}/marketplace/${a.slug}`,
      ),
    }).catch((e) => console.error("Price alert email failed", e));
  }
  return due.length;
}

export async function alertsForUser(userId: string) {
  return getDb()
    .select({
      id: priceAlerts.id,
      target: priceAlerts.targetPrice,
      triggeredAt: priceAlerts.triggeredAt,
      triggeredPrice: priceAlerts.triggeredPrice,
      createdAt: priceAlerts.createdAt,
      listing: { id: listings.id, slug: listings.slug, title: listings.title, price: listings.priceInrKg, status: listings.status },
    })
    .from(priceAlerts)
    .innerJoin(listings, eq(priceAlerts.listingId, listings.id))
    .where(eq(priceAlerts.userId, userId))
    .orderBy(priceAlerts.createdAt);
}

export async function alertFor(userId: string, listingId: string) {
  const [a] = await getDb()
    .select({ id: priceAlerts.id, target: priceAlerts.targetPrice, triggeredAt: priceAlerts.triggeredAt })
    .from(priceAlerts)
    .where(and(eq(priceAlerts.userId, userId), eq(priceAlerts.listingId, listingId)))
    .limit(1);
  return a ?? null;
}

