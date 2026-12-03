import { CaseStudyCard } from "@/components/cards/case-study-card";
import { Button } from "@/components/ui/button";
import { Carousel } from "@/components/ui/carousel";
import { FadeIn } from "@/components/ui/fade-in";
import { Section } from "@/components/ui/section";
import { SectionHeading, TwoTone } from "@/components/ui/section-heading";
import { homeCaseStudies as c } from "@/content/home";
import { getCaseStudies, getIndustries } from "@/lib/content";
import { caseStudyHref } from "@/lib/insights";

/** 6. Featured case studies: stat-led cards, carousel on mobile, 2 then 3 columns. */
export async function CaseStudiesSection() {
  const [caseStudies, industries] = await Promise.all([getCaseStudies(), getIndustries()]);
  const industryName = (slug: string) => industries.find((i) => i.slug === slug)?.name;

  return (
    <Section variant="white" aria-labelledby="cases-title">
      <FadeIn>
        <div className="mb-10 flex flex-col gap-6 lg:mb-12 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            id="cases-title"
            eyebrow={c.eyebrow}
            title={
              <TwoTone before={c.titleBefore} highlight={c.titleHighlight} after={c.titleAfter} />
            }
            lead={c.lead}
          />
          <Button href={c.allHref} variant="secondary" arrow className="self-start lg:self-auto">
            {c.allLabel}
          </Button>
        </div>
        <Carousel
          label={c.carouselLabel}
          staticFrom="md"
          slideClassName="basis-[85%] sm:basis-[60%] md:basis-[calc((100%-1.5rem)/2)] lg:basis-[calc((100%-3rem)/3)]"
        >
          {caseStudies.slice(0, 3).map((cs) => (
            <CaseStudyCard
              key={cs.slug}
              image={cs.image}
              stat={cs.featuredStat}
              tag={industryName(cs.industry)}
              title={cs.title}
              excerpt={cs.summary}
              href={caseStudyHref(cs.slug)}
            />
          ))}
        </Carousel>
      </FadeIn>
    </Section>
  );
}
