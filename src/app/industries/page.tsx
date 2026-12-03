import type { Metadata } from "next";
import { IndustryCard } from "@/components/cards/industry-card";
import { CtaPanel } from "@/components/sections/home/cta-panel";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { CONTENT_ICONS } from "@/components/ui/content-icon";
import { FadeIn } from "@/components/ui/fade-in";
import { ResponsiveImage } from "@/components/ui/responsive-image";
import { Section } from "@/components/ui/section";
import { SectionHeading, TwoTone } from "@/components/ui/section-heading";
import { siteConfig } from "@/config/site";
import { industriesHub as c } from "@/content/industries-page";
import { getImageSlot, getIndustries } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const heroImg = (await getImageSlot(c.heroImage)).desktop;
  return {
    title: c.meta.title,
    description: c.meta.description,
    alternates: { canonical: "/industries" },
    openGraph: {
      title: `${c.meta.title} | ${siteConfig.name}`,
      description: c.meta.description,
      url: "/industries",
      images: [
        { url: heroImg.src, width: heroImg.width, height: heroImg.height, alt: c.meta.title },
      ],
    },
  };
}

export default async function IndustriesPage() {
  const industries = await getIndustries();

  return (
    <>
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

      <Section variant="white" aria-labelledby="industries-grid-title">
        <FadeIn>
          <SectionHeading
            id="industries-grid-title"
            eyebrow={c.gridEyebrow}
            title={<TwoTone before={c.gridTitleBefore} highlight={c.gridTitleHighlight} />}
            className="mb-10 lg:mb-12"
          />
          <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {industries.map((ind, i) => (
              <FadeIn as="li" key={ind.slug} delay={(i % 3) * 60}>
                <IndustryCard
                  icon={CONTENT_ICONS[ind.icon]}
                  name={ind.name}
                  text={ind.summary}
                  image={ind.image}
                  href={`/industries/${ind.slug}`}
                  headingLevel="h3"
                />
              </FadeIn>
            ))}
          </ul>
        </FadeIn>
      </Section>

      <CtaPanel />
    </>
  );
}
