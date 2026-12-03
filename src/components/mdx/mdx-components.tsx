import Link from "next/link";
import { Info, Lightbulb, TriangleAlert } from "lucide-react";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { ResponsiveImage } from "@/components/ui/responsive-image";
import type { ImageSlotId } from "@/config/images";
import { uiCopy } from "@/content/ui";
import { cn } from "@/lib/utils";

/* ---------- custom components available inside MDX ---------- */

const CALLOUTS = {
  info: { icon: Info, label: "Note", className: "border-brand-500 bg-ice-50" },
  tip: { icon: Lightbulb, label: "Tip", className: "border-accent-400 bg-ice-50" },
  warning: { icon: TriangleAlert, label: "Warning", className: "border-navy-700 bg-ice-50" },
} as const;

/** <Callout type="info|tip|warning" title="Optional">…</Callout> */
export function Callout({
  type = "info",
  title,
  children,
}: {
  type?: keyof typeof CALLOUTS;
  title?: string;
  children: ReactNode;
}) {
  const c = CALLOUTS[type];
  const Icon = c.icon;
  return (
    <aside
      role="note"
      className={cn("my-8 flex gap-4 rounded-input border-l-4 p-5 not-italic", c.className)}
    >
      <Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-brand-600" />
      <div className="min-w-0 [&>p]:my-0 [&>p+p]:mt-3">
        <p className="mb-1 font-semibold text-navy-700">{title ?? c.label}</p>
        {children}
      </div>
    </aside>
  );
}

/** <Figure slot="svc-storage" caption="…" />: images always come from the manifest. */
export function Figure({
  slot,
  caption,
  alt,
}: {
  slot: ImageSlotId;
  caption?: string;
  alt?: string;
}) {
  return (
    <figure className="my-10">
      <ResponsiveImage slot={slot} usage="half" alt={alt} className="rounded-card shadow-card" />
      {caption && <figcaption className="mt-3 text-sm text-slate-600">{caption}</figcaption>}
    </figure>
  );
}

/* ---------- element styling ("prose" without a plugin, all tokens) ---------- */

const isExternal = (href = "") => /^(https?:)?\/\//.test(href);

export const mdxComponents = {
  h2: (p: ComponentPropsWithoutRef<"h2">) => (
    <h2 {...p} className="mt-12 mb-4 text-h2 first:mt-0" />
  ),
  h3: (p: ComponentPropsWithoutRef<"h3">) => <h3 {...p} className="mt-8 mb-3 text-h3" />,
  p: (p: ComponentPropsWithoutRef<"p">) => (
    <p {...p} className="my-5 text-lead leading-relaxed text-slate-600" />
  ),
  a: ({ href = "", children, ...rest }: ComponentPropsWithoutRef<"a">) => {
    const className =
      "font-semibold text-brand-600 underline underline-offset-4 hover:text-navy-700";
    return isExternal(href) ? (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className} {...rest}>
        {children}
      </a>
    ) : (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  },
  ul: (p: ComponentPropsWithoutRef<"ul">) => (
    <ul
      {...p}
      className="my-5 list-disc space-y-2 pl-6 text-lead text-slate-600 marker:text-brand-600"
    />
  ),
  ol: (p: ComponentPropsWithoutRef<"ol">) => (
    <ol
      {...p}
      className="my-5 list-decimal space-y-2 pl-6 text-lead text-slate-600 marker:font-semibold marker:text-navy-700"
    />
  ),
  li: (p: ComponentPropsWithoutRef<"li">) => <li {...p} className="pl-1" />,
  strong: (p: ComponentPropsWithoutRef<"strong">) => (
    <strong {...p} className="font-semibold text-navy-700" />
  ),
  blockquote: (p: ComponentPropsWithoutRef<"blockquote">) => (
    <blockquote
      {...p}
      className="my-8 border-l-4 border-accent-400 pl-5 text-navy-700 italic [&>p]:text-navy-700"
    />
  ),
  hr: () => <hr className="my-12 border-border" />,
  code: (p: ComponentPropsWithoutRef<"code">) => (
    <code
      {...p}
      className="rounded-md bg-ice-50 px-1.5 py-0.5 font-mono text-[0.9em] text-navy-700 [pre_&]:bg-transparent [pre_&]:p-0 [pre_&]:text-ice-50"
    />
  ),
  pre: (p: ComponentPropsWithoutRef<"pre">) => (
    <pre
      {...p}
      tabIndex={0}
      className="my-8 overflow-x-auto rounded-input bg-navy-900 p-5 font-mono text-sm leading-relaxed text-ice-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
    />
  ),
  table: (p: ComponentPropsWithoutRef<"table">) => (
    <div
      role="region"
      aria-label={uiCopy.scrollableTable}
      tabIndex={0}
      className="my-8 overflow-x-auto rounded-card border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
    >
      <table {...p} className="w-full min-w-[32rem] text-left text-sm sm:text-body" />
    </div>
  ),
  thead: (p: ComponentPropsWithoutRef<"thead">) => <thead {...p} className="bg-ice-50" />,
  th: (p: ComponentPropsWithoutRef<"th">) => (
    <th {...p} className="border-b px-4 py-3 font-semibold text-navy-700" />
  ),
  td: (p: ComponentPropsWithoutRef<"td">) => (
    <td {...p} className="border-b px-4 py-3 align-top text-slate-600 [tr:last-child_&]:border-0" />
  ),
  /** Raw markdown images are not allowed (images come from the manifest); use <Figure slot="…" />. */
  img: () => null,
  Callout,
  Figure,
};
