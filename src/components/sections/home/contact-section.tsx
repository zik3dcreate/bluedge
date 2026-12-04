import { Clock, Mail, MapPin, Phone } from "lucide-react";
import type { ReactNode } from "react";
import { LazyContactForm } from "@/components/forms/lazy-contact-form";
import { WhatsAppIcon } from "@/components/ui/brand-icons";
import { WhatsAppLink } from "@/components/ui/whatsapp-link";
import { integrations } from "@/config/integrations";
import { MapEmbed } from "@/components/ui/map-embed";
import { FadeIn } from "@/components/ui/fade-in";
import { Section } from "@/components/ui/section";
import { SectionHeading, TwoTone } from "@/components/ui/section-heading";
import { contactLinksFor, formatAddress } from "@/config/site";
import { getSiteSettings } from "@/lib/content";
import { footerContent } from "@/content/footer";
import { homeContact as c } from "@/content/home";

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
  "inline-flex min-h-11 min-w-11 items-center rounded-sm text-brand-600 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500";

type ContactSectionProps = {
  eyebrow?: string;
  /** Headline; defaults to the homepage two-tone heading. */
  title?: ReactNode;
  lead?: string;
  /** Pre-select a service in the form (service slug). */
  defaultService?: string;
  defaultMessage?: string;
  idPrefix?: string;
  /** Section id (anchor target). */
  sectionId?: string;
};

/** Contact block: details + map placeholder (left), contact form UI (right). Reused on service pages. */
export async function ContactSection({
  eyebrow = c.eyebrow,
  title = <TwoTone before={c.titleBefore} highlight={c.titleHighlight} />,
  lead = c.lead,
  defaultService,
  defaultMessage,
  idPrefix = "home-contact",
  sectionId = "contact",
}: ContactSectionProps = {}) {
  const { contact } = await getSiteSettings();
  const links = contactLinksFor(contact);
  const l = footerContent.contactLabels;
  return (
    <Section variant="ice" id={sectionId} aria-labelledby="contact-title">
      <FadeIn>
        <div className="grid gap-12 lg:grid-cols-[2fr_3fr] lg:gap-16">
          <div className="flex min-w-0 flex-col gap-8">
            <SectionHeading id="contact-title" eyebrow={eyebrow} title={title} lead={lead} />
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
              {integrations.whatsapp.enabled && (
                <Row icon={<WhatsAppIcon className="size-5" />} label={l.whatsapp}>
                  <WhatsAppLink number={contact.whatsapp} className={linkClass}>
                    {l.whatsappAction}
                  </WhatsAppLink>
                </Row>
              )}
              <Row icon={<Clock aria-hidden className="size-5" />} label={l.hours}>
                {contact.hours}
              </Row>
            </ul>
            <MapEmbed
              label={c.mapLabel}
              placeholder={c.mapPlaceholder}
              embedUrl={contact.address.mapEmbedUrl}
            />
          </div>
          <LazyContactForm
            idPrefix={idPrefix}
            defaultService={defaultService}
            defaultMessage={defaultMessage}
          />
        </div>
      </FadeIn>
    </Section>
  );
}
