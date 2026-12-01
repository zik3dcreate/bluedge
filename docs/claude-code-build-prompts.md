# Bluedge Systems: Claude Code build prompts (index)

The full prompts, ready to copy, are in the doc at https://claude.ai/artifact/R9z4psJhWkQ2fkS8zRvQ37. They are based on plan/bluedge-website-structure.md and research/inara-pk-reference-study.md.

**Stack:**
- Next.js 15 (App Router) with TypeScript
- Tailwind v4, shadcn/ui and Framer Motion
- Typed content files, moving to Sanity CMS
- PostgreSQL with Prisma
- Resend for email
- Cloudflare Turnstile for spam protection
- Vercel for hosting

## Phase 1: Foundation
1. Project setup and CLAUDE.md
2. Design tokens, fonts and theme
3. Image system with desktop and mobile crops. Everything comes from one manifest file, `src/config/images.ts`.
4. Reusable UI components

## Phase 2: Layout and homepage
5. Header, mega menu and mobile navigation
6. Footer and global layout
7. Homepage hero and partner marquee
8. Remaining homepage sections

## Phase 3: Inner pages
9. Content layer
10. Services hub and service detail template
11. Products hub and product detail
12. Industries and Partners
13. Insights: blog, case studies and whitepapers
14. About, Careers and Contact

## Phase 4: Backend and integrations
15. Forms backend: database, email and spam protection
16. Sanity CMS
17. Integrations: GA4, cookie consent, WhatsApp, Maps, newsletter, optional HubSpot and Calendly, Sentry

## Phase 5: Quality and launch
18. SEO, structured data and accessibility
19. Responsive QA at 375, 768, 1280 and 1440 px, plus performance checks, tests and CI
20. Deployment to Vercel and the launch checklist

## Images
The site needs 29 photo slots, plus team headshots and partner logos. Each slot has a desktop crop and a mobile crop; the full list is in the doc's Image plan table. Placeholder images come from Unsplash, with branded SVGs as a fallback. To use real photos later, swap the files and keep the same aspect ratios.
