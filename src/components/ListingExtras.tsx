"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useActionState, useEffect, useState, useSyncExternalStore } from "react";
import { removePriceAlert, setPriceAlert } from "@/app/actions/alerts";
import { inr } from "@/lib/format";
import CommodityArt from "./CommodityArt";
import Icon from "./Icon";
import { FormMessage, SubmitButton } from "./ui";

// ---------- Price alert ----------

export function PriceAlert({
  listingId,
  slug,
  price,
  signedIn,
  alert,
}: {
  listingId: string;
  slug: string;
  price: number;
  signedIn: boolean;
  alert: { id: string; target: number; triggeredAt: string | null } | null;
}) {
  const [open, setOpen] = useState(false);
  const [state, action] = useActionState(setPriceAlert, undefined);
  useEffect(() => {
    if (state?.ok) setOpen(false);
  }, [state]);
  const suggested = Math.floor(price * 0.95 * 100) / 100;

  if (!signedIn)
    return (
      <Link href={`/login?next=/marketplace/${slug}`} className="alert-chip">
        <Icon name="bolt" size={14} /> Sign in to set a price alert
      </Link>
    );

  return (
    <div className="price-alert">
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <button type="button" className={`alert-chip${alert ? " on" : ""}`} onClick={() => setOpen(!open)} aria-expanded={open}>
          <Icon name="bolt" size={14} />
          {alert ? (alert.triggeredAt ? `Alert reached at ${inr(alert.target)}/kg` : `Alert at ${inr(alert.target)}/kg`) : "Set a price alert"}
        </button>
        {alert && (
          <form action={removePriceAlert}>
            <input type="hidden" name="id" value={alert.id} />
            <button className="link" style={{ background: "none", border: 0, fontSize: "0.8rem", padding: 0 }} type="submit">
              Remove
            </button>
          </form>
        )}
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.form
            action={action}
            className="alert-form"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
          >
            <input type="hidden" name="listing" value={listingId} />
            <label htmlFor="alert-target" className="fine">
              Email me when the price is at or below (₹/kg)
            </label>
            <div style={{ display: "flex", gap: 8 }}>
              <input id="alert-target" name="target" type="number" step="0.01" min="0.01" max={price - 0.01} defaultValue={alert?.target ?? suggested} required className="alert-input" />
              <SubmitButton className="btn btn-sm btn-gold" pendingText="…">
                {alert ? "Update" : "Set alert"}
              </SubmitButton>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
      <FormMessage state={state} />
    </div>
  );
}

// ---------- Recently viewed ----------

export type RecentItem = { slug: string; title: string; price: number; origin: string; hue: string; shape: string; category: string };
const KEY = "impexsphere.recent.v1";
const listeners = new Set<() => void>();
let cache: RecentItem[] | null = null;

function read(): RecentItem[] {
  if (cache) return cache;
  try {
    cache = JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    cache = [];
  }
  return cache!;
}
const EMPTY: RecentItem[] = [];
function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

/** Remembers this listing as recently viewed (on this device). */
export function RecordView({ item }: { item: RecentItem }) {
  useEffect(() => {
    const next = [item, ...read().filter((x) => x.slug !== item.slug)].slice(0, 12);
    cache = next;
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
    listeners.forEach((l) => l());
  }, [item]);
  return null;
}

export function RecentlyViewed({ exclude, title = "Recently viewed" }: { exclude?: string; title?: string }) {
  const items = useSyncExternalStore(subscribe, read, () => EMPTY).filter((x) => x.slug !== exclude);
  if (!items.length) return null;
  return (
    <section className="recent" aria-label={title}>
      <div className="recent-head">
        <h2>{title}</h2>
        <button
          className="link"
          style={{ background: "none", border: 0, fontSize: "0.82rem" }}
          onClick={() => {
            cache = [];
            try {
              localStorage.removeItem(KEY);
            } catch {}
            listeners.forEach((l) => l());
          }}
        >
          Clear
        </button>
      </div>
      <div className="recent-row">
        {items.map((r) => (
          <Link key={r.slug} href={`/marketplace/${r.slug}`} className="recent-card">
            <div className="thumb">
              <CommodityArt hue={r.hue} shape={r.shape} seed={r.slug} density={0.6} />
            </div>
            <div style={{ minWidth: 0 }}>
              <b>{r.title}</b>
              <span>
                <span className="mono">{inr(r.price)}/kg</span> · {r.origin}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
