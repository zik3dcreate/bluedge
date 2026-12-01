import { AnimatedCounter } from "@/components/ui/animated-counter";
import { cn } from "@/lib/utils";

type StatCardProps = {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  label: string;
  /** Optional supporting line under the label. */
  description?: string;
  /** "plain" for stat bands (tone-aware), "card" for a white surface. */
  variant?: "plain" | "card";
  className?: string;
};

/** Big animated number + label. Works on white, ice and navy surfaces. */
export function StatCard({
  value,
  prefix,
  suffix,
  decimals,
  label,
  description,
  variant = "plain",
  className,
}: StatCardProps) {
  const card = variant === "card";
  return (
    <div
      data-tone={card ? "light" : undefined}
      className={cn(
        "flex flex-col gap-2",
        card && "rounded-card border bg-white p-6 shadow-card sm:p-8",
        className,
      )}
    >
      <p className="font-heading text-h2 text-navy-700 on-dark:text-white">
        <AnimatedCounter value={value} prefix={prefix} suffix={suffix} decimals={decimals} />
      </p>
      <p className="font-semibold text-navy-700 on-dark:text-accent-400">{label}</p>
      {description && <p className="text-sm text-slate-600 on-dark:text-ice-50">{description}</p>}
    </div>
  );
}
