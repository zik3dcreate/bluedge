import { StatCard } from "@/components/cards/stat-card";
import { FadeIn } from "@/components/ui/fade-in";
import { Section } from "@/components/ui/section";
import { homeStats as c } from "@/content/home";

/** 2. Credibility band (navy). ⚠ Values are TODO placeholders (src/content/home.ts). */
export function StatsBand() {
  return (
    <Section variant="navy" aria-labelledby="stats-title" className="lg:py-20">
      <FadeIn>
        <h2 id="stats-title" className="sr-only">
          {c.title}
        </h2>
        <ul className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4 lg:divide-x lg:divide-white/15">
          {c.items.map((s) => (
            <li key={s.id} className="lg:px-8 lg:first:pl-0">
              <StatCard value={s.value} suffix={s.suffix} label={s.label} />
            </li>
          ))}
        </ul>
        <p className="mt-8 text-xs text-ice-50/80 italic">{c.note}</p>
      </FadeIn>
    </Section>
  );
}
