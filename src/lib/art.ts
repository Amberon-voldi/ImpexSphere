/**
 * Procedurally generated commodity artwork as a standalone SVG string:
 * a heap of seeds, pods or fingers in the category colour. Deterministic per seed.
 * Served as a cached image (/api/art) so pages don't carry thousands of SVG nodes.
 */
export const SHAPES = ["finger", "pod", "seed", "round"] as const;

export function artSvg(hue: string, shape: string, seed: string, density = 1) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  let s = h >>> 0;
  const rnd = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);

  const W = 400;
  const H = 300;
  const n = Math.round((shape === "round" ? 80 : shape === "seed" ? 95 : 30) * density);
  const pieces = Array.from({ length: n }, () => {
    const x = rnd() * W * 1.1 - 20;
    const mound = H * 0.25 + Math.pow(Math.abs(x - W * 0.62) / W, 1.4) * H * 0.9;
    const y = mound + rnd() * (H - mound + 40);
    return { x, y, r: rnd() * 360, k: 0.7 + rnd() * 0.7, l: rnd() };
  }).sort((a, b) => a.y - b.y);

  const piece = (l: number) => {
    switch (shape) {
      case "finger":
        return `<path d="M-26 -5 C-18 -12 4 -10 18 -8 C28 -7 30 4 20 7 C6 10 -16 11 -26 5 C-31 2 -31 -2 -26 -5Z" fill="url(#p)"/><path d="M-12 -9 C-13 -3 -12 4 -11 9 M2 -9 C1 -3 2 4 3 9" stroke="#000" stroke-opacity="0.25" fill="none"/><path d="M6 -8 C10 -18 18 -20 22 -16 C24 -12 18 -9 12 -7Z" fill="url(#p)"/>`;
      case "pod":
        return `<path d="M-34 0 C-24 -10 6 -12 26 -6 C34 -4 36 2 30 4 C10 10 -20 8 -34 0Z" fill="url(#p)"/><path d="M-34 0 C-38 -2 -42 -6 -40 -10" stroke="${hue}" stroke-width="2.5" fill="none" stroke-linecap="round" opacity="0.7"/><path d="M-20 -3 C-4 -6 14 -5 26 -2" stroke="#fff" stroke-opacity="${(0.15 + l * 0.25).toFixed(2)}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
      case "seed":
        return `<ellipse rx="10" ry="3.2" fill="url(#p)"/><path d="M-8 0 H8 M-7 -1.6 H7 M-7 1.6 H7" stroke="#000" stroke-opacity="0.25" stroke-width="0.6"/>`;
      default:
        return `<circle r="7" fill="url(#p)"/><circle cx="-2.2" cy="-2.4" r="2" fill="#fff" opacity="${(0.15 + l * 0.3).toFixed(2)}"/>`;
    }
  };

  const body = pieces
    .map((p) => `<g transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.r.toFixed(0)}) scale(${p.k.toFixed(2)})" opacity="${(0.55 + p.l * 0.45).toFixed(2)}">${piece(p.l)}</g>`)
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" width="${W}" height="${H}">
<defs>
<radialGradient id="bg" cx="70%" cy="85%" r="90%"><stop offset="0" stop-color="${hue}" stop-opacity="0.55"/><stop offset="0.5" stop-color="${hue}" stop-opacity="0.12"/><stop offset="1" stop-color="#050a17" stop-opacity="0"/></radialGradient>
<linearGradient id="p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.55"/><stop offset="0.35" stop-color="${hue}"/><stop offset="1" stop-color="#000" stop-opacity="0.85"/></linearGradient>
<filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-color="#000" flood-opacity="0.55"/></filter>
</defs>
<rect width="${W}" height="${H}" fill="#0a1328"/><rect width="${W}" height="${H}" fill="url(#bg)"/>
<g filter="url(#sh)">${body}</g>
</svg>`;
}

/** URL of the cached artwork image. */
export function artUrl(hue: string, shape: string, seed: string, density = 1) {
  const p = new URLSearchParams({ h: hue.replace("#", ""), s: shape, k: seed.slice(0, 120), d: String(Math.round(density * 10) / 10) });
  return `/api/art?${p}`;
}
