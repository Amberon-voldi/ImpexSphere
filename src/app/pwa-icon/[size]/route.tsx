import { ImageResponse } from "next/og";

const SIZES = [180, 192, 512];

/** App icon (home screen / install): the ImpexSphere gold sphere with an orbit ring on navy. */
export async function GET(_: Request, { params }: { params: Promise<{ size: string }> }) {
  const size = Number((await params).size);
  if (!SIZES.includes(size)) return new Response("Not found", { status: 404 });
  const u = size / 100;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "radial-gradient(circle at 70% 85%, #3a2c10 0%, #0f1b36 55%, #050a17 100%)",
        }}
      >
        <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center", width: 70 * u, height: 70 * u }}>
          {/* orbit ring */}
          <div
            style={{
              position: "absolute",
              width: 70 * u,
              height: 26 * u,
              borderRadius: "50%",
              border: `${2.2 * u}px solid rgba(245, 220, 164, 0.75)`,
              transform: "rotate(-22deg)",
            }}
          />
          {/* the sphere */}
          <div
            style={{
              width: 34 * u,
              height: 34 * u,
              borderRadius: 999,
              background: "radial-gradient(circle at 35% 30%, #fff3d1 0%, #f5dca4 22%, #d9b56b 55%, #8a6a2c 100%)",
              boxShadow: `0 0 ${10 * u}px rgba(217, 181, 107, 0.55)`,
            }}
          />
        </div>
      </div>
    ),
    { width: size, height: size, headers: { "Cache-Control": "public, max-age=31536000, immutable" } },
  );
}
