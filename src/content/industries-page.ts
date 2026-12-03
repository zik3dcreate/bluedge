/** Copy for /industries and /industries/[slug] (industry data lives in data/industries.ts). */

export const industriesHub = {
  meta: {
    title: "Industries",
    description:
      "IT infrastructure, security and managed services for banking, government, telecom, healthcare, education and enterprise organisations in Pakistan.",
  },
  breadcrumb: "Industries",
  eyebrow: "Industries",
  titleBefore: "Built for",
  titleHighlight: "critical",
  titleAfter: "operations",
  lead: "Different industries, different priorities. We understand the uptime targets, regulations and risks in each, and design around them.",
  heroImage: "ind-telecom" as const,
  gridEyebrow: "Sectors we serve",
  gridTitleBefore: "Find your",
  gridTitleHighlight: "industry",
};

export const industryTemplate = {
  eyebrow: (name: string) => `Industries · ${name}`,
  primaryCta: "Talk to an Engineer",
  secondaryCta: "Recommended services",
  challengesEyebrow: "Sector challenges",
  challengesTitleBefore: "What matters",
  challengesTitleHighlight: "most",
  servicesEyebrow: "Recommended services",
  servicesTitleBefore: "How we",
  servicesTitleHighlight: "help",
  complianceEyebrow: "Compliance",
  complianceReviewNote: "Draft wording, pending legal and compliance review. Not legal advice.",
  caseEyebrow: "Case study",
  caseEyebrowFallback: "Featured case study",
  ogAlt: (name: string) => `IT services for ${name} by Bluedge Systems`,
  metaTitle: (name: string) => `${name} IT Solutions`,
};
