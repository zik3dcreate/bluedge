"use client";

import { SlidersHorizontal, Search, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { SelectInput, inputClass } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { FilterChips } from "@/components/ui/filter-chips";
import { uiCopy } from "@/content/ui";
import { cn } from "@/lib/utils";

export type ExplorerItem = {
  slug: string;
  category: string;
  brand?: string;
  searchText: string;
};

type Option = { value: string; label: string };

type Copy = {
  label: string;
  categoryLabel: string;
  categoryAll: string;
  brandLabel: string;
  brandAll: string;
  searchLabel: string;
  searchPlaceholder: string;
  openSheet: string;
  sheetTitle: string;
  clear: string;
  /** Pre-formatted strings (functions can't cross the server/client boundary). */
  applyTemplate: string;
  resultsAll: string;
  resultsSome: string;
  emptyTitle: string;
  emptyText: string;
};

type ProductsExplorerProps = {
  items: ExplorerItem[];
  /** Server-rendered ProductCards, same order as items. */
  cards: ReactNode[];
  categories: Option[];
  brands: Option[];
  copy: Copy;
};

const fill = (tpl: string, vars: Record<string, number>) =>
  tpl.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ""));

/**
 * Category chips + brand dropdown + search over server-rendered product
 * cards. Filters live in the URL (?category=&brand=&q=) so views can be
 * shared; unknown values are ignored. Below md the chips and brand select
 * open in a bottom sheet.
 */
export function ProductsExplorer({
  items,
  cards,
  categories,
  brands,
  copy,
}: ProductsExplorerProps) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const validCategory = (v: string | null) =>
    v && categories.some((c) => c.value === v) ? v : "all";
  const validBrand = (v: string | null) => (v && brands.some((b) => b.value === v) ? v : "all");

  const category = validCategory(params.get("category"));
  const brand = validBrand(params.get("brand"));
  const urlQuery = params.get("q") ?? "";
  const [query, setQuery] = useState(urlQuery);
  const [sheetOpen, setSheetOpen] = useState(false);

  // Keep the search box in sync with back/forward navigation.
  useEffect(() => setQuery(urlQuery), [urlQuery]);

  const setParams = (next: { category?: string; brand?: string; q?: string }) => {
    const sp = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(next)) {
      if (!v || v === "all") sp.delete(k);
      else sp.set(k, v);
    }
    const qs = sp.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  // Debounce search → URL.
  useEffect(() => {
    if (query === urlQuery) return;
    const t = setTimeout(() => setParams({ q: query.trim() }), 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches = items.map(
    (i) =>
      (category === "all" || i.category === category) &&
      (brand === "all" || i.brand === brand) &&
      terms.every((t) => i.searchText.includes(t)),
  );
  const shown = matches.filter(Boolean).length;
  const activeCount = (category !== "all" ? 1 : 0) + (brand !== "all" ? 1 : 0);

  const categoryOptions = [
    { value: "all", label: copy.categoryAll, count: items.length },
    ...categories.map((c) => ({
      ...c,
      count: items.filter((i) => i.category === c.value).length,
    })),
  ];

  const clear = () => {
    setQuery("");
    setParams({ category: "all", brand: "all", q: "" });
  };

  const chips = (
    <FilterChips
      label={copy.categoryLabel}
      options={categoryOptions}
      value={category}
      onValueChange={(v) => setParams({ category: v })}
    />
  );

  const brandSelect = (id: string) => (
    <div className="flex min-w-48 flex-col gap-2">
      <label htmlFor={id} className="text-sm font-semibold text-navy-700">
        {copy.brandLabel}
      </label>
      <SelectInput id={id} value={brand} onChange={(e) => setParams({ brand: e.target.value })}>
        <option value="all">{copy.brandAll}</option>
        {brands.map((b) => (
          <option key={b.value} value={b.value}>
            {b.label}
          </option>
        ))}
      </SelectInput>
    </div>
  );

  return (
    <div className="flex flex-col gap-8">
      {/* Filter bar */}
      <div role="search" aria-label={copy.label} className="flex flex-col gap-4">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <label htmlFor="product-search" className="sr-only">
              {copy.searchLabel}
            </label>
            <Search
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-slate-600"
            />
            <input
              id="product-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={copy.searchPlaceholder}
              className={cn(inputClass, "h-12 pl-12")}
            />
          </div>

          {/* Mobile: bottom sheet with chips + brand */}
          <Dialog.Root open={sheetOpen} onOpenChange={setSheetOpen}>
            <Dialog.Trigger className="relative inline-flex h-12 shrink-0 items-center gap-2 rounded-button border-2 border-navy-700 px-4 text-sm font-semibold text-navy-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 md:hidden">
              <SlidersHorizontal aria-hidden className="size-4" />
              {copy.openSheet}
              {activeCount > 0 && (
                <span className="flex size-5 items-center justify-center rounded-button bg-navy-700 text-xs text-white">
                  {activeCount}
                </span>
              )}
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-900/60 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none md:hidden" />
              <Dialog.Content
                data-tone="light"
                aria-describedby={undefined}
                className="fixed inset-x-0 bottom-0 z-50 flex max-h-[85dvh] flex-col rounded-t-card bg-white shadow-card duration-300 data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom motion-reduce:animate-none md:hidden"
              >
                <div
                  className="mx-auto mt-3 h-1.5 w-12 rounded-button bg-navy-700/20"
                  aria-hidden
                />
                <div className="flex items-center justify-between px-5 pt-3 pb-2">
                  <Dialog.Title className="font-heading text-h3 text-navy-700">
                    {copy.sheetTitle}
                  </Dialog.Title>
                  <Dialog.Close
                    aria-label={uiCopy.close}
                    className="inline-flex size-11 items-center justify-center rounded-button text-navy-700 hover:bg-ice-50 focus-visible:outline-2 focus-visible:outline-brand-500"
                  >
                    <X aria-hidden className="size-5" />
                  </Dialog.Close>
                </div>
                <div className="flex flex-col gap-6 overflow-y-auto px-5 pb-4">
                  <div className="flex flex-col gap-2">
                    <p className="text-sm font-semibold text-navy-700">{copy.categoryLabel}</p>
                    {chips}
                  </div>
                  {brandSelect("brand-sheet")}
                </div>
                <div className="flex gap-3 border-t px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                  <Button variant="secondary" onClick={clear} className="flex-1">
                    {copy.clear}
                  </Button>
                  <Dialog.Close asChild>
                    <Button className="flex-1">{fill(copy.applyTemplate, { n: shown })}</Button>
                  </Dialog.Close>
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>

        {/* Desktop/tablet: inline chips + brand */}
        <div className="hidden items-end justify-between gap-6 md:flex">
          <div className="flex min-w-0 flex-col gap-2">
            <p className="text-sm font-semibold text-navy-700">{copy.categoryLabel}</p>
            {chips}
          </div>
          {brandSelect("brand-inline")}
        </div>
      </div>

      {/* Result count + clear */}
      <div className="flex items-center justify-between gap-4">
        <p role="status" aria-live="polite" className="text-sm text-slate-600">
          {fill(shown === items.length ? copy.resultsAll : copy.resultsSome, {
            shown,
            total: items.length,
          })}
        </p>
        {(activeCount > 0 || query) && (
          <button
            type="button"
            onClick={clear}
            className="rounded-sm text-sm font-semibold text-brand-600 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            {copy.clear}
          </button>
        )}
      </div>

      {/* Grid: all cards stay in the DOM; non-matching ones are hidden */}
      <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {cards.map((card, i) => (
          <li key={items[i]?.slug ?? i} hidden={!matches[i]}>
            {card}
          </li>
        ))}
      </ul>

      {shown === 0 && (
        <div className="rounded-card border border-dashed border-navy-700/30 bg-white p-8 text-center">
          <p className="font-heading text-h3 text-navy-700">{copy.emptyTitle}</p>
          <p className="mx-auto mt-2 max-w-xl text-slate-600">{copy.emptyText}</p>
          <Button variant="secondary" onClick={clear} className="mt-6">
            {copy.clear}
          </Button>
        </div>
      )}
    </div>
  );
}
