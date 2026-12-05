import type { Metadata } from "next";
import { BadgeCheck, Scale, Users } from "lucide-react";
import { FeatureCard } from "@/components/cards/feature-card";
import { LogoTile } from "@/components/cards/logo-tile";
import { CtaPanel } from "@/components/sections/home/cta-panel";
import { PartnerTile, type PartnerTileData } from "@/components/sections/partners/partner-tile";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { FadeIn } from "@/components/ui/fade-in";
import { Section } from "@/components/ui/section";
import { SectionHeading, TwoTone } from "@/components/ui/section-heading";

import { technologies } from "@/config/technologies";
import { partnersPage as c } from "@/content/partners-page";
import { getPartners, getServices } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: c.meta.title,
  description: c.meta.description,
  path: "/partners",
});

const PRINCIPLE_ICONS = [Scale, BadgeCheck, Users];
const isConfirmed = (level: string) => level.trim() !== "" && !/^todo/i.test(level);

export default async function PartnersPage() {
  const [partners, services] = await Promise.all([getPartners(), getServices()]);
  const label = (d: string) => c.groups.find((g) => g.domain === d)?.label ?? d;

  const tile = (p: (typeof partners)[number]): PartnerTileData => ({
    slug: p.slug,
    name: p.name,
    logo: p.logo,
    website: p.website,
    level: isConfirmed(p.level) ? p.level : c.levelPending,
    levelConfirmed: isConfirmed(p.level),
    capabilities: p.capabilities,
    intro: p.intro,
    logoShape: p.logoShape,
    otherDomains: p.domain.slice(1).map(label),
    services: services
      .filter((s) => s.partners.includes(p.slug))
      .map((s) => ({ href: `/services/${s.slug}`, title: s.title })),
  });

  // Each partner appears once, under its primary (first) domain.
  const groups = c.groups
    .map((g) => ({ ...g, partners: partners.filter((p) => p.domain[0] === g.domain) }))
    .filter((g) => g.partners.length > 0);

  return (
    <>
      {/* Intro: vendor-neutral engineering */}
      <Section variant="ice" className="pt-10 lg:pt-14">
        <Breadcrumbs items={[{ label: c.breadcrumb }]} className="mb-8" />
        <SectionHeading
          as="h1"
          eyebrow={c.eyebrow}
          title={<TwoTone before={c.titleBefore} highlight={c.titleHighlight} />}
          lead={c.lead}
          className="mb-12"
        />
        <ul className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {c.principles.map((pr, i) => (
            <li key={pr.title}>
              <FeatureCard
                icon={PRINCIPLE_ICONS[i]}
                title={pr.title}
                text={pr.text}
                headingLevel="h2"
              />
            </li>
          ))}
        </ul>
      </Section>

      {/* Partners grouped by domain */}
      <Section variant="white" aria-labelledby="groups-title">
        <SectionHeading
          id="groups-title"
          eyebrow={c.groupsEyebrow}
          title={<TwoTone before={c.groupsTitleBefore} highlight={c.groupsTitleHighlight} />}
          lead={c.groupsLead}
          className="mb-4"
        />
        <p className="mb-12 text-sm text-slate-600 italic">{c.pendingNote}</p>
        <div className="flex flex-col gap-12">
          {groups.map((g) => (
            <FadeIn key={g.domain}>
              <section aria-labelledby={`group-${g.domain}`}>
                <h3
                  id={`group-${g.domain}`}
                  className="mb-5 flex items-center gap-3 font-sans text-sm font-semibold tracking-[0.12em] text-navy-700 uppercase"
                >
                  {g.label}
                  <span className="h-px flex-1 bg-border" aria-hidden />
                </h3>
                <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
                  {g.partners.map((p) => {
                    const data = tile(p);
                    return (
                      <li key={p.slug}>
                        <PartnerTile
                          partner={data}
                          copy={{
                            levelLabel: c.levelLabel,
                            capabilitiesLabel: c.capabilitiesLabel,
                            alsoIn: c.alsoIn,
                            panelTitle: c.panel.title(p.name),
                            panelEmpty: c.panel.empty,
                            websiteLabel: c.panel.website(p.name),
                            close: c.panel.close,
                          }}
                        />
                      </li>
                    );
                  })}
                </ul>
              </section>
            </FadeIn>
          ))}
        </div>
      </Section>

      {/* Technology stack: clearly not partnerships */}
      <Section variant="ice" aria-labelledby="tech-title">
        <FadeIn>
          <div className="flex flex-col gap-2 border-l-4 border-brand-500 pl-5">
            <p className="eyebrow text-brand-600">{c.tech.eyebrow}</p>
            <h2 id="tech-title" className="text-h3">
              {c.tech.title}
            </h2>
            <p className="text-sm text-slate-600">{c.tech.note}</p>
          </div>
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-6">
            {technologies.map((tech) => (
              <li key={tech.slug}>
                <LogoTile partner={tech} />
              </li>
            ))}
          </ul>
        </FadeIn>
      </Section>

      <CtaPanel />
    </>
  );
}
