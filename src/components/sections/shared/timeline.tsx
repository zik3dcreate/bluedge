import { FadeIn } from "@/components/ui/fade-in";

type Milestone = { year: string; title: string; text: string };

/**
 * Milestone timeline: vertical on mobile/tablet (line down the left through
 * the year markers), horizontal from lg (line across through the markers).
 */
export function Timeline({ items }: { items: Milestone[] }) {
  return (
    <ol className="relative grid gap-8 lg:auto-cols-fr lg:grid-flow-col lg:gap-6">
      {/* Connector: x = marker centre (12px) / y = marker centre (12px) */}
      <span
        aria-hidden
        className="absolute top-2 bottom-2 left-3 w-0.5 bg-brand-500/40 lg:top-3 lg:right-0 lg:bottom-auto lg:left-0 lg:h-0.5 lg:w-auto"
      />
      {items.map((m, i) => (
        <FadeIn
          as="li"
          key={`${m.year}-${m.title}`}
          delay={i * 80}
          className="relative pl-12 lg:pt-12 lg:pl-0"
        >
          <span
            aria-hidden
            className="absolute top-0 left-0 flex size-6 items-center justify-center rounded-button bg-white ring-4 ring-ice-50"
          >
            <span className="size-3 rounded-button bg-accent-400" />
          </span>
          <p className="font-heading text-h3 font-extrabold text-brand-600">{m.year}</p>
          <h3 className="mt-1 font-sans text-body font-semibold tracking-normal text-navy-700">
            {m.title}
          </h3>
          <p className="mt-1 text-slate-600">{m.text}</p>
        </FadeIn>
      ))}
    </ol>
  );
}
