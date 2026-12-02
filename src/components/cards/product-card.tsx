import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ResponsiveImage } from "@/components/ui/responsive-image";
import type { ImageSlotId } from "@/config/images";
import { partners } from "@/config/partners";
import { uiCopy } from "@/content/ui";
import { cn } from "@/lib/utils";
import { cardInteractive, cardSurface, stretchedLink } from "./card-styles";

type ProductCardProps = {
  image: ImageSlotId;
  /** Partner slug from src/config/partners.ts; shows that brand's logo. Optional (e.g. cabling). */
  brand?: string;
  name: string;
  /** One-line description. */
  text: string;
  /** Product detail page. Use productHref(slug) from src/lib/products.ts. */
  href?: string;
  /** Where "Request quote" goes. Use productQuoteHref(slug). */
  quoteHref: string;
  quoteLabel?: string;
  headingLevel?: "h2" | "h3";
  className?: string;
};

/**
 * Product card. With `href`, the whole card links to the product page
 * (stretched link); the "Request quote" button stays separately clickable.
 */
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
  const partner = brand ? partners.find((p) => p.slug === brand) : undefined;
  return (
    <article data-tone="light" className={cn(cardSurface, href && cardInteractive, className)}>
      <ResponsiveImage slot={image} usage="card" />
      <div className="flex flex-1 flex-col gap-3 p-6">
        <div className="flex h-6 items-center">
          {partner && (
            <Image
              src={partner.logo}
              alt={uiCopy.logoAlt(partner.name)}
              width={160}
              height={40}
              unoptimized
              className="h-6 w-auto"
            />
          )}
        </div>
        <Heading className="text-h3">
          {href ? (
            <Link href={href} data-stretched className={cn(stretchedLink, "hover:text-brand-600")}>
              {name}
            </Link>
          ) : (
            name
          )}
        </Heading>
        <p className="line-clamp-2 text-slate-600">{text}</p>
        {/* z-20 keeps the button above the stretched link's overlay */}
        <Button
          href={quoteHref}
          variant="secondary"
          size="sm"
          arrow
          className="relative z-20 mt-auto self-start"
        >
          {quoteLabel}
          <span className="sr-only">: {name}</span>
        </Button>
      </div>
    </article>
  );
}
