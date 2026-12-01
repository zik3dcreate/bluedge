import type { ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const badgeVariants = cva(
  "inline-flex w-fit items-center gap-1 rounded-button font-semibold whitespace-nowrap",
  {
    variants: {
      variant: {
        /** Default: ice chip with navy text. */
        neutral: "bg-ice-50 text-navy-700 ring-1 ring-border",
        /** Solid navy, e.g. case-study stat badges over images. */
        navy: "bg-navy-700 text-white",
        /** Accent fill with navy-900 text (7.51:1). */
        accent: "bg-accent-400 text-navy-900",
        outline: "text-navy-700 ring-1 ring-navy-700 on-dark:text-white on-dark:ring-white/60",
      },
      size: {
        sm: "px-2.5 py-0.5 text-xs",
        md: "px-3 py-1 text-sm",
      },
    },
    defaultVariants: { variant: "neutral", size: "sm" },
  },
);

type BadgeProps = VariantProps<typeof badgeVariants> & {
  children: ReactNode;
  className?: string;
};

export function Badge({ children, variant, size, className }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant, size }), className)}>{children}</span>;
}
