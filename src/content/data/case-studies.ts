import type { CaseStudy } from "@/content/schemas";

/**
 * Case studies. ⚠ DRAFT PLACEHOLDERS: clients are anonymised and all
 * figures are illustrative. Replace with real, client-approved projects
 * (with written permission to publish) before launch.
 */
const REAL = "Replace with a real, client-approved project and verified figures.";

export const caseStudies: CaseStudy[] = [
  {
    draft: true,
    todo: [REAL],
    slug: "multi-site-monitoring",
    title: "Multi-site network monitoring for an energy company",
    client: "Regional energy company (anonymised)",
    date: "2026-11-10",
    pdf: "/case-studies/multi-site-monitoring.pdf",
    industry: "enterprise-sme",
    services: ["managed-services", "network-connectivity"],
    image: "case-1",
    summary:
      "Unified monitoring across remote sites cut repeat incidents and kept operations online for 18 months.",
    featuredStat: { value: "99.98%", label: "uptime" },
    challenge: [
      "The company ran more than a dozen remote sites on mixed equipment from several vendors. Outages were usually reported by site staff, hours after they began, and the same faults kept returning.",
      "There was no single view of network health, and the small in-house team could not provide overnight cover.",
    ],
    solution: [
      "We audited every site, standardised configurations and brought all devices into our NOC monitoring platform with agreed thresholds and runbooks.",
      "Redundant links were added at the most critical sites, and recurring faults were tracked to root cause and fixed permanently rather than reset.",
    ],
    vendors: ["cisco", "fortinet", "juniper-networks"],
    results: [
      { value: "99.98%", label: "Uptime over 18 months" },
      { value: "55%", label: "Fewer repeat incidents" },
      { value: "24/7", label: "Monitoring coverage" },
      { value: "12+", label: "Sites under one view" },
    ],
    quote: {
      text: "We now hear about problems from Bluedge before our site teams notice them.",
      name: "IT Manager",
      role: "Regional energy company (placeholder)",
    },
  },
  {
    draft: true,
    todo: [REAL],
    slug: "managed-soc",
    title: "Managed SOC for a 2,000-user enterprise",
    client: "Large services enterprise (anonymised)",
    date: "2026-10-20",
    pdf: "/case-studies/managed-soc.pdf",
    industry: "enterprise-sme",
    services: ["managed-services", "cybersecurity"],
    image: "case-2",
    summary: "A fully staffed SOC went live in six weeks, with a sharp drop in unhandled alerts.",
    featuredStat: { value: "6 wks", label: "to live SOC" },
    challenge: [
      "Security tools produced thousands of alerts a day, most of them never reviewed. The internal team had no capacity for overnight monitoring or threat hunting.",
    ],
    solution: [
      "We onboarded endpoint, firewall and identity logs into our SIEM, tuned detection rules to the environment and agreed escalation paths with the client's IT and management.",
      "A parallel-run period confirmed coverage before the SOC took over 24/7 monitoring and response.",
    ],
    vendors: ["microsoft", "crowdstrike", "palo-alto-networks"],
    results: [
      { value: "6 wks", label: "From kick-off to live SOC" },
      { value: "91%", label: "Fewer unhandled alerts" },
      { value: "2,000+", label: "Users protected" },
      { value: "<15 min", label: "Critical alert triage target" },
    ],
    quote: {
      text: "For the first time we know every serious alert is seen and handled, day or night.",
      name: "Head of Information Security",
      role: "Services enterprise (placeholder)",
    },
  },
  {
    draft: true,
    todo: [REAL],
    slug: "data-centre-refresh",
    title: "Data centre modernisation for a public-sector organisation",
    client: "Public-sector organisation (anonymised)",
    date: "2026-09-15",
    pdf: "/case-studies/data-centre-refresh.pdf",
    industry: "government",
    services: ["compute-data-center", "storage-backup"],
    image: "case-3",
    summary: "A phased refresh of compute and storage with zero unplanned downtime during cutover.",
    featuredStat: { value: "0", label: "unplanned outages" },
    challenge: [
      "Core servers and storage were out of vendor support, running near capacity and housed in a server room with poor airflow. A big-bang replacement was not acceptable for citizen-facing services.",
    ],
    solution: [
      "We designed a virtualised platform with redundant compute and all-flash storage, rebuilt the room's power, cabling and airflow, and migrated workloads in planned waves out of hours.",
      "Immutable backups and replication to a second site were added, with restore tests documented for every critical system.",
    ],
    vendors: ["dell-technologies", "vmware", "veeam"],
    results: [
      { value: "0", label: "Unplanned outages during cutover" },
      { value: "40%", label: "Less rack space used" },
      { value: "3x", label: "Faster storage response" },
      { value: "100%", label: "Critical systems restore-tested" },
    ],
    quote: {
      text: "The migration happened over weekends and our users never noticed.",
      name: "Director of IT",
      role: "Public-sector organisation (placeholder)",
    },
  },
];
