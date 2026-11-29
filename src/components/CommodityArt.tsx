import { artUrl } from "@/lib/art";

/**
 * Commodity artwork for a category, as a cached image (see /api/art).
 * One element per image instead of hundreds of live SVG shapes.
 */
export default function CommodityArt({
  hue,
  shape,
  seed,
  density = 1,
  className = "art",
  priority,
}: {
  hue: string;
  shape: string;
  seed: string;
  density?: number;
  className?: string;
  priority?: boolean;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={className}
      src={artUrl(hue, shape, seed, density)}
      alt=""
      aria-hidden
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      draggable={false}
    />
  );
}
