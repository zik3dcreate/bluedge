/** Copy for /about. Leadership: data/people.ts (team). FAQs: data/people.ts (faqs). */

export const aboutPage = {
  meta: {
    title: "About Us",
    description:
      "Bluedge Systems is a Pakistan-based IT solutions company: certified engineers who design, deploy and support infrastructure, security, cloud and software.",
  },
  breadcrumb: "About",
  eyebrow: "About Bluedge",
  titleBefore: "Built around",
  titleHighlight: "outcomes",
  titleAfter: ", not boxes",
  lead: "We measure success by what keeps working after we leave: networks that stay up, threats that get stopped, and teams that can rely on their technology.",
  heroImage: "about-hero" as const,

  storyEyebrow: "Our story",
  storyTitleBefore: "How we",
  storyTitleHighlight: "got here",
  /** ⚠ TODO: replace with the real story and founding details. */
  story: [
    "Bluedge Systems was founded by engineers who had spent years watching projects end at handover, leaving clients with systems nobody fully understood. We set out to build a company that designs, deploys and stays to support what it builds.",
    "Today our certified engineers work across networking, security, cloud, managed services and software for organisations that can't afford downtime.",
  ],
  storyImage: "about-story" as const,
  /** ⚠ TODO: replace every "20XX" with real years and confirm each milestone. */
  timeline: [
    {
      year: "20XX",
      title: "Founded",
      text: "Bluedge Systems starts with a small team of network and systems engineers.",
    },
    {
      year: "20XX",
      title: "Security practice",
      text: "A dedicated cybersecurity team is formed as client demand grows.",
    },
    {
      year: "20XX",
      title: "24/7 operations",
      text: "Our network and security operations centre begins round-the-clock monitoring.",
    },
    {
      year: "20XX",
      title: "Software team",
      text: "Software development joins the practices to deliver end-to-end solutions.",
    },
    {
      year: "Today",
      title: "Eight practices",
      text: "One accountable team across infrastructure, security, cloud and software.",
    },
  ],

  missionTitle: "Our mission",
  mission:
    "To give every client infrastructure they can depend on, designed honestly, delivered carefully and supported for the long term.",
  visionTitle: "Our vision",
  vision:
    "To be the engineering partner organisations in Pakistan trust most with the systems their business runs on.",

  valuesEyebrow: "What we believe",
  valuesTitleBefore: "Our",
  valuesTitleHighlight: "values",
  values: [
    {
      title: "Vendor-neutral advice",
      text: "We recommend what fits your needs and budget, never what earns us the biggest margin.",
    },
    {
      title: "Engineers own what they ship",
      text: "The people who design a solution stay accountable for how it runs.",
    },
    {
      title: "Security in everything",
      text: "Security is part of every design and every change, not a separate project.",
    },
    {
      title: "Clear communication",
      text: "Plain language, honest timelines and no surprises on the invoice.",
    },
  ],

  leadershipEyebrow: "Leadership",
  leadershipTitleBefore: "The people",
  leadershipTitleHighlight: "accountable",
  leadershipNote: "Leadership names, photos and bios are being finalised.",

  teamsEyebrow: "Our teams",
  teamsTitleBefore: "Specialists in every",
  teamsTitleHighlight: "layer",
  /** ⚠ TODO: confirm team structure and headcount wording. */
  teams: [
    {
      icon: "network",
      title: "Network engineering",
      text: "Campus, data centre and wide-area networks, from design to support.",
    },
    {
      icon: "shield-check",
      title: "Security operations",
      text: "Firewalls, endpoint protection and 24/7 threat monitoring.",
    },
    {
      icon: "cloud",
      title: "Cloud & systems",
      text: "Virtualisation, servers, storage and cloud platforms.",
    },
    {
      icon: "code-xml",
      title: "Software",
      text: "Web, mobile and integration projects built to last.",
    },
    {
      icon: "headphones",
      title: "Service desk & NOC",
      text: "The first people you speak to, around the clock.",
    },
    {
      icon: "briefcase",
      title: "Sales & project management",
      text: "Clear proposals, realistic plans and on-time delivery.",
    },
  ] as const,

  certsEyebrow: "Certifications",
  certsTitleBefore: "Proven",
  certsTitleHighlight: "standards",
  /** ⚠ TODO: confirm each certification before launch; never publish one Bluedge doesn't hold. */
  certifications: [
    { name: "ISO 9001", detail: "Quality management systems" },
    { name: "ISO 27001", detail: "Information security management" },
    { name: "PSEB", detail: "Registered with the Pakistan Software Export Board" },
    { name: "Vendor certifications", detail: "Engineers certified across our partner vendors" },
  ],
  certsNote: "Placeholder badges: each certification is being confirmed.",

  officesEyebrow: "Visit us",
  officesTitleBefore: "Where we",
  officesTitleHighlight: "work",
  headOffice: "Head office",
  officesNote: "We support clients on-site across Pakistan.",

  faqEyebrow: "FAQ",
  faqTitleBefore: "Questions we",
  faqTitleHighlight: "often",
  faqTitleAfter: "hear",
};
