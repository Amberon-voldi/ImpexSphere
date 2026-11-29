"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { inr, pct } from "@/lib/format";
import type { PriceIndexCategory } from "@/lib/queries";

const RANGES = { "7D": 7, "30D": 30, "60D": 60 } as const;
type Range = keyof typeof RANGES;

function change(series: { v: number }[], days: number) {
  const s = series.slice(-days - 1);
  if (s.length < 2) return 0;
  return ((s[s.length - 1].v - s[0].v) / s[0].v) * 100;
}

/** Category price index: an interactive multi-line chart plus a sortable table. */
export default function PriceIndex({ data }: { data: PriceIndexCategory[] }) {
  const withHistory = data.filter((c) => c.series.length > 1);
  const [range, setRange] = useState<Range>("30D");
  const [mode, setMode] = useState<"index" | "price">("index");
  const [on, setOn] = useState<string[]>(() => withHistory.slice(0, 5).map((c) => c.slug));
  const [hover, setHover] = useState<number | null>(null);
  const [sort, setSort] = useState<"name" | "price" | "change">("change");

  const days = useMemo(() => {
    const all = new Set<string>();
    withHistory.forEach((c) => c.series.forEach((p) => all.add(p.d)));
    return [...all].sort().slice(-(RANGES[range] + 1));
  }, [withHistory, range]);

  const lines = useMemo(
    () =>
      withHistory
        .filter((c) => on.includes(c.slug))
        .map((c) => {
          const byDay = new Map(c.series.map((p) => [p.d, p.v]));
          let last: number | undefined;
          const vals = days.map((d) => (byDay.has(d) ? (last = byDay.get(d)!) : last));
          const base = vals.find((v) => v !== undefined) ?? 1;
          return { ...c, vals: vals.map((v) => (v === undefined ? undefined : mode === "index" ? (v / base) * 100 : v)) };
        }),
    [withHistory, on, days, mode],
  );

  const W = 800;
  const H = 300;
  const allVals = lines.flatMap((l) => l.vals.filter((v): v is number => v !== undefined));
  const lo = allVals.length ? Math.min(...allVals) : 0;
  const hi = allVals.length ? Math.max(...allVals) : 1;
  const pad = (hi - lo) * 0.1 || 1;
  const X = (i: number) => (days.length > 1 ? (i / (days.length - 1)) * W : 0);
  const Y = (v: number) => H - ((v - (lo - pad)) / (hi + pad - (lo - pad))) * H;
  const fmt = (v: number) => (mode === "index" ? v.toFixed(1) : inr(v));

  const rows = [...withHistory].sort((a, b) =>
    sort === "name" ? a.name.localeCompare(b.name) : sort === "price" ? b.current - a.current : change(b.series, RANGES[range]) - change(a.series, RANGES[range]),
  );

  if (!withHistory.length)
    return <div className="card empty">Price history will appear here as suppliers list and update their offers.</div>;

  return (
    <>
      <div className="card chart index-chart">
        <div className="chart-head">
          <div className="tags">
            {withHistory.map((c) => {
              const active = on.includes(c.slug);
              return (
                <button
                  key={c.slug}
                  className="chip chip-dot"
                  aria-pressed={active}
                  style={{ ["--c" as string]: c.hue, opacity: active ? 1 : 0.55 }}
                  onClick={() => setOn(active ? on.filter((x) => x !== c.slug) : [...on, c.slug])}
                >
                  {c.name}
                </button>
              );
            })}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <div className="seg" role="group" aria-label="Scale">
              {(["index", "price"] as const).map((m) => (
                <button key={m} aria-pressed={mode === m} onClick={() => setMode(m)} style={{ padding: "6px 12px", fontSize: "0.8rem" }}>
                  {mode === m && <motion.span layoutId="pi-mode" className="seg-pill" />}
                  {m === "index" ? "Index" : "₹/kg"}
                </button>
              ))}
            </div>
            <div className="seg" role="group" aria-label="Range">
              {(Object.keys(RANGES) as Range[]).map((r) => (
                <button key={r} aria-pressed={range === r} onClick={() => setRange(r)} style={{ padding: "6px 12px", fontSize: "0.8rem" }}>
                  {range === r && <motion.span layoutId="pi-range" className="seg-pill" />}
                  {r}
                </button>
              ))}
            </div>
          </div>
        </div>
        <p className="fine" style={{ marginBottom: 8 }}>
          {mode === "index" ? `Each line starts at 100 on ${days[0] ?? ""}, so moves are comparable across commodities.` : "Average indicative ex-warehouse price across live listings."}
        </p>
        <div style={{ position: "relative" }}>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            preserveAspectRatio="none"
            className="index-svg"
            role="img"
            aria-label="Price index chart"
            onPointerMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setHover(Math.max(0, Math.min(days.length - 1, Math.round(((e.clientX - r.left) / r.width) * (days.length - 1)))));
            }}
            onPointerLeave={() => setHover(null)}
          >
            {[0.25, 0.5, 0.75].map((g) => (
              <line key={g} x1="0" x2={W} y1={H * g} y2={H * g} stroke="rgba(255,255,255,0.06)" strokeDasharray="4 6" vectorEffect="non-scaling-stroke" />
            ))}
            {mode === "index" && lo - pad < 100 && hi + pad > 100 && (
              <line x1="0" x2={W} y1={Y(100)} y2={Y(100)} stroke="rgba(217,181,107,0.35)" vectorEffect="non-scaling-stroke" />
            )}
            {lines.map((l) => {
              const d = l.vals
                .map((v, i) => (v === undefined ? "" : `${i && l.vals[i - 1] !== undefined ? "L" : "M"}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`))
                .join(" ");
              return (
                <path
                  key={`${l.slug}-${range}-${mode}`}
                  d={d}
                  fill="none"
                  stroke={l.hue}
                  strokeWidth="2"
                  vectorEffect="non-scaling-stroke"
                  strokeLinejoin="round"
                  pathLength={1}
                  className="draw-line"
                />
              );
            })}
            {hover !== null && <line x1={X(hover)} x2={X(hover)} y1="0" y2={H} stroke="rgba(255,255,255,0.25)" vectorEffect="non-scaling-stroke" />}
          </svg>
          {hover !== null && lines.length > 0 && (
            <div className="index-tip" style={{ left: `${(X(hover) / W) * 100}%` }}>
              <b>{days[hover]}</b>
              {lines
                .filter((l) => l.vals[hover] !== undefined)
                .sort((a, b) => b.vals[hover]! - a.vals[hover]!)
                .map((l) => (
                  <div key={l.slug}>
                    <i style={{ background: l.hue }} /> {l.name} <span className="mono">{fmt(l.vals[hover]!)}</span>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>

      <div className="card table-wrap" style={{ marginTop: 18 }}>
        <table className="table">
          <thead>
            <tr>
              <th><button className="th-sort" onClick={() => setSort("name")}>Commodity{sort === "name" ? " ↓" : ""}</button></th>
              <th><button className="th-sort" onClick={() => setSort("price")}>Avg ₹/kg{sort === "price" ? " ↓" : ""}</button></th>
              <th>Range</th>
              <th>7D</th>
              <th><button className="th-sort" onClick={() => setSort("change")}>{range}{sort === "change" ? " ↓" : ""}</button></th>
              <th>Offers</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((c) => {
              const c7 = change(c.series, 7);
              const cr = change(c.series, RANGES[range]);
              return (
                <tr key={c.slug}>
                  <td>
                    <span style={{ display: "inline-block", width: 10, height: 10, borderRadius: 3, background: c.hue, marginRight: 8 }} />
                    <b>{c.name}</b>
                  </td>
                  <td className="mono">{inr(c.current)}</td>
                  <td className="mono muted">{inr(c.low)}–{inr(c.high)}</td>
                  <td className={`mono ${c7 >= 0 ? "up" : "down"}`}>{pct(c7)}</td>
                  <td className={`mono ${cr >= 0 ? "up" : "down"}`}>{pct(cr)}</td>
                  <td className="mono">{c.listings}</td>
                  <td>
                    <Link href={`/marketplace?category=${c.slug}`} className="btn btn-sm">View offers</Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
