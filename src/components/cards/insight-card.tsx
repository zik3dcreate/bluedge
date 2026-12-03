import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ResponsiveImage } from "@/components/ui/responsive-image";
import type { InsightItem } from "@/lib/insights";
import { formatDate } from "@/lib/insights";
import { cn } from "@/lib/utils";
import { cardInteractive, cardSurface, moreArrow, moreLink, stretchedLink } from "./card-styles";

type InsightCardProps = {
  item: InsightItem;
  minRead: string;
  readMore: string;
  headingLevel?: "h2" | "h3";
  /** Large horizontal layout for the featured item. */
  featured?: boolean;
  featuredLabel?: string;
  className?: string;
};

/** Blog / case study / whitepaper / news card: image, category, date, read time. */
export function InsightCard({
  item,
  minRead,
  readMore,
  headingLevel: Heading = "h3",
  featured = false,
  featuredLabel,
  className,
}: InsightCardProps) {
  return (
    <article
      data-tone="light"
      className={cn(cardSurface, cardInteractive, featured && "lg:grid lg:grid-cols-2", className)}
    >
      <ResponsiveImage
        slot={item.image}
        usage={featured ? "half" : "card"}
        className={featured ? "lg:h-full lg:min-h-80" : undefined}
      />
      <div
        className={cn("flex flex-1 flex-col gap-3 p-6", featured && "lg:justify-center lg:p-10")}
      >
        <div className="flex flex-wrap items-center gap-2">
          {featured && featuredLabel && <Badge variant="accent">{featuredLabel}</Badge>}
          <Badge>{item.categoryLabel}</Badge>
        </div>
        <Heading className={featured ? "text-h2" : "text-h3"}>
          <Link
            href={item.href}
            data-stretched
            className={cn(stretchedLink, "hover:text-brand-600")}
          >
            {item.title}
          </Link>
        </Heading>
        <p className={cn("text-slate-600", featured ? "text-lead" : "line-clamp-3")}>
          {item.excerpt}
        </p>
        <p className="flex items-center gap-3 text-sm text-slate-600">
          <time dateTime={item.date}>{formatDate(item.date)}</time>
          <span aria-hidden>·</span>
          <span className="inline-flex items-center gap-1">
            <Clock aria-hidden className="size-3.5" />
            {minRead}
          </span>
        </p>
        <span aria-hidden className={moreLink}>
          {readMore} <ArrowRight className={moreArrow} />
        </span>
      </div>
    </article>
  );
}
