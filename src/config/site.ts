/**
 * Single source of truth for company identity and contact details.
 *
 * RULE: contact details and social links are editable in Sanity (Site
 * settings). Components read them through `getSiteSettings()` in
 * src/lib/content.ts, which falls back to the defaults below field by field.
 * Never hard-code contact details anywhere else. The
 * competitor site showed conflicting details in different places; we won't.
 */

export type SiteContact = {
  /** Human-readable phone number, as displayed. */
  phoneDisplay: string;
  /** E.164 phone number used for tel: links, e.g. "+92XXXXXXXXXX". */
  phoneE164: string;
  email: string;
  /** WhatsApp number in international format, digits only (no "+"). */
  whatsapp: string;
  address: {
    line1: string;
    line2?: string;
    city: string;
    country: string;
    /** Optional Google Maps link for the "Visit our office" map. */
    mapUrl?: string;
    /**
     * Optional map embed URL (e.g. Google Maps "Embed a map" src). Until it is set,
     * <MapEmbed> shows a placeholder; once set it's a click-to-load map. TODO: add once the address is final.
     */
    mapEmbedUrl?: string;
  };
  /** Opening hours, as displayed. */
  hours: string;
};

export type SiteConfig = {
  name: string;
  shortName: string;
  brandLine: string;
  description: string;
  url: string;
  contact: SiteContact;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  social: Partial<Record<"linkedin" | "facebook" | "x" | "instagram" | "youtube", string>>;
  /**
   * Opening hours in machine-readable form, for LocalBusiness JSON-LD. Keep in
   * step with `contact.hours`; published only once that text has no "TODO".
   */
  openingHours: { days: string[]; opens: string; closes: string }[];
  /** Where form notifications go (server-side only; never rendered). */
  notifications: {
    /** Team inbox for enquiries, quotes and applications. CONTACT_FORM_TO_EMAIL overrides it. */
    teamEmail: string;
    /** Sender for all form emails, on a domain verified in Resend. EMAIL_FROM overrides it. */
    from: string;
  };
};

/**
 * Public base URL: NEXT_PUBLIC_SITE_URL (set it for Production), else Vercel's
 * system variables (exposed to the app with the NEXT_PUBLIC_ prefix): the
 * production domain on Production, the deployment's own URL on Preview;
 * else localhost.
 */
function siteUrl() {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/$/, "");
  // Safety net for Production without NEXT_PUBLIC_SITE_URL: the project's
  // production domain (the custom domain once it is connected).
  const production = process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (process.env.NEXT_PUBLIC_VERCEL_ENV === "production" && production)
    return `https://${production}`;
  const vercel = process.env.NEXT_PUBLIC_VERCEL_URL?.trim();
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

export const siteConfig: SiteConfig = {
  name: "Bluedge Systems",
  shortName: "Bluedge",
  brandLine: "Intelligence. Innovation. Impact.",
  // TODO: final meta description (avoid generic copy; see docs/inara-pk-reference-study.md §12).
  description:
    "Bluedge Systems designs, deploys and supports enterprise IT in Pakistan: networks, cybersecurity, cloud, managed NOC/SOC services and custom software.",
  url: siteUrl(),

  contact: {
    phoneDisplay: "TODO: +92 XX XXXX XXXX",
    phoneE164: "TODO",
    email: "TODO@bluedge.example",
    whatsapp: "TODO",
    address: {
      line1: "TODO: street / building",
      city: "TODO: city",
      country: "Pakistan",
    },
    hours: "TODO: Mon–Fri, 9:00–18:00",
  },

  // TODO: confirm with the team (mirror of contact.hours).
  openingHours: [
    {
      days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "09:00",
      closes: "18:00",
    },
  ],

  primaryCta: { label: "Talk to an Engineer", href: "/contact" },
  secondaryCta: { label: "Explore Services", href: "/services" },

  // TODO: replace with the real profile URLs. Remove a key to hide its icon.
  social: {
    linkedin: "https://www.linkedin.com/company/TODO",
    facebook: "https://www.facebook.com/TODO",
    instagram: "https://www.instagram.com/TODO",
    x: "https://x.com/TODO",
  },

  // TODO: set the real team inbox and a sender on a Resend-verified domain.
  notifications: {
    teamEmail: process.env.CONTACT_FORM_TO_EMAIL || "TODO@bluedge.example",
    from: process.env.EMAIL_FROM || "Bluedge Systems <no-reply@bluedge.example>",
  },
};

/** Editable in Sanity (Site settings). */
export type SiteSettings = { contact: SiteContact; social: SiteConfig["social"] };

/** Used when Sanity isn't configured, and for any field left empty there. */
export const defaultSiteSettings: SiteSettings = {
  contact: siteConfig.contact,
  social: siteConfig.social,
};

/* Derived helpers: use these instead of building links by hand. */

export type ContactLinks = { tel: string; mailto: string; whatsapp: string };

export function contactLinksFor(contact: SiteContact): ContactLinks {
  return {
    tel: `tel:${contact.phoneE164}`,
    mailto: `mailto:${contact.email}`,
    whatsapp: `https://wa.me/${contact.whatsapp}`,
  };
}

/** wa.me link with a pre-filled message. Use <WhatsAppLink> in components (adds the current page). */
export function whatsappHref(number: string, message?: string): string {
  const base = `https://wa.me/${number}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function formatAddress(contact: SiteContact): string {
  const { line1, line2, city, country } = contact.address;
  return [line1, line2, city, country].filter(Boolean).join(", ");
}
