import { useId } from "react";
import { cn } from "@/lib/utils";

type CircuitPatternProps = {
  className?: string;
  /** Tile size in px. */
  size?: number;
};

/**
 * Decorative circuit-trace pattern inspired by the chip in the Bluedge logo.
 * Inline SVG (not an image slot): colour comes from `currentColor`, so set it
 * with a text-* token and control strength with opacity.
 */
export function CircuitPattern({ className, size = 120 }: CircuitPatternProps) {
  const id = `circuit-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const s = size / 160; // tile drawn on a 160 grid
  return (
    <svg aria-hidden focusable="false" className={cn("pointer-events-none", className)}>
      <defs>
        <pattern id={id} width={size} height={size} patternUnits="userSpaceOnUse">
          <g
            transform={`scale(${s})`}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M0 24H40l16 16h40" />
            <path d="M0 120h24l16-16V72h24" />
            <path d="M120 0v32l16 16h24" />
            <path d="M160 136h-32l-16-16V96" />
            <path d="M80 160v-24l16-16" />
            <rect x="64" y="56" width="32" height="32" rx="4" />
            <path d="M70 56v-8M80 56v-8M90 56v-8M70 88v8M80 88v8M90 88v8" />
          </g>
          <g transform={`scale(${s})`} fill="currentColor">
            <circle cx="96" cy="40" r="3" />
            <circle cx="64" cy="72" r="2.5" />
            <circle cx="112" cy="96" r="3" />
            <circle cx="96" cy="120" r="2.5" />
            <circle cx="136" cy="48" r="2.5" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
