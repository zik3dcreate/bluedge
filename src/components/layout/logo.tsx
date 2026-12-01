import Link from "next/link";
import { siteConfig } from "@/config/site";
import { uiCopy } from "@/content/ui";
import { cn } from "@/lib/utils";

/** Logo files (placeholders until the official SVG arrives; keep these paths). */
export const LOGO = {
  color: "/brand/logo.svg",
  white: "/brand/logo-white.svg",
  width: 200,
  height: 48,
} as const;

type LogoProps = {
  /** "auto" follows the surrounding data-tone (white logo on dark surfaces). */
  variant?: "auto" | "color" | "white";
  className?: string;
  onClick?: () => void;
};

/** Home link with the Bluedge logo. Plain <img> so the SVG is served as-is (no optimisation needed). */
export function Logo({ variant = "auto", className, onClick }: LogoProps) {
  const img = "h-9 w-auto lg:h-10";
  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label={uiCopy.homeLink(siteConfig.name)}
      className={cn(
        "inline-flex min-h-12 shrink-0 items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-500 on-dark:focus-visible:outline-white",
        className,
      )}
    >
      {/* eslint-disable @next/next/no-img-element -- static SVG logo */}
      {variant !== "white" && (
        <img
          src={LOGO.color}
          alt=""
          width={LOGO.width}
          height={LOGO.height}
          className={cn(img, variant === "auto" && "on-dark:hidden")}
        />
      )}
      {variant !== "color" && (
        <img
          src={LOGO.white}
          alt=""
          width={LOGO.width}
          height={LOGO.height}
          className={cn(img, variant === "auto" && "hidden on-dark:block")}
        />
      )}
      {/* eslint-enable @next/next/no-img-element */}
    </Link>
  );
}
