"use server";

import { and, count, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb, listings, priceAlerts } from "@/db";
import { getCurrentUser, requireUser } from "@/lib/auth";
import { inr } from "@/lib/format";
import type { FormState } from "./auth";

const MAX_ALERTS = 50;

export async function setPriceAlert(_: FormState, f: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Sign in to set price alerts." };
  const listingId = String(f.get("listing") ?? "");
  const target = Number(String(f.get("target") ?? "").replace(/,/g, ""));
  if (!/^[0-9a-f-]{36}$/i.test(listingId)) return { error: "Listing not found." };
  if (!(target > 0 && target < 1_000_000)) return { error: "Enter a target price above zero." };
  const db = getDb();
  const [l] = await db.select({ id: listings.id, price: listings.priceInrKg, slug: listings.slug }).from(listings).where(eq(listings.id, listingId)).limit(1);
  if (!l) return { error: "Listing not found." };
  if (target >= l.price) return { error: `Set a target below the current ${inr(l.price)}/kg.` };
  const [{ n }] = await db.select({ n: count() }).from(priceAlerts).where(eq(priceAlerts.userId, user.id));
  const [existing] = await db
    .select({ id: priceAlerts.id })
    .from(priceAlerts)
    .where(and(eq(priceAlerts.userId, user.id), eq(priceAlerts.listingId, listingId)))
    .limit(1);
  if (!existing && n >= MAX_ALERTS) return { error: `You can have up to ${MAX_ALERTS} alerts. Remove some first.` };
  const t = Math.round(target * 100) / 100;
  await db
    .insert(priceAlerts)
    .values({ userId: user.id, listingId, targetPrice: t })
    .onConflictDoUpdate({ target: [priceAlerts.userId, priceAlerts.listingId], set: { targetPrice: t, triggeredAt: null, triggeredPrice: null } });
  revalidatePath(`/marketplace/${l.slug}`);
  revalidatePath("/account");
  return { ok: `We'll email you when it's ${inr(t)}/kg or less.` };
}

export async function removePriceAlert(f: FormData) {
  const user = await requireUser();
  const id = String(f.get("id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;
  await getDb().delete(priceAlerts).where(and(eq(priceAlerts.id, id), eq(priceAlerts.userId, user.id)));
  revalidatePath("/account");
  revalidatePath("/marketplace", "layout");
}
