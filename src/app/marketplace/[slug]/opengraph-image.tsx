import { ImageResponse } from "next/og";
import { inr, usdMt } from "@/lib/format";
import { getListing } from "@/lib/queries";

export const alt = "Listing on ImpexSphere";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OgImage({ params }: { params: Promise<{ slug: string }> }) {
  const l = await getListing((await params).slug).catch(() => null);
  const hue = l?.category.hue ?? "#d9b56b";
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 64, background: `radial-gradient(circle at 90% 100%, ${hue} 0%, #0a1328 50%, #050a17 100%)`, color: "#eef1f8", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", fontSize: 30, letterSpacing: 3 }}>
            <span style={{ fontWeight: 900 }}>IMPEX</span>
            <span style={{ fontWeight: 300 }}>SPHERE</span>
          </div>
          {l && <div style={{ display: "flex", fontSize: 26, padding: "8px 20px", borderRadius: 999, background: "rgba(255,255,255,0.1)", color: hue }}>{l.category.name}</div>}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 68, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>{l?.title ?? "Live offer"}</div>
          {l && <div style={{ display: "flex", fontSize: 30, color: "#c5cbdc", marginTop: 14 }}>{`${l.form} · ${l.origin} · ${l.supplier.name}`}</div>}
        </div>
        {l && (
          <div style={{ display: "flex", alignItems: "flex-end", gap: 28 }}>
            <div style={{ display: "flex", alignItems: "baseline", fontSize: 84, fontWeight: 800, letterSpacing: -3 }}>
              <span>{inr(l.price)}</span>
              <span style={{ fontSize: 34, color: "#8790aa", fontWeight: 500 }}>/kg</span>
            </div>
            <div style={{ display: "flex", fontSize: 30, color: "#8790aa", marginBottom: 14 }}>{`≈ ${usdMt(l.price)}/MT · MOQ ${Math.round(l.moqKg / 100) / 10} MT`}</div>
          </div>
        )}
      </div>
    ),
    size,
  );
}
