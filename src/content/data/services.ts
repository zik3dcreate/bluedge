import type { Service } from "@/content/schemas";

/**
 * Service pages. DRAFT copy: review with the practice leads.
 * ⚠ Every stat is a placeholder until backed by real delivery data.
 * Slugs must match src/content/navigation.ts (checked at build time).
 */
const STATS_TODO = "Replace the 3 stats with real, verifiable figures from delivery records.";

export const services: Service[] = [
  {
    draft: true,
    todo: [STATS_TODO, "Confirm which partner certifications the network team holds."],
    slug: "network-connectivity",
    title: "Network & Connectivity",
    icon: "network",
    image: "svc-network",
    heroHeadline: "Networks built for the way your business actually works",
    summary:
      "We design, deploy and support campus, data centre and wide-area networks that stay fast, segmented and visible, from the core switch to the last access point.",
    problem: {
      title: "When the network struggles, everything struggles",
      text: "Every application, call and transaction crosses your network. Slow links, flat designs and missing visibility turn small faults into company-wide outages, and most teams only find out when users complain. A well-designed, monitored network removes that risk.",
    },
    detailImage: "products-hero",
    stats: [
      { value: "99.9%", label: "Target network availability" },
      { value: "24/7", label: "Monitoring available" },
      { value: "4 hrs", label: "Typical on-site response" },
    ],
    included: [
      {
        title: "Campus & branch LAN",
        text: "Access, distribution and core switching sized for today's users and the next five years of growth.",
      },
      {
        title: "Data centre networking",
        text: "Leaf-spine fabrics, high-availability pairs and clean cabling for predictable east-west traffic.",
      },
      {
        title: "SD-WAN & internet edge",
        text: "Policy-based routing across multiple links so critical applications always take the best path.",
      },
      {
        title: "Wi-Fi 6/6E",
        text: "Predictive surveys, heat-mapping and secure guest access for offices, warehouses and campuses.",
      },
      {
        title: "Segmentation & NAC",
        text: "VLANs, VRFs and network access control that keep departments, guests and devices apart.",
      },
      {
        title: "Documentation & handover",
        text: "As-built diagrams, IP plans and configuration backups your team can actually use.",
      },
    ],
    challenges: [
      {
        title: "Slow or unreliable connectivity",
        text: "Users blame the network for every delay; we find the real bottlenecks and remove them.",
      },
      {
        title: "Flat, unsegmented networks",
        text: "One compromised laptop can reach everything. We design segmentation that contains incidents.",
      },
      {
        title: "Branch sites on fragile links",
        text: "Single links and manual failover make branches go dark. SD-WAN keeps them online.",
      },
      {
        title: "No visibility",
        text: "Without monitoring you hear about outages from users. We add telemetry and alerting.",
      },
      {
        title: "Ageing, end-of-support hardware",
        text: "We plan refreshes that avoid big-bang cutovers and keep vendor support in place.",
      },
    ],
    approach: [
      {
        title: "Assess",
        text: "Site surveys, traffic analysis and a review of your current design, licences and support contracts.",
      },
      {
        title: "Design",
        text: "A documented, vendor-neutral architecture with a bill of materials and a phased plan.",
      },
      {
        title: "Deploy",
        text: "Staged installation and out-of-hours cutovers with tested rollback for every change.",
      },
      {
        title: "Support",
        text: "Monitoring, firmware management and an SLA-backed service desk after go-live.",
      },
      {
        title: "Optimise",
        text: "Quarterly reviews of capacity, incidents and security posture with concrete recommendations.",
      },
    ],
    partners: ["cisco", "juniper-networks", "hpe-aruba-networking", "fortinet"],
    faqs: [
      {
        id: "multi-vendor",
        question: "Do you only work with one network vendor?",
        answer:
          "No. We are multi-vendor by design and recommend the platform that fits your requirements, existing investment and budget. Where you already have a standard, we work within it.",
      },
      {
        id: "existing-network",
        question: "Can you take over support of a network you didn't install?",
        answer:
          "Yes. We start with an audit and documentation pass so we understand the design, then bring the network under monitoring and our support process. Issues we find are reported with a prioritised remediation plan.",
      },
      {
        id: "downtime",
        question: "Will a network upgrade cause downtime?",
        answer:
          "Most work happens in parallel with the live network. Final cutovers are scheduled out of hours, rehearsed in advance and planned with a tested rollback, so disruption is measured in minutes, not days.",
      },
      {
        id: "wifi-survey",
        question: "Do we need a Wi-Fi survey before buying access points?",
        answer:
          "We strongly recommend one. A predictive or on-site survey tells you how many access points you need and where, which avoids both dead zones and paying for hardware you don't need.",
      },
    ],
  },
  {
    draft: true,
    todo: [STATS_TODO],
    slug: "compute-data-center",
    title: "Compute & Data Centre",
    icon: "cpu",
    image: "svc-compute",
    heroHeadline: "Compute capacity that keeps pace with your workloads",
    summary:
      "From rack servers and hyperconverged clusters to GPU nodes and data centre power and cooling, we size, build and support the platforms your applications run on.",
    problem: {
      title: "Your applications are only as reliable as the platform underneath",
      text: "Ageing servers, crowded server rooms and expired warranties are a quiet risk until a host fails during the busiest week of the year. Right-sized, redundant compute keeps applications running and makes growth a planned decision instead of an emergency.",
    },
    detailImage: "case-3",
    stats: [
      { value: "30%", label: "Typical consolidation saving" },
      { value: "N+1", label: "Redundancy as standard" },
      { value: "24/7", label: "Hardware monitoring" },
    ],
    included: [
      {
        title: "Server sizing & supply",
        text: "Right-sized rack and blade servers based on measured workload data, not guesswork.",
      },
      {
        title: "Virtualisation platforms",
        text: "Hypervisor clusters with high availability, live migration and capacity headroom.",
      },
      {
        title: "Hyperconverged infrastructure",
        text: "Compute and storage in one scalable platform for branch sites and private cloud.",
      },
      {
        title: "GPU & AI infrastructure",
        text: "GPU servers, high-speed networking and cooling planned for analytics and AI workloads.",
      },
      {
        title: "Data centre facilities",
        text: "Racks, structured cabling, power distribution and environmental monitoring.",
      },
      {
        title: "Lifecycle & refresh",
        text: "Warranty tracking, firmware updates and planned refresh cycles before support ends.",
      },
    ],
    challenges: [
      {
        title: "Servers running out of capacity",
        text: "We measure real utilisation and plan capacity before performance becomes a problem.",
      },
      {
        title: "Server sprawl",
        text: "Dozens of under-used physical servers cost power and support. Consolidation cuts both.",
      },
      {
        title: "Single points of failure",
        text: "One failed host shouldn't stop the business. Clusters keep workloads running.",
      },
      {
        title: "Hot, crowded server rooms",
        text: "Poor airflow and cabling shorten hardware life. We fix layout, power and cooling.",
      },
      {
        title: "Unclear hardware lifecycle",
        text: "Expired warranties surprise teams during outages. We track and plan refreshes.",
      },
    ],
    approach: [
      {
        title: "Assess",
        text: "Collect performance data, inventory hardware and review warranties and licensing.",
      },
      {
        title: "Design",
        text: "Size the target platform with headroom, redundancy and a migration plan.",
      },
      {
        title: "Deploy",
        text: "Rack, cable, configure and burn-in hardware, then migrate workloads in waves.",
      },
      {
        title: "Support",
        text: "Hardware monitoring, vendor case management and firmware maintenance.",
      },
      {
        title: "Optimise",
        text: "Regular capacity reports and right-sizing recommendations.",
      },
    ],
    partners: ["dell-technologies", "hewlett-packard-enterprise", "supermicro", "nvidia", "vmware"],
    faqs: [
      {
        id: "hci-vs-traditional",
        question: "Should we choose hyperconverged or traditional servers and storage?",
        answer:
          "It depends on scale and growth pattern. Hyperconverged suits environments that grow in predictable steps and want simple management; separate compute and storage suits large or uneven workloads. We model both against your data before recommending one.",
      },
      {
        id: "migration",
        question: "How do you migrate workloads without long outages?",
        answer:
          "We migrate in planned waves, using live migration or replication where the platform allows, and schedule final switchovers out of hours with a rollback plan for each wave.",
      },
      {
        id: "gpu",
        question: "Can you help us plan infrastructure for AI workloads?",
        answer:
          "Yes. We look at the models and data you plan to run, then size GPU servers, storage throughput, networking and power and cooling together, because GPUs are only as fast as the slowest part around them.",
      },
      {
        id: "warranty",
        question: "Do you manage hardware warranties and vendor support cases?",
        answer:
          "Yes. We track warranty and support dates for every device we manage, raise and follow up vendor cases on your behalf, and warn you well before cover expires.",
      },
    ],
  },
  {
    draft: true,
    todo: [STATS_TODO, "Confirm security certifications held by the team before publishing."],
    slug: "cybersecurity",
    seoDescription:
      "Layered cybersecurity from Bluedge Systems: next-generation firewalls, endpoint protection, zero-trust access and regular testing, run by our engineers.",
    title: "Cybersecurity",
    icon: "shield-check",
    image: "svc-security",
    heroHeadline: "Security that protects the business without slowing it down",
    summary:
      "Next-generation firewalls, endpoint protection, zero-trust access and regular testing, designed as one layered defence and run by engineers who understand your network.",
    problem: {
      title: "Attackers need one gap. You need to close them all.",
      text: "Ransomware, phishing and stolen credentials hit organisations of every size, and the cost is measured in days of downtime and lost trust. Layered controls, constant monitoring and regular testing make you a much harder target.",
    },
    detailImage: "hero-security",
    stats: [
      { value: "<15 min", label: "Target critical alert triage" },
      { value: "24/7", label: "Threat monitoring option" },
      { value: "100%", label: "Endpoints in scope covered" },
    ],
    included: [
      {
        title: "Next-generation firewalls",
        text: "Perimeter and internal firewalls with application control, IPS and SSL inspection.",
      },
      {
        title: "Endpoint protection (EDR/XDR)",
        text: "Behaviour-based detection and response across laptops, servers and cloud workloads.",
      },
      {
        title: "Zero-trust access",
        text: "Identity-based access with MFA so users reach only the applications they need.",
      },
      {
        title: "Email & web security",
        text: "Filtering that stops phishing, malicious links and data leaving by email.",
      },
      {
        title: "Vulnerability assessment & pen testing",
        text: "Regular scans and testing with prioritised, practical remediation guidance.",
      },
      {
        title: "Policy & compliance support",
        text: "Security policies, hardening baselines and evidence for audits and regulators.",
      },
    ],
    challenges: [
      {
        title: "Ransomware and phishing",
        text: "Layered controls and fast response limit the blast radius of an attack.",
      },
      {
        title: "Too many alerts, too few people",
        text: "We tune tools and triage alerts so your team sees what matters.",
      },
      {
        title: "Remote and hybrid users",
        text: "Users work from anywhere; protection has to follow them.",
      },
      {
        title: "Audit and regulatory pressure",
        text: "We map controls to requirements and help you produce the evidence.",
      },
      {
        title: "Unknown vulnerabilities",
        text: "Regular assessment shows where you are exposed before attackers do.",
      },
    ],
    approach: [
      {
        title: "Assess",
        text: "Review current controls, run a vulnerability assessment and identify the biggest risks.",
      },
      {
        title: "Design",
        text: "A layered architecture and roadmap prioritised by risk reduction per rupee spent.",
      },
      {
        title: "Deploy",
        text: "Implement controls in phases, tuned to your environment to avoid false positives.",
      },
      {
        title: "Support",
        text: "Monitoring, policy updates and incident response through our SOC service.",
      },
      {
        title: "Optimise",
        text: "Regular testing and reviews to close gaps as threats and the business change.",
      },
    ],
    partners: ["palo-alto-networks", "fortinet", "crowdstrike", "microsoft", "cisco"],
    faqs: [
      {
        id: "where-start",
        question: "Where should we start if our security budget is limited?",
        answer:
          "Start with the controls that stop the most common attacks: multi-factor authentication, patching, endpoint protection and tested backups. A short assessment shows which of these you are missing and what each would cost.",
      },
      {
        id: "pen-test",
        question: "How often should we run a penetration test?",
        answer:
          "At least once a year and after major changes such as a new internet-facing application or network redesign. Regulated organisations often need more frequent testing; we align the schedule to your obligations.",
      },
      {
        id: "incident",
        question: "What happens if we have a security incident?",
        answer:
          "Call our incident line. We help contain the threat, preserve evidence, restore service and identify the root cause, then recommend changes to prevent a repeat. Having a retainer in place shortens response time.",
      },
      {
        id: "existing-tools",
        question: "Can you work with the security tools we already own?",
        answer:
          "Yes. We review and tune existing tools first, because many are under-configured. We only recommend replacing a product when it cannot meet your requirements.",
      },
      {
        id: "compliance",
        question: "Do you help with security compliance and audits?",
        answer:
          "We help map your controls to the frameworks you need to follow, close the gaps and prepare evidence. We are not an audit body, so the final certification is issued by an accredited auditor.",
      },
    ],
  },
  {
    draft: true,
    todo: [STATS_TODO, "Confirm NOC/SOC location, staffing model and SLA tiers."],
    slug: "managed-services",
    seoDescription:
      "24/7 NOC and SOC monitoring from Bluedge Systems: we fix issues before users notice and respond to threats, with clear SLAs and monthly reporting.",
    title: "Managed Services (NOC/SOC)",
    icon: "monitor-cog",
    image: "svc-managed",
    heroHeadline: "Round-the-clock eyes on your network and security",
    summary:
      "Our network and security operations centres monitor your infrastructure 24/7, fix issues before users notice and respond to threats, with clear SLAs and monthly reporting.",
    problem: {
      title: "Problems don't wait for office hours",
      text: "Most outages and attacks start when nobody is watching: overnight, at weekends and during holidays. Building an in-house team to cover every hour is expensive and hard to staff. A managed NOC and SOC gives you that coverage with clear accountability.",
    },
    detailImage: "case-2",
    stats: [
      { value: "24/7/365", label: "Monitoring coverage" },
      { value: "15 min", label: "Target P1 response" },
      { value: "Monthly", label: "Service reports" },
    ],
    included: [
      {
        title: "24/7 NOC monitoring",
        text: "Availability, performance and capacity monitoring across network, servers and links.",
      },
      {
        title: "24/7 SOC monitoring",
        text: "Security event monitoring, threat hunting and incident triage from a central SIEM.",
      },
      {
        title: "Incident management",
        text: "Defined priorities, escalation paths and communication for every incident.",
      },
      {
        title: "Patch & change management",
        text: "Scheduled patching and controlled changes with approvals and rollback plans.",
      },
      {
        title: "Service desk",
        text: "One number and portal for your team to raise issues and requests.",
      },
      {
        title: "Reporting & reviews",
        text: "Monthly SLA reports and service reviews with trends and recommendations.",
      },
    ],
    challenges: [
      {
        title: "No overnight cover",
        text: "Outages at 2 a.m. wait until morning. We watch your systems around the clock.",
      },
      {
        title: "Hard-to-hire skills",
        text: "Recruiting and retaining NOC/SOC staff is expensive. We provide the team.",
      },
      {
        title: "Alert fatigue",
        text: "Thousands of alerts hide the real ones. We tune and triage.",
      },
      {
        title: "Slow incident response",
        text: "Defined runbooks and escalation shorten time to resolution.",
      },
      {
        title: "No service visibility",
        text: "Monthly reporting shows management exactly what was done and why.",
      },
    ],
    approach: [
      {
        title: "Assess",
        text: "Inventory assets, review current monitoring and agree service scope and SLAs.",
      },
      {
        title: "Design",
        text: "Define monitoring, thresholds, runbooks and escalation paths for your environment.",
      },
      {
        title: "Deploy",
        text: "Onboard devices to our tools in stages, with a parallel-run period before go-live.",
      },
      {
        title: "Support",
        text: "Continuous monitoring, incident handling and change management against SLAs.",
      },
      {
        title: "Optimise",
        text: "Monthly reviews that tune alerts and recommend improvements.",
      },
    ],
    partners: ["microsoft", "crowdstrike", "palo-alto-networks", "fortinet"],
    faqs: [
      {
        id: "noc-vs-soc",
        question: "What is the difference between a NOC and a SOC?",
        answer:
          "A NOC (network operations centre) keeps systems available and performing: outages, capacity and changes. A SOC (security operations centre) looks for and responds to threats. Many issues need both, which is why we run them as one coordinated team.",
      },
      {
        id: "onboarding-time",
        question: "How long does onboarding take?",
        answer:
          "For a typical mid-sized environment, onboarding takes four to eight weeks, including a parallel-run period. Larger or more complex estates take longer; we agree a timeline during scoping.",
      },
      {
        id: "keep-our-team",
        question: "Do we still need our own IT team?",
        answer:
          "Usually yes. We handle monitoring, out-of-hours response and specialist work, so your team can focus on projects and the business. The split of responsibilities is written into the service agreement.",
      },
      {
        id: "sla",
        question: "What SLAs do you offer?",
        answer:
          "Response and resolution targets depend on incident priority and service tier, and are written into the contract with monthly reporting against them. We agree the tiers with you during scoping.",
      },
    ],
  },
  {
    draft: true,
    todo: [STATS_TODO],
    slug: "cloud-virtualization",
    title: "Cloud & Virtualisation",
    icon: "cloud",
    image: "svc-cloud",
    heroHeadline: "The right workload in the right place, on-premises or in the cloud",
    summary:
      "We help you decide what belongs in public cloud, private cloud or on-premises, then migrate, secure and run it with clear costs and governance.",
    problem: {
      title: "Cloud is a tool, not a strategy",
      text: "Moving to the cloud without a plan often brings higher bills, new security gaps and applications that run worse than before. The right result comes from deciding, workload by workload, where each system belongs and running it with clear costs and governance.",
    },
    detailImage: "hero-cloud",
    stats: [
      { value: "20–40%", label: "Typical cost optimisation" },
      { value: "Hybrid", label: "On-prem + cloud designs" },
      { value: "24/7", label: "Cloud monitoring option" },
    ],
    included: [
      {
        title: "Cloud readiness assessment",
        text: "Workload-by-workload analysis of cost, risk and effort to move.",
      },
      {
        title: "Private cloud",
        text: "Virtualised, self-service infrastructure in your data centre or a colocation facility.",
      },
      {
        title: "Public cloud landing zones",
        text: "Secure, well-structured cloud foundations with identity, networking and guardrails.",
      },
      {
        title: "Migration",
        text: "Planned migrations of servers, applications and data with minimal downtime.",
      },
      {
        title: "Backup & disaster recovery to cloud",
        text: "Off-site copies and recovery environments without a second data centre.",
      },
      {
        title: "Cost management",
        text: "Tagging, right-sizing and reporting that keep monthly bills predictable.",
      },
    ],
    challenges: [
      {
        title: "Unclear cloud strategy",
        text: "We help decide what should move, what should stay and why.",
      },
      {
        title: "Surprise cloud bills",
        text: "Right-sizing and governance stop costs drifting upwards.",
      },
      {
        title: "Data residency concerns",
        text: "We design around where your data must legally live.",
      },
      {
        title: "Legacy applications",
        text: "Not everything can be lifted and shifted; we plan the right approach per app.",
      },
      {
        title: "Skills gaps",
        text: "We build, document and train so your team can operate the platform.",
      },
    ],
    approach: [
      {
        title: "Assess",
        text: "Inventory workloads, dependencies, costs and compliance requirements.",
      },
      {
        title: "Design",
        text: "Target architecture, landing zone and migration plan by workload.",
      },
      {
        title: "Deploy",
        text: "Build foundations, then migrate in waves with testing at each step.",
      },
      {
        title: "Support",
        text: "Monitor, patch and back up workloads wherever they run.",
      },
      {
        title: "Optimise",
        text: "Monthly cost and performance reviews with right-sizing actions.",
      },
    ],
    partners: ["microsoft", "vmware", "red-hat"],
    faqs: [
      {
        id: "should-we-move",
        question: "Should we move everything to the cloud?",
        answer:
          "Rarely. Some workloads are cheaper and simpler on-premises, especially steady, predictable ones; others benefit from cloud elasticity. A readiness assessment shows the best home for each workload.",
      },
      {
        id: "data-residency",
        question: "Can we keep data inside Pakistan?",
        answer:
          "Yes, if required. We can design private or hybrid platforms that keep regulated data in local facilities while using public cloud for other workloads. TODO: confirm local hosting partners before publishing.",
      },
      {
        id: "migration-downtime",
        question: "How much downtime does a cloud migration need?",
        answer:
          "Most servers move with replication and a short final cutover, typically within a maintenance window. Applications with tight dependencies are grouped and moved together to avoid broken links.",
      },
      {
        id: "costs",
        question: "How do you keep cloud costs under control?",
        answer:
          "We set budgets and alerts, tag resources by owner, right-size instances and use reserved capacity where usage is steady. Monthly reports show where money goes and what to change.",
      },
    ],
  },
  {
    draft: true,
    todo: [STATS_TODO],
    slug: "storage-backup",
    title: "Storage & Backup",
    icon: "hard-drive",
    image: "svc-storage",
    heroHeadline: "Storage that scales and backups you can actually restore",
    summary:
      "Enterprise storage, immutable backups and tested disaster recovery, so your data is fast to access, safe from ransomware and recoverable when it matters.",
    problem: {
      title: "A backup you haven't restored is only a hope",
      text: "Data grows every month, and ransomware now targets backups first. Many organisations discover their backups are incomplete or too slow to restore only when they need them. Protected, tested backups turn a potential disaster into a planned recovery.",
    },
    detailImage: "hero-main",
    stats: [
      { value: "3-2-1", label: "Backup rule as standard" },
      { value: "Immutable", label: "Ransomware-resistant copies" },
      { value: "Tested", label: "Regular restore drills" },
    ],
    included: [
      {
        title: "Primary storage",
        text: "All-flash and hybrid arrays sized for performance, capacity and growth.",
      },
      {
        title: "Backup platforms",
        text: "Image-based backup for virtual, physical and cloud workloads.",
      },
      {
        title: "Immutable & offline copies",
        text: "Backups that ransomware cannot encrypt or delete.",
      },
      {
        title: "Disaster recovery",
        text: "Replication to a second site or cloud, with documented recovery plans.",
      },
      {
        title: "Object & archive storage",
        text: "Cost-effective storage for large unstructured data and long-term retention.",
      },
      {
        title: "Restore testing",
        text: "Scheduled restore drills with reports, so recovery is proven, not assumed.",
      },
    ],
    challenges: [
      {
        title: "Backups that fail silently",
        text: "Jobs report success until you need them. We monitor and test restores.",
      },
      {
        title: "Ransomware risk",
        text: "Attackers target backups first; immutable copies keep a clean recovery point.",
      },
      {
        title: "Storage running out",
        text: "We forecast growth and plan capacity before it becomes urgent.",
      },
      {
        title: "Slow recovery",
        text: "Recovery objectives are defined and designed for, then tested.",
      },
      {
        title: "Retention and compliance",
        text: "We align retention periods with legal and business requirements.",
      },
    ],
    approach: [
      {
        title: "Assess",
        text: "Review data growth, current backups and recovery time and point objectives.",
      },
      {
        title: "Design",
        text: "Storage and protection architecture that meets agreed recovery targets.",
      },
      {
        title: "Deploy",
        text: "Install, migrate data and configure protection policies.",
      },
      {
        title: "Support",
        text: "Monitor jobs daily, fix failures and manage capacity.",
      },
      {
        title: "Optimise",
        text: "Regular restore tests and tiering to control storage costs.",
      },
    ],
    partners: ["veeam", "veritas", "dell-technologies", "hewlett-packard-enterprise"],
    faqs: [
      {
        id: "321",
        question: "What is the 3-2-1 backup rule?",
        answer:
          "Keep at least three copies of your data, on two different types of storage, with one copy off-site. We add a fourth principle: at least one copy should be immutable or offline so ransomware cannot touch it.",
      },
      {
        id: "how-often-test",
        question: "How often should we test restores?",
        answer:
          "Critical systems should be restore-tested at least quarterly, and after major changes. We schedule tests, record results and fix anything that fails before you need it for real.",
      },
      {
        id: "rpo-rto",
        question: "What are RPO and RTO?",
        answer:
          "Recovery point objective (RPO) is how much data you can afford to lose, measured in time. Recovery time objective (RTO) is how long you can afford to be down. Agreeing both per system drives the whole backup design.",
      },
      {
        id: "cloud-backup",
        question: "Can we back up to the cloud?",
        answer:
          "Yes. Cloud is a good off-site and immutable target. We size bandwidth and costs carefully, because restoring large volumes from the cloud can be slow without a plan.",
      },
    ],
  },
  {
    draft: true,
    todo: [STATS_TODO],
    slug: "collaboration-uc",
    title: "Collaboration & Unified Communications",
    icon: "video",
    image: "svc-collaboration",
    heroHeadline: "Calls and meetings that just work, in every room",
    summary:
      "IP telephony, contact centres and video-equipped meeting rooms integrated with the tools your team already uses, deployed and supported end to end.",
    problem: {
      title: "Every minute lost to meeting-room tech adds up",
      text: "Meetings that start late, calls that drop and remote colleagues who can't be heard waste time across the whole organisation. Simple, standardised rooms and reliable calling make hybrid work feel effortless.",
    },
    detailImage: "about-story",
    stats: [
      { value: "1-touch", label: "Join meetings in one tap" },
      { value: "Hybrid", label: "Office + remote ready" },
      { value: "24/7", label: "Voice monitoring option" },
    ],
    included: [
      {
        title: "IP telephony",
        text: "Cloud or on-premises phone systems with SIP trunks and number porting.",
      },
      {
        title: "Microsoft Teams Phone",
        text: "Calling inside Teams, connected to your existing numbers.",
      },
      {
        title: "Meeting rooms",
        text: "Cameras, audio and displays designed for each room size and layout.",
      },
      {
        title: "Contact centre",
        text: "Call routing, queues, recording and reporting for customer-facing teams.",
      },
      {
        title: "Call recording & compliance",
        text: "Recording and retention for regulated and quality-assurance needs.",
      },
      {
        title: "Adoption & training",
        text: "Guides and short training sessions so people actually use the new tools.",
      },
    ],
    challenges: [
      {
        title: "Meetings that start late",
        text: "Fiddly room setups waste minutes every meeting. One-touch join fixes it.",
      },
      {
        title: "Poor call quality",
        text: "We fix network QoS and audio so calls stay clear.",
      },
      {
        title: "Ageing phone systems",
        text: "End-of-life PBXs are costly to maintain; we plan a smooth move.",
      },
      {
        title: "Too many tools",
        text: "We consolidate calling, chat and meetings into one experience.",
      },
      {
        title: "Remote workers left out",
        text: "Room design that makes remote participants equal members of the meeting.",
      },
    ],
    approach: [
      {
        title: "Assess",
        text: "Review rooms, call flows, numbers and current systems.",
      },
      {
        title: "Design",
        text: "Room standards, call routing and a migration plan for numbers.",
      },
      {
        title: "Deploy",
        text: "Install rooms and port numbers in phases with user communications.",
      },
      {
        title: "Support",
        text: "Monitor rooms and voice quality, and handle moves, adds and changes.",
      },
      {
        title: "Optimise",
        text: "Usage reports guide room upgrades and training.",
      },
    ],
    partners: ["microsoft", "cisco", "logitech"],
    faqs: [
      {
        id: "keep-numbers",
        question: "Can we keep our existing phone numbers?",
        answer:
          "In most cases, yes. Numbers are ported from your current provider as part of the migration, scheduled to avoid gaps in service. We confirm portability with the carrier during planning.",
      },
      {
        id: "teams-or-pbx",
        question: "Should we use Teams Phone or a separate phone system?",
        answer:
          "If your organisation already lives in Microsoft Teams, Teams Phone usually gives the simplest experience. Contact centres and specialised call flows may still need a dedicated platform; we often integrate both.",
      },
      {
        id: "room-sizes",
        question: "Do different meeting rooms need different equipment?",
        answer:
          "Yes. Huddle rooms, medium rooms and boardrooms need different cameras, microphones and displays. We define a small set of room standards so every room is easy to use and support.",
      },
      {
        id: "call-quality",
        question: "Why is our call quality poor?",
        answer:
          "Usually network congestion, missing quality-of-service settings or poor headsets and room audio. We measure the call path end to end and fix the actual cause.",
      },
    ],
  },
  {
    draft: true,
    todo: [STATS_TODO, "Confirm the software team's actual stack (src/config/technologies.ts)."],
    slug: "software-development",
    seoDescription:
      "Web and mobile apps, integrations and modernisation, built in short, transparent sprints by Bluedge Systems, with the infrastructure skills to run them.",
    title: "Software Development",
    icon: "code-xml",
    image: "svc-software",
    heroHeadline: "Custom software, built to scale and built to last",
    summary:
      "Web and mobile applications, integrations and modernisation projects delivered in short, transparent sprints, with the infrastructure expertise to run them reliably.",
    problem: {
      title: "Off-the-shelf software rarely fits the way you work",
      text: "Teams end up working around tools that don't match their processes, re-keying data between systems and maintaining fragile spreadsheets. Well-built custom software and integrations remove that friction and grow with the business.",
    },
    detailImage: "hero-software",
    stats: [
      { value: "2-week", label: "Sprint cadence" },
      { value: "CI/CD", label: "Automated delivery" },
      { value: "Full-stack", label: "Front end to infrastructure" },
    ],
    included: [
      {
        title: "Web applications",
        text: "Fast, accessible web apps and portals built on modern frameworks.",
      },
      {
        title: "Mobile apps",
        text: "Cross-platform iOS and Android apps from a single codebase.",
      },
      {
        title: "APIs & integrations",
        text: "Connect ERP, CRM, payment and legacy systems through clean APIs.",
      },
      {
        title: "Legacy modernisation",
        text: "Move ageing applications to maintainable, supported platforms in stages.",
      },
      {
        title: "Cloud-native & DevOps",
        text: "Containers, CI/CD pipelines and infrastructure as code.",
      },
      {
        title: "Support & maintenance",
        text: "Bug fixes, security updates and small enhancements after launch.",
      },
    ],
    challenges: [
      {
        title: "Off-the-shelf doesn't fit",
        text: "We build exactly what your process needs, nothing more.",
      },
      {
        title: "Disconnected systems",
        text: "Integrations remove double entry and spreadsheet workarounds.",
      },
      {
        title: "Legacy apps nobody can maintain",
        text: "We modernise in stages so the business keeps running.",
      },
      {
        title: "Projects that overrun",
        text: "Short sprints and working demos keep scope and budget visible.",
      },
      {
        title: "Apps that fail under load",
        text: "Architecture and testing designed for real traffic from day one.",
      },
    ],
    approach: [
      {
        title: "Assess",
        text: "Discovery workshops to define users, goals, scope and success measures.",
      },
      {
        title: "Design",
        text: "User journeys, prototypes and a technical architecture.",
      },
      {
        title: "Deploy",
        text: "Build in two-week sprints with demos, testing and automated releases.",
      },
      {
        title: "Support",
        text: "Monitoring, fixes and security updates after launch.",
      },
      {
        title: "Optimise",
        text: "Use analytics and feedback to plan the next improvements.",
      },
    ],
    partners: ["microsoft", "red-hat"],
    faqs: [
      {
        id: "cost",
        question: "How much does a custom application cost?",
        answer:
          "It depends on scope, integrations and platforms. We start with a short discovery phase that produces a prioritised backlog and an estimate, so you can decide what to build first with a clear budget.",
      },
      {
        id: "ownership",
        question: "Who owns the source code?",
        answer:
          "You do. Ownership of the code and documentation transfers to you as agreed in the contract, and we use your repositories where possible so you always have access.",
      },
      {
        id: "timeline",
        question: "How long until we see something working?",
        answer:
          "You see working software at the end of the first sprint, usually two weeks after development starts. A first usable release typically follows within a few months, depending on scope.",
      },
      {
        id: "existing-app",
        question: "Can you take over an application another team built?",
        answer:
          "Yes. We begin with a code and architecture review to understand quality and risks, then agree a plan for maintenance, fixes and improvements.",
      },
    ],
  },
];
