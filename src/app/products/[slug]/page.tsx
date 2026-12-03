import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { CircleCheck, FileDown } from "lucide-react";
import { ProductCard } from "@/components/cards/product-card";
import { ContactSection } from "@/components/sections/home/contact-section";
import { ProductGallery } from "@/components/sections/products/product-gallery";
import { Badge } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Button } from "@/components/ui/button";
import { FadeIn } from "@/components/ui/fade-in";
import { JsonLd } from "@/components/ui/json-ld";
import { ResponsiveImage } from "@/components/ui/responsive-image";
import { Section } from "@/components/ui/section";
import { SectionHeading, TwoTone } from "@/components/ui/section-heading";
import { siteConfig } from "@/config/site";
import { productsHub, productTemplate as t } from "@/content/products-page";
import { uiCopy } from "@/content/ui";
import {
  getImageSlot,
  getPartnerBySlug,
  getProductBySlug,
  getProductCategoryBySlug,
  getProducts,
} from "@/lib/content";
import { productHref, productQuoteHref, relatedProducts } from "@/lib/products";

type Params = { slug: string };

/** Pre-render every product; unknown slugs 404. */
export async function generateStaticParams(): Promise<Params[]> {
  return (await getProducts()).map((p) => ({ slug: p.slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return {};
  const img = (await getImageSlot(product.image)).desktop;
  const url = productHref(product.slug);
  return {
    title: product.name,
    description: product.summary,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      title: `${product.name} | ${siteConfig.name}`,
      description: product.summary,
      url,
      images: [{ url: img.src, width: img.width, height: img.height, alt: t.ogAlt(product.name) }],
    },
    twitter: { card: "summary_large_image", images: [img.src] },
  };
}

export default async function ProductPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [category, brand, all] = await Promise.all([
    getProductCategoryBySlug(product.category),
    product.brand ? getPartnerBySlug(product.brand) : Promise.resolve(undefined),
    getProducts(),
  ]);
  const related = relatedProducts(product, all);
  const url = new URL(productHref(product.slug), siteConfig.url).toString();

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.summary,
    url,
    image: (await Promise.all(product.gallery.map((s) => getImageSlot(s)))).map(
      (i) => i.desktop.src,
    ),
    category: category?.name,
    ...(brand ? { brand: { "@type": "Brand", name: brand.name } } : {}),
    additionalProperty: product.specs
      .filter((s) => !s.value.startsWith("TODO"))
      .map((s) => ({ "@type": "PropertyValue", name: s.label, value: s.value })),
  };

  const total = product.gallery.length;
  const thumbLabels = product.gallery.map((_, i) => t.showImage(i + 1, total));

  return (
    <>
      <JsonLd data={productJsonLd} />

      {/* Hero: gallery + summary */}
      <Section variant="ice" className="pt-10 lg:pt-14">
        <Breadcrumbs
          items={[
            { label: productsHub.breadcrumb, href: "/products" },
            ...(category
              ? [{ label: category.name, href: `/products?category=${category.slug}` }]
              : []),
            { label: product.name },
          ]}
          className="mb-8"
        />
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <ProductGallery
            label={t.galleryLabel(product.name)}
            thumbLabels={thumbLabels}
            slides={product.gallery.map((s, i) => (
              <ResponsiveImage
                key={`${s}-${i}`}
                slot={s}
                usage={i === 0 ? "hero" : "half"}
                fill
                alt={i === 0 ? undefined : ""}
              />
            ))}
            thumbs={product.gallery.map((s, i) => (
              <ResponsiveImage key={`${s}-t${i}`} slot={s} usage="thumb" fill alt="" />
            ))}
          />

          <div className="flex min-w-0 flex-col gap-6">
            <div className="flex h-8 items-center">
              {brand && (
                <Image
                  src={brand.logo}
                  alt={uiCopy.logoAlt(brand.name)}
                  width={160}
                  height={40}
                  unoptimized
                  className="h-8 w-auto"
                />
              )}
            </div>
            <SectionHeading
              as="h1"
              eyebrow={category?.name}
              title={product.name}
              lead={product.summary}
            />
            <div>
              <h2 className="sr-only">{t.keyFeaturesLabel}</h2>
              <ul className="flex flex-wrap gap-2">
                {product.keyFeatures.map((f) => (
                  <li key={f}>
                    <Badge size="md">{f}</Badge>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Button href="#quote" size="lg" arrow className="w-full sm:w-auto">
                {t.quoteCta}
              </Button>
              <a
                href={product.datasheet}
                download
                data-track="datasheet_download"
                data-track-label={product.slug}
                className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-button border-2 border-navy-700 px-8 text-base font-semibold text-navy-700 transition-colors hover:bg-navy-700 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 sm:w-auto"
              >
                <FileDown aria-hidden className="size-5" />
                {t.datasheetCta}
                <span className="text-xs font-normal">(PDF)</span>
              </a>
            </div>
            <p className="text-xs text-slate-600 italic">{t.datasheetNote}</p>
          </div>
        </div>
      </Section>

      {/* Specs + use cases */}
      <Section variant="white" aria-labelledby="specs-title">
        <FadeIn>
          <div className="grid gap-12 lg:grid-cols-[7fr_5fr] lg:gap-16">
            <div className="min-w-0">
              <h2 id="specs-title" className="text-h2">
                {t.specsTitle}
              </h2>
              <p className="mt-2 mb-6 text-sm text-slate-600">{t.specsNote}</p>
              <div className="overflow-hidden rounded-card border">
                <table className="w-full text-left text-sm sm:text-body">
                  <caption className="sr-only">{t.specsCaption(product.name)}</caption>
                  <thead className="sr-only">
                    <tr>
                      <th scope="col">{t.specLabel}</th>
                      <th scope="col">{t.specValue}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {product.specs.map((s) => (
                      <tr key={s.label} className="border-b last:border-0 odd:bg-ice-50/60">
                        <th
                          scope="row"
                          className="w-2/5 px-4 py-3 align-top font-semibold text-navy-700 sm:px-6"
                        >
                          {s.label}
                        </th>
                        <td className="px-4 py-3 text-slate-600 sm:px-6">{s.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div>
              <h2 className="text-h3">{t.useCasesTitle}</h2>
              <ul className="mt-5 flex flex-col gap-4">
                {product.useCases.map((u) => (
                  <li key={u} className="flex gap-3">
                    <CircleCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-brand-600" />
                    <span className="text-slate-600">{u}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </FadeIn>
      </Section>

      {/* Related products */}
      {related.length > 0 && (
        <Section variant="ice" aria-labelledby="related-title">
          <FadeIn>
            <SectionHeading
              id="related-title"
              title={<TwoTone before={t.relatedTitleBefore} highlight={t.relatedTitleHighlight} />}
              className="mb-10"
            />
            <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <li key={p.slug}>
                  <ProductCard
                    image={p.image}
                    brand={p.brand}
                    name={p.name}
                    text={p.summary}
                    href={productHref(p.slug)}
                    quoteHref={productQuoteHref(p.slug)}
                  />
                </li>
              ))}
            </ul>
          </FadeIn>
        </Section>
      )}

      {/* Quote form, pre-filled with the product (sending: prompt 15) */}
      <ContactSection
        sectionId="quote"
        eyebrow={t.quoteEyebrow}
        title={<TwoTone before={t.quoteTitleBefore} highlight={t.quoteTitleHighlight} />}
        lead={t.quoteLead(product.name)}
        defaultService={category?.service}
        defaultMessage={t.quoteMessage(product.name)}
        idPrefix={`product-${product.slug}`}
      />
    </>
  );
}
