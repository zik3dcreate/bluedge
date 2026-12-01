import { Children, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type MarqueeProps = {
  /** Items to scroll (e.g. <LogoTile>s). Rendered twice for a seamless loop. */
  children: ReactNode;
  /** Seconds per full loop. */
  duration?: number;
  /** Accessible name for the list. */
  label: string;
  className?: string;
};

/**
 * Infinite horizontal scroller (pure CSS, Server Component).
 * Pauses on hover and keyboard focus. Under prefers-reduced-motion it
 * stops and shows the items as a wrapped, centred row instead.
 * The duplicate copy is aria-hidden and inert (not focusable).
 */
export function Marquee({ children, duration = 40, label, className }: MarqueeProps) {
  const items = Children.toArray(children).map((child, i) => (
    <li key={i} className="shrink-0">
      {child}
    </li>
  ));
  const track = "flex shrink-0 items-center gap-4 pr-4 md:gap-6 md:pr-6";
  return (
    <div
      role="region"
      aria-label={label}
      style={{ "--marquee-duration": `${duration}s` } as CSSProperties}
      className={cn(
        "group/marquee relative overflow-hidden",
        "mask-x-from-90% mask-x-to-100% motion-reduce:mask-none",
        className,
      )}
    >
      <div className="flex w-max animate-marquee group-focus-within/marquee:[animation-play-state:paused] group-hover/marquee:[animation-play-state:paused] motion-reduce:w-full motion-reduce:animate-none motion-reduce:flex-wrap motion-reduce:justify-center">
        <ul className={cn(track, "motion-reduce:flex-wrap motion-reduce:justify-center")}>
          {items}
        </ul>
        <ul className={cn(track, "motion-reduce:hidden")} aria-hidden inert>
          {items}
        </ul>
      </div>
    </div>
  );
}
