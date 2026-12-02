import {
  Briefcase,
  Building2,
  GraduationCap,
  HeartPulse,
  Landmark,
  RadioTower,
  type LucideIcon,
} from "lucide-react";
import type { ImageSlotId } from "@/config/images";

export type HeroTheme = {
  id: string;
  /** Short label for the dot control. */
  label: string;
  eyebrow: string;
  subcopy: string;
  image: ImageSlotId;
};

export const homeHero = {
  /** H1 = the brand line, one word per line on desktop (from siteConfig.brandLine). */
  eyebrow: "IT solutions & managed services",
  subcopy:
    "Bluedge Systems designs, deploys and supports secure IT infrastructure, cloud and software, so your business runs without interruption.",
  image: "hero-main" as const satisfies ImageSlotId,
  trust: ["Certified engineers", "Multi-vendor", "Local support"],

  /**
   * Floating stat card on the hero visual.
   * TODO: replace with a real, verifiable figure (e.g. uptime delivered).
   */
  stat: {
    value: "24/7",
    label: "Monitoring & support",
    detail: "Engineers on call, every day",
  },

  /** Optional rotating themes (Hero `rotate` prop). */
  themes: [
    {
      id: "infrastructure",
      label: "Infrastructure",
      eyebrow: "Infrastructure",
      subcopy:
        "Networks, data centres and compute designed, deployed and supported by certified engineers.",
      image: "hero-main",
    },
    {
      id: "cybersecurity",
      label: "Cybersecurity",
      eyebrow: "Cybersecurity",
      subcopy:
        "Firewalls, endpoint protection and zero-trust access that keep threats out and operations running.",
      image: "hero-security",
    },
    {
      id: "cloud",
      label: "Cloud",
      eyebrow: "Cloud & virtualization",
      subcopy:
        "Private, public and hybrid cloud platforms, migrated and managed with clear costs and SLAs.",
      image: "hero-cloud",
    },
    {
      id: "software",
      label: "Software",
      eyebrow: "Software development",
      subcopy: "Web, mobile and integration projects built to scale, from first sprint to support.",
      image: "hero-software",
    },
  ] satisfies HeroTheme[],

  themeControls: {
    label: "Hero themes",
    pause: "Pause rotation",
    play: "Resume rotation",
    show: (label: string) => `Show ${label}`,
  },
};

export const homePartners = {
  /** TODO: "Certified" must match confirmed partner status (src/config/partners.ts). */
  caption: "Certified partners & technology alliances",
};

/* 1. Services ("What we're good at"). Cards come from src/content/navigation.ts. */
export const homeServices = {
  eyebrow: "What we do",
  titleBefore: "What we're",
  titleHighlight: "good",
  titleAfter: "at",
  lead: "Eight practices, one accountable team: from the network edge to the code your customers use.",
  carouselLabel: "Our services",
  allLabel: "View all services",
};

/* 2. Credibility band. ⚠ TODO: every value is a placeholder. Replace with real figures. */
export const homeStats = {
  title: "Bluedge in numbers",
  note: "Placeholder figures: to be confirmed",
  items: [
    { id: "years", value: 10, suffix: "+", label: "Years in business", todo: true },
    { id: "projects", value: 250, suffix: "+", label: "Projects delivered", todo: true },
    { id: "engineers", value: 40, suffix: "+", label: "Certified engineers", todo: true },
    { id: "support", value: 24, suffix: "/7", label: "Support coverage", todo: true },
  ],
};

/* 3. Delivery process */
export const homeProcess = {
  eyebrow: "How we deliver",
  titleBefore: "Five steps from",
  titleHighlight: "first call",
  titleAfter: "to full coverage",
  lead: "A repeatable model that keeps projects on time and environments stable long after go-live.",
  steps: [
    {
      title: "Assess",
      text: "We map your environment, risks and business priorities before recommending anything.",
    },
    {
      title: "Design",
      text: "A vendor-neutral architecture with a clear bill of materials, budget and timeline.",
    },
    {
      title: "Deploy",
      text: "Certified engineers install, migrate, test and document, with minimal disruption.",
    },
    {
      title: "Support",
      text: "Monitoring and support against agreed SLAs, with one number to call.",
    },
    {
      title: "Optimise",
      text: "Regular reviews turn incidents and usage data into concrete improvements.",
    },
  ],
};

/* 4. Technology stack */
export const homeTechStack = {
  eyebrow: "Technology stack",
  titleBefore: "The right technology for the",
  titleHighlight: "right",
  titleAfter: "outcome",
  lead: "We recommend what fits your requirements and budget, then stand behind it.",
  reasons: [
    {
      title: "Multi-vendor by design",
      text: "Engineers certified across leading platforms, so recommendations follow your needs, not a quota.",
    },
    {
      title: "Security built in",
      text: "Hardening, access control and monitoring are part of every design, not an add-on.",
    },
    {
      title: "Local 24/7 support",
      text: "A team in your time zone that knows your environment, around the clock.",
    },
  ],
  filterLabel: "Filter technologies by category",
  filters: [
    { value: "all", label: "All" },
    { value: "network", label: "Network" },
    { value: "compute", label: "Compute" },
    { value: "security", label: "Security" },
    { value: "cloud", label: "Cloud" },
    { value: "software", label: "Software" },
  ],
};

/* 5. Industries */
export type HomeIndustry = {
  slug: string;
  name: string;
  text: string;
  icon: LucideIcon;
  image: ImageSlotId;
};

export const homeIndustries = {
  eyebrow: "Industries",
  titleBefore: "Built for",
  titleHighlight: "critical",
  titleAfter: "operations",
  lead: "Different industries, different priorities. We understand the regulations, uptime targets and risks in each.",
  items: [
    {
      slug: "banking-finance",
      name: "Banking & Finance",
      text: "Secure, compliant infrastructure for branches, data centres and digital channels.",
      icon: Landmark,
      image: "ind-banking",
    },
    {
      slug: "government",
      name: "Government",
      text: "Resilient, sovereign systems for public services and secure offices.",
      icon: Building2,
      image: "ind-government",
    },
    {
      slug: "telecom",
      name: "Telecom",
      text: "Carrier-grade networks and 24/7 operations for always-on services.",
      icon: RadioTower,
      image: "ind-telecom",
    },
    {
      slug: "healthcare",
      name: "Healthcare",
      text: "Reliable clinical systems and protected patient data.",
      icon: HeartPulse,
      image: "ind-healthcare",
    },
    {
      slug: "education",
      name: "Education",
      text: "Campus networks, labs and learning platforms that scale with enrolment.",
      icon: GraduationCap,
      image: "ind-education",
    },
    {
      slug: "enterprise-sme",
      name: "Enterprise & SME",
      text: "Right-sized IT that grows with the business, from one office to many.",
      icon: Briefcase,
      image: "ind-enterprise",
    },
  ] satisfies HomeIndustry[],
};

/* 6. Featured case studies. ⚠ Placeholder data: replace with real, approved case studies. */
export const homeCaseStudies = {
  eyebrow: "Proven outcomes",
  titleBefore: "Results our clients can",
  titleHighlight: "measure",
  titleAfter: "",
  lead: "Sample case studies: real projects and figures will replace these before launch.",
  carouselLabel: "Featured case studies",
  allLabel: "All case studies",
  allHref: "/insights/case-studies",
  items: [
    {
      slug: "multi-site-monitoring",
      image: "case-1" as ImageSlotId,
      stat: { value: "99.98%", label: "uptime" },
      tag: "Oil & Gas",
      title: "Multi-site network monitoring",
      excerpt:
        "Unified monitoring across remote sites cut repeat incidents and kept operations online for 18 months.",
    },
    {
      slug: "managed-soc",
      image: "case-2" as ImageSlotId,
      stat: { value: "6 wks", label: "to live SOC" },
      tag: "Enterprise",
      title: "Managed SOC for 2,000+ users",
      excerpt: "A fully staffed SOC went live in six weeks, with a sharp drop in unhandled alerts.",
    },
    {
      slug: "data-centre-refresh",
      image: "case-3" as ImageSlotId,
      stat: { value: "0", label: "unplanned outages" },
      tag: "Government",
      title: "Data centre modernisation",
      excerpt:
        "A phased refresh of compute and storage with zero unplanned downtime during cutover.",
    },
  ],
};

/* 7. Testimonials + client logos. ⚠ Placeholder quotes: use only approved, attributable quotes. */
export const homeTestimonials = {
  eyebrow: "What clients say",
  titleBefore: "Trusted by teams who",
  titleHighlight: "can't",
  titleAfter: "afford downtime",
  carouselLabel: "Client testimonials",
  clientsLabel: "Organisations we work with (placeholders)",
  items: [
    {
      quote:
        "Weekend cutovers became boring, which is exactly what we wanted. The team planned every step and picked up the phone at 3 a.m.",
      name: "Head of IT Infrastructure",
      role: "Placeholder quote",
      company: "Commercial bank",
    },
    {
      quote:
        "One partner for network, security and support means one escalation path and far fewer surprises.",
      name: "Chief Information Officer",
      role: "Placeholder quote",
      company: "Telecom operator",
    },
    {
      quote:
        "They documented everything they touched. Our own team finally understands the environment we run.",
      name: "IT Manager",
      role: "Placeholder quote",
      company: "Healthcare group",
    },
  ],
};

/* 8. CTA panel */
export const homeCta = {
  titleBefore: "Let's build what's",
  titleHighlight: "next",
  lead: "Tell us about your environment. An engineer, not a salesperson, will get back to you within one business day.",
};

/* 9. Contact block */
export const homeContact = {
  eyebrow: "Contact",
  titleBefore: "Let's discuss your",
  titleHighlight: "environment",
  lead: "Call, message or send the form. We usually reply within one business day.",
  mapPlaceholder: "Map placeholder: an interactive office map is added in prompt 17.",
  mapLabel: "Office location",
};
