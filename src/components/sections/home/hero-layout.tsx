import type { ReactNode } from "react";
import { CircuitPattern } from "@/components/ui/circuit-pattern";
import { cn } from "@/lib/utils";

type HeroLayoutProps = {
  eyebrow: ReactNode;
  heading: ReactNode;
  subcopy: ReactNode;
  actions: ReactNode;
  /** Image(s) inside the rounded frame. */
  visual: ReactNode;
  statCard: ReactNode;
  /** Optional theme controls (rotating variant). */
  controls?: ReactNode;
  /** Props for the sub-copy wrapper (e.g. aria-live in the rotating variant). */
  subcopyLive?: "off" | "polite";
  className?: string;
};

/**
 * Homepage hero layout (no state; shared by the static and rotating hero).
 * Mobile: one column, text first, image (4:3 mobile crop) below, stat card
 * under the image (no text over photos). Desktop (lg+): 55% text / 45% visual.
 */
export function HeroLayout({
  eyebrow,
  heading,
  subcopy,
  actions,
  visual,
  statCard,
  controls,
  subcopyLive,
  className,
}: HeroLayoutProps) {
  return (
    <section
      data-tone="light"
      className={cn(
        "relative isolate overflow-hidden bg-white",
        // Header is fixed and transparent here: leave room for it.
        "pt-[calc(var(--header-h)+2.5rem)] pb-16 lg:pt-[calc(var(--header-h)+4rem)] lg:pb-24",
        className,
      )}
    >
      {/* Soft ice wash behind the visual side (desktop) */}
      <div
        aria-hidden
        className="absolute inset-y-0 right-0 -z-10 hidden w-[42%] rounded-bl-[6rem] bg-ice-50 lg:block"
      />

      <div className="container-site grid items-center gap-12 lg:grid-cols-[55fr_45fr] lg:gap-12 xl:gap-16">
        {/* Text */}
        <div className="flex min-w-0 flex-col gap-6">
          {eyebrow}
          {heading}
          <div aria-live={subcopyLive} className="max-w-xl">
            {subcopy}
          </div>
          {actions}
        </div>

        {/* Visual */}
        <div className="relative min-w-0">
          <CircuitPattern className="absolute -inset-6 -z-10 size-[calc(100%+3rem)] text-brand-500/25 lg:-inset-10 lg:size-[calc(100%+5rem)]" />
          <div className="relative overflow-hidden rounded-card shadow-card ring-1 ring-navy-700/10">
            {visual}
          </div>
          <div className="relative mt-4 lg:absolute lg:bottom-8 lg:-left-10 lg:mt-0">
            {statCard}
          </div>
          {controls && <div className="mt-6 flex justify-center lg:mt-8">{controls}</div>}
        </div>
      </div>
    </section>
  );
}
