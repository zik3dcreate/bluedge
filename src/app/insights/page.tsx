import type { Metadata } from "next";
import { Suspense } from "react";
import { InsightCard } from "@/components/cards/insight-card";
import { NewsletterForm } from "@/components/forms/newsletter-form";
import { InsightsExplorer } from "@/components/sections/insights/insights-explorer";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Section } from "@/components/ui/section";
import { SectionHeading, TwoTone } from "@/components/ui/section-heading";
import { siteConfig } from "@/config/site";
import { insightsHub as c, newsletterContent as n, postTemplate } from "@/content/insights-page";
import { getCaseStudies, getPosts } from "@/lib/content";
import {
  buildInsightItems,
  CATEGORY_LABELS,
  PAGE_SIZE,
  type InsightCategory,
} from "@/lib/insights";

export const metadata: Metadata = {
  title: c.meta.title,
  description: c.meta.description,
  alternates: {
    canonical: "/insights",
    types: { "application/rss+xml": "/insights/rss.xml" },
  },
  openGraph: {
    title: `${c.meta.title} | ${siteConfig.name}`,
    description: c.meta.description,
    url: "/insights",
  },
};

/** Chip order from the brief. */
const CATEGORY_ORDER: InsightCategory[] = ["blog", "case-study", "whitepaper", "news"];

export default async function InsightsPage() {
  const [posts, caseStudies] = await Promise.all([getPosts(), getCaseStudies()]);
  const items = buildInsightItems(posts, caseStudies);
  const featuredItem = items[0];

  const card = (i: (typeof items)[number]) => (
    <InsightCard
      key={i.key}
      item={i}
      minRead={postTemplate.minRead(i.readingMinutes)}
      readMore={c.readMore}
    />
  );
  const featured = featuredItem ? (
    <InsightCard
      item={featuredItem}
      featured
      featuredLabel={c.featuredLabel}
      headingLevel="h2"
      minRead={postTemplate.minRead(featuredItem.readingMinutes)}
      readMore={c.readMore}
    />
  ) : null;

  // No-JS / crawler view: featured hero + first page, each item once.
  const fallback = (
    <div className="flex flex-col gap-10">
      {featured}
      <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {items.slice(1, 1 + PAGE_SIZE).map((i) => (
          <li key={i.key}>{card(i)}</li>
        ))}
      </ul>
    </div>
  );

  return (
    <>
      <Section variant="ice" className="pt-10 pb-12 lg:pt-14 lg:pb-16">
        <Breadcrumbs items={[{ label: c.breadcrumb }]} className="mb-8" />
        <SectionHeading
          as="h1"
          eyebrow={c.eyebrow}
          title={
            <TwoTone before={c.titleBefore} highlight={c.titleHighlight} after={c.titleAfter} />
          }
          lead={c.lead}
        />
      </Section>

      <Section variant="white" aria-label={c.meta.title} className="pt-12 lg:pt-16">
        <Suspense fallback={fallback}>
          <InsightsExplorer
            items={items.map(({ key, category }) => ({ key, category }))}
            cards={items.map(card)}
            featured={featured}
            featuredKey={featuredItem?.key}
            categories={CATEGORY_ORDER.map((value) => ({ value, label: CATEGORY_LABELS[value] }))}
            pageSize={PAGE_SIZE}
            copy={{
              filterLabel: c.filterLabel,
              allLabel: c.allLabel,
              resultsAll: c.resultsAll,
              resultsSome: c.resultsSome,
              empty: c.empty,
              paginationLabel: c.pagination.label,
              previous: c.pagination.previous,
              next: c.pagination.next,
              page: c.pagination.page,
            }}
          />
        </Suspense>
      </Section>

      {/* Newsletter (double opt-in via subscribeNewsletter) */}
      <Section variant="navy" aria-labelledby="newsletter-title">
        <div className="grid gap-8 lg:grid-cols-2 lg:items-center lg:gap-16">
          <SectionHeading id="newsletter-title" eyebrow={n.eyebrow} title={n.title} lead={n.lead} />
          <NewsletterForm
            copy={{
              label: n.label,
              placeholder: n.placeholder,
              submit: n.submit,
              submitting: n.submitting,
              error: n.error,
              success: n.success,
              rateLimited: n.rateLimited,
              serverError: n.serverError,
            }}
          />
        </div>
      </Section>
    </>
  );
}
