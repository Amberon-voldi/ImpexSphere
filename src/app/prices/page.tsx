import type { Metadata } from "next";
import Link from "next/link";
import ListingCard from "@/components/ListingCard";
import PriceIndex from "@/components/PriceIndex";
import { Reveal, SplitWords, Stagger, StaggerItem } from "@/components/fx";
import { getActiveListings, getPriceIndex, safe } from "@/lib/queries";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Market prices",
  description: "Indicative prices for Indian spices and commodities: turmeric, chillies, cumin, pepper, cardamom and more, tracked daily from live offers.",
};

export default async function PricesPage() {
  const [idx, all] = await Promise.all([safe(getPriceIndex, []), safe(getActiveListings, [])]);
  const movers = [...all.data].sort((a, b) => b.change - a.change);
  const gainers = movers.filter((l) => l.change > 0).slice(0, 4);
  const fallers = movers.filter((l) => l.change < 0).reverse().slice(0, 4);
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link> / <span>Market prices</span>
          </nav>
          <h1>
            <SplitWords text="Market prices." />
          </h1>
          <Reveal delay={0.2}>
            <p className="lead">
              How Indian spice and commodity prices are moving, built every day from live supplier offers on ImpexSphere.
              Compare commodities, spot trends, and set alerts on the offers you care about.
            </p>
          </Reveal>
        </div>
      </section>
      <section className="section-sm" style={{ paddingTop: 10 }}>
        <div className="container">
          {idx.error ? <div className="notice">Prices are temporarily unavailable. Please refresh in a moment.</div> : <PriceIndex data={idx.data} />}
          <p className="fine" style={{ marginTop: 12 }}>
            Indicative ex-warehouse prices in ₹/kg from active listings by verified suppliers. Not a trading quote; request a firm quote on any offer.
          </p>
        </div>
      </section>
      {(gainers.length > 0 || fallers.length > 0) && (
        <section className="section-sm">
          <div className="container">
            {gainers.length > 0 && (
              <>
                <div className="section-head" style={{ marginBottom: 20 }}>
                  <Reveal>
                    <span className="eyebrow">Rising</span>
                    <h2 style={{ fontSize: "clamp(1.6rem, 3vw, 2.2rem)" }}>Biggest gainers, 30 days</h2>
                  </Reveal>
                </div>
                <Stagger className="listing-grid">
                  {gainers.map((l) => (
                    <StaggerItem key={l.slug}>
                      <ListingCard l={l} />
                    </StaggerItem>
                  ))}
                </Stagger>
              </>
            )}
            {fallers.length > 0 && (
              <>
                <div className="section-head" style={{ margin: "44px 0 20px" }}>
                  <Reveal>
                    <span className="eyebrow">Falling</span>
                    <h2 style={{ fontSize: "clamp(1.6rem, 3vw, 2.2rem)" }}>Best value now, 30 days</h2>
                  </Reveal>
                </div>
                <Stagger className="listing-grid">
                  {fallers.map((l) => (
                    <StaggerItem key={l.slug}>
                      <ListingCard l={l} />
                    </StaggerItem>
                  ))}
                </Stagger>
              </>
            )}
          </div>
        </section>
      )}
    </>
  );
}
