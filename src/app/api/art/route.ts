import { artSvg, SHAPES } from "@/lib/art";

/** Commodity artwork as an SVG image. Deterministic, so it's cached for a year. */
export function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const hue = q.get("h") ?? "";
  const shape = q.get("s") ?? "seed";
  const seed = (q.get("k") ?? "x").slice(0, 120);
  const density = Math.min(2, Math.max(0.3, Number(q.get("d")) || 1));
  if (!/^[0-9a-f]{6}$/i.test(hue) || !(SHAPES as readonly string[]).includes(shape)) {
    return new Response("Bad request", { status: 400 });
  }
  return new Response(artSvg(`#${hue}`, shape, seed, density), {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=31536000, immutable",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'",
    },
  });
}
