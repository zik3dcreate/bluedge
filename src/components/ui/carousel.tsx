"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { uiCopy } from "@/content/ui";
import { cn } from "@/lib/utils";

type CarouselProps = {
  children: ReactNode;
  /** Accessible name, e.g. "Our services". */
  label: string;
  /**
   * Slide width classes. Default: 85% on mobile (peek of the next slide),
   * 2 per view on md, 3 per view on lg.
   */
  slideClassName?: string;
  /**
   * From this breakpoint up, stop being a carousel: slides wrap into a grid
   * (size them with slideClassName) and the dots/arrows are hidden.
   */
  staticFrom?: "md" | "lg";
  className?: string;
};

/* Static class strings so Tailwind can see them. */
const STATIC_TRACK = {
  md: "md:flex-wrap md:overflow-visible md:snap-none",
  lg: "lg:flex-wrap lg:overflow-visible lg:snap-none",
} as const;
const STATIC_CONTROLS = { md: "md:hidden", lg: "lg:hidden" } as const;

/**
 * Scroll-snap carousel: native swipe on touch, arrow buttons on md+,
 * dots on mobile. The track scrolls inside its own box, so it never
 * causes horizontal page overflow. Keyboard: the track is focusable
 * (arrow keys scroll it), buttons are real <button>s.
 */
export function Carousel({
  children,
  label,
  slideClassName = "basis-[85%] sm:basis-[60%] md:basis-[calc((100%-1.5rem)/2)] lg:basis-[calc((100%-3rem)/3)]",
  staticFrom,
  className,
}: CarouselProps) {
  const slides = Children.toArray(children);
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const update = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const { scrollLeft, scrollWidth, clientWidth } = track;
    setAtStart(scrollLeft <= 4);
    setAtEnd(scrollLeft + clientWidth >= scrollWidth - 4);
    // Active = slide whose left edge is closest to the track's left edge.
    const items = Array.from(track.children) as HTMLElement[];
    let best = 0;
    let bestDist = Infinity;
    items.forEach((item, i) => {
      const dist = Math.abs(item.offsetLeft - track.offsetLeft - scrollLeft);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    });
    setActive(best);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    update();
    track.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      track.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [update]);

  const behavior = (): ScrollBehavior =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

  const scrollToIndex = (i: number) => {
    const track = trackRef.current;
    const item = track?.children[i] as HTMLElement | undefined;
    if (!track || !item) return;
    track.scrollTo({ left: item.offsetLeft - track.offsetLeft, behavior: behavior() });
  };

  const page = (dir: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: dir * track.clientWidth * 0.9, behavior: behavior() });
  };

  const arrowBtn =
    "hidden size-12 items-center justify-center rounded-button border-2 border-navy-700 text-navy-700 transition-colors hover:bg-navy-700 hover:text-white disabled:pointer-events-none disabled:opacity-30 md:inline-flex focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 on-dark:border-white on-dark:text-white on-dark:hover:bg-white on-dark:hover:text-navy-700 on-dark:focus-visible:outline-white";

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      className={cn("min-w-0", className)}
    >
      {/* Scrollable track: focusable so keyboard users can scroll it with the arrow keys. */}
      <div
        ref={trackRef}
        tabIndex={0}
        role="group"
        aria-label={label}
        className={cn(
          "-mx-1 no-scrollbar flex snap-x snap-mandatory scroll-px-1 gap-4 overflow-x-auto overscroll-x-contain px-1 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 md:gap-6",
          staticFrom && STATIC_TRACK[staticFrom],
        )}
      >
        {slides.map((slide, i) => (
          <div
            key={i}
            role="group"
            aria-roledescription="slide"
            aria-label={uiCopy.slideOf(i + 1, slides.length)}
            className={cn("flex shrink-0 snap-start", slideClassName)}
          >
            {slide}
          </div>
        ))}
      </div>

      <div
        className={cn(
          "mt-6 flex items-center justify-between gap-4",
          staticFrom && STATIC_CONTROLS[staticFrom],
        )}
      >
        {/* Dots: mobile only */}
        {/* 44px hit areas touch and overhang the gutter by 12px, so up to 8 dots fit one row at 375px; the small visible dot still lines up with the content edge. */}
        <div className="-mx-3 flex flex-wrap md:hidden">
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={uiCopy.goToSlide(i + 1)}
              aria-current={i === active ? "true" : undefined}
              onClick={() => scrollToIndex(i)}
              className="group/dot flex size-11 items-center justify-center rounded-button focus-visible:outline-2 focus-visible:outline-brand-500"
            >
              <span
                className={cn(
                  "h-2 rounded-button bg-navy-700/25 transition-all on-dark:bg-white/40",
                  i === active ? "w-5 bg-navy-700 on-dark:bg-white" : "w-2",
                )}
              />
            </button>
          ))}
        </div>

        {/* Arrows: md and up */}
        <div className="ml-auto flex gap-3">
          <button
            type="button"
            onClick={() => page(-1)}
            disabled={atStart}
            aria-label={uiCopy.previous}
            className={arrowBtn}
          >
            <ChevronLeft aria-hidden className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => page(1)}
            disabled={atEnd}
            aria-label={uiCopy.next}
            className={arrowBtn}
          >
            <ChevronRight aria-hidden className="size-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
