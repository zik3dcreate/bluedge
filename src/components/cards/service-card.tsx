import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";
import { uiCopy } from "@/content/ui";
import { cn } from "@/lib/utils";
import { cardInteractive, cardSurface, moreArrow, moreLink, stretchedLink } from "./card-styles";

type ServiceCardProps = {
  icon: LucideIcon;
  title: string;
  /** Clamped to 2 lines. */
  text: string;
  href: string;
  linkLabel?: string;
  headingLevel?: "h2" | "h3";
  className?: string;
};

export function ServiceCard({
  icon: Icon,
  title,
  text,
  href,
  linkLabel = uiCopy.learnMore,
  headingLevel: Heading = "h3",
  className,
}: ServiceCardProps) {
  return (
    <article
      data-tone="light"
      className={cn(cardSurface, cardInteractive, "p-6 sm:p-8", className)}
    >
      <span className="mb-5 flex size-12 items-center justify-center rounded-xl bg-ice-50 text-brand-600 transition-colors group-hover/card:bg-navy-700 group-hover/card:text-accent-400">
        <Icon aria-hidden className="size-6" strokeWidth={1.75} />
      </span>
      <Heading className="text-h3">
        <Link href={href} data-stretched className={stretchedLink}>
          {title}
        </Link>
      </Heading>
      <p className="mt-2 line-clamp-2 text-slate-600">{text}</p>
      <span aria-hidden className={moreLink}>
        {linkLabel} <ArrowRight className={moreArrow} />
      </span>
    </article>
  );
}
