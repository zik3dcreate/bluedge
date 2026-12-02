"use client";

import { ChevronDown } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type FooterColumnProps = {
  title: string;
  children: ReactNode;
  /** Collapse into an accordion below 768px. */
  collapsible?: boolean;
  className?: string;
};

const headingClass = "font-sans text-sm font-semibold tracking-[0.12em] text-white uppercase";

/**
 * Footer link column. With `collapsible`, the heading becomes a disclosure
 * button on mobile (aria-expanded/controls); from md up the list is always
 * shown and the heading is plain text. Content is in the server HTML, so
 * links stay crawlable.
 */
export function FooterColumn({
  title,
  children,
  collapsible = false,
  className,
}: FooterColumnProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  if (!collapsible) {
    return (
      <div className={className}>
        <h2 className={cn(headingClass, "mb-5")}>{title}</h2>
        {children}
      </div>
    );
  }

  return (
    <div className={cn("border-b border-white/15 md:border-0", className)}>
      <h2 className={headingClass}>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((o) => !o)}
          className="flex min-h-12 w-full items-center justify-between rounded-input text-left uppercase focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:hidden"
        >
          {title}
          <ChevronDown
            aria-hidden
            className={cn(
              "size-5 transition-transform motion-reduce:transition-none",
              open && "rotate-180",
            )}
          />
        </button>
        <span className="hidden md:mb-5 md:block">{title}</span>
      </h2>
      <div
        id={panelId}
        data-open={open}
        className="hidden pb-5 data-[open=true]:block md:block md:pb-0"
      >
        {children}
      </div>
    </div>
  );
}
