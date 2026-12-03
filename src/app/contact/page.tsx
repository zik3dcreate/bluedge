import type { Metadata } from "next";
import { Suspense } from "react";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import type { ReactNode } from "react";
import { BookCallSection } from "@/components/sections/contact/book-call-section";
import { ContactTabs } from "@/components/sections/contact/contact-tabs";
import { WhatsAppIcon } from "@/components/ui/brand-icons";
import { WhatsAppLink } from "@/components/ui/whatsapp-link";
import { integrations } from "@/config/integrations";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { MapEmbed } from "@/components/ui/map-embed";
import { Section } from "@/components/ui/section";
import { SectionHeading, TwoTone } from "@/components/ui/section-heading";
import { contactLinksFor, formatAddress, siteConfig } from "@/config/site";
import { contactPage as c } from "@/content/contact-page";
import { footerContent } from "@/content/footer";
import { getSiteSettings } from "@/lib/content";

export const metadata: Metadata = {
  title: c.meta.title,
  description: c.meta.description,
  alternates: { canonical: "/contact" },
  openGraph: {
    title: `${c.meta.title} | ${siteConfig.name}`,
    description: c.meta.description,
    url: "/contact",
  },
};

function Row({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <li className="flex gap-4">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-input bg-white text-brand-600 shadow-card">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-navy-700">{label}</p>
        <div className="break-words text-slate-600">{children}</div>
      </div>
    </li>
  );
}

const linkClass =
  "rounded-sm text-brand-600 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500";

/** Same size as the form so nothing jumps while the tabs hydrate. */
function FormSkeleton() {
  return (
    <div
      aria-hidden
      className="min-h-[60rem] rounded-card border bg-white shadow-card sm:min-h-[46rem]"
    />
  );
}

export default async function ContactPage() {
  const { contact } = await getSiteSettings();
  const links = contactLinksFor(contact);
  const l = footerContent.contactLabels;

  return (
    <>
      <Section variant="ice" className="pt-10 pb-10 lg:pt-14 lg:pb-12">
        <Breadcrumbs items={[{ label: c.breadcrumb }]} className="mb-8" />
        <SectionHeading
          as="h1"
          eyebrow={c.eyebrow}
          title={<TwoTone before={c.titleBefore} highlight={c.titleHighlight} />}
          lead={c.lead}
        />
      </Section>

      <Section variant="white" className="pt-10 lg:pt-14">
        {/* Form first in the DOM so it comes first on mobile; on desktop it sits on the right. */}
        <div className="grid gap-12 lg:grid-cols-[2fr_3fr] lg:gap-16">
          <div className="min-w-0 lg:order-2">
            <Suspense fallback={<FormSkeleton />}>
              <ContactTabs
                labels={{ tabs: c.tabsLabel, enquiry: c.tabs.enquiry, quote: c.tabs.quote }}
              />
            </Suspense>
          </div>

          <div
            data-track-location="contact_details"
            className="flex min-w-0 flex-col gap-8 lg:order-1"
          >
            <h2 className="text-h3">{c.detailsTitle}</h2>
            <ul className="flex flex-col gap-5">
              <Row icon={<MapPin aria-hidden className="size-5" />} label={l.address}>
                <address className="not-italic">{formatAddress(contact)}</address>
              </Row>
              <Row icon={<Phone aria-hidden className="size-5" />} label={l.phone}>
                <a href={links.tel} className={linkClass}>
                  {contact.phoneDisplay}
                </a>
              </Row>
              <Row icon={<Mail aria-hidden className="size-5" />} label={l.email}>
                <a href={links.mailto} className={linkClass}>
                  {contact.email}
                </a>
              </Row>
              <Row icon={<Clock aria-hidden className="size-5" />} label={l.hours}>
                {contact.hours}
              </Row>
            </ul>
            {integrations.whatsapp.enabled && (
              <WhatsAppLink
                number={contact.whatsapp}
                data-track-location="contact_page"
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-button bg-accent-400 px-6 text-sm font-semibold text-navy-900 transition-colors hover:bg-brand-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 sm:w-auto sm:self-start"
              >
                <WhatsAppIcon className="size-5" />
                {c.whatsappCta}
              </WhatsAppLink>
            )}
            <MapEmbed
              label={c.mapLabel}
              placeholder={c.mapPlaceholder}
              embedUrl={contact.address.mapEmbedUrl}
            />
          </div>
        </div>
      </Section>

      <BookCallSection />
    </>
  );
}
