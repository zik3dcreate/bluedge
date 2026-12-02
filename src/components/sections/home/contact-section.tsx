import { Clock, Mail, MapPin, Phone } from "lucide-react";
import type { ReactNode } from "react";
import { LazyContactForm } from "@/components/forms/lazy-contact-form";
import { WhatsAppIcon } from "@/components/ui/brand-icons";
import { CircuitPattern } from "@/components/ui/circuit-pattern";
import { FadeIn } from "@/components/ui/fade-in";
import { Section } from "@/components/ui/section";
import { SectionHeading, TwoTone } from "@/components/ui/section-heading";
import { contactLinks, formatAddress, siteConfig } from "@/config/site";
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
  "rounded-sm text-brand-600 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500";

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
export function ContactSection({
  eyebrow = c.eyebrow,
  title = <TwoTone before={c.titleBefore} highlight={c.titleHighlight} />,
  lead = c.lead,
  defaultService,
  defaultMessage,
  idPrefix = "home-contact",
  sectionId = "contact",
}: ContactSectionProps = {}) {
  const { contact } = siteConfig;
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
                <a href={contactLinks.tel} className={linkClass}>
                  {contact.phoneDisplay}
                </a>
              </Row>
              <Row icon={<Mail aria-hidden className="size-5" />} label={l.email}>
                <a href={contactLinks.mailto} className={linkClass}>
                  {contact.email}
                </a>
              </Row>
              <Row icon={<WhatsAppIcon className="size-5" />} label={l.whatsapp}>
                <a
                  href={contactLinks.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  {l.whatsappAction}
                </a>
              </Row>
              <Row icon={<Clock aria-hidden className="size-5" />} label={l.hours}>
                {contact.hours}
              </Row>
            </ul>
            {/* Map placeholder (interactive map: prompt 17) */}
            <div
              role="img"
              aria-label={c.mapLabel}
              className="relative isolate flex aspect-video items-center justify-center overflow-hidden rounded-card border bg-white p-6 text-center"
            >
              <CircuitPattern className="absolute inset-0 -z-10 size-full text-brand-500/15" />
              <div className="flex flex-col items-center gap-2">
                <MapPin aria-hidden className="size-8 text-brand-600" />
                <p className="max-w-xs text-sm text-slate-600">{c.mapPlaceholder}</p>
              </div>
            </div>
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
