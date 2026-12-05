import Link from "next/link";
import { Clock, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import type { ComponentType, SVGProps } from "react";
import { CookieSettingsButton } from "@/components/consent/cookie-settings-button";
import { LazyNewsletterForm } from "@/components/forms/lazy-newsletter-form";
import { FooterColumn } from "@/components/layout/footer-column";
import { Logo } from "@/components/layout/logo";
import {
  FacebookIcon,
  InstagramIcon,
  LinkedInIcon,
  WhatsAppIcon,
  XIcon,
} from "@/components/ui/brand-icons";
import { contactLinksFor, formatAddress, siteConfig, type SiteConfig } from "@/config/site";
import { getSiteSettings } from "@/lib/content";
import { WhatsAppLink } from "@/components/ui/whatsapp-link";
import { integrations } from "@/config/integrations";
import { consentContent } from "@/content/consent";
import { footerContent as f, socialLabels } from "@/content/footer";
import { newsletterContent as n } from "@/content/insights-page";
import { navServices, serviceHref } from "@/content/navigation";

type SocialKey = keyof SiteConfig["social"];

const SOCIAL_ICONS: Partial<Record<SocialKey, ComponentType<SVGProps<SVGSVGElement>>>> = {
  linkedin: LinkedInIcon,
  facebook: FacebookIcon,
  instagram: InstagramIcon,
  x: XIcon,
};

const SOCIAL_ORDER: SocialKey[] = ["linkedin", "facebook", "instagram", "x"];

/* White at 80% opacity, white on hover (on navy-900: well above AA). */
const footerLink =
  "inline-flex min-h-11 min-w-11 items-center rounded-sm text-white/80 transition-colors hover:text-white focus-visible:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export async function SiteFooter() {
  const { contact, social } = await getSiteSettings();
  const links = contactLinksFor(contact);
  const year = new Date().getFullYear();
  const socials = SOCIAL_ORDER.filter((key) => social[key] && SOCIAL_ICONS[key]);

  return (
    <footer data-tone="dark" className="bg-navy-band text-white/80">
      <div className="container-site pt-16 pb-24 sm:pb-8 lg:pt-20">
        <div className="grid grid-cols-1 gap-x-10 gap-y-10 md:grid-cols-2 md:gap-y-12 lg:grid-cols-[1.3fr_1fr_0.8fr_1.2fr] lg:gap-x-12">
          {/* 1. Brand */}
          <div className="flex flex-col gap-5 md:col-span-2 lg:col-span-1">
            <Logo variant="white" />
            <p className="font-heading text-lg font-bold text-white">{siteConfig.brandLine}</p>
            <p className="max-w-sm text-sm">{f.description}</p>
            {socials.length > 0 && (
              <div>
                <h2 className="sr-only">{f.headings.social}</h2>
                <ul className="flex gap-2">
                  {socials.map((key) => {
                    const Icon = SOCIAL_ICONS[key]!;
                    return (
                      <li key={key}>
                        <a
                          href={social[key]}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={socialLabels[key]}
                          className="flex size-11 items-center justify-center rounded-button bg-white/10 text-white transition-colors hover:bg-accent-400 hover:text-navy-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                        >
                          <Icon className="size-5" />
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>

          {/* Services + Company collapse into accordions on mobile */}
          <div className="flex flex-col md:contents">
            {/* 2. Services */}
            <FooterColumn
              title={f.headings.services}
              collapsible
              className="border-t border-white/15 md:border-t-0"
            >
              <ul className="flex flex-col text-sm">
                {navServices.map((s) => (
                  <li key={s.slug}>
                    <Link href={serviceHref(s.slug)} className={footerLink}>
                      {s.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </FooterColumn>

            {/* 3. Company */}
            <FooterColumn title={f.headings.company} collapsible>
              <ul className="flex flex-col text-sm">
                {f.company.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className={footerLink}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </FooterColumn>
          </div>

          {/* 4. Contact (all from src/config/site.ts) */}
          <FooterColumn title={f.headings.contact} className="md:col-span-2 lg:col-span-1">
            <address className="grid gap-x-4 gap-y-1 text-sm not-italic sm:grid-cols-2 lg:grid-cols-1">
              <p className="flex min-h-11 items-center gap-3">
                <MapPin aria-hidden className="size-4 shrink-0 text-accent-400" />
                <span>
                  <span className="sr-only">{f.contactLabels.address}: </span>
                  {formatAddress(contact)}
                </span>
              </p>
              <p className="flex min-h-11 items-center gap-3">
                <Phone aria-hidden className="size-4 shrink-0 text-accent-400" />
                <a href={links.tel} className={footerLink}>
                  <span className="sr-only">{f.contactLabels.phone}: </span>
                  {contact.phoneDisplay}
                </a>
              </p>
              <p className="flex min-h-11 items-center gap-3">
                <Mail aria-hidden className="size-4 shrink-0 text-accent-400" />
                <a href={links.mailto} className={`${footerLink} break-all`}>
                  <span className="sr-only">{f.contactLabels.email}: </span>
                  {contact.email}
                </a>
              </p>
              {integrations.whatsapp.enabled && (
                <p className="flex min-h-11 items-center gap-3">
                  <WhatsAppIcon className="size-4 shrink-0 text-accent-400" />
                  <WhatsAppLink number={contact.whatsapp} className={footerLink}>
                    {f.contactLabels.whatsappAction}
                  </WhatsAppLink>
                </p>
              )}
              <p className="flex min-h-11 items-center gap-3">
                <Clock aria-hidden className="size-4 shrink-0 text-accent-400" />
                <span>
                  <span className="sr-only">{f.contactLabels.hours}: </span>
                  {contact.hours}
                </span>
              </p>
            </address>
          </FooterColumn>
        </div>

        {/* Newsletter (double opt-in, same action as /insights) */}
        <div
          data-track-location="footer_newsletter"
          className="mt-12 grid gap-5 border-t border-white/15 pt-8 lg:grid-cols-2 lg:items-center lg:gap-12"
        >
          <div>
            <h2 className="font-heading text-lg font-bold text-white">{f.newsletter.title}</h2>
            <p className="mt-1 text-sm">{f.newsletter.text}</p>
          </div>
          <LazyNewsletterForm
            copy={{
              label: n.label,
              placeholder: n.placeholder,
              submit: n.submit,
              submitting: n.submitting,
              error: n.error,
              success: n.success,
              rateLimited: n.rateLimited,
              serverError: n.serverError,
              emailError: n.emailError,
            }}
          />
        </div>

        {/* Certifications (TODO: placeholders, confirm before launch) */}
        <div className="mt-8 flex flex-col gap-3 border-t border-white/15 pt-8 sm:flex-row sm:items-center sm:gap-6">
          <h2 className="text-xs font-semibold tracking-[0.12em] text-white uppercase">
            {f.certifications.label}
          </h2>
          <ul className="flex flex-wrap gap-3">
            {f.certifications.items.map((c) => (
              <li
                key={c.id}
                title={c.detail}
                className="inline-flex items-center gap-2 rounded-button border border-dashed border-white/40 px-3 py-1.5 text-xs font-semibold text-white"
              >
                <ShieldCheck aria-hidden className="size-4 text-accent-400" />
                {c.name}
                <span className="sr-only">: {c.detail}</span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-white/60 italic sm:ml-auto">
            {f.certifications.placeholderNote}
          </p>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 flex flex-col gap-4 border-t border-white/15 pt-6 text-xs sm:flex-row sm:items-center sm:justify-between sm:pr-20">
          <p>{f.copyright(year, siteConfig.name)}</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {f.legal.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={footerLink}>
                  {l.label}
                </Link>
              </li>
            ))}
            {integrations.consent.enabled && (
              <li>
                <CookieSettingsButton label={consentContent.footerLink} className={footerLink} />
              </li>
            )}
          </ul>
        </div>
      </div>
    </footer>
  );
}
