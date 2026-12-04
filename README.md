# Bluedge Systems website

Next.js 15 + Tailwind v4 + shadcn/ui. See [CLAUDE.md](CLAUDE.md) for stack, folder and brand rules.

```bash
cp .env.example .env.local
npm install
npm run dev     # http://localhost:3000
npm run build
```

## Testing

```bash
npm test                 # Vitest unit tests (tests/)
npm run build            # production build (needs the Turnstile test keys below for the form flows)
npm run db:start         # local Postgres for the form flows
npm run test:e2e         # Playwright: visual sweep + E2E flows against next start on :3100
npm run test:visual      # visual sweep only; screenshots in qa/screenshots/
npm run lighthouse -- after http://localhost:3100   # with a server running on :3100
```

For the Playwright form flows, add these public Cloudflare test keys (they always pass) and local CV storage to `.env.local`:

```
NEXT_PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA
TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA
CV_STORAGE=local
```

Don't run `npm run build` while `npm run dev` is running. CI (`.github/workflows/ci.yml`) runs all of this on every pull request. See "Tests" in CLAUDE.md for details.

## Integrations

All optional and switched by environment variables (see `.env.example`; details in [CLAUDE.md](CLAUDE.md#integrations)). With nothing set, the site runs with WhatsApp links and the cookie banner logic only.

| Integration        | Turn on with                                                  | Turn off with                              | Notes                                                                                                                                                               |
| ------------------ | ------------------------------------------------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cookie consent     | on by default                                                 | `NEXT_PUBLIC_COOKIE_CONSENT_ENABLED=false` | Shown only when GA4, Calendly or a map needs consent; remembered 6 months; "Cookie settings" in the footer                                                          |
| Google Analytics 4 | `NEXT_PUBLIC_GA_MEASUREMENT_ID`                               | `NEXT_PUBLIC_ANALYTICS_ENABLED=false`      | Loads only after analytics consent; events: `cta_click`, `form_submit`, `whatsapp_click`, `phone_click`, `email_click`, `datasheet_download`, `case_study_download` |
| WhatsApp           | number in Site settings                                       | `NEXT_PUBLIC_WHATSAPP_ENABLED=false`       | Pre-filled message includes the current page                                                                                                                        |
| Google Maps        | map embed URL in Site settings                                | `NEXT_PUBLIC_MAPS_ENABLED=false`           | Click-to-load on /contact, /about and contact sections                                                                                                              |
| Newsletter (Brevo) | `NEWSLETTER_PROVIDER=brevo`, `BREVO_API_KEY`, `BREVO_LIST_ID` | unset `NEWSLETTER_PROVIDER`                | Our own double opt-in; confirmed subscribers are synced. Always saved to the database                                                                               |
| HubSpot CRM        | `HUBSPOT_ENABLED=true`, `HUBSPOT_ACCESS_TOKEN`                | off by default                             | New enquiries and quotes become contacts with a note                                                                                                                |
| Calendly           | `NEXT_PUBLIC_CALENDLY_URL`                                    | `NEXT_PUBLIC_CALENDLY_ENABLED=false`       | "Book a 30-minute call" on /contact, click-to-load                                                                                                                  |
| Sentry             | `NEXT_PUBLIC_SENTRY_DSN`                                      | unset the DSN                              | Client + server errors; source maps upload when `SENTRY_AUTH_TOKEN`, `SENTRY_ORG`, `SENTRY_PROJECT` are set                                                         |
