import type { Metadata } from "next";
import { CircleCheck, GraduationCap, Rocket, Users } from "lucide-react";
import { FeatureCard } from "@/components/cards/feature-card";
import { JobCard } from "@/components/cards/job-card";
import { LazyApplicationForm } from "@/components/forms/lazy-application-form";
import { GENERAL_APPLICATION } from "@/lib/validation/application";
import { RolesExplorer } from "@/components/sections/careers/roles-explorer";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Button } from "@/components/ui/button";
import { FadeIn } from "@/components/ui/fade-in";
import { ResponsiveImage } from "@/components/ui/responsive-image";
import { Section } from "@/components/ui/section";
import { SectionHeading, TwoTone } from "@/components/ui/section-heading";
import { siteConfig } from "@/config/site";
import { careersPage as c, jobTemplate } from "@/content/careers-page";
import { jobHref } from "@/lib/careers";
import { getImageSlot, getJobs } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const heroImg = (await getImageSlot(c.heroImage)).desktop;
  return {
    title: c.meta.title,
    description: c.meta.description,
    alternates: { canonical: "/careers" },
    openGraph: {
      title: `${c.meta.title} | ${siteConfig.name}`,
      description: c.meta.description,
      url: "/careers",
      images: [
        { url: heroImg.src, width: heroImg.width, height: heroImg.height, alt: c.meta.title },
      ],
    },
  };
}

const CULTURE_ICONS = [Rocket, GraduationCap, Users];

export default async function CareersPage() {
  const jobs = (await getJobs()).sort((a, b) => b.postedAt.localeCompare(a.postedAt));
  const departments = [...new Set(jobs.map((j) => j.department))].sort();

  return (
    <>
      {/* Hero */}
      <Section variant="ice" className="pt-10 lg:pt-14">
        <Breadcrumbs items={[{ label: c.breadcrumb }]} className="mb-8" />
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="flex flex-col gap-8">
            <SectionHeading
              as="h1"
              eyebrow={c.eyebrow}
              title={
                <TwoTone before={c.titleBefore} highlight={c.titleHighlight} after={c.titleAfter} />
              }
              lead={c.lead}
            />
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button href="#open-roles" size="lg" arrow className="w-full sm:w-auto">
                {c.rolesEyebrow}
              </Button>
              <Button
                href="#general-application"
                size="lg"
                variant="secondary"
                className="w-full sm:w-auto"
              >
                {c.generalCta}
              </Button>
            </div>
          </div>
          <ResponsiveImage slot={c.heroImage} usage="hero" className="rounded-card shadow-card" />
        </div>
      </Section>

      {/* Why work with us */}
      <Section variant="white" aria-labelledby="culture-title">
        <FadeIn>
          <SectionHeading
            id="culture-title"
            eyebrow={c.cultureEyebrow}
            title={<TwoTone before={c.cultureTitleBefore} highlight={c.cultureTitleHighlight} />}
            className="mb-10"
          />
          <div className="grid gap-10 lg:grid-cols-[3fr_2fr] lg:gap-16">
            <ul className="grid grid-cols-1 gap-6 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              {c.culture.map((item, i) => (
                <li key={item.title}>
                  <FeatureCard icon={CULTURE_ICONS[i]} title={item.title} text={item.text} />
                </li>
              ))}
            </ul>
            <div data-tone="light" className="rounded-card border bg-ice-50 p-6 sm:p-8">
              <h3 className="text-h3">{c.benefitsTitle}</h3>
              <ul className="mt-5 flex flex-col gap-3">
                {c.benefits.map((b) => (
                  <li key={b} className="flex gap-3 text-slate-600">
                    <CircleCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-brand-600" />
                    {b}
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-xs text-slate-600 italic">{c.benefitsNote}</p>
            </div>
          </div>
        </FadeIn>
      </Section>

      {/* Open roles */}
      <Section variant="ice" id="open-roles" aria-labelledby="roles-title">
        <SectionHeading
          id="roles-title"
          eyebrow={c.rolesEyebrow}
          title={<TwoTone before={c.rolesTitleBefore} highlight={c.rolesTitleHighlight} />}
          className="mb-8"
        />
        <RolesExplorer
          departments={departments}
          itemDepartments={jobs.map((j) => j.department)}
          copy={{
            filterLabel: c.filterLabel,
            all: c.allDepartments,
            resultsAll: c.resultsAll,
            resultsSome: c.resultsSome,
            empty: c.noRoles,
          }}
          cards={jobs.map((j) => (
            <JobCard
              key={j.slug}
              title={j.title}
              href={jobHref(j.slug)}
              department={j.department}
              location={j.location}
              type={jobTemplate.typeLabels[j.type]}
              experience={j.experience}
              postedAt={j.postedAt}
              labels={{ posted: c.posted, view: c.viewRole }}
            />
          ))}
        />
      </Section>

      {/* Don't see a role? */}
      <Section variant="white" id="general-application" aria-labelledby="general-title">
        <div className="grid gap-10 lg:grid-cols-[2fr_3fr] lg:gap-16">
          <div className="flex flex-col gap-4">
            <h2 id="general-title" className="text-h2">
              {c.generalTitle}
            </h2>
            <p className="text-lead text-slate-600">{c.generalText}</p>
          </div>
          <LazyApplicationForm
            jobSlug={GENERAL_APPLICATION}
            title={c.generalFormTitle}
            idPrefix="general-application"
          />
        </div>
      </Section>
    </>
  );
}
