/**
 * Sanity image helpers. Images keep the editor's crop and hotspot: the URL
 * builder cuts each requested size around the hotspot, so desktop and mobile
 * crops of the same photo both keep the subject in frame.
 */
import { createImageUrlBuilder } from "@sanity/image-url";
import { dataset, projectId } from "./env";

/** The parts of a Sanity image field we use (asset ref + optional crop/hotspot). */
export type SanityImageSource = {
  asset: { _ref: string };
  crop?: { top: number; bottom: number; left: number; right: number };
  hotspot?: { x: number; y: number; width: number; height: number };
};

const builder = createImageUrlBuilder({
  projectId: projectId || "unset",
  dataset: dataset || "unset",
});

/** URL for an exact width × height, cut around the hotspot, in the best format the browser takes. */
export function sanityImageUrl(
  source: SanityImageSource,
  width: number,
  height: number,
  quality = 75,
): string {
  return builder
    .image(source)
    .width(Math.round(width))
    .height(Math.round(height))
    .fit("crop")
    .auto("format")
    .quality(quality)
    .url();
}

/** CSS object-position from the hotspot (centre when none), e.g. "42% 30%". */
export function hotspotPosition(source: SanityImageSource): string {
  const h = source.hotspot;
  if (!h) return "50% 50%";
  const pct = (v: number) => `${Math.round(Math.min(1, Math.max(0, v)) * 100)}%`;
  return `${pct(h.x)} ${pct(h.y)}`;
}

/** True for a usable image field value (an asset is attached). */
export function isSanityImage(v: unknown): v is SanityImageSource {
  return Boolean(
    v &&
    typeof v === "object" &&
    typeof (v as { asset?: { _ref?: unknown } }).asset?._ref === "string",
  );
}
