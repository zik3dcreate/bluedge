import type { FAQ, Job, TeamMember, Testimonial } from "@/content/schemas";

/* ---------- Team ---------- */

/**
 * ⚠ PLACEHOLDERS: no real names. Replace with real leadership bios and
 * photos (with consent). Keep `editorial-team` as the default post author.
 */
export const team: TeamMember[] = [
  {
    draft: true,
    todo: ["Add real name, bio, photo and LinkedIn URL."],
    slug: "chief-executive",
    name: "Name to be confirmed",
    role: "Chief Executive Officer",
    group: "leadership",
    bio: "Placeholder bio: background, years in the industry and focus areas for Bluedge Systems.",
    image: "team-placeholder",
  },
  {
    draft: true,
    todo: ["Add real name, bio, photo and LinkedIn URL."],
    slug: "chief-technology-officer",
    name: "Name to be confirmed",
    role: "Chief Technology Officer",
    group: "leadership",
    bio: "Placeholder bio: technical background, certifications and the practices this person leads.",
    image: "team-placeholder",
  },
  {
    draft: true,
    todo: ["Add real name, bio, photo and LinkedIn URL."],
    slug: "head-of-managed-services",
    name: "Name to be confirmed",
    role: "Head of Managed Services",
    group: "leadership",
    bio: "Placeholder bio: operations experience and responsibility for the NOC and SOC teams.",
    image: "team-placeholder",
  },
  {
    draft: true,
    todo: ["Add real name, bio, photo and LinkedIn URL."],
    slug: "head-of-sales",
    name: "Name to be confirmed",
    role: "Head of Sales & Partnerships",
    group: "leadership",
    bio: "Placeholder bio: client and vendor relationships, and the industries this person covers.",
    image: "team-placeholder",
  },
  {
    draft: false,
    slug: "editorial-team",
    name: "Bluedge Engineering Team",
    role: "Editorial",
    group: "team",
    bio: "Articles written and reviewed by Bluedge Systems' engineers.",
    image: "team-placeholder",
  },
];

/* ---------- Jobs ---------- */

export const jobs: Job[] = [
  {
    draft: true,
    todo: ["Confirm the role is open, location, salary band policy and how to apply."],
    slug: "network-engineer",
    title: "Network Engineer",
    department: "Engineering",
    location: "TODO: city, Pakistan (on-site / hybrid)",
    type: "full-time",
    experience: "3+ years",
    postedAt: "2026-11-20",
    summary:
      "Design, deploy and support enterprise networks for clients across banking, government and enterprise, working with multiple vendors and our NOC team.",
    responsibilities: [
      "Deploy and configure switching, routing, wireless and SD-WAN for client projects",
      "Troubleshoot escalated network incidents with the NOC team",
      "Produce clear as-built documentation and handover materials",
      "Take part in an on-call rotation for critical clients",
    ],
    requirements: [
      "3+ years' hands-on enterprise networking experience",
      "Solid understanding of routing, switching, VLANs and firewalls",
      "Professional-level vendor certification or equivalent experience",
      "Clear written and spoken English and Urdu",
    ],
    niceToHave: [
      "Experience with SD-WAN and Wi-Fi 6/6E deployments",
      "Scripting or automation skills (Python, Ansible)",
    ],
  },
  {
    draft: true,
    todo: ["Confirm the role is open, location, salary band policy and how to apply."],
    slug: "soc-analyst",
    title: "SOC Analyst (L1/L2)",
    department: "Security Operations",
    location: "TODO: city, Pakistan (on-site, shift-based)",
    type: "full-time",
    experience: "1–3 years",
    postedAt: "2026-11-20",
    summary:
      "Monitor, triage and investigate security alerts for our managed SOC clients, and help improve detection rules and response runbooks.",
    responsibilities: [
      "Monitor and triage security alerts from SIEM, EDR and firewall sources",
      "Investigate incidents and escalate according to runbooks",
      "Document findings clearly for clients and senior analysts",
      "Contribute to tuning detections and reducing false positives",
    ],
    requirements: [
      "1–3 years in a SOC, NOC or IT security role",
      "Understanding of networking, Windows and Linux fundamentals",
      "Familiarity with common attack techniques and log analysis",
      "Willingness to work rotating shifts",
    ],
    niceToHave: [
      "Security certification (entry or associate level)",
      "Experience with a major SIEM or EDR platform",
    ],
  },
];

/* ---------- Testimonials ---------- */

/** ⚠ PLACEHOLDERS: use only approved, attributable quotes with written permission. */
export const testimonials: Testimonial[] = [
  {
    draft: true,
    todo: ["Replace with an approved client quote."],
    id: "bank-cutovers",
    quote:
      "Weekend cutovers became boring, which is exactly what we wanted. The team planned every step and picked up the phone at 3 a.m.",
    name: "Head of IT Infrastructure",
    role: "Placeholder quote",
    company: "Commercial bank",
    industry: "banking-finance",
  },
  {
    draft: true,
    todo: ["Replace with an approved client quote."],
    id: "telecom-one-partner",
    quote:
      "One partner for network, security and support means one escalation path and far fewer surprises.",
    name: "Chief Information Officer",
    role: "Placeholder quote",
    company: "Telecom operator",
    industry: "telecom",
  },
  {
    draft: true,
    todo: ["Replace with an approved client quote."],
    id: "healthcare-documentation",
    quote:
      "They documented everything they touched. Our own team finally understands the environment we run.",
    name: "IT Manager",
    role: "Placeholder quote",
    company: "Healthcare group",
    industry: "healthcare",
  },
];

/* ---------- General FAQs (About page) ---------- */

export const faqs: FAQ[] = [
  {
    id: "how-long",
    question: "How long has Bluedge Systems been operating?",
    answer:
      "TODO: confirm founding year. Bluedge Systems has delivered infrastructure, security and software projects for organisations across Pakistan since its founding, with a team of certified engineers.",
  },
  {
    id: "existing-platforms",
    question: "Can you manage platforms you didn't deploy?",
    answer:
      "Yes. We start with an audit and documentation pass, bring the environment under our monitoring and support processes, and give you a prioritised list of any risks we find.",
  },
  {
    id: "outside-pakistan",
    question: "Do you work with clients outside Pakistan?",
    answer:
      "TODO: confirm policy. We primarily serve clients in Pakistan and can support international organisations with operations here, delivering remote services where on-site work isn't required.",
  },
  {
    id: "managed-vs-project",
    question: "What's the difference between managed and project services?",
    answer:
      "Project services have a defined scope, timeline and handover, such as a network refresh. Managed services are ongoing operations, such as 24/7 monitoring and support, delivered against agreed service levels for a monthly fee.",
  },
  {
    id: "vendor-partnerships",
    question: "Are you tied to particular vendors?",
    answer:
      "No. We hold partnerships with several leading vendors and recommend the platform that best fits your requirements and budget. TODO: list confirmed partnership levels on the Partners page.",
  },
];
