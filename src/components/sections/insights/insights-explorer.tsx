"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { FilterChips } from "@/components/ui/filter-chips";
import { cn } from "@/lib/utils";

type ExplorerItem = { key: string; category: string };

type Copy = {
  filterLabel: string;
  allLabel: string;
  resultsAll: string;
  resultsSome: string;
  empty: string;
  paginationLabel: string;
  previous: string;
  next: string;
  page: string;
};

type InsightsExplorerProps = {
  items: ExplorerItem[];
  /** Server-rendered cards, same order as items. */
  cards: ReactNode[];
  /** Featured hero (server-rendered), shown on "All", page 1 only. */
  featured: ReactNode;
  featuredKey?: string;
  categories: { value: string; label: string }[];
  pageSize: number;
  copy: Copy;
};

const fill = (tpl: string, vars: Record<string, number>) =>
  tpl.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ""));

/**
 * Category chips + pagination for /insights, synced to ?category=&page=.
 * The featured item is shown in the hero on "All", page 1, and is left out
 * of that grid, so every item appears exactly once on screen.
 */
export function InsightsExplorer({
  items,
  cards,
  featured,
  featuredKey,
  categories,
  pageSize,
  copy,
}: InsightsExplorerProps) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const categoryParam = params.get("category");
  const category = categories.some((c) => c.value === categoryParam) ? categoryParam! : "all";
  const showFeatured = category === "all" && featuredKey !== undefined;

  // Indices of items in the current filter (featured excluded when it's in the hero).
  const filtered = items
    .map((it, i) => ({ it, i }))
    .filter(({ it }) => category === "all" || it.category === category)
    .filter(({ it }) => !(showFeatured && it.key === featuredKey));

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageParam = Number(params.get("page") ?? "1");
  const page =
    Number.isInteger(pageParam) && pageParam >= 1 && pageParam <= pageCount ? pageParam : 1;
  const visible = new Set(filtered.slice((page - 1) * pageSize, page * pageSize).map(({ i }) => i));
  const heroVisible = showFeatured && page === 1;
  const total = items.length;
  const shown = filtered.length + (showFeatured ? 1 : 0);

  const go = (next: { category?: string; page?: number }) => {
    const sp = new URLSearchParams(params.toString());
    if (next.category !== undefined) {
      if (next.category === "all") sp.delete("category");
      else sp.set("category", next.category);
      sp.delete("page");
    }
    if (next.page !== undefined) {
      if (next.page <= 1) sp.delete("page");
      else sp.set("page", String(next.page));
    }
    const qs = sp.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    if (next.page !== undefined) {
      document.getElementById("insights-results")?.scrollIntoView({ block: "start" });
    }
  };

  const options = [
    { value: "all", label: copy.allLabel, count: total },
    ...categories.map((c) => ({
      ...c,
      count: items.filter((i) => i.category === c.value).length,
    })),
  ];

  const pageBtn =
    "inline-flex size-11 items-center justify-center rounded-button border border-input bg-white text-sm font-semibold text-navy-700 transition-colors hover:border-navy-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 disabled:pointer-events-none disabled:opacity-40";

  return (
    <div className="flex flex-col gap-10">
      <FilterChips
        label={copy.filterLabel}
        options={options}
        value={category}
        onValueChange={(v) => go({ category: v })}
      />

      {heroVisible && <div>{featured}</div>}

      <div id="insights-results" className="flex scroll-mt-(--header-h) flex-col gap-6">
        <p role="status" aria-live="polite" className="text-sm text-slate-600">
          {fill(shown === total ? copy.resultsAll : copy.resultsSome, { shown, total })}
        </p>

        <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {cards.map((card, i) => (
            <li key={items[i]?.key ?? i} hidden={!visible.has(i)}>
              {card}
            </li>
          ))}
        </ul>

        {filtered.length === 0 && !heroVisible && (
          <p className="rounded-card border border-dashed border-navy-700/30 bg-white p-8 text-center text-slate-600">
            {copy.empty}
          </p>
        )}

        {pageCount > 1 && (
          <nav
            aria-label={copy.paginationLabel}
            className="flex items-center justify-center gap-2 pt-4"
          >
            <button
              type="button"
              onClick={() => go({ page: page - 1 })}
              disabled={page === 1}
              aria-label={copy.previous}
              className={pageBtn}
            >
              <ChevronLeft aria-hidden className="size-5" />
            </button>
            {Array.from({ length: pageCount }, (_, k) => k + 1).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => go({ page: n })}
                aria-label={fill(copy.page, { n })}
                aria-current={n === page ? "page" : undefined}
                className={cn(
                  pageBtn,
                  n === page && "border-navy-700 bg-navy-700 text-white hover:bg-navy-700",
                )}
              >
                {n}
              </button>
            ))}
            <button
              type="button"
              onClick={() => go({ page: page + 1 })}
              disabled={page === pageCount}
              aria-label={copy.next}
              className={pageBtn}
            >
              <ChevronRight aria-hidden className="size-5" />
            </button>
          </nav>
        )}
      </div>
    </div>
  );
}
