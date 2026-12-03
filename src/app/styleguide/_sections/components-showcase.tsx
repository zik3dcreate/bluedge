import {
  Building2,
  Cloud,
  Cpu,
  HardDrive,
  HeartPulse,
  Landmark,
  MonitorCog,
  Network,
  RadioTower,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { CaseStudyCard } from "@/components/cards/case-study-card";
import { IndustryCard } from "@/components/cards/industry-card";
import { LogoTile } from "@/components/cards/logo-tile";
import { ProductCard } from "@/components/cards/product-card";
import { ServiceCard } from "@/components/cards/service-card";
import { StatCard } from "@/components/cards/stat-card";
import { StepCard } from "@/components/cards/step-card";
import { TeamCard } from "@/components/cards/team-card";
import { TestimonialCard } from "@/components/cards/testimonial-card";
import { Hero } from "@/components/sections/home/hero";
import { Accordion } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Button } from "@/components/ui/button";
import { Carousel } from "@/components/ui/carousel";
import { Eyebrow } from "@/components/ui/eyebrow";
import { FadeIn } from "@/components/ui/fade-in";
import { FilterChips } from "@/components/ui/filter-chips";
import { Marquee } from "@/components/ui/marquee";
import { Section } from "@/components/ui/section";
import { Highlight, SectionHeading } from "@/components/ui/section-heading";
import { Tabs } from "@/components/ui/tabs";
import type { ImageSlotId } from "@/config/images";
import { partners } from "@/config/partners";
import { styleguideContent } from "@/content/styleguide";
import { industryHref } from "@/content/navigation";

const c = styleguideContent.components;

const SERVICE_ICONS: Record<string, LucideIcon> = {
  network: Network,
  compute: Cpu,
  security: ShieldCheck,
  managed: MonitorCog,
  cloud: Cloud,
  storage: HardDrive,
};

const INDUSTRY_ICONS: Record<string, LucideIcon> = {
  banking: Landmark,
  telecom: RadioTower,
  healthcare: HeartPulse,
};

/** Small mono label naming the component being demoed. */
function DemoTitle({ children }: { children: ReactNode }) {
  return (
    <h2 className="mb-6 border-b pb-3 font-mono text-sm font-semibold tracking-normal text-slate-600 on-dark:border-white/20 on-dark:text-ice-50">
      {children}
    </h2>
  );
}

export function ComponentsShowcase() {
  return (
    <>
      {/* Buttons, eyebrow, badge, heading */}
      <Section variant="white">
        <p className="mb-10 text-sm text-slate-600">{c.sampleNote}</p>

        <DemoTitle>{c.buttons.title}</DemoTitle>
        <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center">
          <Button href="/contact" arrow>
            {c.buttons.primary}
          </Button>
          <Button href="/services" variant="secondary">
            {c.buttons.secondary}
          </Button>
          <Button size="sm">{c.buttons.sizes.sm}</Button>
          <Button size="lg" arrow>
            {c.buttons.sizes.lg}
          </Button>
          <Button variant="secondary" disabled>
            {c.buttons.disabled}
          </Button>
        </div>
        <div
          data-tone="dark"
          className="mt-6 flex flex-col gap-4 rounded-card bg-navy-band p-6 sm:flex-row sm:flex-wrap sm:p-8"
        >
          <Button href="/contact" arrow>
            {c.buttons.primary}
          </Button>
          <Button href="/case-studies" variant="ghost-light" arrow>
            {c.buttons.ghostLight}
          </Button>
        </div>

        <div className="mt-16">
          <DemoTitle>{c.eyebrowBadge.title}</DemoTitle>
          <div className="flex flex-wrap items-center gap-4">
            <Eyebrow>{c.eyebrowBadge.eyebrow}</Eyebrow>
            <Eyebrow variant="pill">{c.eyebrowBadge.eyebrow}</Eyebrow>
            <Badge>{c.eyebrowBadge.badges.neutral}</Badge>
            <Badge variant="navy">{c.eyebrowBadge.badges.navy}</Badge>
            <Badge variant="accent">{c.eyebrowBadge.badges.accent}</Badge>
            <Badge variant="outline" size="md">
              {c.eyebrowBadge.badges.outline}
            </Badge>
          </div>
        </div>

        <div className="mt-16 space-y-16">
          <div>
            <DemoTitle>{c.sectionHeading.title}</DemoTitle>
            <SectionHeading
              eyebrow={c.sectionHeading.eyebrow}
              title={
                <>
                  {c.sectionHeading.before} <Highlight>{c.sectionHeading.highlight}</Highlight>{" "}
                  {c.sectionHeading.after}
                </>
              }
              lead={c.sectionHeading.lead}
            />
          </div>
          <SectionHeading
            align="center"
            eyebrow={c.sectionHeading.centeredEyebrow}
            title={
              <>
                {c.sectionHeading.centeredBefore}{" "}
                <Highlight>{c.sectionHeading.centeredHighlight}</Highlight>{" "}
                {c.sectionHeading.centeredAfter}
              </>
            }
          />
        </div>
      </Section>

      {/* Section variants */}
      <Section variant="ice">
        <DemoTitle>
          {c.section.title}: {c.section.ice}
        </DemoTitle>
        <Breadcrumbs items={c.breadcrumbs.items} />
      </Section>
      <Section variant="navy">
        <DemoTitle>
          {c.section.title}: {c.section.navy}
        </DemoTitle>
        <SectionHeading
          eyebrow={c.sectionHeading.eyebrow}
          title={
            <>
              {c.sectionHeading.before} <Highlight>{c.sectionHeading.highlight}</Highlight>{" "}
              {c.sectionHeading.after}
            </>
          }
          lead={c.sectionHeading.lead}
        />
        <Breadcrumbs items={c.breadcrumbs.items} className="mt-8" />
      </Section>
      <Section variant="image" image="hero-main">
        <DemoTitle>
          {c.section.title}: {c.section.image}
        </DemoTitle>
        <SectionHeading
          eyebrow={c.section.imageEyebrow}
          title={
            <>
              {c.section.imageBefore} <Highlight>{c.section.imageHighlight}</Highlight>{" "}
              {c.section.imageAfter}
            </>
          }
          lead={c.sectionHeading.lead}
        />
        <div className="mt-8 flex flex-col gap-4 sm:flex-row">
          <Button href="/contact" arrow>
            {c.buttons.primary}
          </Button>
          <Button href="/services" variant="ghost-light">
            {c.buttons.secondary}
          </Button>
        </div>
      </Section>

      {/* Services carousel */}
      <Section variant="white">
        <DemoTitle>{c.services.title}</DemoTitle>
        <Carousel label={c.services.label}>
          {c.services.items.map((s) => (
            <ServiceCard
              key={s.slug}
              icon={SERVICE_ICONS[s.slug] ?? Network}
              title={s.title}
              text={s.text}
              href={`/services/${s.slug}`}
            />
          ))}
        </Carousel>
      </Section>

      {/* Stats on navy */}
      <Section variant="navy">
        <DemoTitle>{c.stats.title}</DemoTitle>
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
          {c.stats.items.map((s) => (
            <StatCard key={s.label} {...s} />
          ))}
        </div>
      </Section>
      <Section variant="ice">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <StatCard variant="card" {...c.stats.items[0]!} />
          <StatCard variant="card" {...c.stats.items[2]!} />
        </div>
      </Section>

      {/* Steps with FadeIn */}
      <Section variant="white">
        <DemoTitle>
          {c.steps.title} + {c.fadeIn.title}
        </DemoTitle>
        <p className="mb-8 max-w-3xl text-sm text-slate-600">{c.fadeIn.note}</p>
        <ol className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {c.steps.items.map((s, i) => (
            <FadeIn key={s.title} as="li" delay={i * 80}>
              <StepCard step={i + 1} title={s.title} text={s.text} />
            </FadeIn>
          ))}
        </ol>
      </Section>

      {/* Case studies, industries, products */}
      <Section variant="ice">
        <DemoTitle>{c.caseStudies.title}</DemoTitle>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {c.caseStudies.items.map((cs) => (
            <CaseStudyCard
              key={cs.title}
              image={cs.image as ImageSlotId}
              stat={cs.stat}
              tag={cs.tag}
              title={cs.title}
              excerpt={cs.excerpt}
              href="/case-studies"
            />
          ))}
        </div>

        <div className="mt-16">
          <DemoTitle>{c.industries.title}</DemoTitle>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {c.industries.items.map((ind) => (
              <IndustryCard
                key={ind.slug}
                icon={INDUSTRY_ICONS[ind.slug] ?? Building2}
                name={ind.name}
                text={ind.text}
                image={"image" in ind ? (ind.image as ImageSlotId) : undefined}
                href={industryHref(ind.slug)}
              />
            ))}
          </div>
        </div>

        <div className="mt-16">
          <DemoTitle>{c.products.title}</DemoTitle>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {c.products.items.map((p) => (
              <ProductCard
                key={p.name}
                image={p.image as ImageSlotId}
                brand={p.brand}
                name={p.name}
                text={p.text}
                quoteHref={`/contact?product=${encodeURIComponent(p.name)}`}
              />
            ))}
          </div>
        </div>
      </Section>

      {/* Team and testimonials */}
      <Section variant="white">
        <DemoTitle>{c.team.title}</DemoTitle>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {c.team.items.map((t) => (
            <TeamCard key={t.role} {...t} />
          ))}
        </div>

        <div className="mt-16">
          <DemoTitle>{c.testimonials.title}</DemoTitle>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {c.testimonials.items.map((t) => (
              <TestimonialCard key={t.name} {...t} />
            ))}
          </div>
        </div>
      </Section>

      {/* Logos */}
      <Section variant="ice" contained={false}>
        <div className="container-site">
          <DemoTitle>{c.logos.title}</DemoTitle>
          <p className="mb-6 text-sm text-slate-600">{c.logos.note}</p>
        </div>
        <Marquee label={c.logos.marqueeLabel}>
          {partners.map((p) => (
            <LogoTile key={p.slug} partner={p} variant="bare" />
          ))}
        </Marquee>
        <div className="container-site mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {partners.slice(0, 6).map((p) => (
            <LogoTile key={p.slug} partner={p} />
          ))}
        </div>
      </Section>

      {/* Accordion, tabs, chips */}
      <Section variant="white">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-2">
          <div>
            <DemoTitle>{c.faq.title}</DemoTitle>
            <Accordion items={c.faq.items} defaultOpen={[c.faq.items[0]!.id]} />
          </div>
          <div className="min-w-0 space-y-12">
            <div>
              <DemoTitle>{c.tabsChips.title}</DemoTitle>
              <Tabs
                label={c.tabsChips.tabsLabel}
                items={c.tabsChips.tabs.map((t) => ({
                  ...t,
                  content: <p className="text-slate-600">{t.content}</p>,
                }))}
              />
            </div>
            <FilterChips label={c.tabsChips.chipsLabel} options={c.tabsChips.chips} />
            <div>
              <DemoTitle>{c.breadcrumbs.title}</DemoTitle>
              <Breadcrumbs items={c.breadcrumbs.items} />
            </div>
          </div>
        </div>
      </Section>

      {/* Homepage hero, rotating variant (h2 here; h1 on the homepage) */}
      <div className="border-t">
        <div className="container-site pt-12">
          <DemoTitle>{c.heroDemo.title}</DemoTitle>
          <p className="text-sm text-slate-600">{c.heroDemo.note}</p>
        </div>
        <Hero rotate headingLevel="h2" />
      </div>
    </>
  );
}
