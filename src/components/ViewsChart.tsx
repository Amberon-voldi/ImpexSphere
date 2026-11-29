"use client";

import { useState } from "react";

/** Bar chart of daily views with a hover readout. */
export default function ViewsChart({ data }: { data: { d: string; views: number }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...data.map((x) => x.views));
  const total = data.reduce((a, b) => a + b.views, 0);
  const shown = hover !== null ? data[hover] : null;
  return (
    <div>
      <div className="chart-head" style={{ marginBottom: 10 }}>
        <div>
          <div className="muted" style={{ fontSize: "0.8rem" }}>{shown ? new Date(shown.d).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "Last 30 days"}</div>
          <div className="mono" style={{ fontSize: "1.6rem", fontWeight: 700 }}>{(shown ? shown.views : total).toLocaleString("en-IN")} <small className="muted" style={{ fontSize: "0.8rem" }}>views</small></div>
        </div>
      </div>
      <div className="bars" onPointerLeave={() => setHover(null)} role="img" aria-label={`Listing views per day, ${total} in the last 30 days`}>
        {data.map((x, i) => (
          <div key={x.d} className={`bar${hover === i ? " on" : ""}`} onPointerEnter={() => setHover(i)}>
            <span style={{ height: `${Math.max(2, (x.views / max) * 100)}%`, animationDelay: `${i * 15}ms` }} />
          </div>
        ))}
      </div>
    </div>
  );
}
