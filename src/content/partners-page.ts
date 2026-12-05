import type { PartnerDomain } from "@/config/partners";

/** Copy for /partners. Partner data: src/config/partners.ts; software tools: src/config/technologies.ts. */
export const partnersPage = {
  meta: {
    title: "Technology Partners",
    description:
      "The networking, compute, security, storage, cloud and collaboration vendors Bluedge Systems works with, and the services we deliver on each.",
  },
  breadcrumb: "Partners",
  eyebrow: "Partners",
  titleBefore: "Vendor-neutral by",
  titleHighlight: "design",
  lead: "We work with leading vendors across every layer of your infrastructure, but we don't sell one brand. Our engineers recommend the platform that fits your requirements, budget and existing estate, then design, deploy and support it.",
  principles: [
    {
      title: "Requirements first",
      text: "We start from your workloads, risks and budget, then shortlist platforms, never the other way round.",
    },
    {
      title: "Honest comparisons",
      text: "Certified across competing vendors, so you get a fair comparison and a design that fits what you already run.",
    },
    {
      title: "One accountable team",
      text: "We support what we deploy and manage vendor escalations for you, whatever the logo on the box.",
    },
  ],
  groupsEyebrow: "Our partners",
  groupsTitleBefore: "Partners by",
  groupsTitleHighlight: "domain",
  groupsLead:
    "Hover over a logo for a short introduction, or select it to see the Bluedge services we deliver on that technology.",
  /** Display order and labels; each partner appears once, under its first (primary) domain. */
  groups: [
    { domain: "network", label: "Networking" },
    { domain: "compute", label: "Compute & Servers" },
    { domain: "security", label: "Security" },
    { domain: "storage", label: "Storage & Backup" },
    { domain: "cloud", label: "Cloud & Virtualisation" },
    { domain: "collaboration", label: "Collaboration" },
  ] satisfies { domain: PartnerDomain; label: string }[],
  levelLabel: "Partnership level",
  levelPending: "Level pending",
  capabilitiesLabel: "Certified capabilities",
  alsoIn: "Also in",
  pendingNote:
    "Partnership levels and certified capabilities are being confirmed with each vendor before launch.",
  panel: {
    title: (name: string) => `Bluedge services with ${name}`,
    empty: "Ask us how we work with this vendor.",
    website: (name: string) => `Visit ${name}`,
    close: "Close",
  },
  tech: {
    eyebrow: "Technology stack",
    title: "Tools our software team builds with",
    note: "These are technologies we use, not vendor partnerships.",
  },
};
