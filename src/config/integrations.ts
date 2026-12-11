/**
 * Public integration flags (safe in the browser). Every integration can be
 * turned off with an env flag; the ones that need an account are also off
 * until their ID/URL is set. Server-only integrations (Brevo, HubSpot) read
 * their own env in src/lib/newsletter and src/lib/crm.
 *
 * NEXT_PUBLIC_* values are inlined at build time, so each is read literally.
 */

/** "true"/"false"; anything else (unset, empty) means `fallback`. */
export function envFlag(value: string | undefined, fallback: boolean): boolean {
  if (value === "true") return true;
  if (value === "false") return false;
  return fallback;
}

const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() ?? "";
const calendlyUrl = process.env.NEXT_PUBLIC_CALENDLY_URL?.trim() ?? "";
const sentryDsn = process.env.NEXT_PUBLIC_SENTRY_DSN?.trim() ?? "";

export const integrations = {
  /** GA4, loaded only after analytics consent. */
  analytics: {
    gaId,
    enabled: /^G-[A-Z0-9]+$/.test(gaId) && envFlag(process.env.NEXT_PUBLIC_ANALYTICS_ENABLED, true),
  },
  /** Cookie banner. Off = nothing that needs consent loads automatically. */
  consent: { enabled: envFlag(process.env.NEXT_PUBLIC_COOKIE_CONSENT_ENABLED, true) },
  /** Floating AI chat assistant (needs ANTHROPIC_API_KEY on the server). */
  chat: { enabled: envFlag(process.env.NEXT_PUBLIC_CHAT_ENABLED, true) },
  /** Inline WhatsApp links (contact page, contact section, mobile menu). */
  whatsapp: { enabled: envFlag(process.env.NEXT_PUBLIC_WHATSAPP_ENABLED, true) },
  /** Click-to-load Google Maps embed (needs a map embed URL in Site settings). */
  maps: { enabled: envFlag(process.env.NEXT_PUBLIC_MAPS_ENABLED, true) },
  /** "Book a call" Calendly embed on /contact. */
  calendly: {
    url: calendlyUrl,
    enabled:
      /^https:\/\/calendly\.com\/[\w-]+(\/[\w-]+)?$/.test(calendlyUrl) &&
      envFlag(process.env.NEXT_PUBLIC_CALENDLY_ENABLED, true),
  },
  /** Sentry error monitoring (client); the server reads SENTRY_DSN too. */
  sentry: { dsn: sentryDsn, enabled: Boolean(sentryDsn) },
} as const;
