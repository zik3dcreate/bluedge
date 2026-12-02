import { StepCard } from "@/components/cards/step-card";
import { FadeIn } from "@/components/ui/fade-in";

type Step = { title: string; text: string };

/**
 * Numbered steps joined by a connector line. Vertical timeline below lg
 * (line through the badges on the left), horizontal row from lg (line
 * through the badges along the top). Cards are opaque, so the line only
 * shows in the gaps. Designed for 5 steps; works for 3–6.
 */
export function StepsTimeline({ steps }: { steps: Step[] }) {
  const cols = {
    3: "lg:grid-cols-3",
    4: "lg:grid-cols-4",
    5: "lg:grid-cols-5",
    6: "lg:grid-cols-6",
  }[steps.length as 3 | 4 | 5 | 6];
  return (
    <ol className={`relative grid grid-cols-1 gap-6 lg:gap-5 ${cols ?? "lg:grid-cols-5"}`}>
      {/* Connector line: badge centre = card padding + half badge (24px) */}
      <span
        aria-hidden
        className="absolute top-0 bottom-0 left-12 w-0.5 bg-brand-500/40 sm:left-14 lg:top-14 lg:right-0 lg:bottom-auto lg:left-0 lg:h-0.5 lg:w-auto"
      />
      {steps.map((s, i) => (
        <FadeIn as="li" key={s.title} delay={i * 80} className="relative">
          <StepCard step={i + 1} title={s.title} text={s.text} />
        </FadeIn>
      ))}
    </ol>
  );
}
