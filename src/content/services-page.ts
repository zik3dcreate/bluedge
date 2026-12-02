/** Copy for /services and the /services/[slug] template (per-service copy lives in data/services.ts). */

export const servicesHub = {
  meta: {
    title: "IT Services",
    description:
      "Network, compute, cybersecurity, managed NOC/SOC, cloud, storage, collaboration and software services, designed, deployed and supported by one accountable team.",
  },
  breadcrumb: "Services",
  eyebrow: "Our services",
  titleBefore: "Designed. Deployed.",
  titleHighlight: "Supported.",
  lead: "Eight practices, one accountable team. We plan it, build it and stay on call after go-live, so you never have to chase three vendors for one problem.",
  heroImage: "services-hero" as const,
  gridEyebrow: "What we do",
  gridTitleBefore: "Everything your infrastructure",
  gridTitleHighlight: "needs",
  gridLead: "Pick a practice to see what's included, the problems it solves and how we deliver it.",
  approachEyebrow: "How we work",
  approachTitleBefore: "One proven",
  approachTitleHighlight: "approach",
  approachTitleAfter: "for every project",
  approachLead:
    "Whether it's a branch network or a 24/7 SOC, every engagement follows the same five steps.",
};

export const serviceTemplate = {
  eyebrow: (name: string) => `Services · ${name}`,
  primaryCta: "Book a free assessment",
  primaryHref: (slug: string) => `/contact?service=${slug}`,
  secondaryCta: "View tech stack",
  statsLabel: "At a glance (placeholder figures)",
  includedEyebrow: "What's included",
  includedTitleBefore: "Everything you",
  includedTitleHighlight: "get",
  challengesEyebrow: "Challenges we solve",
  challengesTitleBefore: "Problems we",
  challengesTitleHighlight: "fix",
  approachEyebrow: "Our approach",
  approachTitleBefore: "How we",
  approachTitleHighlight: "deliver",
  partnersEyebrow: "Our stack and partners",
  partnersTitleBefore: "Technology we",
  partnersTitleHighlight: "trust",
  partnersLead: "We are multi-vendor by design and recommend what fits your requirements.",
  caseEyebrow: "Case study",
  caseEyebrowFallback: "Featured case study",
  faqEyebrow: "FAQ",
  faqTitleBefore: "Questions we",
  faqTitleHighlight: "often",
  faqTitleAfter: "hear",
  contactEyebrow: "Get started",
  contactTitleBefore: "Talk to a",
  contactTitleHighlight: "specialist",
  contactLead: (name: string) =>
    `Tell us about your ${name.toLowerCase()} needs. An engineer will reply within one business day.`,
  ogAlt: (name: string) => `${name} services by Bluedge Systems`,
};
