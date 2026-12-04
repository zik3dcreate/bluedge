import { AnimatedCounter } from "@/components/ui/animated-counter";
import { cn } from "@/lib/utils";

type StatCardProps = {
  /**
   * A number, or a display string such as "99.9%", "24/7", "<15 min" or
   * "2,000+". Strings with a leading number animate that number; others
   * (e.g. "N+1", "Monthly") render as-is.
   */
  value: number | string;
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

/** Splits "<15 min" into { prefix: "<", value: 15, decimals: 0, suffix: " min" }. */
function parseStat(value: string) {
  const m = value.match(/^([^\d]*?)(\d[\d,]*(?:\.\d+)?)(.*)$/);
  if (!m) return null;
  const [, prefix = "", num = "", suffix = ""] = m;
  const n = Number(num.replace(/,/g, ""));
  if (!Number.isFinite(n)) return null;
  return { prefix, value: n, decimals: num.split(".")[1]?.length ?? 0, suffix };
}

/** Big (animated where possible) stat + label. Works on white, ice and navy surfaces. */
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
  const parsed =
    typeof value === "number"
      ? { prefix: prefix ?? "", value, decimals: decimals ?? 0, suffix: suffix ?? "" }
      : parseStat(value);

  return (
    <div
      data-tone={card ? "light" : undefined}
      className={cn(
        "flex flex-col gap-2",
        card && "h-full rounded-card border bg-white p-6 shadow-card sm:p-8",
        className,
      )}
    >
      <p className="font-heading text-h2 whitespace-nowrap text-navy-700 on-dark:text-white">
        {parsed ? (
          <AnimatedCounter
            value={parsed.value}
            prefix={parsed.prefix}
            suffix={parsed.suffix}
            decimals={parsed.decimals}
          />
        ) : (
          value
        )}
      </p>
      <p className="font-semibold text-navy-700 on-dark:text-accent-400">{label}</p>
      {description && <p className="text-sm text-slate-600 on-dark:text-ice-50">{description}</p>}
    </div>
  );
}
