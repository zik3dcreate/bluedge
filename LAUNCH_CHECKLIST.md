# Bluedge Systems: launch checklist

Everything still marked `TODO`, `draft: true` or "placeholder" in the code and content as of 4 December 2026, plus the checks to run on the production deployment.

- **Re-check before launch:**
  - `npm run content:check` prints the number of draft items and TODO notes left (now: 53 drafts, 65 notes).
  - `grep -rn TODO src` finds the rest (now: 107 lines).
- **Where to edit:** once Sanity is connected, content and Site settings are edited in `/studio`. "Needs confirming" there is the `draft` flag, and "TODO notes" is the `todo` list. Until then, edit the files named below.
- **Drafts and `CONTENT_HIDE_DRAFTS`:** every service, industry, product, case study, post, job and testimonial is currently a draft.
  - Clear each item's `draft` flag once its facts are confirmed.
  - Only then set `CONTENT_HIDE_DRAFTS=true` in Production. With it on today, those pages would disappear.

## 1. Content to supply

### Domain and contact details

Edit these in Sanity **Site settings**, falling back to `src/config/site.ts`. Structured data leaves out any field that still contains "TODO", and the map stays a placeholder until its URL is set.

- [ ] **Domain:** confirm `bluedgesystems.com` (or ours: **TODO**). It is used in `NEXT_PUBLIC_SITE_URL`, the Vercel domain, Resend, Sanity CORS and the webhook (README → "Deploying to Vercel").
- [ ] **Phone:** display format and E.164 (`phoneDisplay`, `phoneE164`).
- [ ] **Email:** public contact email address.
- [ ] **WhatsApp number:** international format, digits only. It's used by the contact page, contact section and mobile menu.
- [ ] **Office address:** street/building and city.
- [ ] **Map:** Google Maps link and **embed URL** (Share → Embed a map). The CSP only allows `https://www.google.com/maps/embed?…`.
- [ ] **Office hours:** the text, and `openingHours` for structured data (`src/config/site.ts`).
- [ ] **Social profile URLs:** LinkedIn, Facebook, Instagram, X. Remove any the company doesn't use.
- [ ] **Team inbox and sender:** `CONTACT_FORM_TO_EMAIL` and `EMAIL_FROM` on the Resend-verified domain. The `siteConfig.notifications` fallbacks still read `TODO@bluedge.example`.
- [ ] **Response-time promise** in the confirmation email (`src/content/emails.ts`).
- [ ] **Final meta description** (`src/config/site.ts` → `description`).

### Stats and figures (nothing unverifiable goes live)

- [ ] **Homepage stats band** (Years in business, Projects delivered, Certified engineers, Support coverage): `src/content/home.ts`. The page shows "Placeholder figures: to be confirmed".
- [ ] **Hero stat card** ("24/7, Monitoring & support"): `src/content/home.ts`.
- [ ] **3 stats on each of the 8 service pages:** `src/content/data/services.ts`. Use real, verifiable figures from delivery records.
- [ ] **Managed services:** NOC/SOC location, staffing model and SLA tiers (`managed-services`).
- [ ] **Cloud:** local hosting partner for regulated data (FAQ in `cloud-virtualization`).
- [ ] **About FAQ:** founding year (`src/content/data/people.ts`).
- [ ] **About FAQ:** policy on international clients (`src/content/data/people.ts`).

### Certifications (never publish one Bluedge doesn't hold)

- [ ] **Footer badges** (ISO 9001, ISO 27001, PSEB): `src/content/footer.ts`. Confirm each one, get the official badge artwork, and remove the "Placeholder badges" note.
- [ ] **About → "Proven standards"** (`src/content/about-page.ts`): the same four certifications, with descriptions.
- [ ] **Service-level certifications:** network team partner certifications (`network-connectivity`) and security certifications (`cybersecurity`).

### Partners and the technology stack

- [ ] **Partner list:** Cisco, Fortinet, Dell/EMC, Huawei, HPE, Lenovo and H3C are named by the company. Confirm which of the other 12 candidate vendors Bluedge actually partners with (`src/config/partners.ts`).
- [ ] **Partner introductions:** review the one- or two-sentence `intro` for each partner, shown on hover on /partners (`INTROS` in `src/config/partners.ts`, or Sanity).
- [ ] **Partner levels:** every partner's `level` is `"TODO"`, so the Partners page shows "Level pending".
- [ ] **Partner capabilities:** confirm each one against the team's current certifications (`CAPABILITIES` in `src/config/partners.ts`).
- [ ] **Homepage partner strip caption** "Certified partners & technology alliances" must match the confirmed status (`src/content/home.ts`).
- [ ] **About FAQ "Are you tied to particular vendors?"** still says "TODO: list confirmed partnership levels" (`src/content/data/people.ts`).
- [ ] **Software stack** shown as "technologies we use": confirm with the software team (`src/config/technologies.ts`, also the `software-development` service).
- [ ] **Structured cabling brand(s)** Bluedge installs and certifies. Add them as a partner (`cabling` category and the 3 cabling products).

### Products (18, all drafts)

For every product in `src/content/data/products.ts`:

- [ ] Confirm Bluedge is **authorised to resell and support** the brand. This applies to 15 products; the 3 cabling products need a brand chosen first.
- [ ] **Verify the specs** against the vendor's current datasheet. 43 spec rows still say TODO:
  - **Warranty:** 18 products;
  - **Form factor:** 15;
  - **Throughput:** 6;
  - **Ports:** 4.

  Most rows are on `palo-alto-ngfw`, `fortinet-fortigate`, `crowdstrike-falcon` and `aruba-wifi-6e-access-points`. Spec rows marked TODO are left out of the Product JSON-LD.

- [ ] **Vendor datasheets:** every product links to `public/datasheets/placeholder-datasheet.pdf`. Replace it with each vendor's datasheet, or a Bluedge one.
- [ ] **Budget ranges** on the quote form, in PKR: confirm with sales (`src/content/contact-form.ts`).

### Case studies (3, all placeholders)

- [ ] Replace `multi-site-monitoring`, `managed-soc` and `data-centre-refresh` (`src/content/data/case-studies.ts`) with real, **client-approved** projects and verified figures (the 4 results on each).
- [ ] **Case-study PDFs** in `public/case-studies/*.pdf` are placeholders. The file must be `/case-studies/<slug>.pdf`; `content:check` enforces this.
- [ ] **Mega menu featured case study** (`src/content/navigation.ts`).
- [ ] **Industry reference projects:** 1–2 per industry once clients approve (`src/content/data/industries.ts`).

### Testimonials and clients

- [ ] **3 testimonials:** replace each with an approved client quote (name or role, company): `src/content/data/people.ts` (`testimonials`).
- [ ] **Client logos:** 6 anonymous "Client logo" tiles (`src/config/clients.ts`). Only use real logos with each client's written permission.

### People, about and careers

- [ ] **Leadership:** real names, bios, photos and LinkedIn URLs for the CEO, CTO, Head of Managed Services and Head of Sales (`src/content/data/people.ts`, `team`). The page notes "Leadership names, photos and bios are being finalised".
- [ ] **Company story and timeline:** replace every "20XX" with real years and confirm each milestone (`src/content/about-page.ts`).
- [ ] **Team structure and headcount wording** (`src/content/about-page.ts`).
- [ ] **Jobs:** confirm the Network Engineer and SOC Analyst roles are open, plus their location, salary-band policy and how to apply (`src/content/data/people.ts`, `jobs`). Remove roles that aren't open.
- [ ] **Careers benefits:** confirm every benefit with HR (`src/content/careers-page.ts`).

### Insights posts (3, all drafts)

- [ ] `ransomware-proof-backups`: technical review by the storage team.
- [ ] `sd-wan-for-branch-networks`: technical review by the network team.
- [ ] `noc-vs-soc-explained`: confirm the NOC/SOC details match the managed-services offer.

## 2. Images to replace

The manifest is `src/config/images.ts`. Replace photos in Sanity (**Image slots**) or edit the slot, keeping each crop's aspect ratio and setting its focal point. Every slot is still a placeholder: 29 Unsplash photos and 1 SVG. Delete the Unsplash entry from `next.config.ts` → `images.remotePatterns` once none are left.

| Slot                     | Final photo                                              |
| ------------------------ | -------------------------------------------------------- |
| `hero-main`              | Modern data centre aisle with blue light, server racks   |
| `hero-security`          | Padlock or shield over network lines, dark blue          |
| `hero-cloud`             | Cloud infrastructure abstract, blue tones                |
| `hero-software`          | Developers at screens with code                          |
| `services-hero`          | Engineer working in a server room                        |
| `svc-network`            | Network switches and patch cables                        |
| `svc-compute`            | Rack servers close-up                                    |
| `svc-security`           | SOC analyst at multiple monitors                         |
| `svc-managed`            | NOC wall of dashboards                                   |
| `svc-cloud`              | Virtualisation / cloud abstract                          |
| `svc-storage`            | Storage arrays / backup appliance                        |
| `svc-collaboration`      | Video-conference meeting room                            |
| `svc-software`           | Team planning an app on a whiteboard / laptop UI         |
| `products-hero`          | Neatly cabled network rack                               |
| `ind-banking`            | Bank building or card payment terminal                   |
| `ind-government`         | Government building / secure office                      |
| `ind-telecom`            | Telecom tower against the sky                            |
| `ind-healthcare`         | Hospital with digital equipment                          |
| `ind-education`          | Students using laptops in a campus lab                   |
| `ind-enterprise`         | Modern corporate office                                  |
| `case-1`                 | Project photo: network rollout                           |
| `case-2`                 | Project photo: SOC                                       |
| `case-3`                 | Project photo: data centre                               |
| `insights-default`       | Abstract tech pattern for posts without a cover          |
| `about-hero`             | Bluedge team or office exterior                          |
| `about-story`            | Team collaborating at a table                            |
| `careers-hero`           | Engineers working together, candid                       |
| `cta-background`         | Dark keyboard / circuit board texture                    |
| `contact-office`         | Office reception or building entrance                    |
| `team-placeholder` (SVG) | Real headshots for the 4 leaders, plain light background |

Other placeholder artwork:

- [ ] **Logo:** `public/brand/logo.svg` and `logo-white.svg` (keep the file names).
- [ ] **Partner logos:**
  - Cisco, Fortinet, Dell/EMC, Huawei, HPE and Lenovo use official logos from Wikimedia Commons / Wikipedia, and H3C its logo from h3c.com. Confirm each against the vendor's partner brand guidelines.
  - The 12 other partners still show text wordmarks. Get their official files from each vendor (used with permission) and set `officialLogo: true`.
- [ ] **Certification badge artwork** (see Certifications above).
- [ ] **Product galleries:** product photos for each product (`gallery`, 2–6 images; currently shared service photos).
- [ ] **Open Graph images:** these use each page's hero slot, so they update with the slots above.

## Chat assistant

- [ ] Add `ANTHROPIC_API_KEY` in Vercel and set a monthly spend limit in the Claude Console.
- [ ] Replace the starter instructions in `src/lib/chatbot/system-prompt.md`.
- [ ] Confirm "24/7" and "certified engineers" claims in site copy: the assistant repeats them.
- [ ] Legal review of the privacy policy's "AI chat assistant" section.

## 3. Legal review

- [ ] **Privacy policy** (`src/content/legal.ts` → privacy): placeholder text for legal review. Its cookie section names GA4, Google Maps, Calendly and Sentry; add any new integration. Set `lastUpdated` to the sign-off date.
- [ ] **Terms of service** (`src/content/legal.ts` → terms): placeholder text. Counsel must also confirm the governing law, jurisdiction and venue. Set `lastUpdated`.
- [ ] Once signed off, set `reviewed: true` on each. That removes the review banner and the `noindex`.
- [ ] **Industry compliance notes** (`industry.compliance`): general draft wording with a visible review warning. Keep `needsReview: true` until a qualified reviewer signs off.
- [ ] **Consent banner wording** and the cookie list match what's actually loaded (`src/content/consent.ts`).
- [ ] **Permissions on file** for every client logo, testimonial, case study and vendor logo.

## 4. Technical checks

### Before the first production deployment

- [ ] Every environment variable is set for Production and Preview (README → "Deploying to Vercel" → step 3).
- [ ] **Preview** uses its own database, because migrations run on every deployment.
- [ ] Production `ADMIN_PASSWORD` is long and random; the Sanity write token isn't set on Vercel.
- [ ] **CV bucket:** private, with CORS `PUT` from the production origin.
- [ ] **Turnstile:** production keys on a widget whose hostname is the domain; Preview uses the test keys.
- [ ] CI is green on `main`: lint, typecheck, unit tests, build and Playwright.

### On the production domain

- [ ] **HTTPS and redirects:** `http://` and `www.` both redirect (308) to `https://<domain>/`, and both domains show "Valid Configuration" in Vercel.
- [ ] **Security headers:** check with [securityheaders.com](https://securityheaders.com).
- [ ] **No CSP errors:** none in the browser console on the home, contact, a service, a product and a careers page, with cookies accepted.
- [ ] **Forms deliver email:**
  - [ ] Send the contact form, the quote form, a job application with a CV, and a newsletter signup.
  - [ ] Each team email arrives, with SPF/DKIM **PASS**.
  - [ ] The visitor confirmation arrives, and the newsletter confirmation link works.
  - [ ] Rows appear in `/admin/leads`, and the CV opens from the email link.
- [ ] **Rate limiting:** a sixth submission within 10 minutes is refused, so Upstash is in use.
- [ ] **Analytics:**
  - [ ] Accept analytics cookies, then check GA4 → Realtime / DebugView for `page_view`, `cta_click`, `form_submit`, `phone_click`, `email_click`, `whatsapp_click`, `datasheet_download` and `case_study_download`.
  - [ ] Reject cookies: no GA requests and no `_ga` cookies.
- [ ] **Embeds:** the map (About, Contact) and Calendly (Contact) load after a click, or automatically once embedded content is allowed.
- [ ] **Sanity:**
  - [ ] Publishing a change triggers the webhook (`200` in the Attempts log) and the page updates.
  - [ ] Presentation / Draft Mode previews an unpublished change.
  - [ ] **Check the full Studio under its CSP** (it couldn't be tested locally without a Sanity project): open `/studio`, edit, upload an image and use Presentation, watching the console for "Refused to…".
- [ ] **Sentry:** throw a test error. It appears with the commit-SHA release, environment `production` and a readable stack trace, and the release lists its commits and deploy.
- [ ] **Search:**
  - [ ] Verify the domain in **Google Search Console** (DNS TXT record) and submit `https://<domain>/sitemap.xml`. Also consider Bing Webmaster Tools.
  - [ ] `robots.txt` allows crawling and points to the sitemap.
  - [ ] Pages carry the production canonical URL.
  - [ ] Legal pages stay `noindex` until reviewed.
- [ ] **Uptime monitor:** set one up (Better Stack, UptimeRobot or similar) on `https://<domain>/` and `/contact`, every 1–5 minutes, alerting the team inbox or phone. Optionally add a keyword check for "Intelligence. Innovation. Impact.".
- [ ] **Performance:** Lighthouse mobile on the home, a service and a product page, on mains power (`npm run lighthouse`). Target ≥90 in all four categories.
- [ ] **Accessibility:** spot-check keyboard navigation (skip link, mega menu, mobile drawer, forms) and a screen reader on the home and contact pages.
- [ ] **Launch day:** set `CONTENT_HIDE_DRAFTS=true` only if every item meant to be public has had its draft flag cleared. Redeploy, then re-run the form and analytics checks.

### After launch

- [ ] **HSTS preload:** once every subdomain serves HTTPS, consider `; preload` and hstspreload.org (README → "Security headers").
- [ ] Tighten DMARC from `p=none` to `quarantine` after a few weeks of clean reports.
- [ ] Delete any Sanity write token left from the content import.
