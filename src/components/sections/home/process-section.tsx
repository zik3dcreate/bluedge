import { StepCard } from "@/components/cards/step-card";
import { FadeIn } from "@/components/ui/fade-in";
import { Section } from "@/components/ui/section";
import { SectionHeading, TwoTone } from "@/components/ui/section-heading";
import { homeProcess as c } from "@/content/home";

/**
 * 3. "How we deliver": 5 steps joined by a line. Vertical timeline below
 * lg (line runs through the badges on the left), horizontal row from lg
 * (line runs through the badges along the top). Cards are opaque, so the
 * line only shows in the gaps between them.
 */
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
        <ol className="relative grid grid-cols-1 gap-6 lg:grid-cols-5 lg:gap-5">
          {/* Connector line: badge centre = card padding + half badge (24px) */}
          <span
            aria-hidden
            className="absolute top-0 bottom-0 left-12 w-0.5 bg-brand-500/40 sm:left-14 lg:top-14 lg:right-0 lg:bottom-auto lg:left-0 lg:h-0.5 lg:w-auto"
          />
          {c.steps.map((s, i) => (
            <FadeIn as="li" key={s.title} delay={i * 80} className="relative">
              <StepCard step={i + 1} title={s.title} text={s.text} />
            </FadeIn>
          ))}
        </ol>
      </FadeIn>
    </Section>
  );
}
