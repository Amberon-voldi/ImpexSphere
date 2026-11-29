import { CardGridSkeleton, PageHeroSkeleton } from "@/components/Skeleton";

export default function Loading() {
  return (
    <>
      <PageHeroSkeleton />
      <section className="section-sm" style={{ paddingTop: 10 }}>
        <div className="container">
          <CardGridSkeleton n={6} />
        </div>
      </section>
    </>
  );
}
