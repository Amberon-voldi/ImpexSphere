import { ListSkeleton, PageHeroSkeleton, Sk } from "@/components/Skeleton";

export default function Loading() {
  return (
    <>
      <PageHeroSkeleton />
      <section className="section-sm" style={{ paddingTop: 10 }}>
        <div className="container rfq-layout">
          <ListSkeleton n={5} />
          <div className="card wizard" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <Sk h={4} />
            <Sk w="50%" h={26} />
            <Sk h={120} r={14} />
            <Sk h={46} r={12} />
          </div>
        </div>
      </section>
    </>
  );
}
