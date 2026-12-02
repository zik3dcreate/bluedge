"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Eyebrow } from "@/components/ui/eyebrow";
import { cn } from "@/lib/utils";
import { HeroLayout } from "./hero-layout";

const INTERVAL_MS = 6000;

type ThemeCopy = {
  id: string;
  eyebrow: string;
  subcopy: string;
  /** Accessible name for this theme's dot, e.g. "Show Cloud". */
  dotLabel: string;
};

type HeroThemesProps = {
  themes: ThemeCopy[];
  /** One image per theme, rendered on the server. First sets the frame size. */
  images: ReactNode[];
  heading: ReactNode;
  actions: ReactNode;
  statCard: ReactNode;
  subcopyClassName: string;
  controls: {
    label: string;
    pause: string;
    play: string;
  };
};

/**
 * Rotating hero variant: swaps eyebrow, sub-copy and image every 6s.
 * - Pauses on hover and keyboard focus; explicit pause/play button
 *   (WCAG 2.2.2) and dots to pick a theme.
 * - No auto-rotation under prefers-reduced-motion (dots still work).
 */
export function HeroThemes({
  themes,
  images,
  heading,
  actions,
  statCard,
  subcopyClassName,
  controls,
}: HeroThemesProps) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false); // user toggle
  const [hovering, setHovering] = useState(false); // hover / focus-within
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const running = !paused && !hovering && !reduced;

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % themes.length), INTERVAL_MS);
    return () => clearInterval(t);
  }, [running, themes.length]);

  const theme = themes[index]!;
  const fade = "transition-opacity duration-700 motion-reduce:transition-none";

  return (
    <div
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovering(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHovering(false)}
      onFocus={() => setHovering(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHovering(false);
      }}
    >
      <HeroLayout
        eyebrow={
          <Eyebrow variant="pill" key={`e-${theme.id}`}>
            {theme.eyebrow}
          </Eyebrow>
        }
        heading={heading}
        subcopy={<p className={subcopyClassName}>{theme.subcopy}</p>}
        subcopyLive={running ? "off" : "polite"}
        actions={actions}
        visual={
          <div className="relative">
            {images.map((img, i) => (
              <div
                key={themes[i]?.id ?? i}
                aria-hidden={i !== index}
                className={cn(
                  fade,
                  i > 0 && "absolute inset-0",
                  i === index ? "opacity-100" : "opacity-0",
                )}
              >
                {img}
              </div>
            ))}
          </div>
        }
        statCard={statCard}
        controls={
          <div role="group" aria-label={controls.label} className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? controls.play : controls.pause}
              className="flex size-10 items-center justify-center rounded-button border border-input bg-white text-navy-700 hover:border-navy-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
            >
              {paused ? (
                <Play aria-hidden className="size-4" />
              ) : (
                <Pause aria-hidden className="size-4" />
              )}
            </button>
            {themes.map((t, i) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={t.dotLabel}
                aria-current={i === index ? "true" : undefined}
                className="flex size-10 items-center justify-center rounded-button focus-visible:outline-2 focus-visible:outline-brand-500"
              >
                <span
                  className={cn(
                    "h-2 rounded-button transition-all motion-reduce:transition-none",
                    i === index ? "w-6 bg-navy-700" : "w-2 bg-navy-700/25",
                  )}
                />
              </button>
            ))}
          </div>
        }
      />
    </div>
  );
}
