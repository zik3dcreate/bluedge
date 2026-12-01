import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ResponsiveImage } from "@/components/ui/responsive-image";
import type { ImageSlotId } from "@/config/images";
import { uiCopy } from "@/content/ui";
import { cn } from "@/lib/utils";
import { cardInteractive, cardSurface, moreArrow, moreLink, stretchedLink } from "./card-styles";

type CaseStudyCardProps = {
  image: ImageSlotId;
  /** Headline result, e.g. { value: "99.98%", label: "uptime" }. */
  stat: { value: string; label: string };
  title: string;
  excerpt: string;
  href: string;
  /** Small tag above the title, e.g. the industry. */
  tag?: string;
  linkLabel?: string;
  headingLevel?: "h2" | "h3";
  className?: string;
};

/** Stat-led case study card: image, stat badge, title, excerpt, link. */
export function CaseStudyCard({
  image,
  stat,
  title,
  excerpt,
  href,
  tag,
  linkLabel = uiCopy.readCaseStudy,
  headingLevel: Heading = "h3",
  className,
}: CaseStudyCardProps) {
  return (
    <article data-tone="light" className={cn(cardSurface, cardInteractive, className)}>
      <div className="relative">
        <ResponsiveImage
          slot={image}
          usage="card"
          className="transition-transform duration-500 group-hover/card:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover/card:scale-100"
        />
        <Badge variant="navy" size="md" className="absolute bottom-4 left-4 gap-1.5 shadow-card">
          <span className="font-heading font-extrabold">{stat.value}</span>
          <span className="font-medium text-ice-50">{stat.label}</span>
        </Badge>
      </div>
      <div className="flex flex-1 flex-col p-6 sm:p-7">
        {tag && <p className="mb-2 eyebrow text-brand-600">{tag}</p>}
        <Heading className="text-h3">
          <Link href={href} data-stretched className={stretchedLink}>
            {title}
          </Link>
        </Heading>
        <p className="mt-2 line-clamp-3 text-slate-600">{excerpt}</p>
        <span aria-hidden className={moreLink}>
          {linkLabel} <ArrowRight className={moreArrow} />
        </span>
      </div>
    </article>
  );
}
