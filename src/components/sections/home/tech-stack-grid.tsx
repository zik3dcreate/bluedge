"use client";

import { useState } from "react";
import { LogoTile } from "@/components/cards/logo-tile";
import { FilterChips, type FilterOption } from "@/components/ui/filter-chips";

export type TechItem = {
  key: string;
  name: string;
  logo: string;
  categories: string[];
};

type TechStackGridProps = {
  items: TechItem[];
  filters: FilterOption[];
  filterLabel: string;
};

/** Logo grid filtered by category chips ("all" shows everything). */
export function TechStackGrid({ items, filters, filterLabel }: TechStackGridProps) {
  const [filter, setFilter] = useState(filters[0]?.value ?? "all");
  const visible = filter === "all" ? items : items.filter((i) => i.categories.includes(filter));
  const options = filters.map((f) => ({
    ...f,
    count:
      f.value === "all" ? items.length : items.filter((i) => i.categories.includes(f.value)).length,
  }));

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <FilterChips label={filterLabel} options={options} value={filter} onValueChange={setFilter} />
      <ul
        aria-live="polite"
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4"
      >
        {visible.map((item) => (
          <li key={item.key}>
            <LogoTile partner={item} greyscale loading="eager" className="md:h-20" />
          </li>
        ))}
      </ul>
    </div>
  );
}
