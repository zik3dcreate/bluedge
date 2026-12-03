import type { ReactNode } from "react";
import { Eyebrow } from "@/components/ui/eyebrow";
import { cn } from "@/lib/utils";

/**
 * The Bluedge signature two-tone headline word.
 * brand-600 on light surfaces, accent-400 on dark (see CLAUDE.md contrast rules).
 */
export function Highlight({ children }: { children: ReactNode }) {
  return <span className="text-brand-600 on-dark:text-accent-400">{children}</span>;
}

type SectionHeadingProps = {
  eyebrow?: ReactNode;
  /** Headline; wrap one word in <Highlight>. */
  title: ReactNode;
  lead?: ReactNode;
  align?: "left" | "center";
  /** Heading level: h2 by default, h1 for page heroes. */
  as?: "h1" | "h2";
  /** id for the heading, so a Section can reference it with aria-labelledby. */
  id?: string;
  className?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  lead,
  align = "left",
  as: Heading = "h2",
  id,
  className,
}: SectionHeadingProps) {
  const centered = align === "center";
  return (
    <div
      className={cn(
        "flex max-w-3xl flex-col gap-4",
        centered && "mx-auto items-center text-center",
        className,
      )}
    >
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <Heading
        id={id}
        className={cn(Heading === "h1" ? "text-h1" : "text-h2", "text-navy-700 on-dark:text-white")}
      >
        {title}
      </Heading>
      {lead && <p className="text-lead text-slate-600 on-dark:text-ice-50">{lead}</p>}
    </div>
  );
}

/** Builds a two-tone headline from content parts: "before <Highlight> after". */
export function TwoTone({
  before,
  highlight,
  after,
}: {
  before?: string;
  highlight: string;
  after?: string;
}) {
  return (
    <>
      {before && `${before} `}
      <Highlight>{highlight}</Highlight>
      {/* No space before trailing punctuation: "outcomes, not boxes" */}
      {after && (/^[,.;:!?]/.test(after) ? after : ` ${after}`)}
    </>
  );
}
