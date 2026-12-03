import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Scale, TriangleAlert } from "lucide-react";
import { CaseStudyCard } from "@/components/cards/case-study-card";
import { FeatureCard } from "@/components/cards/feature-card";
import { ServiceCard } from "@/components/cards/service-card";
import { CtaPanel } from "@/components/sections/home/cta-panel";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Button } from "@/components/ui/button";
import { CONTENT_ICONS } from "@/components/ui/content-icon";
import { FadeIn } from "@/components/ui/fade-in";
import { ResponsiveImage } from "@/components/ui/responsive-image";
import { Section } from "@/components/ui/section";
import { SectionHeading, TwoTone } from "@/components/ui/section-heading";
import { images } from "@/config/images";
import { caseStudyHref } from "@/lib/insights";
import { siteConfig } from "@/config/site";
import { industriesHub, industryTemplate as t } from "@/content/industries-page";
import {
  getCaseStudies,
  getCaseStudiesForIndustry,
  getIndustries,
  getIndustryBySlug,
  getServices,
} from "@/lib/content";

type Params = { slug: string };

export async function generateStaticParams(): Promise<Params[]> {
  return (await getIndustries()).map((i) => ({ slug: i.slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const industry = await getIndustryBySlug(slug);
  if (!industry) return {};
  const img = images[industry.image].desktop;
  const url = `/industries/${industry.slug}`;
  return {
    title: `${industry.name} IT Solutions`,
    description: industry.intro.slice(0, 160),
    alternates: { canonical: url },
    openGraph: {
      title: `${industry.name} | ${siteConfig.name}`,
      description: industry.summary,
      url,
      images: [{ url: img.src, width: img.width, height: img.height, alt: t.ogAlt(industry.name) }],
    },
    twitter: { card: "summary_large_image", images: [img.src] },
  };
}

export default async function IndustryPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const industry = await getIndustryBySlug(slug);
  if (!industry) notFound();

  const [allServices, related, allCases, industries] = await Promise.all([
    getServices(),
    getCaseStudiesForIndustry(industry.slug),
    getCaseStudies(),
    getIndustries(),
  ]);
  const services = industry.services
    .map((s) => allServices.find((x) => x.slug === s))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));
  const caseStudy = related[0] ?? allCases[0];
  const industryName = (s: string) => industries.find((i) => i.slug === s)?.name;

  return (
    <>
      {/* Hero */}
      <Section variant="ice" className="pt-10 lg:pt-14">
        <Breadcrumbs
          items={[
            { label: industriesHub.breadcrumb, href: "/industries" },
            { label: industry.name },
          ]}
          className="mb-8"
        />
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="flex min-w-0 flex-col gap-8">
            <SectionHeading
              as="h1"
              eyebrow={t.eyebrow(industry.name)}
              title={industry.headline}
              lead={industry.intro}
            />
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Button
                href={siteConfig.primaryCta.href}
                size="lg"
                arrow
                className="w-full sm:w-auto"
              >
                {t.primaryCta}
              </Button>
              <Button
                href="#recommended-services"
                size="lg"
                variant="secondary"
                className="w-full sm:w-auto"
              >
                {t.secondaryCta}
              </Button>
            </div>
          </div>
          <ResponsiveImage
            slot={industry.image}
            usage="hero"
            className="rounded-card shadow-card"
          />
        </div>
      </Section>

      {/* 4 sector challenges */}
      <Section variant="white" aria-labelledby="challenges-title">
        <FadeIn>
          <SectionHeading
            id="challenges-title"
            eyebrow={t.challengesEyebrow}
            title={
              <TwoTone before={t.challengesTitleBefore} highlight={t.challengesTitleHighlight} />
            }
            className="mb-10 lg:mb-12"
          />
          <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {industry.priorities.map((p, i) => (
              <FadeIn as="li" key={p.title} delay={i * 60}>
                <FeatureCard icon={CONTENT_ICONS[industry.icon]} title={p.title} text={p.text} />
              </FadeIn>
            ))}
          </ul>
        </FadeIn>
      </Section>

      {/* Recommended services */}
      <Section variant="ice" id="recommended-services" aria-labelledby="services-title">
        <FadeIn>
          <SectionHeading
            id="services-title"
            eyebrow={t.servicesEyebrow}
            title={<TwoTone before={t.servicesTitleBefore} highlight={t.servicesTitleHighlight} />}
            className="mb-10 lg:mb-12"
          />
          <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {services.map((s) => (
              <li key={s.slug}>
                <ServiceCard
                  icon={CONTENT_ICONS[s.icon]}
                  title={s.title}
                  text={s.summary}
                  href={`/services/${s.slug}`}
                />
              </li>
            ))}
          </ul>
        </FadeIn>
      </Section>

      {/* Compliance note */}
      <Section variant="white" aria-labelledby="compliance-title">
        <FadeIn>
          <div className="mx-auto flex max-w-4xl flex-col gap-5 rounded-card border bg-ice-50 p-6 sm:flex-row sm:gap-6 sm:p-8">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-input bg-navy-700 text-accent-400">
              <Scale aria-hidden className="size-6" strokeWidth={1.75} />
            </span>
            <div className="flex flex-col gap-3">
              <p className="eyebrow text-brand-600">{t.complianceEyebrow}</p>
              <h2 id="compliance-title" className="text-h3">
                {industry.compliance.title}
              </h2>
              <p className="text-slate-600">{industry.compliance.text}</p>
              {industry.compliance.needsReview && (
                <p className="flex items-start gap-2 text-sm font-medium text-navy-700">
                  <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
                  {t.complianceReviewNote}
                </p>
              )}
            </div>
          </div>
        </FadeIn>
      </Section>

      {/* Related case study */}
      {caseStudy && (
        <Section variant="ice" aria-labelledby="case-title">
          <FadeIn>
            <div className="grid gap-10 lg:grid-cols-[5fr_7fr] lg:items-center lg:gap-16">
              <div className="flex flex-col gap-4">
                <p className="eyebrow text-brand-600">
                  {related.length ? t.caseEyebrow : t.caseEyebrowFallback}
                </p>
                <h2 id="case-title" className="text-h2">
                  {caseStudy.title}
                </h2>
                <p className="text-lead text-slate-600">{caseStudy.summary}</p>
              </div>
              <CaseStudyCard
                image={caseStudy.image}
                stat={caseStudy.featuredStat}
                tag={industryName(caseStudy.industry)}
                title={caseStudy.client}
                excerpt={caseStudy.challenge[0] ?? caseStudy.summary}
                href={caseStudyHref(caseStudy.slug)}
              />
            </div>
          </FadeIn>
        </Section>
      )}

      <CtaPanel />
    </>
  );
}
