import { ListSkeleton, Sk } from "@/components/Skeleton";

export default function Loading() {
  return (
    <div className="container page-hero" aria-busy="true" aria-label="Loading" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <Sk w={120} h={12} />
      <Sk w="min(420px, 80%)" h={34} r={10} />
      <div className="kpis">
        {Array.from({ length: 4 }, (_, i) => <div key={i} className="card kpi"><Sk w="60%" h={12} /><Sk w="40%" h={30} r={8} /></div>)}
      </div>
      <ListSkeleton n={4} />
    </div>
  );
}
