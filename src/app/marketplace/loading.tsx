import { CardGridSkeleton, PageHeroSkeleton, Sk } from "@/components/Skeleton";

export default function Loading() {
  return (
    <>
      <PageHeroSkeleton />
      <section className="section-sm" style={{ paddingTop: 10 }}>
        <div className="container market">
          <div className="card filters" style={{ gap: 14 }}>
            {Array.from({ length: 10 }, (_, i) => <Sk key={i} h={14} w={i % 3 ? "80%" : "50%"} />)}
          </div>
          <div>
            <Sk h={46} r={14} style={{ marginBottom: 18 }} />
            <CardGridSkeleton n={9} />
          </div>
        </div>
      </section>
    </>
  );
}
