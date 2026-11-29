import { Sk } from "@/components/Skeleton";

export default function Loading() {
  return (
    <section className="page-hero" style={{ paddingTop: 30 }} aria-busy="true" aria-label="Loading">
      <div className="container">
        <Sk w={280} h={12} style={{ marginBottom: 20 }} />
        <div className="detail">
          <div>
            <Sk h={380} r={18} />
            <Sk w="70%" h={42} r={10} style={{ margin: "22px 0 12px" }} />
            <Sk w="90%" h={16} style={{ marginBottom: 8 }} />
            <Sk w="60%" h={16} style={{ marginBottom: 24 }} />
            <Sk h={140} r={12} />
          </div>
          <div className="card quote-panel" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <Sk w={120} h={12} />
            <Sk w={180} h={40} r={10} />
            <Sk h={150} r={14} />
            <Sk h={52} r={999} />
          </div>
        </div>
      </div>
    </section>
  );
}
