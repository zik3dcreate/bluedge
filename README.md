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

## Deploying to Vercel

Production runs on Vercel. **Production** is the `main` branch; every other branch and pull request gets a **Preview** deployment. Before launch, work through [LAUNCH_CHECKLIST.md](LAUNCH_CHECKLIST.md) as well.

### 1. Accounts you need

| Service                                           | Used for                                        | Notes                                                                                                        |
| ------------------------------------------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Vercel                                            | Hosting                                         | Connect it to the GitHub account that owns `zik3dcreate/bluedge`                                             |
| Managed PostgreSQL (Neon, Supabase, RDS…)         | Form submissions, newsletter, admin             | Create **two** databases or branches: one for Production and one for Preview (see step 4)                    |
| Resend                                            | Form emails                                     | Domain verification in step 7                                                                                |
| Cloudflare Turnstile                              | Spam protection on forms                        | One widget, with your domain as its hostname                                                                 |
| Upstash Redis                                     | Rate limiting across serverless instances       | Optional but recommended (the in-memory fallback is per instance)                                            |
| S3-compatible bucket (Cloudflare R2, AWS S3…)     | CV uploads                                      | Private bucket, CORS `PUT` from the site origin(s). Vercel's disk is not persistent, so S3 is required there |
| Sanity                                            | CMS                                             | Optional: without it the site uses the local content files                                                   |
| Sentry, GA4, Calendly, Brevo, HubSpot             | Monitoring, analytics, booking, newsletter, CRM | Each is optional and off until its variables are set                                                         |
| DNS for the domain (**TODO: confirm the domain**) | Custom domain, email records                    | The examples below use `bluedgesystems.com`                                                                  |

### 2. Import the repository

1. In Vercel: **Add New… → Project → Import Git Repository**, then choose `zik3dcreate/bluedge`.
2. **Framework preset:** Next.js (detected). Keep the default Root Directory, Install Command and Output Directory.
3. **Build Command:** leave it at the default. Vercel runs the `vercel-build` script when one exists. Ours (`scripts/vercel-build.mjs`) runs `prisma migrate deploy` and then `npm run build`, so every deployment applies pending migrations first. When the database URL is missing or an obvious placeholder (such as host `host` or `localhost`), it skips the migrations with a warning instead of failing; forms can't save until a real database is set. `npm run build` then runs `content:check` (the `prebuild` script), which fails the deployment on invalid content.
4. **Node.js version:** 22.x. It comes from `engines` in `package.json`; check it under **Settings → Build and Deployment**.
5. Don't deploy yet. Add the environment variables first (step 3), or the first build fails on the empty database URL.

### 3. Environment variables

Add these under **Settings → Environment Variables**. Every variable is documented in `.env.example`.

- Tick **Production** and/or **Preview** as shown below. Mark keys, tokens and passwords **Sensitive**.
- `NEXT_PUBLIC_*` values are baked into the build, so after changing one, **redeploy**. Server-only values apply from the next deployment as well.
- Keep **Automatically expose System Environment Variables** on (the default). The site uses `NEXT_PUBLIC_VERCEL_URL`, `VERCEL_ENV` and `VERCEL_GIT_COMMIT_SHA`.

| Variable                                                                                                                                                          | Production                                                                                                       | Preview                                                                                   |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`                                                                                                                                            | `https://bluedgesystems.com` (**TODO: final domain**)                                                            | Leave unset: each preview uses its own URL                                                |
| `CONTENT_HIDE_DRAFTS`                                                                                                                                             | `true` only once each public item's draft flag is cleared: today every item is a draft (see LAUNCH_CHECKLIST.md) | `false`, so reviewers see everything                                                      |
| `DATABASE_URL`                                                                                                                                                    | Production database, **pooled** URL                                                                              | Preview database or branch, pooled URL. **Never the production database**                 |
| `DIRECT_URL`                                                                                                                                                      | Production database, **direct** (non-pooled) URL, for migrations                                                 | Preview database, direct URL                                                              |
| `RESEND_API_KEY`                                                                                                                                                  | Sending-access key restricted to the domain                                                                      | The same key, or unset to only log emails                                                 |
| `EMAIL_FROM`                                                                                                                                                      | `Bluedge Systems <no-reply@bluedgesystems.com>`                                                                  | Same                                                                                      |
| `CONTACT_FORM_TO_EMAIL`                                                                                                                                           | Team inbox (**TODO**)                                                                                            | A test inbox                                                                              |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY`                                                                                                         | The widget's real keys                                                                                           | Cloudflare's test keys `1x00000000000000000000AA` / `1x0000000000000000000000000000000AA` |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`                                                                                                             | Set                                                                                                              | Same database, or unset                                                                   |
| `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`                                                                               | Production bucket                                                                                                | A separate preview bucket                                                                 |
| `CV_STORAGE`                                                                                                                                                      | Unset (never `local` on Vercel)                                                                                  | Unset                                                                                     |
| `ADMIN_USER` / `ADMIN_PASSWORD`                                                                                                                                   | Long random password                                                                                             | A different one                                                                           |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` / `NEXT_PUBLIC_SANITY_DATASET`                                                                                                    | Project ID / `production`                                                                                        | Same (or a `staging` dataset)                                                             |
| `SANITY_API_READ_TOKEN`                                                                                                                                           | Viewer token (Draft Mode preview)                                                                                | Same                                                                                      |
| `SANITY_REVALIDATE_SECRET`                                                                                                                                        | Random secret (step 6)                                                                                           | Same                                                                                      |
| `SANITY_API_WRITE_TOKEN`, `NEXT_PUBLIC_SANITY_API_VERSION`                                                                                                        | **Don't set** (the write token is only for the one-off import)                                                   | Don't set                                                                                 |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID`                                                                                                                                   | `G-…`                                                                                                            | Unset, so previews don't count as visits                                                  |
| `NEXT_PUBLIC_CALENDLY_URL`                                                                                                                                        | `https://calendly.com/<user>/<event>`                                                                            | Same                                                                                      |
| `NEXT_PUBLIC_COOKIE_CONSENT_ENABLED`, `NEXT_PUBLIC_ANALYTICS_ENABLED`, `NEXT_PUBLIC_WHATSAPP_ENABLED`, `NEXT_PUBLIC_MAPS_ENABLED`, `NEXT_PUBLIC_CALENDLY_ENABLED` | Unset (on by default)                                                                                            | Unset                                                                                     |
| `NEWSLETTER_PROVIDER`, `BREVO_API_KEY`, `BREVO_LIST_ID`                                                                                                           | `brevo` + key + list ID, if used                                                                                 | Unset (subscribers stay in the preview database)                                          |
| `HUBSPOT_ENABLED`, `HUBSPOT_ACCESS_TOKEN`                                                                                                                         | `true` + token, if used                                                                                          | `false`                                                                                   |
| `NEXT_PUBLIC_SENTRY_DSN`                                                                                                                                          | The project DSN                                                                                                  | Same (events are tagged `preview`)                                                        |
| `SENTRY_ORG`, `SENTRY_PROJECT`, `SENTRY_AUTH_TOKEN`                                                                                                               | Set (step 8)                                                                                                     | Same                                                                                      |
| `SENTRY_DSN`, `SENTRY_RELEASE`, `NEXT_PUBLIC_SENTRY_ENVIRONMENT`                                                                                                  | Unset (they default to the public DSN, the commit SHA, `production`)                                             | Unset                                                                                     |
| `NEXT_PUBLIC_SENTRY_TRACES_SAMPLE_RATE`                                                                                                                           | `0` (errors only) or e.g. `0.1`                                                                                  | `0`                                                                                       |

To generate a secret, run `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.

**Turnstile (spam protection on every form).** Without it the forms can't be sent in production.

1. In the Cloudflare dashboard, open **Turnstile → Add widget**. Add the hostnames `bluedgesys.com` and `www.bluedgesys.com` (and your `*.vercel.app` preview hostname if previews need forms), choose **Managed**, and create it.
2. Copy the **site key** into `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and the **secret key** into `TURNSTILE_SECRET_KEY`, for Production (and Preview).
3. **Redeploy.** `NEXT_PUBLIC_` values are baked in at build time, so adding the site key doesn't change a deployment that already exists.
4. If the form still says the security check isn't available, the site key wasn't in the build. If it says "didn't complete", the hostname isn't on the widget or the secret key is wrong.

### 4. Database migrations on deploy

`vercel-build` runs `prisma migrate deploy` before every build. It applies the committed migrations in `prisma/migrations` and never resets data.

- The CLI uses `DIRECT_URL` when it is set, then `DATABASE_URL_UNPOOLED` (the Neon integration on Vercel sets it automatically, so you need no `DIRECT_URL` with Neon), otherwise `DATABASE_URL` (`prisma.config.ts`). Poolers such as Neon's `-pooler` host or Supabase's port 6543 can't run migrations, so set `DIRECT_URL` to the direct connection. The running site always uses the pooled `DATABASE_URL`.
- **Preview deployments run migrations too.** That's why Preview must point at its own database or branch: a migration from an unmerged branch would otherwise change the production schema.
- Schema changes: run `npm run db:migrate` locally, commit the new folder in `prisma/migrations`, and open a pull request. The migration then runs on the Preview database first, and on Production after the merge.
- A failed migration fails the deployment. The previous deployment keeps serving traffic.

### 5. Custom domain, HTTPS and www → apex

1. **Settings → Domains → Add**: `bluedgesystems.com` (**TODO: confirm the domain**).
2. Add `www.bluedgesystems.com` too. When Vercel asks, choose **Redirect to bluedgesystems.com** (308 Permanent). If it was added without a redirect, open it with **Edit**, choose **Redirect to** `bluedgesystems.com`, status **308**.
3. At your DNS provider, create the records Vercel shows for each domain. Typically:

   | Type    | Name  | Value                                                   |
   | ------- | ----- | ------------------------------------------------------- |
   | `A`     | `@`   | `76.76.21.21` (or the project-specific IP Vercel shows) |
   | `CNAME` | `www` | `cname.vercel-dns.com` (or the value Vercel shows)      |

   Remove any older `A`/`AAAA` records on `@` and `www` that point elsewhere.

4. **HTTPS:** Vercel issues and renews the certificates automatically once DNS resolves. Wait for both domains to show **Valid Configuration**.
5. Set `NEXT_PUBLIC_SITE_URL=https://bluedgesystems.com` for Production and **redeploy**. It drives canonical URLs, the sitemap, Open Graph and links in emails.
6. **Check:** `http://bluedgesystems.com` and `https://www.bluedgesystems.com/services` should both end at `https://bluedgesystems.com/…` with a 308. Every response carries `Strict-Transport-Security` (see "Security headers" below).
7. Preview URLs (`*.vercel.app`) are sent with `X-Robots-Tag: noindex` by Vercel, so they don't compete with the real domain in search.

### 6. Sanity: CORS and the revalidation webhook

Do this in [sanity.io/manage](https://www.sanity.io/manage) → your project, once the domain works.

1. **API → CORS origins:** add `https://bluedgesystems.com` with **Allow credentials** (the embedded Studio at `/studio` and Draft Mode need it). Keep `http://localhost:3000` for development.
2. **API → Webhooks → Create webhook:**

   | Field             | Value                                             |
   | ----------------- | ------------------------------------------------- |
   | Name              | `Revalidate website`                              |
   | URL               | `https://bluedgesystems.com/api/revalidate`       |
   | Dataset           | `production`                                      |
   | Trigger on        | Create, Update, Delete                            |
   | Filter            | Leave empty (every published change)              |
   | Projection        | `{_type, "slug": slug.current}`                   |
   | HTTP method       | POST                                              |
   | API version       | `v2025-06-01`                                     |
   | Drafts / versions | Off (only published changes)                      |
   | Secret            | The value of `SANITY_REVALIDATE_SECRET` in Vercel |

3. **Test:** publish a small change in `/studio`. In the webhook's **Attempts log**, the delivery should show `200` with `{"revalidated":true,...}`, and the change appears on the next page load. A `401` means the secret doesn't match. A `500` means `SANITY_REVALIDATE_SECRET` isn't set in Vercel.
4. **Draft Mode:** create a **Viewer** token under **API → Tokens** and set it as `SANITY_API_READ_TOKEN`. The Studio's Presentation tool then previews unpublished changes on the same origin, with nothing else to configure.

### 7. Resend: domain verification (SPF and DKIM)

1. In Resend: **Domains → Add Domain**, enter your domain (live site: `bluedgesys.com`) and choose a region.
2. Add the records Resend lists at your DNS provider. They look like this; **copy the exact values from Resend**, because the DKIM key is unique to your domain and the MX host depends on the region:

   | Type  | Name (host)         | Value                                                         | Priority | Purpose                       |
   | ----- | ------------------- | ------------------------------------------------------------- | -------- | ----------------------------- |
   | `MX`  | `send`              | `feedback-smtp.us-east-1.amazonses.com` (region-specific)     | `10`     | Bounce handling (Return-Path) |
   | `TXT` | `send`              | `v=spf1 include:amazonses.com ~all`                           |          | SPF                           |
   | `TXT` | `resend._domainkey` | `p=MIGfMA0GCSqGSIb3DQEBAQUAA4…` (long public key from Resend) |          | DKIM                          |
   | `TXT` | `_dmarc`            | `v=DMARC1; p=none; rua=mailto:dmarc@bluedgesystems.com`       |          | DMARC (recommended)           |
   - The SPF and MX records sit on the `send` subdomain, so they don't clash with an existing SPF record for your mailbox provider (Microsoft 365, Google Workspace) on the root domain.
   - **Hostinger** (where `bluedgesys.com` has its DNS): hPanel → **Domains → your domain → DNS / Nameservers → DNS records**. Type the **Name** relative to the domain (`send`, `resend._domainkey`), not the full name. Keep the existing `MX` and SPF records on the root: they belong to your Hostinger mailboxes and don't conflict with Resend's records on `send`. Don't add a second SPF record on the root.
   - **Check from any computer:** `nslookup -type=TXT resend._domainkey.bluedgesys.com` should print the long `p=…` key, and `nslookup -type=MX send.bluedgesys.com` an `amazonses.com` host. Until both do, Resend can't verify the domain and every email is rejected.
   - **Until the domain is verified**, Resend only lets you send from `onboarding@resend.dev`, and only to the email address of your own Resend account: team notifications can work that way, but customer copies and newsletter confirmations to other people can't.
   - If a `_dmarc` record already exists, keep it. Once reports look clean, tighten `p=none` to `quarantine`.
   - Some DNS panels want the full name (`send.bluedgesystems.com`), others only the part before the domain.

3. Click **Verify DNS Records** in Resend and wait for **Verified** (minutes to a few hours).
4. Create an API key with **Sending access** limited to this domain and set it as `RESEND_API_KEY`. Then set `EMAIL_FROM` to an address on the verified domain and `CONTACT_FORM_TO_EMAIL` to the team inbox, and redeploy.
5. **Test:** send the contact form on Production. The team email should arrive within a minute with SPF and DKIM shown as **PASS** (in Gmail: ⋮ → **Show original**). Resend's **Emails** log shows every delivery.

### 8. Sentry: errors and release tracking

1. Create a **Next.js** project in Sentry and copy its DSN into `NEXT_PUBLIC_SENTRY_DSN`. That alone turns on error reporting, in the browser and on the server.
2. **Settings → Auth Tokens → Create Organization Token** (it needs release and source-map upload access). Set `SENTRY_AUTH_TOKEN` (Sensitive), `SENTRY_ORG` (organisation slug) and `SENTRY_PROJECT` (project slug) for Production and Preview.
3. With those three set, every Vercel build:
   - uploads source maps (then deletes them from the deployment);
   - creates a **release** named after the commit SHA (`VERCEL_GIT_COMMIT_SHA`);
   - attaches the commits since the previous release, once Sentry's **GitHub integration** is installed for `zik3dcreate/bluedge` (**Settings → Integrations → GitHub**);
   - records a **deploy** for `production` or `preview`.

   The SDKs tag every event with the same release and environment (`next.config.ts` → `NEXT_PUBLIC_SENTRY_RELEASE`), even without the token.

4. **Check:** after a deployment, **Releases** lists the commit SHA with a deploy to `production`. An error from the site links to that release, with readable stack traces.

### 9. Security headers

Every response gets a Content-Security-Policy, `Strict-Transport-Security` (2 years, subdomains), `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` and a `Permissions-Policy` that turns off camera, microphone, location and payment.

- They are defined in `src/config/security-headers.ts` and applied in `next.config.ts`. `/studio` gets its own, broader CSP.
- The CSP only allows the third parties the site uses: GA4, Google Maps embeds, Turnstile, Calendly, Sanity, Sentry, the CV bucket, and Vercel's toolbar on Preview only.
- `tests/security-headers.test.ts` and `e2e/csp.spec.ts` check the policy.
- **Adding an integration** that loads anything in the browser means adding its hosts there, or the browser blocks it.
- **HSTS preload:** after launch, once every subdomain serves HTTPS, you can add `; preload` and submit the domain at hstspreload.org. Preload is hard to undo, so it's not on by default.

### 10. After the first production deployment

Work through the "Technical checks" in [LAUNCH_CHECKLIST.md](LAUNCH_CHECKLIST.md): form emails, analytics events, Search Console and the uptime monitor.

## Chat assistant

The floating button opens **Bluedge Assistant** (`src/components/chat/`), which calls `POST /api/chat`.

1. Add `ANTHROPIC_API_KEY` to `.env.local` (and to Vercel → Project → Settings → Environment Variables, Production and Preview). Get a key at <https://platform.claude.com>.
2. Run `npm run dev` and open <http://localhost:3000>. Turnstile and the rate limit use test keys and memory locally.
3. Edit the assistant's instructions in `src/lib/chatbot/system-prompt.md`.
4. `npm run knowledge` rebuilds `src/lib/chatbot/knowledge.json` (it also runs before `dev` and `build`). Content changed in Sanity reaches the assistant on the next deployment.

Limits: 20 messages per IP per hour, 1,000 characters per message, the last 10 messages sent to the model, 600 output tokens.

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
