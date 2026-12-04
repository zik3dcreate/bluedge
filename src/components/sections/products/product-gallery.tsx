"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type ProductGalleryProps = {
  /** Server-rendered images (ResponsiveImage), one per slide. */
  slides: ReactNode[];
  /** Server-rendered thumbnails, same order. */
  thumbs: ReactNode[];
  label: string;
  /** Accessible names for the thumbnail/dot buttons, same order (pre-formatted). */
  thumbLabels: string[];
};

/**
 * One scroll-snap track for every screen size: swipe on mobile (with dots),
 * thumbnail buttons on md+ that scroll the same track. No duplicated images.
 * Every slide and thumbnail has the same 4:3 frame (pass images with `fill`),
 * so mixed image ratios never leave gaps.
 */
export function ProductGallery({ slides, thumbs, label, thumbLabels }: ProductGalleryProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const onScroll = () => setActive(Math.round(track.scrollLeft / Math.max(track.clientWidth, 1)));
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => track.removeEventListener("scroll", onScroll);
  }, []);

  const go = (i: number) => {
    const track = trackRef.current;
    if (!track) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollTo({ left: i * track.clientWidth, behavior: smooth ? "smooth" : "auto" });
    setActive(i);
  };

  return (
    <div role="region" aria-roledescription="carousel" aria-label={label} className="min-w-0">
      <div
        ref={trackRef}
        tabIndex={0}
        className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-card shadow-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
      >
        {slides.map((slide, i) => (
          <div
            key={i}
            role="group"
            aria-roledescription="slide"
            aria-label={thumbLabels[i]}
            className="relative aspect-[4/3] w-full shrink-0 snap-center"
          >
            {slide}
          </div>
        ))}
      </div>

      {/* Dots (mobile) */}
      <div className="mt-4 flex justify-center gap-1 md:hidden">
        {slides.map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={thumbLabels[i]}
            aria-current={i === active ? "true" : undefined}
            onClick={() => go(i)}
            className="flex size-11 items-center justify-center rounded-button focus-visible:outline-2 focus-visible:outline-brand-500"
          >
            <span
              className={cn(
                "h-2 rounded-button transition-all motion-reduce:transition-none",
                i === active ? "w-5 bg-navy-700" : "w-2 bg-navy-700/25",
              )}
            />
          </button>
        ))}
      </div>

      {/* Thumbnails (md+) */}
      <div className="mt-4 hidden grid-cols-4 gap-3 md:grid">
        {thumbs.map((thumb, i) => (
          <button
            key={i}
            type="button"
            aria-label={thumbLabels[i]}
            aria-pressed={i === active}
            onClick={() => go(i)}
            className={cn(
              "relative aspect-[4/3] overflow-hidden rounded-input ring-2 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500",
              i === active ? "ring-brand-500" : "opacity-70 ring-transparent hover:opacity-100",
            )}
          >
            {thumb}
          </button>
        ))}
      </div>
    </div>
  );
}
