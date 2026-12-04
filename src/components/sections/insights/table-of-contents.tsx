import { ChevronDown } from "lucide-react";
import type { TocItem } from "@/lib/insights";
import { cn } from "@/lib/utils";

function TocList({ items }: { items: TocItem[] }) {
  return (
    <ol className="flex flex-col text-sm">
      {items.map((i) => (
        <li key={i.id} className={cn(i.level === 3 && "pl-4")}>
          <a
            href={`#${i.id}`}
            className="flex min-h-11 items-center rounded-sm py-1 text-slate-600 hover:text-brand-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            {i.text}
          </a>
        </li>
      ))}
    </ol>
  );
}

/** Desktop: sticky sidebar. Server component (pure anchors). */
export function TocSidebar({ items, title }: { items: TocItem[]; title: string }) {
  if (!items.length) return null;
  return (
    <nav aria-label={title} className="sticky top-[calc(var(--header-h)+2rem)]">
      <p className="mb-4 eyebrow text-brand-600">{title}</p>
      <TocList items={items} />
    </nav>
  );
}

/** Mobile: collapsed by default (native <details>, works without JavaScript). */
export function TocCollapsible({ items, title }: { items: TocItem[]; title: string }) {
  if (!items.length) return null;
  return (
    <details className="group/toc rounded-card border bg-ice-50">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-5 font-semibold text-navy-700 focus-visible:outline-2 focus-visible:outline-brand-500 [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown
          aria-hidden
          className="size-5 transition-transform group-open/toc:rotate-180 motion-reduce:transition-none"
        />
      </summary>
      <nav aria-label={title} className="px-5 pb-5">
        <TocList items={items} />
      </nav>
    </details>
  );
}
