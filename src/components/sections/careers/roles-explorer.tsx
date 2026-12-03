"use client";

import { useState, type ReactNode } from "react";
import { FilterChips } from "@/components/ui/filter-chips";

type RolesExplorerProps = {
  departments: string[];
  /** Department of each card, same order as cards. */
  itemDepartments: string[];
  cards: ReactNode[];
  copy: {
    filterLabel: string;
    all: string;
    resultsAll: string;
    resultsSome: string;
    empty: string;
  };
};

const fill = (tpl: string, v: Record<string, number>) =>
  tpl.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ""));

/** Department filter chips over server-rendered job cards. */
export function RolesExplorer({ departments, itemDepartments, cards, copy }: RolesExplorerProps) {
  const [department, setDepartment] = useState("all");
  const total = cards.length;
  const visible = itemDepartments.map((d) => department === "all" || d === department);
  const shown = visible.filter(Boolean).length;

  return (
    <div className="flex flex-col gap-6">
      <FilterChips
        label={copy.filterLabel}
        value={department}
        onValueChange={setDepartment}
        options={[
          { value: "all", label: copy.all, count: total },
          ...departments.map((d) => ({
            value: d,
            label: d,
            count: itemDepartments.filter((x) => x === d).length,
          })),
        ]}
      />
      <p role="status" aria-live="polite" className="text-sm text-slate-600">
        {fill(shown === total ? copy.resultsAll : copy.resultsSome, { shown, total })}
      </p>
      <ul className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {cards.map((card, i) => (
          <li key={i} hidden={!visible[i]}>
            {card}
          </li>
        ))}
      </ul>
      {shown === 0 && (
        <p className="rounded-card border border-dashed border-navy-700/30 bg-white p-8 text-center text-slate-600">
          {copy.empty}
        </p>
      )}
    </div>
  );
}
