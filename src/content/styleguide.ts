import type { ColorToken } from "@/config/tokens";

export const styleguideContent = {
  title: "Styleguide",
  intro:
    "The Bluedge design system: colour, type, layout tokens and core patterns. Internal review page, not indexed.",

  swatches: [
    { token: "navy-900", role: "Darkest navy; gradient start, text on accent pills" },
    { token: "navy-700", role: "Primary text and headlines" },
    { token: "brand-500", role: "Logo blue; links and accents on dark backgrounds" },
    { token: "brand-600", role: "AA-safe brand blue for links and highlight words on white/ice" },
    { token: "accent-400", role: "CTA pills, highlight words and icons on dark backgrounds" },
    { token: "ice-50", role: "Alternate section background" },
    { token: "slate-600", role: "Secondary text on light backgrounds" },
    { token: "white", role: "Page background, text on navy" },
  ] satisfies { token: ColorToken; role: string }[],

  gradients: [
    { className: "bg-navy-band", name: "navy band", value: "135deg, #060640 → #0B0B8A" },
    {
      className: "bg-image-overlay",
      name: "image overlay",
      value: "90deg, navy-900 at 85% → 55% → 20%",
    },
  ],

  /** Text/background pairs the site actually uses (or might be tempted to). */
  contrastPairs: [
    { fg: "navy-700", bg: "white", use: "Body text, headlines" },
    { fg: "navy-700", bg: "ice-50", use: "Body text on ice sections" },
    { fg: "slate-600", bg: "white", use: "Secondary text" },
    { fg: "slate-600", bg: "ice-50", use: "Secondary text on ice" },
    { fg: "brand-600", bg: "white", use: "Links, highlight word, eyebrow on white" },
    { fg: "brand-600", bg: "ice-50", use: "Links, highlight word, eyebrow on ice" },
    { fg: "navy-900", bg: "accent-400", use: "Primary CTA pill label" },
    { fg: "white", bg: "navy-900", use: "Text on navy band (darkest end)" },
    { fg: "white", bg: "navy-700", use: "Text on navy band (lightest end)" },
    { fg: "accent-400", bg: "navy-700", use: "Highlight word / eyebrow / icons on navy" },
    { fg: "brand-500", bg: "navy-700", use: "Links on navy" },
    { fg: "ice-50", bg: "navy-700", use: "Muted text on navy" },
    { fg: "brand-500", bg: "white", use: "✗ Links in logo blue on white" },
    { fg: "brand-500", bg: "ice-50", use: "✗ Logo blue on ice" },
    { fg: "accent-400", bg: "white", use: "✗ Highlight word in accent on white" },
    { fg: "accent-400", bg: "ice-50", use: "✗ Highlight word in accent on ice" },
    { fg: "white", bg: "accent-400", use: "✗ White label on accent pill" },
    { fg: "slate-600", bg: "navy-700", use: "✗ Secondary text on navy" },
  ] satisfies { fg: ColorToken; bg: ColorToken; use: string }[],

  type: {
    eyebrow: "Managed services",
    display: "Intelligence. Innovation. Impact.",
    h2Before: "What we're",
    h2Highlight: "good",
    h2After: "at",
    h3: "Network & Connectivity",
    lead: "Multi-vendor certified engineers who design, deploy and support the infrastructure your business runs on.",
    body: "Body copy is Inter at 16px with a 1.6 line height. It is used for paragraphs, lists and UI text. Secondary text uses slate-600 on light backgrounds.",
  },

  buttons: {
    primary: "Talk to an Engineer",
    secondary: "Explore Services",
    ghostLight: "View case study",
    note: "Visual preview only; the Button component is built in prompt 4.",
  },

  card: {
    eyebrow: "Service",
    title: "Cybersecurity",
    text: "Next-generation firewalls, EDR/XDR and zero-trust access, designed and run by certified engineers.",
    link: "Learn more",
  },

  form: {
    label: "Work email",
    placeholder: "you@company.com",
  },

  images: {
    demoTitle: "ResponsiveImage: art direction and overlay",
    demoText:
      "Resize the window: below 768px the mobile crop loads, above it the desktop crop. Hero usage loads with priority; everything else lazy-loads.",
    demoHeading: "Infrastructure that just works",
    slotsTitle: "Image slots",
    slotsIntro:
      "Every slot in src/config/images.ts, showing the desktop crop and the mobile crop side by side. Placeholders until real photos arrive; keep the same ratios when replacing.",
    desktopLabel: "Desktop",
    mobileLabel: "Mobile",
    subjectLabel: "Final photo",
    partnersTitle: "Partner logos",
    partnersIntro:
      "Candidate list from src/config/partners.ts. These are text wordmark placeholders, not official logos; replace them with official files, used with permission. Levels are TODO until confirmed.",
  },
};
