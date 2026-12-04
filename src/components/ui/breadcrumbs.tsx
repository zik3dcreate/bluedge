import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { JsonLd } from "@/components/ui/json-ld";
import { uiCopy } from "@/content/ui";
import { breadcrumbJsonLd } from "@/lib/structured-data";
import { cn } from "@/lib/utils";

export type BreadcrumbItem = {
  label: string;
  /** Omit for the current page (last item). */
  href?: string;
};

type BreadcrumbsProps = {
  items: BreadcrumbItem[];
  /** Prepend a "Home" link (default true). */
  includeHome?: boolean;
  className?: string;
};

/**
 * Breadcrumb trail: nav landmark + ordered list, aria-current on the last
 * item. Also emits the matching BreadcrumbList JSON-LD.
 */
export function Breadcrumbs({ items, includeHome = true, className }: BreadcrumbsProps) {
  const all: BreadcrumbItem[] = includeHome ? [{ label: uiCopy.home, href: "/" }, ...items] : items;

  return (
    <nav aria-label={uiCopy.breadcrumb} className={className}>
      <JsonLd data={breadcrumbJsonLd(all)} />
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm">
        {all.map((item, i) => {
          const last = i === all.length - 1;
          return (
            <li key={`${item.label}-${i}`} className="flex items-center gap-1.5">
              {item.href && !last ? (
                <Link
                  href={item.href}
                  className="inline-flex min-h-11 min-w-11 items-center rounded-sm text-brand-600 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 on-dark:text-accent-400"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={last ? "page" : undefined}
                  className={cn("text-slate-600 on-dark:text-ice-50", last && "font-semibold")}
                >
                  {item.label}
                </span>
              )}
              {!last && (
                <ChevronRight aria-hidden className="size-3.5 text-slate-600 on-dark:text-ice-50" />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
