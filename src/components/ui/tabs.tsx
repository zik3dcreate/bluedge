"use client";

import { Tabs as TabsPrimitive } from "radix-ui";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type TabItem = {
  value: string;
  label: ReactNode;
  content: ReactNode;
};

type TabsProps = {
  items: TabItem[];
  defaultValue?: string;
  /** Accessible name for the tab list. */
  label: string;
  className?: string;
};

/**
 * Tabs (Radix): roving focus with Left/Right/Home/End, aria-selected and
 * tab/tabpanel wiring. The tab list scrolls horizontally inside itself on
 * narrow screens instead of overflowing the page.
 */
export function Tabs({ items, defaultValue, label, className }: TabsProps) {
  return (
    <TabsPrimitive.Root
      defaultValue={defaultValue ?? items[0]?.value}
      className={cn("min-w-0", className)}
    >
      <TabsPrimitive.List
        aria-label={label}
        className="-mx-1 no-scrollbar flex gap-2 overflow-x-auto px-1 py-1"
      >
        {items.map((item) => (
          <TabsPrimitive.Trigger
            key={item.value}
            value={item.value}
            className={cn(
              chipClass,
              "data-[state=active]:border-navy-700 data-[state=active]:bg-navy-700 data-[state=active]:text-white",
            )}
          >
            {item.label}
          </TabsPrimitive.Trigger>
        ))}
      </TabsPrimitive.List>
      {items.map((item) => (
        <TabsPrimitive.Content
          key={item.value}
          value={item.value}
          className="mt-6 rounded-input focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-500"
        >
          {item.content}
        </TabsPrimitive.Content>
      ))}
    </TabsPrimitive.Root>
  );
}

/** Shared chip look for tabs and filter chips. */
export const chipClass =
  "inline-flex h-11 shrink-0 items-center gap-2 rounded-button border border-input bg-white px-4 text-sm font-semibold whitespace-nowrap text-navy-700 transition-colors hover:border-navy-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500";
