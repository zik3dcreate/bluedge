import type { Metadata } from "next";
import { ServiceCard } from "@/components/cards/service-card";
import { CtaPanel } from "@/components/sections/home/cta-panel";
import { StepsTimeline } from "@/components/sections/shared/steps-timeline";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Button } from "@/components/ui/button";
import { CONTENT_ICONS } from "@/components/ui/content-icon";
import { FadeIn } from "@/components/ui/fade-in";
import { ResponsiveImage } from "@/components/ui/responsive-image";
import { Section } from "@/components/ui/section";
import { SectionHeading, TwoTone } from "@/components/ui/section-heading";
import { siteConfig } from "@/config/site";
import { homeProcess } from "@/content/home";
import { servicesHub as c } from "@/content/services-page";
import { getImageSlot, getServices } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const heroImg = (await getImageSlot(c.heroImage)).desktop;
  return {
    title: c.meta.title,
    description: c.meta.description,
    alternates: { canonical: "/services" },
    openGraph: {
      title: `${c.meta.title} | ${siteConfig.name}`,
      description: c.meta.description,
      url: "/services",
      images: [
        { url: heroImg.src, width: heroImg.width, height: heroImg.height, alt: c.meta.title },
      ],
    },
  };
}

export default async function ServicesPage() {
  const services = await getServices();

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
              title={<TwoTone before={c.titleBefore} highlight={c.titleHighlight} />}
              lead={c.lead}
            />
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button
                href={siteConfig.primaryCta.href}
                size="lg"
                arrow
                className="w-full sm:w-auto"
              >
                {siteConfig.primaryCta.label}
              </Button>
              <Button
                href="#all-services"
                size="lg"
                variant="secondary"
                className="w-full sm:w-auto"
              >
                {c.gridEyebrow}
              </Button>
            </div>
          </div>
          <ResponsiveImage slot={c.heroImage} usage="hero" className="rounded-card shadow-card" />
        </div>
      </Section>

      {/* All services */}
      <Section variant="white" id="all-services" aria-labelledby="all-services-title">
        <FadeIn>
          <SectionHeading
            id="all-services-title"
            eyebrow={c.gridEyebrow}
            title={<TwoTone before={c.gridTitleBefore} highlight={c.gridTitleHighlight} />}
            lead={c.gridLead}
            className="mb-10 lg:mb-12"
          />
          <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((s, i) => (
              <FadeIn as="li" key={s.slug} delay={(i % 4) * 60}>
                <ServiceCard
                  icon={CONTENT_ICONS[s.icon]}
                  title={s.title}
                  text={s.summary}
                  href={`/services/${s.slug}`}
                />
              </FadeIn>
            ))}
          </ul>
        </FadeIn>
      </Section>

      {/* Approach */}
      <Section variant="ice" aria-labelledby="approach-title">
        <FadeIn>
          <SectionHeading
            id="approach-title"
            align="center"
            eyebrow={c.approachEyebrow}
            title={
              <TwoTone
                before={c.approachTitleBefore}
                highlight={c.approachTitleHighlight}
                after={c.approachTitleAfter}
              />
            }
            lead={c.approachLead}
            className="mb-12 lg:mb-16"
          />
          <StepsTimeline steps={homeProcess.steps} />
        </FadeIn>
      </Section>

      <CtaPanel />
    </>
  );
}
