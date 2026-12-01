"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type FadeInProps = {
  children: ReactNode;
  /** Delay in ms, for staggering siblings. */
  delay?: number;
  as?: "div" | "li" | "section" | "article";
  className?: string;
};

/**
 * Subtle fade-up on scroll, once.
 * - Server HTML is fully visible (no JS = no hidden content).
 * - Only elements that start below the fold are hidden on mount, so
 *   content already on screen never flashes.
 * - Disabled under prefers-reduced-motion (motion-safe: classes only).
 */
export function FadeIn({ children, delay = 0, as: Tag = "div", className }: FadeInProps) {
  const ref = useRef<HTMLElement | null>(null);
  const [state, setState] = useState<"idle" | "hidden" | "shown">("idle");

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return; // already visible

    setState("hidden");
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setState("shown");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag
      ref={ref as never}
      data-fade={state}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      className={cn(
        "motion-safe:transition-[opacity,translate] motion-safe:duration-700 motion-safe:ease-out",
        "data-[fade=hidden]:translate-y-4 data-[fade=hidden]:opacity-0",
        className,
      )}
    >
      {children}
    </Tag>
  );
}
