import { ImageResponse } from "next/og";

export const alt = "ImpexSphere: India's verified spice & commodity marketplace";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "radial-gradient(circle at 85% 90%, #6b4a12 0%, #0a1328 45%, #050a17 100%)", color: "#eef1f8", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", fontSize: 40, letterSpacing: 4 }}>
          <span style={{ fontWeight: 900 }}>IMPEX</span>
          <span style={{ fontWeight: 300 }}>SP</span>
          <span style={{ width: 16, height: 16, borderRadius: 16, background: "#d9b56b", margin: "0 4px" }} />
          <span style={{ fontWeight: 300 }}>HERE</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>Source India&apos;s spices,</div>
          <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2, color: "#d9b56b" }}>verified end to end.</div>
          <div style={{ fontSize: 30, color: "#c5cbdc", marginTop: 26 }}>Live offers · Verified suppliers · Order-backed export</div>
        </div>
      </div>
    ),
    size,
  );
}
