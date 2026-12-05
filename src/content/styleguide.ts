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
      "Partners from src/config/partners.ts. Cisco, Fortinet, Dell/EMC, Huawei, HPE, Lenovo and H3C show official logos; the others are text wordmark placeholders until official files arrive. Levels are TODO until confirmed.",
  },

  /** Sample content for the component library demos (not real Bluedge data). */
  components: {
    sampleNote: "Sample content for review only; real copy comes from the content layer.",
    buttons: {
      title: "Button",
      primary: "Talk to an Engineer",
      secondary: "Explore Services",
      ghostLight: "View case study",
      sizes: { sm: "Small", md: "Medium", lg: "Large" },
      disabled: "Disabled",
    },
    eyebrowBadge: {
      title: "Eyebrow and Badge",
      eyebrow: "Managed services",
      badges: { neutral: "Network", navy: "99.98% uptime", accent: "New", outline: "Whitepaper" },
    },
    sectionHeading: {
      title: "SectionHeading",
      eyebrow: "What we do",
      before: "What we're",
      highlight: "good",
      after: "at?",
      lead: "Design, deployment and 24/7 support across networks, security, cloud and software.",
      centeredEyebrow: "How we deliver",
      centeredBefore: "Five steps from",
      centeredHighlight: "first call",
      centeredAfter: "to full coverage",
    },
    section: {
      title: "Section variants",
      white: "white",
      ice: "ice",
      navy: "navy (gradient)",
      image: "image (photo + overlay from md up; navy gradient on mobile)",
      imageEyebrow: "24/7 operations",
      imageBefore: "When failure",
      imageHighlight: "isn't",
      imageAfter: "an option",
    },
    services: {
      title: "ServiceCard + Carousel",
      label: "Services",
      items: [
        {
          slug: "network",
          title: "Network & Connectivity",
          text: "Campus, data centre and SD-WAN networks designed for real workloads, with multi-vendor support.",
        },
        {
          slug: "compute",
          title: "Compute & Data Centre",
          text: "Servers, virtualisation and hyperconverged infrastructure sized and built for your applications.",
        },
        {
          slug: "security",
          title: "Cybersecurity",
          text: "Next-generation firewalls, EDR/XDR and zero-trust access, designed and run by certified engineers.",
        },
        {
          slug: "managed",
          title: "Managed Services (NOC/SOC)",
          text: "24/7 monitoring, detection and response with clear SLAs and monthly reporting.",
        },
        {
          slug: "cloud",
          title: "Cloud & Virtualisation",
          text: "Private, public and hybrid cloud platforms with migration, governance and cost control.",
        },
        {
          slug: "storage",
          title: "Storage & Backup",
          text: "Enterprise storage, immutable backups and disaster recovery you have actually tested.",
        },
      ],
    },
    stats: {
      title: "StatCard + AnimatedCounter",
      items: [
        {
          value: 99.98,
          decimals: 2,
          suffix: "%",
          label: "Uptime delivered",
          description: "Across monitored client sites",
        },
        { value: 24, suffix: "/7", label: "NOC & SOC coverage" },
        { value: 42, suffix: "%", label: "Lower MTTR" },
        { value: 2000, suffix: "+", label: "Users protected" },
      ],
    },
    steps: {
      title: "StepCard",
      items: [
        { title: "Understand", text: "We map your environment, risks and business priorities." },
        { title: "Design", text: "A vendor-neutral architecture with a clear bill of materials." },
        { title: "Deliver", text: "Certified engineers deploy, test and document everything." },
        { title: "Operate", text: "24/7 monitoring and support against agreed SLAs." },
        { title: "Improve", text: "Quarterly reviews turn incidents into improvements." },
      ],
    },
    caseStudies: {
      title: "CaseStudyCard",
      items: [
        {
          image: "case-1",
          stat: { value: "99.98%", label: "uptime" },
          tag: "Oil & Gas",
          title: "Multi-site network monitoring",
          excerpt:
            "Unified monitoring across remote sites cut repeat incidents and kept operations online for 18 months.",
        },
        {
          image: "case-2",
          stat: { value: "6 wks", label: "to live SOC" },
          tag: "Enterprise",
          title: "Managed SOC for 2,000+ users",
          excerpt:
            "A fully staffed SOC went live in six weeks, with a sharp drop in unhandled alerts.",
        },
        {
          image: "case-3",
          stat: { value: "0", label: "unplanned outages" },
          tag: "Government",
          title: "Data centre modernisation",
          excerpt:
            "A phased refresh of compute and storage with zero unplanned downtime during cutover.",
        },
      ],
    },
    industries: {
      title: "IndustryCard",
      items: [
        {
          slug: "banking",
          image: "ind-banking",
          name: "Banking & Finance",
          text: "Secure, compliant infrastructure for branches, data centres and digital channels.",
        },
        {
          slug: "telecom",
          image: "ind-telecom",
          name: "Telecom",
          text: "Carrier-grade networks and 24/7 operations for always-on services.",
        },
        {
          slug: "healthcare",
          name: "Healthcare",
          text: "Reliable clinical systems and protected patient data.",
        },
      ],
    },
    products: {
      title: "ProductCard",
      items: [
        {
          image: "svc-network",
          brand: "cisco",
          name: "Campus access switches",
          text: "Stackable access and core switching for enterprise campuses.",
        },
        {
          image: "svc-compute",
          brand: "dell-emc",
          name: "Rack servers",
          text: "General-purpose and GPU-ready rack servers for virtualisation.",
        },
        {
          image: "svc-storage",
          brand: "veeam",
          name: "Backup & replication",
          text: "Image-based backup with immutable copies and fast recovery.",
        },
      ],
    },
    team: {
      title: "TeamCard",
      items: [
        { name: "Team member", role: "Head of Engineering", linkedin: "https://www.linkedin.com/" },
        { name: "Team member", role: "SOC Lead" },
        { name: "Team member", role: "Network Architect" },
      ],
    },
    testimonials: {
      title: "TestimonialCard",
      items: [
        {
          quote:
            "Weekend cutovers became boring, which is exactly what we wanted. The team planned every step and picked up the phone at 3 a.m.",
          name: "Head of IT Infrastructure",
          role: "Sample quote",
          company: "Tier-1 bank",
        },
        {
          quote:
            "One partner for network, security and support means one escalation path and far fewer surprises.",
          name: "CIO",
          role: "Sample quote",
          company: "Telecom operator",
        },
      ],
    },
    logos: {
      title: "LogoTile + Marquee",
      marqueeLabel: "Technology partners",
      note: "Hover or focus pauses the marquee; with reduced motion it becomes a static wrapped row.",
    },
    faq: {
      title: "Accordion",
      items: [
        {
          id: "existing",
          question: "Can you manage platforms you didn't deploy?",
          answer:
            "Yes. We start with an assessment and documentation pass, then take over monitoring and support.",
        },
        {
          id: "managed-vs-project",
          question: "What is the difference between managed and project services?",
          answer:
            "Projects have a defined scope and end date; managed services are ongoing operations against agreed SLAs.",
        },
        {
          id: "vendors",
          question: "Are you tied to one vendor?",
          answer:
            "No. We are multi-vendor by design and recommend what fits your requirements and budget.",
        },
      ],
    },
    tabsChips: {
      title: "Tabs and FilterChips",
      tabsLabel: "Service areas",
      tabs: [
        { value: "network", label: "Network", content: "Campus, data centre, SD-WAN and Wi-Fi." },
        {
          value: "security",
          label: "Security",
          content: "Firewalls, EDR/XDR, zero trust and VAPT.",
        },
        { value: "cloud", label: "Cloud", content: "Private, public and hybrid cloud platforms." },
        { value: "software", label: "Software", content: "Web, mobile, APIs and modernisation." },
      ],
      chipsLabel: "Filter case studies by industry",
      chips: [
        { value: "all", label: "All", count: 12 },
        { value: "banking", label: "Banking", count: 4 },
        { value: "telecom", label: "Telecom", count: 3 },
        { value: "government", label: "Government", count: 3 },
        { value: "enterprise", label: "Enterprise", count: 2 },
      ],
    },
    breadcrumbs: {
      title: "Breadcrumbs",
      items: [{ label: "Services", href: "/services" }, { label: "Cybersecurity" }],
    },
    heroDemo: {
      title: "Hero (rotate prop)",
      note: "Rotates eyebrow, sub-copy and image every 6s; pauses on hover/focus, has a pause button and dots, and does not auto-rotate with reduced motion. The homepage uses the static variant.",
    },
    fadeIn: {
      title: "FadeIn",
      note: "The step cards fade up as they scroll into view (once). No effect with reduced motion, and content stays visible without JavaScript.",
    },
  },
};
