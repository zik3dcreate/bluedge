import { IndustryCard } from "@/components/cards/industry-card";
import { CONTENT_ICONS } from "@/components/ui/content-icon";
import { FadeIn } from "@/components/ui/fade-in";
import { Section } from "@/components/ui/section";
import { SectionHeading, TwoTone } from "@/components/ui/section-heading";
import { homeIndustries as c } from "@/content/home";
import { getIndustries } from "@/lib/content";
import { industryHref } from "@/content/navigation";

/** 5. Industries (navy gradient): 6 cards, 3x2 desktop, 2 cols tablet, 1 col mobile. */
export async function IndustriesSection() {
  const industries = await getIndustries();
  return (
    <Section variant="navy" aria-labelledby="industries-title">
      <FadeIn>
        <SectionHeading
          id="industries-title"
          eyebrow={c.eyebrow}
          title={
            <TwoTone before={c.titleBefore} highlight={c.titleHighlight} after={c.titleAfter} />
          }
          lead={c.lead}
          className="mb-10 lg:mb-12"
        />
        <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {industries.map((ind, i) => (
            <FadeIn as="li" key={ind.slug} delay={(i % 3) * 80}>
              <IndustryCard
                icon={CONTENT_ICONS[ind.icon]}
                name={ind.name}
                text={ind.summary}
                image={ind.image}
                href={industryHref(ind.slug)}
              />
            </FadeIn>
          ))}
        </ul>
      </FadeIn>
    </Section>
  );
}
