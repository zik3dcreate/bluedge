import type { Industry } from "@/content/schemas";

/** Industry pages. DRAFT copy: confirm sector experience and named references before publishing. */
export const industries: Industry[] = [
  {
    draft: true,
    todo: ["Add 1-2 reference projects per industry once approved by clients."],
    slug: "banking-finance",
    name: "Banking & Finance",
    icon: "landmark",
    image: "ind-banking",
    summary: "Secure, compliant infrastructure for branches, data centres and digital channels.",
    headline: "Always-on, audit-ready infrastructure for financial services",
    intro:
      "Banks and financial institutions run on availability and trust. We design networks, data centres and security controls that keep branches and digital channels online, protect customer data and stand up to regulatory scrutiny.",
    priorities: [
      {
        title: "Regulatory compliance",
        text: "Controls and evidence aligned with central-bank and payment-industry requirements.",
      },
      {
        title: "Branch connectivity",
        text: "Resilient SD-WAN links so every branch and ATM stays connected.",
      },
      {
        title: "Fraud and threat defence",
        text: "Layered security and 24/7 monitoring around core banking systems.",
      },
      {
        title: "Disaster recovery",
        text: "Tested recovery for critical systems with defined recovery objectives.",
      },
    ],
    services: ["network-connectivity", "cybersecurity", "managed-services", "storage-backup"],
  },
  {
    draft: true,
    slug: "government",
    name: "Government",
    icon: "building",
    image: "ind-government",
    summary: "Resilient, sovereign systems for public services and secure offices.",
    headline: "Secure, sovereign IT for public services",
    intro:
      "Public-sector organisations need systems that serve citizens reliably while keeping sensitive data under national control. We deliver secure networks, private cloud and operations support that meet procurement and security requirements.",
    priorities: [
      {
        title: "Data sovereignty",
        text: "Private and hybrid platforms that keep sensitive data in-country.",
      },
      {
        title: "Secure offices",
        text: "Segmented networks and access control for classified and public areas.",
      },
      {
        title: "Service continuity",
        text: "High availability and recovery planning for citizen-facing services.",
      },
      {
        title: "Transparent procurement",
        text: "Clear bills of materials, documentation and handover.",
      },
    ],
    services: ["network-connectivity", "cloud-virtualization", "cybersecurity", "managed-services"],
  },
  {
    draft: true,
    slug: "telecom",
    name: "Telecom",
    icon: "radio-tower",
    image: "ind-telecom",
    summary: "Carrier-grade networks and 24/7 operations for always-on services.",
    headline: "Carrier-grade infrastructure and round-the-clock operations",
    intro:
      "Telecom operators measure downtime in lost subscribers. We support core and enterprise networks, data centres and operations centres with the monitoring and process discipline that always-on services demand.",
    priorities: [
      {
        title: "Uptime at scale",
        text: "Redundant designs and proactive monitoring across distributed sites.",
      },
      {
        title: "NOC operations",
        text: "24/7 monitoring, incident management and change control.",
      },
      {
        title: "Data centre capacity",
        text: "Compute, storage and power planned ahead of subscriber growth.",
      },
    ],
    services: ["managed-services", "network-connectivity", "compute-data-center"],
  },
  {
    draft: true,
    slug: "healthcare",
    name: "Healthcare",
    icon: "heart-pulse",
    image: "ind-healthcare",
    summary: "Reliable clinical systems and protected patient data.",
    headline: "Reliable systems for care that can't wait",
    intro:
      "Hospitals and clinics depend on IT for records, imaging and communication. We build reliable networks and storage for clinical systems, protect patient data and keep critical applications available around the clock.",
    priorities: [
      {
        title: "Clinical system uptime",
        text: "Resilient networks and servers for records, imaging and lab systems.",
      },
      {
        title: "Patient data protection",
        text: "Access control, encryption and monitoring around sensitive records.",
      },
      {
        title: "Imaging storage",
        text: "Scalable storage and backup for large imaging archives.",
      },
      {
        title: "Medical device networks",
        text: "Segmentation that keeps connected devices isolated and safe.",
      },
    ],
    services: ["network-connectivity", "storage-backup", "cybersecurity"],
  },
  {
    draft: true,
    slug: "education",
    name: "Education",
    icon: "graduation-cap",
    image: "ind-education",
    summary: "Campus networks, labs and learning platforms that scale with enrolment.",
    headline: "Campus technology that scales with every intake",
    intro:
      "Schools and universities serve thousands of users and devices across buildings and campuses. We deliver high-density Wi-Fi, computer labs, collaboration spaces and learning platforms that are simple to manage.",
    priorities: [
      {
        title: "High-density Wi-Fi",
        text: "Coverage and capacity for lecture halls, libraries and hostels.",
      },
      {
        title: "Labs and classrooms",
        text: "Managed computer labs and hybrid-ready teaching rooms.",
      },
      {
        title: "Student data safety",
        text: "Content filtering, identity management and protected records.",
      },
    ],
    services: ["network-connectivity", "collaboration-uc", "cloud-virtualization"],
  },
  {
    draft: true,
    slug: "enterprise-sme",
    name: "Enterprise & SME",
    icon: "briefcase",
    image: "ind-enterprise",
    summary: "Right-sized IT that grows with the business, from one office to many.",
    headline: "Right-sized IT that grows with your business",
    intro:
      "Growing companies need enterprise-grade reliability without enterprise overhead. We provide networks, security, cloud and support sized for today, with a clear path as you add people, offices and systems.",
    priorities: [
      {
        title: "Scalable foundations",
        text: "Networks and platforms that grow without redesign.",
      },
      {
        title: "Security essentials",
        text: "MFA, endpoint protection and backups that cover the biggest risks first.",
      },
      {
        title: "Predictable costs",
        text: "Managed services with clear monthly pricing.",
      },
      {
        title: "Multi-site operations",
        text: "Connect and support new offices quickly and consistently.",
      },
    ],
    services: ["managed-services", "cybersecurity", "cloud-virtualization", "software-development"],
  },
];
