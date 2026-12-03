import { CircleCheck } from "lucide-react";
import { FadeIn } from "@/components/ui/fade-in";
import { Section } from "@/components/ui/section";
import { SectionHeading, TwoTone } from "@/components/ui/section-heading";
import { technologies } from "@/config/technologies";
import { homeTechStack as c } from "@/content/home";
import { getPartners } from "@/lib/content";
import { TechStackGrid, type TechItem } from "./tech-stack-grid";

/* Partners carry their own domains; storage counts as compute here. */
const techItems = (partners: Awaited<ReturnType<typeof getPartners>>): TechItem[] => [
  ...partners.map((p) => ({
    key: p.slug,
    name: p.name,
    logo: p.logo,
    categories: p.domain.map((d) => (d === "storage" ? "compute" : d)),
  })),
  ...technologies.map((t) => ({
    key: t.slug,
    name: t.name,
    logo: t.logo,
    categories: ["software"],
  })),
];

/** 4. Technology stack: reasons on the left, filterable logo grid on the right. */
export async function TechStackSection() {
  const items = techItems(await getPartners());
  return (
    <Section variant="white" aria-labelledby="tech-title">
      <FadeIn>
        <div className="grid gap-12 lg:grid-cols-[2fr_3fr] lg:gap-16">
          <div className="flex flex-col gap-8">
            <SectionHeading
              id="tech-title"
              eyebrow={c.eyebrow}
              title={
                <TwoTone before={c.titleBefore} highlight={c.titleHighlight} after={c.titleAfter} />
              }
              lead={c.lead}
            />
            <ul className="flex flex-col gap-5">
              {c.reasons.map((r) => (
                <li key={r.title} className="flex gap-4">
                  <CircleCheck aria-hidden className="mt-0.5 size-6 shrink-0 text-brand-600" />
                  <div>
                    <h3 className="font-sans text-body font-semibold tracking-normal text-navy-700">
                      {r.title}
                    </h3>
                    <p className="mt-1 text-slate-600">{r.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <TechStackGrid items={items} filters={c.filters} filterLabel={c.filterLabel} />
        </div>
      </FadeIn>
    </Section>
  );
}
