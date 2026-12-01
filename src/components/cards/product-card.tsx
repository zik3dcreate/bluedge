import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ResponsiveImage } from "@/components/ui/responsive-image";
import type { ImageSlotId } from "@/config/images";
import { partners } from "@/config/partners";
import { uiCopy } from "@/content/ui";
import { cn } from "@/lib/utils";
import { cardSurface } from "./card-styles";

type ProductCardProps = {
  image: ImageSlotId;
  /** Partner slug from src/config/partners.ts; shows that brand's logo. */
  brand: string;
  name: string;
  /** One-line description. */
  text: string;
  /** Product detail page (optional). */
  href?: string;
  /** Where "Request quote" goes, e.g. "/contact?product=…". */
  quoteHref: string;
  quoteLabel?: string;
  headingLevel?: "h2" | "h3";
  className?: string;
};

export function ProductCard({
  image,
  brand,
  name,
  text,
  href,
  quoteHref,
  quoteLabel = uiCopy.requestQuote,
  headingLevel: Heading = "h3",
  className,
}: ProductCardProps) {
  const partner = partners.find((p) => p.slug === brand);
  return (
    <article data-tone="light" className={cn(cardSurface, className)}>
      <ResponsiveImage slot={image} usage="card" />
      <div className="flex flex-1 flex-col gap-3 p-6">
        {partner && (
          <Image
            src={partner.logo}
            alt={uiCopy.logoAlt(partner.name)}
            width={160}
            height={40}
            unoptimized
            className="h-6 w-auto self-start"
          />
        )}
        <Heading className="text-h3">
          {href ? (
            <Link
              href={href}
              className="rounded-sm hover:text-brand-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
            >
              {name}
            </Link>
          ) : (
            name
          )}
        </Heading>
        <p className="line-clamp-2 text-slate-600">{text}</p>
        <Button href={quoteHref} variant="secondary" size="sm" arrow className="mt-auto self-start">
          {quoteLabel}
          <span className="sr-only">: {name}</span>
        </Button>
      </div>
    </article>
  );
}
