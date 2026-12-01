"use client";

import { useState } from "react";
import { chipClass } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

export type FilterOption = {
  value: string;
  label: string;
  count?: number;
};

type FilterChipsProps = {
  options: FilterOption[];
  /** Controlled value. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Accessible name for the group, e.g. "Filter case studies by industry". */
  label: string;
  className?: string;
};

/**
 * Single-select filter chips (e.g. "All / Network / Security").
 * Toggle buttons with aria-pressed inside a labelled group; wraps on
 * small screens. Use controlled (`value` + `onValueChange`) to filter a list.
 */
export function FilterChips({
  options,
  value,
  defaultValue,
  onValueChange,
  label,
  className,
}: FilterChipsProps) {
  const [internal, setInternal] = useState(defaultValue ?? options[0]?.value);
  const current = value ?? internal;

  return (
    <div role="group" aria-label={label} className={cn("flex flex-wrap gap-2", className)}>
      {options.map((opt) => {
        const selected = opt.value === current;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={selected}
            onClick={() => {
              setInternal(opt.value);
              onValueChange?.(opt.value);
            }}
            className={cn(chipClass, selected && "border-navy-700 bg-navy-700 text-white")}
          >
            {opt.label}
            {opt.count !== undefined && (
              <span
                className={cn(
                  "rounded-button px-1.5 text-xs",
                  selected ? "bg-white/20 text-white" : "bg-ice-50 text-slate-600",
                )}
              >
                {opt.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
