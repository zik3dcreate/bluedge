import { StepsTimeline } from "@/components/sections/shared/steps-timeline";
import { FadeIn } from "@/components/ui/fade-in";
import { Section } from "@/components/ui/section";
import { SectionHeading, TwoTone } from "@/components/ui/section-heading";
import { homeProcess as c } from "@/content/home";

/** 3. "How we deliver": 5 steps joined by a line (see StepsTimeline). */
export function ProcessSection() {
  return (
    <Section variant="ice" aria-labelledby="process-title">
      <FadeIn>
        <SectionHeading
          id="process-title"
          align="center"
          eyebrow={c.eyebrow}
          title={
            <TwoTone before={c.titleBefore} highlight={c.titleHighlight} after={c.titleAfter} />
          }
          lead={c.lead}
          className="mb-12 lg:mb-16"
        />
        <StepsTimeline steps={c.steps} />
      </FadeIn>
    </Section>
  );
}
