import { getImageProps } from "next/image";
import type { CSSProperties } from "react";
import { images, type ImageSlotId } from "@/config/images";
import { cn } from "@/lib/utils";

/**
 * How the image is used on the page. Drives `sizes` and loading priority.
 * Only "hero" loads with priority; everything else lazy-loads.
 */
export type ImageUsage = "hero" | "full" | "half" | "card" | "thumb" | "logo";

const SIZES: Record<ImageUsage, string> = {
  hero: "100vw",
  full: "100vw",
  half: "(min-width: 1024px) 50vw, 100vw",
  card: "(min-width: 1280px) 400px, (min-width: 768px) 50vw, 100vw",
  thumb: "160px",
  logo: "160px",
};

/** Mobile crop below this width, desktop crop at and above. Matches the `md` breakpoint. */
const DESKTOP_MEDIA = "(min-width: 768px)";

type ResponsiveImageProps = {
  slot: ImageSlotId;
  usage?: ImageUsage;
  /**
   * Fill the nearest positioned parent (e.g. a hero background) instead of
   * reserving space with the crop's aspect ratio.
   */
  fill?: boolean;
  /** Navy overlay for text-on-image sections: "gradient" (left → right) or "solid". */
  overlay?: boolean | "gradient" | "solid";
  /** Override the manifest alt text, e.g. "" when the image is purely decorative. */
  alt?: string;
  className?: string;
  imgClassName?: string;
  quality?: number;
};

/**
 * Art-directed image from the manifest (src/config/images.ts):
 * mobile crop below 768px, desktop crop above, each with its own focal point.
 */
export function ResponsiveImage({
  slot,
  usage = "card",
  fill = false,
  overlay = false,
  alt,
  className,
  imgClassName,
  quality = 75,
}: ResponsiveImageProps) {
  const image = images[slot];
  const { desktop, mobile } = image;
  const priority = usage === "hero";

  const common = {
    alt: alt ?? image.alt,
    sizes: SIZES[usage],
    quality,
    priority,
  };

  const {
    props: { srcSet: desktopSrcSet },
  } = getImageProps({
    ...common,
    src: desktop.src,
    width: desktop.width,
    height: desktop.height,
    unoptimized: desktop.src.endsWith(".svg"),
  });

  const {
    props: { srcSet: mobileSrcSet, ...imgProps },
  } = getImageProps({
    ...common,
    src: mobile.src,
    width: mobile.width,
    height: mobile.height,
    unoptimized: mobile.src.endsWith(".svg"),
  });

  // Per-crop aspect ratio and focal point, switched at the md breakpoint via CSS vars.
  const vars = {
    "--ar-m": `${mobile.width} / ${mobile.height}`,
    "--ar-d": `${desktop.width} / ${desktop.height}`,
    "--op-m": mobile.focal,
    "--op-d": desktop.focal,
  } as CSSProperties;

  const overlayKind = overlay === true ? "gradient" : overlay;

  return (
    <div
      style={vars}
      className={cn(
        "relative overflow-hidden",
        fill ? "absolute inset-0" : "aspect-(--ar-m) md:aspect-(--ar-d)",
        className,
      )}
    >
      <picture>
        <source media={DESKTOP_MEDIA} srcSet={desktopSrcSet ?? desktop.src} />
        <source srcSet={mobileSrcSet ?? mobile.src} />
        {/* getImageProps drops `priority`, so set loading/fetchPriority ourselves. */}
        {/* eslint-disable-next-line jsx-a11y/alt-text -- alt comes from imgProps */}
        <img
          {...imgProps}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          className={cn(
            "absolute inset-0 size-full object-cover object-(--op-m) md:object-(--op-d)",
            imgClassName,
          )}
        />
      </picture>
      {overlayKind && (
        <div
          aria-hidden
          className={cn(
            "absolute inset-0",
            overlayKind === "gradient" ? "bg-image-overlay" : "bg-navy-900/70",
          )}
        />
      )}
    </div>
  );
}
