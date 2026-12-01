import { uiCopy } from "@/content/ui";
import { cn } from "@/lib/utils";

type StepCardProps = {
  /** 1-based step number; shown as "01". */
  step: number;
  title: string;
  text: string;
  headingLevel?: "h3" | "h4";
  className?: string;
};

/** Numbered process step (e.g. the 5-step delivery model). */
export function StepCard({
  step,
  title,
  text,
  headingLevel: Heading = "h3",
  className,
}: StepCardProps) {
  return (
    <article
      data-tone="light"
      className={cn(
        "relative flex h-full flex-col gap-3 overflow-hidden rounded-card border bg-white p-6 shadow-card sm:p-8",
        "before:absolute before:inset-x-0 before:top-0 before:h-1 before:bg-navy-band",
        className,
      )}
    >
      <span
        aria-hidden
        className="flex size-12 items-center justify-center rounded-button bg-accent-400 font-heading text-lg font-extrabold text-navy-900 tabular-nums"
      >
        {String(step).padStart(2, "0")}
      </span>
      <Heading className="text-h3">
        <span className="sr-only">{uiCopy.step(step)}</span>
        {title}
      </Heading>
      <p className="text-slate-600">{text}</p>
    </article>
  );
}
