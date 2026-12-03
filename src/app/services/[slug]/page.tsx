import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CircleCheck } from "lucide-react";
import { CaseStudyCard } from "@/components/cards/case-study-card";
import { FeatureCard } from "@/components/cards/feature-card";
import { LogoTile } from "@/components/cards/logo-tile";
import { StatCard } from "@/components/cards/stat-card";
import { ContactSection } from "@/components/sections/home/contact-section";
import { StepsTimeline } from "@/components/sections/shared/steps-timeline";
import { Accordion } from "@/components/ui/accordion";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Button } from "@/components/ui/button";
import { FadeIn } from "@/components/ui/fade-in";
import { JsonLd } from "@/components/ui/json-ld";
import { ResponsiveImage } from "@/components/ui/responsive-image";
import { Section } from "@/components/ui/section";
import { SectionHeading, TwoTone } from "@/components/ui/section-heading";
import { images } from "@/config/images";
import { caseStudyHref } from "@/lib/insights";
import { siteConfig } from "@/config/site";
import { servicesHub, serviceTemplate as t } from "@/content/services-page";
import {
  getCaseStudies,
  getCaseStudiesForService,
  getIndustries,
  getPartnersBySlugs,
  getServiceBySlug,
  getServices,
} from "@/lib/content";

type Params = { slug: string };

/** Pre-render every service; unknown slugs 404. */
export async function generateStaticParams(): Promise<Params[]> {
  return (await getServices()).map((s) => ({ slug: s.slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) return {};
  const img = images[service.image].desktop;
  const url = `/services/${service.slug}`;
  return {
    title: service.title,
    description: service.summary,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      title: `${service.title} | ${siteConfig.name}`,
      description: service.summary,
      url,
      images: [{ url: img.src, width: img.width, height: img.height, alt: t.ogAlt(service.title) }],
    },
    twitter: { card: "summary_large_image", images: [img.src] },
  };
}

export default async function ServicePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) notFound();

  const [partners, related, allCases, industries] = await Promise.all([
    getPartnersBySlugs(service.partners),
    getCaseStudiesForService(service.slug),
    getCaseStudies(),
    getIndustries(),
  ]);
  const caseStudy = related[0] ?? allCases[0];
  const industryName = (s: string) => industries.find((i) => i.slug === s)?.name;

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: service.faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };

  return (
    <>
      <JsonLd data={faqJsonLd} />

      {/* 1. Hero */}
      <Section variant="ice" className="pt-10 lg:pt-14">
        <Breadcrumbs
          items={[{ label: servicesHub.breadcrumb, href: "/services" }, { label: service.title }]}
          className="mb-8"
        />
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="flex min-w-0 flex-col gap-8">
            <SectionHeading
              as="h1"
              eyebrow={t.eyebrow(service.title)}
              title={service.heroHeadline}
              lead={service.summary}
            />
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Button
                href={t.primaryHref(service.slug)}
                size="lg"
                arrow
                className="w-full sm:w-auto"
              >
                {t.primaryCta}
              </Button>
              <Button href="#tech-stack" size="lg" variant="secondary" className="w-full sm:w-auto">
                {t.secondaryCta}
              </Button>
            </div>
          </div>
          <ResponsiveImage slot={service.image} usage="hero" className="rounded-card shadow-card" />
        </div>
      </Section>

      {/* 2. Problem + stats */}
      <Section variant="white" aria-labelledby="problem-title">
        <FadeIn>
          <div className="grid gap-10 lg:grid-cols-[5fr_7fr] lg:items-center lg:gap-16">
            <div className="flex flex-col gap-4">
              <h2 id="problem-title" className="text-h2">
                {service.problem.title}
              </h2>
              <p className="text-lead text-slate-600">{service.problem.text}</p>
            </div>
            <div>
              <ul className="grid gap-4 sm:grid-cols-3">
                {service.stats.map((s) => (
                  <li key={s.label}>
                    <StatCard variant="card" value={s.value} label={s.label} className="sm:p-6" />
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-slate-600 italic">{t.statsLabel}</p>
            </div>
          </div>
        </FadeIn>
      </Section>

      {/* 3. What's included */}
      <Section variant="ice" aria-labelledby="included-title">
        <FadeIn>
          <SectionHeading
            id="included-title"
            eyebrow={t.includedEyebrow}
            title={<TwoTone before={t.includedTitleBefore} highlight={t.includedTitleHighlight} />}
            className="mb-10 lg:mb-12"
          />
          <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {service.included.map((item, i) => (
              <FadeIn as="li" key={item.title} delay={(i % 3) * 60}>
                <FeatureCard title={item.title} text={item.text} />
              </FadeIn>
            ))}
          </ul>
        </FadeIn>
      </Section>

      {/* 4. Challenges we solve */}
      <Section variant="white" aria-labelledby="challenges-title">
        <FadeIn>
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-16">
            <div>
              <SectionHeading
                id="challenges-title"
                eyebrow={t.challengesEyebrow}
                title={
                  <TwoTone
                    before={t.challengesTitleBefore}
                    highlight={t.challengesTitleHighlight}
                  />
                }
                className="mb-8"
              />
              <ul className="flex flex-col gap-6">
                {service.challenges.map((ch) => (
                  <li key={ch.title} className="flex gap-4">
                    <CircleCheck aria-hidden className="mt-0.5 size-6 shrink-0 text-brand-600" />
                    <div>
                      <h3 className="font-sans text-body font-semibold tracking-normal text-navy-700">
                        {ch.title}
                      </h3>
                      <p className="mt-1 text-slate-600">{ch.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <ResponsiveImage
              slot={service.detailImage}
              usage="half"
              className="hidden rounded-card shadow-card lg:block"
            />
          </div>
        </FadeIn>
      </Section>

      {/* 5. Our approach */}
      <Section variant="ice" aria-labelledby="approach-title">
        <FadeIn>
          <SectionHeading
            id="approach-title"
            align="center"
            eyebrow={t.approachEyebrow}
            title={<TwoTone before={t.approachTitleBefore} highlight={t.approachTitleHighlight} />}
            className="mb-12 lg:mb-16"
          />
          <StepsTimeline steps={service.approach} />
        </FadeIn>
      </Section>

      {/* 6. Our stack and partners (target of "View tech stack") */}
      <Section variant="white" id="tech-stack" aria-labelledby="partners-title">
        <FadeIn>
          <SectionHeading
            id="partners-title"
            align="center"
            eyebrow={t.partnersEyebrow}
            title={<TwoTone before={t.partnersTitleBefore} highlight={t.partnersTitleHighlight} />}
            lead={t.partnersLead}
            className="mb-10"
          />
          <ul className="mx-auto flex max-w-4xl flex-wrap justify-center gap-4">
            {partners.map((p) => (
              <li key={p.slug} className="w-[calc(50%-0.5rem)] sm:w-48">
                <LogoTile partner={p} greyscale />
              </li>
            ))}
          </ul>
        </FadeIn>
      </Section>

      {/* 7. Related case study */}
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

      {/* 8. FAQ */}
      <Section variant="white" aria-labelledby="faq-title">
        <FadeIn>
          <div className="grid gap-10 lg:grid-cols-[5fr_7fr] lg:gap-16">
            <SectionHeading
              id="faq-title"
              eyebrow={t.faqEyebrow}
              title={
                <TwoTone
                  before={t.faqTitleBefore}
                  highlight={t.faqTitleHighlight}
                  after={t.faqTitleAfter}
                />
              }
            />
            <Accordion
              items={service.faqs.map((f) => ({
                id: f.id,
                question: f.question,
                answer: f.answer,
              }))}
            />
          </div>
        </FadeIn>
      </Section>

      {/* 9. Contact, service pre-selected */}
      <ContactSection
        eyebrow={t.contactEyebrow}
        title={<TwoTone before={t.contactTitleBefore} highlight={t.contactTitleHighlight} />}
        lead={t.contactLead(service.title)}
        defaultService={service.slug}
        idPrefix={`service-${service.slug}`}
      />
    </>
  );
}
