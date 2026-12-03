import type { Metadata } from "next";
import { Clock, Compass, Mail, MapPin, Phone, ShieldCheck, Target } from "lucide-react";
import { FeatureCard } from "@/components/cards/feature-card";
import { TeamCard } from "@/components/cards/team-card";
import { CtaPanel } from "@/components/sections/home/cta-panel";
import { Timeline } from "@/components/sections/shared/timeline";
import { Accordion } from "@/components/ui/accordion";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { CONTENT_ICONS } from "@/components/ui/content-icon";
import { FadeIn } from "@/components/ui/fade-in";
import { JsonLd } from "@/components/ui/json-ld";
import { MapEmbed } from "@/components/ui/map-embed";
import { ResponsiveImage } from "@/components/ui/responsive-image";
import { Section } from "@/components/ui/section";
import { SectionHeading, TwoTone } from "@/components/ui/section-heading";
import { contactLinksFor, formatAddress, siteConfig } from "@/config/site";
import { aboutPage as c } from "@/content/about-page";
import { contactPage } from "@/content/contact-page";
import { getFaqs, getImageSlot, getSiteSettings, getTeam } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const heroImg = (await getImageSlot(c.heroImage)).desktop;
  return {
    title: c.meta.title,
    description: c.meta.description,
    alternates: { canonical: "/about" },
    openGraph: {
      title: `${c.meta.title} | ${siteConfig.name}`,
      description: c.meta.description,
      url: "/about",
      images: [
        { url: heroImg.src, width: heroImg.width, height: heroImg.height, alt: c.meta.title },
      ],
    },
  };
}

export default async function AboutPage() {
  const [leaders, faqs] = await Promise.all([getTeam("leadership"), getFaqs()]);
  const { contact } = await getSiteSettings();
  const links = contactLinksFor(contact);

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };

  return (
    <>
      <JsonLd data={faqJsonLd} />

      {/* Hero */}
      <Section variant="ice" className="pt-10 lg:pt-14">
        <Breadcrumbs items={[{ label: c.breadcrumb }]} className="mb-8" />
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <SectionHeading
            as="h1"
            eyebrow={c.eyebrow}
            title={
              <TwoTone before={c.titleBefore} highlight={c.titleHighlight} after={c.titleAfter} />
            }
            lead={c.lead}
          />
          <ResponsiveImage slot={c.heroImage} usage="hero" className="rounded-card shadow-card" />
        </div>
      </Section>

      {/* Story + timeline */}
      <Section variant="white" aria-labelledby="story-title">
        <FadeIn>
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
            <div className="flex flex-col gap-5">
              <SectionHeading
                id="story-title"
                eyebrow={c.storyEyebrow}
                title={<TwoTone before={c.storyTitleBefore} highlight={c.storyTitleHighlight} />}
              />
              {c.story.map((p, i) => (
                <p key={i} className="text-lead text-slate-600">
                  {p}
                </p>
              ))}
            </div>
            <ResponsiveImage
              slot={c.storyImage}
              usage="half"
              className="rounded-card shadow-card"
            />
          </div>
          <div className="mt-16">
            <Timeline items={c.timeline} />
          </div>
        </FadeIn>
      </Section>

      {/* Mission + vision */}
      <Section variant="navy" aria-label={`${c.missionTitle} / ${c.visionTitle}`}>
        <FadeIn>
          <div className="grid gap-10 md:grid-cols-2 md:gap-16">
            {[
              { icon: Target, title: c.missionTitle, text: c.mission },
              { icon: Compass, title: c.visionTitle, text: c.vision },
            ].map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex flex-col gap-4">
                <span className="flex size-12 items-center justify-center rounded-input bg-white/10 text-accent-400">
                  <Icon aria-hidden className="size-6" strokeWidth={1.75} />
                </span>
                <h2 className="text-h2 text-white">{title}</h2>
                <p className="text-lead text-ice-50">{text}</p>
              </div>
            ))}
          </div>
        </FadeIn>
      </Section>

      {/* Values */}
      <Section variant="white" aria-labelledby="values-title">
        <FadeIn>
          <SectionHeading
            id="values-title"
            eyebrow={c.valuesEyebrow}
            title={<TwoTone before={c.valuesTitleBefore} highlight={c.valuesTitleHighlight} />}
            className="mb-10"
          />
          <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {c.values.map((v) => (
              <li key={v.title}>
                <FeatureCard title={v.title} text={v.text} />
              </li>
            ))}
          </ul>
        </FadeIn>
      </Section>

      {/* Leadership */}
      <Section variant="ice" aria-labelledby="leadership-title">
        <FadeIn>
          <SectionHeading
            id="leadership-title"
            eyebrow={c.leadershipEyebrow}
            title={
              <TwoTone before={c.leadershipTitleBefore} highlight={c.leadershipTitleHighlight} />
            }
            className="mb-4"
          />
          <p className="mb-10 text-sm text-slate-600 italic">{c.leadershipNote}</p>
          <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {leaders.map((m) => (
              <li key={m.slug}>
                <TeamCard
                  name={m.name}
                  role={m.role}
                  bio={m.bio}
                  image={m.image}
                  linkedin={m.linkedin}
                />
              </li>
            ))}
          </ul>
        </FadeIn>
      </Section>

      {/* Teams */}
      <Section variant="white" aria-labelledby="teams-title">
        <FadeIn>
          <SectionHeading
            id="teams-title"
            eyebrow={c.teamsEyebrow}
            title={<TwoTone before={c.teamsTitleBefore} highlight={c.teamsTitleHighlight} />}
            className="mb-10"
          />
          <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {c.teams.map((t) => (
              <li key={t.title}>
                <FeatureCard icon={CONTENT_ICONS[t.icon]} title={t.title} text={t.text} />
              </li>
            ))}
          </ul>
        </FadeIn>
      </Section>

      {/* Certifications */}
      <Section variant="ice" aria-labelledby="certs-title">
        <FadeIn>
          <SectionHeading
            id="certs-title"
            eyebrow={c.certsEyebrow}
            title={<TwoTone before={c.certsTitleBefore} highlight={c.certsTitleHighlight} />}
            className="mb-4"
          />
          <p className="mb-10 text-sm text-slate-600 italic">{c.certsNote}</p>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {c.certifications.map((cert) => (
              <li
                key={cert.name}
                data-tone="light"
                className="flex items-center gap-4 rounded-card border border-dashed border-navy-700/30 bg-white p-5"
              >
                <span className="flex size-14 shrink-0 items-center justify-center rounded-button bg-navy-band text-accent-400">
                  <ShieldCheck aria-hidden className="size-7" strokeWidth={1.75} />
                </span>
                <span>
                  <span className="block font-heading font-bold text-navy-700">{cert.name}</span>
                  <span className="block text-sm text-slate-600">{cert.detail}</span>
                </span>
              </li>
            ))}
          </ul>
        </FadeIn>
      </Section>

      {/* Offices */}
      <Section variant="white" aria-labelledby="offices-title">
        <FadeIn>
          <div className="grid gap-10 lg:grid-cols-[2fr_3fr] lg:items-center lg:gap-16">
            <div className="flex flex-col gap-6">
              <SectionHeading
                id="offices-title"
                eyebrow={c.officesEyebrow}
                title={
                  <TwoTone before={c.officesTitleBefore} highlight={c.officesTitleHighlight} />
                }
              />
              <div data-tone="light" className="rounded-card border bg-ice-50 p-6">
                <h3 className="text-h3">{c.headOffice}</h3>
                <ul className="mt-4 flex flex-col gap-3 text-slate-600">
                  <li className="flex gap-3">
                    <MapPin aria-hidden className="mt-0.5 size-5 shrink-0 text-brand-600" />
                    <address className="not-italic">{formatAddress(contact)}</address>
                  </li>
                  <li className="flex gap-3">
                    <Phone aria-hidden className="mt-0.5 size-5 shrink-0 text-brand-600" />
                    <a href={links.tel} className="text-brand-600 hover:underline">
                      {contact.phoneDisplay}
                    </a>
                  </li>
                  <li className="flex gap-3">
                    <Mail aria-hidden className="mt-0.5 size-5 shrink-0 text-brand-600" />
                    <a href={links.mailto} className="break-all text-brand-600 hover:underline">
                      {contact.email}
                    </a>
                  </li>
                  <li className="flex gap-3">
                    <Clock aria-hidden className="mt-0.5 size-5 shrink-0 text-brand-600" />
                    {contact.hours}
                  </li>
                </ul>
              </div>
              <p className="text-sm text-slate-600">{c.officesNote}</p>
            </div>
            <MapEmbed
              label={contactPage.mapLabel}
              placeholder={contactPage.mapPlaceholder}
              embedUrl={contact.address.mapEmbedUrl}
            />
          </div>
        </FadeIn>
      </Section>

      {/* FAQ */}
      <Section variant="ice" aria-labelledby="faq-title">
        <FadeIn>
          <div className="grid gap-10 lg:grid-cols-[5fr_7fr] lg:gap-16">
            <SectionHeading
              id="faq-title"
              eyebrow={c.faqEyebrow}
              title={
                <TwoTone
                  before={c.faqTitleBefore}
                  highlight={c.faqTitleHighlight}
                  after={c.faqTitleAfter}
                />
              }
            />
            <Accordion
              items={faqs.map((f) => ({ id: f.id, question: f.question, answer: f.answer }))}
            />
          </div>
        </FadeIn>
      </Section>

      <CtaPanel />
    </>
  );
}
