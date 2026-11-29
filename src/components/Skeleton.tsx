/** Shimmering placeholders shown instantly while a page loads. */
export function Sk({ w = "100%", h = 16, r = 8, style }: { w?: number | string; h?: number | string; r?: number; style?: React.CSSProperties }) {
  return <span className="sk" style={{ width: w, height: h, borderRadius: r, ...style }} aria-hidden />;
}

export function PageHeroSkeleton({ lead = true }: { lead?: boolean }) {
  return (
    <section className="page-hero" aria-busy="true" aria-label="Loading">
      <div className="container">
        <Sk w={160} h={12} style={{ marginBottom: 22 }} />
        <Sk w="min(560px, 90%)" h={56} r={12} style={{ marginBottom: 18 }} />
        {lead && (
          <>
            <Sk w="min(620px, 95%)" h={16} style={{ marginBottom: 10 }} />
            <Sk w="min(460px, 80%)" h={16} />
          </>
        )}
      </div>
    </section>
  );
}

export function CardGridSkeleton({ n = 6 }: { n?: number }) {
  return (
    <div className="listing-grid">
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="card sk-card">
          <Sk h={150} r={0} />
          <div style={{ padding: 18, display: "flex", flexDirection: "column", gap: 12 }}>
            <Sk w={80} h={10} />
            <Sk w="85%" h={18} />
            <Sk w="55%" h={12} />
            <Sk w="40%" h={26} />
            <Sk h={44} r={10} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ListSkeleton({ n = 5, h = 92 }: { n?: number; h?: number }) {
  return (
    <div className="rfq-list">
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="card" style={{ padding: 20, display: "flex", flexDirection: "column", gap: 10, minHeight: h }}>
          <Sk w={180} h={10} />
          <Sk w="60%" h={18} />
          <Sk w="40%" h={12} />
        </div>
      ))}
    </div>
  );
}
