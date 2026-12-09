"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";
import { inr } from "@/lib/format";
import CommodityArt from "./CommodityArt";
import Icon from "./Icon";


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
