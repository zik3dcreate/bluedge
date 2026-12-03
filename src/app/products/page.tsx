import type { Metadata } from "next";
import { Suspense } from "react";
import { BadgeCheck, Layers, Wrench } from "lucide-react";
import { FeatureCard } from "@/components/cards/feature-card";
import { ProductCard } from "@/components/cards/product-card";
import { CtaPanel } from "@/components/sections/home/cta-panel";
import { ProductsExplorer } from "@/components/sections/products/products-explorer";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { FadeIn } from "@/components/ui/fade-in";
import { ResponsiveImage } from "@/components/ui/responsive-image";
import { Section } from "@/components/ui/section";
import { SectionHeading, TwoTone } from "@/components/ui/section-heading";
import { siteConfig } from "@/config/site";
import { productsHub as c } from "@/content/products-page";
import { getImageSlot, getPartners, getProductCategories, getProducts } from "@/lib/content";
import { buildProductCards } from "@/lib/products";

export async function generateMetadata(): Promise<Metadata> {
  const heroImg = (await getImageSlot(c.heroImage)).desktop;
  return {
    title: c.meta.title,
    description: c.meta.description,
    alternates: { canonical: "/products" },
    openGraph: {
      title: `${c.meta.title} | ${siteConfig.name}`,
      description: c.meta.description,
      url: "/products",
      images: [
        { url: heroImg.src, width: heroImg.width, height: heroImg.height, alt: c.meta.title },
      ],
    },
  };
}

const WHY_ICONS = [BadgeCheck, Layers, Wrench];

export default async function ProductsPage() {
  const [products, categories, partners] = await Promise.all([
    getProducts(),
    getProductCategories(),
    getPartners(),
  ]);
  const cardData = buildProductCards(products, categories, partners);

  // Cards render on the server once; the client explorer only shows/hides them.
  const cards = cardData.map((p) => (
    <ProductCard
      key={p.slug}
      image={p.image}
      brand={p.brand}
      name={p.name}
      text={p.summary}
      href={p.href}
      quoteHref={p.quoteHref}
    />
  ));

  const brandOptions = [
    ...new Map(cardData.filter((p) => p.brand).map((p) => [p.brand!, p.brandName!])),
  ]
    .map(([value, label]) => ({ value, label }))
    .sort((a, b) => a.label.localeCompare(b.label));

  const staticGrid = (
    <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {cards.map((card, i) => (
        <li key={cardData[i]!.slug}>{card}</li>
      ))}
    </ul>
  );

  return (
    <>
      {/* Hero */}
      <Section variant="ice" className="pt-10 lg:pt-14">
        <Breadcrumbs items={[{ label: c.breadcrumb }]} className="mb-8" />
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <SectionHeading
            as="h1"
            eyebrow={c.eyebrow}
            title={
              <TwoTone before={c.titleBefore} highlight={c.titleHighlight} after={c.titleAfter} />
            }
            lead={c.lead}
          />
          <ResponsiveImage slot={c.heroImage} usage="hero" className="rounded-card shadow-card" />
        </div>
      </Section>

      {/* Catalogue */}
      <Section variant="white" aria-label={c.filters.label}>
        {/* useSearchParams needs a Suspense boundary; the fallback is the full, unfiltered grid (crawlable). */}
        <Suspense fallback={staticGrid}>
          <ProductsExplorer
            items={cardData.map(({ slug, category, brand, searchText }) => ({
              slug,
              category,
              brand,
              searchText,
            }))}
            cards={cards}
            categories={categories.map((cat) => ({ value: cat.slug, label: cat.name }))}
            brands={brandOptions}
            copy={{
              label: c.filters.label,
              categoryLabel: c.filters.categoryLabel,
              categoryAll: c.filters.categoryAll,
              brandLabel: c.filters.brandLabel,
              brandAll: c.filters.brandAll,
              searchLabel: c.filters.searchLabel,
              searchPlaceholder: c.filters.searchPlaceholder,
              openSheet: c.filters.openSheet,
              sheetTitle: c.filters.sheetTitle,
              clear: c.filters.clear,
              applyTemplate: c.filters.applyTemplate,
              resultsAll: c.resultsAll,
              resultsSome: c.resultsSome,
              emptyTitle: c.empty.title,
              emptyText: c.empty.text,
            }}
          />
        </Suspense>
      </Section>

      {/* Why buy through Bluedge */}
      <Section variant="ice" aria-labelledby="why-title">
        <FadeIn>
          <SectionHeading
            id="why-title"
            align="center"
            eyebrow={c.why.eyebrow}
            title={<TwoTone before={c.why.titleBefore} highlight={c.why.titleHighlight} />}
            lead={c.why.lead}
            className="mb-10 lg:mb-12"
          />
          <ul className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {c.why.items.map((item, i) => (
              <li key={item.title}>
                <FeatureCard icon={WHY_ICONS[i]} title={item.title} text={item.text} />
              </li>
            ))}
          </ul>
        </FadeIn>
      </Section>

      <CtaPanel />
    </>
  );
}
