import Image from "next/image";
import type { Partner } from "@/config/partners";
import { uiCopy } from "@/content/ui";
import { cn } from "@/lib/utils";

type LogoTileProps = {
  partner: Pick<Partner, "name" | "logo" | "logoShape">;
  /** Optional link (e.g. partner detail). */
  href?: string;
  /** "tile": bordered white box (grids). "bare": logo only (marquee). */
  variant?: "tile" | "bare";
  /**
   * Defaults to "eager" for "bare" (marquee: logos move into view by CSS
   * transform, which lazy-loading doesn't reliably detect, leaving gaps)
   * and "lazy" for "tile". Logo SVGs are tiny, so eager costs little.
   */
  loading?: "lazy" | "eager";
  /** Greyscale until hover/focus, then full colour (partner strips). */
  greyscale?: boolean;
  className?: string;
};

/**
 * Partner/client logo with alt text. Height 32px mobile / 40px desktop (image
 * plan); square (stacked) logos 48px / 56px so their name stays legible.
 */
export function LogoTile({
  partner,
  href,
  variant = "tile",
  loading,
  greyscale = false,
  className,
}: LogoTileProps) {
  const img = (
    <Image
      src={partner.logo}
      alt={uiCopy.logoAlt(partner.name)}
      width={160}
      height={40}
      loading={loading ?? (variant === "bare" ? "eager" : "lazy")}
      unoptimized
      className={cn(
        "w-auto max-w-full object-contain",
        partner.logoShape === "square" ? "h-12 md:h-14" : "h-8 md:h-10",
        greyscale &&
          "grayscale transition-[filter] duration-300 group-hover/logo:grayscale-0 group-focus-visible/logo:grayscale-0 motion-reduce:transition-none",
      )}
    />
  );
  const classes = cn(
    "group/logo flex items-center justify-center opacity-80 transition-opacity hover:opacity-100",
    variant === "tile" && "h-20 rounded-card border bg-white px-5 md:h-24",
    variant === "bare" && "h-14 px-2",
    href &&
      "focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500",
    className,
  );
  return href ? (
    <a href={href} className={classes}>
      {img}
    </a>
  ) : (
    <div data-tone="light" className={classes}>
      {img}
    </div>
  );
}
