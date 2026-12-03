import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, FileDown, Quote } from "lucide-react";
import { LogoTile } from "@/components/cards/logo-tile";
import { StatCard } from "@/components/cards/stat-card";
import { CtaPanel } from "@/components/sections/home/cta-panel";
import { LOGO } from "@/components/layout/logo";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { FadeIn } from "@/components/ui/fade-in";
import { JsonLd } from "@/components/ui/json-ld";
import { ResponsiveImage } from "@/components/ui/responsive-image";
import { Section } from "@/components/ui/section";
import { SectionHeading, TwoTone } from "@/components/ui/section-heading";
import { siteConfig } from "@/config/site";
import { caseStudyTemplate as t, insightsHub } from "@/content/insights-page";
import {
  getCaseStudies,
  getCaseStudyBySlug,
  getImageSlot,
  getIndustries,
  getPartnersBySlugs,
  getServices,
} from "@/lib/content";
import { caseStudyHref, formatDate, industryNameFor, insightsCategoryHref } from "@/lib/insights";

type Params = { slug: string };

export async function generateStaticParams(): Promise<Params[]> {
  return (await getCaseStudies()).map((c) => ({ slug: c.slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const cs = await getCaseStudyBySlug(slug);
  if (!cs) return {};
  const img = (await getImageSlot(cs.image)).desktop;
  const url = caseStudyHref(cs.slug);
  return {
    title: cs.title,
    description: cs.summary,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: cs.title,
      description: cs.summary,
      url,
      publishedTime: cs.date,
      images: [{ url: img.src, width: img.width, height: img.height, alt: cs.title }],
    },
    twitter: { card: "summary_large_image", images: [img.src] },
  };
}

export default async function CaseStudyPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const cs = await getCaseStudyBySlug(slug);
  if (!cs) notFound();

  const [all, industries, services, vendors] = await Promise.all([
    getCaseStudies(),
    getIndustries(),
    getServices(),
    getPartnersBySlugs(cs.vendors),
  ]);
  const idx = all.findIndex((c) => c.slug === cs.slug);
  const next = all.length > 1 ? all[(idx + 1) % all.length] : undefined;
  const industry = industryNameFor(industries, cs.industry);
  const csServices = cs.services
    .map((s) => services.find((x) => x.slug === s))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));
  const absoluteUrl = new URL(caseStudyHref(cs.slug), siteConfig.url).toString();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: cs.title,
    description: cs.summary,
    image: [(await getImageSlot(cs.image)).desktop.src],
    datePublished: cs.date,
    dateModified: cs.date,
    author: { "@type": "Organization", name: siteConfig.name },
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
      logo: { "@type": "ImageObject", url: new URL(LOGO.color, siteConfig.url).toString() },
    },
    mainEntityOfPage: { "@type": "WebPage", "@id": absoluteUrl },
    about: industry,
  };

  const facts = [
    { label: t.client, value: cs.client },
    { label: t.industry, value: industry },
  ];

  return (
    <>
      <JsonLd data={jsonLd} />

      {/* Hero */}
      <Section variant="ice" className="pt-10 lg:pt-14">
        <Breadcrumbs
          items={[
            { label: insightsHub.breadcrumb, href: "/insights" },
            { label: t.eyebrow, href: insightsCategoryHref("case-study") },
            { label: cs.title },
          ]}
          className="mb-8"
        />
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="flex min-w-0 flex-col gap-6">
            <SectionHeading as="h1" eyebrow={t.eyebrow} title={cs.title} lead={cs.summary} />
            <dl className="grid gap-4 sm:grid-cols-2">
              {facts.map((f) => (
                <div key={f.label} className="rounded-input border bg-white p-4">
                  <dt className="text-xs font-semibold tracking-[0.12em] text-slate-600 uppercase">
                    {f.label}
                  </dt>
                  <dd className="mt-1 font-semibold text-navy-700">{f.value}</dd>
                </div>
              ))}
            </dl>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
              <a
                href={cs.pdf}
                download
                data-track="case_study_download"
                data-track-label={cs.slug}
                className="inline-flex h-14 items-center justify-center gap-2 rounded-button bg-accent-400 px-8 text-base font-semibold text-navy-900 transition-colors hover:bg-brand-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
              >
                <FileDown aria-hidden className="size-5" />
                {t.download}
                <span className="text-xs font-normal">(PDF)</span>
              </a>
              <time dateTime={cs.date} className="text-sm text-slate-600">
                {formatDate(cs.date)}
              </time>
            </div>
            <p className="text-xs text-slate-600 italic">{t.downloadNote}</p>
          </div>
          <ResponsiveImage slot={cs.image} usage="hero" className="rounded-card shadow-card" />
        </div>
      </Section>

      {/* Challenge + solution */}
      <Section variant="white" aria-label={`${t.challenge} / ${t.solution}`}>
        <FadeIn>
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <h2 className="mb-5 text-h2">{t.challenge}</h2>
              {cs.challenge.map((p, i) => (
                <p key={i} className="mb-4 text-lead text-slate-600">
                  {p}
                </p>
              ))}
            </div>
            <div>
              <h2 className="mb-5 text-h2">{t.solution}</h2>
              {cs.solution.map((p, i) => (
                <p key={i} className="mb-4 text-lead text-slate-600">
                  {p}
                </p>
              ))}
              {csServices.length > 0 && (
                <p className="mt-6 text-sm text-slate-600">
                  <span className="font-semibold text-navy-700">{t.services}: </span>
                  {csServices.map((s, i) => (
                    <span key={s.slug}>
                      {i > 0 && ", "}
                      <Link
                        href={`/services/${s.slug}`}
                        className="font-semibold text-brand-600 underline-offset-4 hover:underline"
                      >
                        {s.title}
                      </Link>
                    </span>
                  ))}
                </p>
              )}
              <h3 className="mt-8 mb-4 font-sans text-sm font-semibold tracking-[0.12em] text-navy-700 uppercase">
                {t.vendors}
              </h3>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {vendors.map((v) => (
                  <li key={v.slug}>
                    <LogoTile partner={v} />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </FadeIn>
      </Section>

      {/* Results */}
      <Section variant="navy" aria-labelledby="results-title">
        <FadeIn>
          <SectionHeading
            id="results-title"
            title={<TwoTone before={t.resultsBefore} highlight={t.resultsHighlight} />}
            className="mb-10"
          />
          <ul className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
            {cs.results.map((r) => (
              <li key={r.label}>
                <StatCard value={r.value} label={r.label} />
              </li>
            ))}
          </ul>
          <p className="mt-8 text-xs text-ice-50/80 italic">{t.resultsNote}</p>
        </FadeIn>
      </Section>

      {/* Quote */}
      <Section variant="white">
        <figure className="mx-auto max-w-3xl text-center">
          <Quote aria-hidden className="mx-auto size-10 text-brand-600" strokeWidth={1.5} />
          <blockquote className="mt-6 font-heading text-h3 text-navy-700">
            <p>&ldquo;{cs.quote.text}&rdquo;</p>
          </blockquote>
          <figcaption className="mt-6 text-slate-600">
            <span className="font-semibold text-navy-700">{cs.quote.name}</span>, {cs.quote.role}
          </figcaption>
        </figure>
      </Section>

      {/* Next case study */}
      {next && (
        <Section variant="ice" aria-label={t.next}>
          <Link
            href={caseStudyHref(next.slug)}
            className="group/next flex flex-col gap-4 rounded-card border bg-white p-6 shadow-card transition-colors hover:border-brand-500/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 sm:flex-row sm:items-center sm:justify-between sm:p-8"
          >
            <span>
              <span className="block eyebrow text-brand-600">{t.next}</span>
              <span className="mt-2 block font-heading text-h3 text-navy-700">{next.title}</span>
            </span>
            <span className="inline-flex items-center gap-2 font-semibold text-brand-600">
              {next.featuredStat.value} {next.featuredStat.label}
              <ArrowRight
                aria-hidden
                className="size-5 transition-transform group-hover/next:translate-x-1 motion-reduce:transition-none"
              />
            </span>
          </Link>
        </Section>
      )}

      <CtaPanel />
    </>
  );
}
