import { CircleCheck, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type FeatureCardProps = {
  title: string;
  text: string;
  icon?: LucideIcon;
  headingLevel?: "h2" | "h3" | "h4";
  className?: string;
};

/** Non-link card for "what's included" style lists. */
export function FeatureCard({
  title,
  text,
  icon: Icon = CircleCheck,
  headingLevel: Heading = "h3",
  className,
}: FeatureCardProps) {
  return (
    <article
      data-tone="light"
      className={cn(
        "flex h-full flex-col gap-3 rounded-card border bg-white p-6 shadow-card sm:p-7",
        className,
      )}
    >
      <span className="flex size-11 items-center justify-center rounded-input bg-ice-50 text-brand-600">
        <Icon aria-hidden className="size-5" strokeWidth={1.75} />
      </span>
      <Heading className="text-h3">{title}</Heading>
      <p className="text-slate-600">{text}</p>
    </article>
  );
}
