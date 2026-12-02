import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";
import { ResponsiveImage } from "@/components/ui/responsive-image";
import type { ImageSlotId } from "@/config/images";
import { uiCopy } from "@/content/ui";
import { cn } from "@/lib/utils";
import { cardInteractive, cardSurface, moreArrow, moreLink, stretchedLink } from "./card-styles";

type IndustryCardProps = {
  icon: LucideIcon;
  name: string;
  text: string;
  href: string;
  /** Optional photo on top. */
  image?: ImageSlotId;
  linkLabel?: string;
  headingLevel?: "h2" | "h3";
  className?: string;
};

export function IndustryCard({
  icon: Icon,
  name,
  text,
  href,
  image,
  linkLabel = uiCopy.explore,
  headingLevel: Heading = "h3",
  className,
}: IndustryCardProps) {
  return (
    <article data-tone="light" className={cn(cardSurface, cardInteractive, className)}>
      {image && <ResponsiveImage slot={image} usage="card" />}
      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <span
          className={cn(
            "relative z-10 mb-4 flex size-11 items-center justify-center rounded-xl bg-navy-700 text-accent-400",
            image && "-mt-12 ring-4 ring-white",
          )}
        >
          <Icon aria-hidden className="size-5" strokeWidth={1.75} />
        </span>
        <Heading className="text-h3">
          <Link href={href} data-stretched className={stretchedLink}>
            {name}
          </Link>
        </Heading>
        <p className="mt-2 text-slate-600">{text}</p>
        <span aria-hidden className={moreLink}>
          {linkLabel} <ArrowRight className={moreArrow} />
        </span>
      </div>
    </article>
  );
}
