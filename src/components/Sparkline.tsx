/** Tiny price trend line. Pure SVG with a CSS draw-in, no JavaScript animation. */
export default function Sparkline({ data, className = "spark", up }: { data: number[]; className?: string; up?: boolean }) {
  const W = 96;
  const H = 34;
  if (data.length < 2) return <svg className={className} viewBox={`0 0 ${W} ${H}`} aria-hidden />;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const pts = data.map((v, i) => [(i / (data.length - 1)) * W, H - 3 - ((v - min) / span) * (H - 6)] as const);
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const isUp = up ?? data[data.length - 1] >= data[0];
  const [lx, ly] = pts[pts.length - 1];
  return (
    <svg className={`${className} ${isUp ? "is-up" : "is-down"}`} viewBox={`0 0 ${W} ${H}`} aria-hidden>
      <path className="spark-area" d={`${d} L${W} ${H} L0 ${H}Z`} />
      <path className="spark-line" d={d} pathLength={1} />
      <circle className="spark-dot" cx={lx} cy={ly} r="2.6" />
    </svg>
  );
}
