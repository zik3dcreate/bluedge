import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type EyebrowProps = {
  children: ReactNode;
  variant?: "plain" | "pill";
  as?: "p" | "span" | "div";
  className?: string;
};

/**
 * Small uppercase label above headings. brand-600 on light surfaces,
 * accent-400 on dark (accent-400 fails contrast on white/ice).
 */
export function Eyebrow({ children, variant = "plain", as: Tag = "p", className }: EyebrowProps) {
  return (
    <Tag
      className={cn(
        "eyebrow text-brand-600 on-dark:text-accent-400",
        variant === "pill" &&
          "inline-flex w-fit items-center rounded-button bg-ice-50 px-3 py-1 ring-1 ring-border on-dark:bg-white/10 on-dark:ring-white/20",
        className,
      )}
    >
      {children}
    </Tag>
  );
}
