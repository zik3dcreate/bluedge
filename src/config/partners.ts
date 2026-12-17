/**
 * Partner brands.
 *
 * ⚠ LEVELS AND CAPABILITIES: partnership levels and certified capabilities
 * are still TODO until confirmed with each vendor and against the team's
 * current certifications (docs/bluedge-website-structure.md).
 *
 * ⚠ LOGOS: every partner uses the vendor's own logo (`officialLogo: true`):
 * the original files for Cisco, Fortinet, Dell/EMC, Huawei, HPE, Lenovo and H3C,
 * and the SVGs published on Wikimedia Commons (NexaVM: its own website) for the
 * rest. Use them according to each vendor's partner brand guidelines and swap
 * in the vendor's own file when you have it (keep the file name, SVG preferred).
 * scripts/generate-placeholders.ts only writes wordmarks for partners without
 * `officialLogo`.
 *
 * The `intro` is shown when a visitor hovers over or focuses a partner logo on
 * /partners, and in the panel that opens on click or tap.
 */

export type PartnerDomain =
  "network" | "compute" | "security" | "cloud" | "storage" | "collaboration";

export type PartnerLevel = "TODO" | (string & {});

export type Partner = {
  /** Brand name as shown on the site. */
  name: string;
  slug: string;
  /** Logo path under /public. */
  logo: string;
  /** True when `logo` is the vendor's own logo rather than a placeholder wordmark. */
  officialLogo?: boolean;
  /** Technology domains this partner is shown under (Partners page grouping). */
  domain: PartnerDomain[];
  website: string;
  /** Partnership tier, e.g. "Gold Partner". Must be confirmed with the vendor. */
  level: PartnerLevel;
  /** Certified capabilities. ⚠ TODO: confirm each against current team certifications. */
  capabilities: string[];
  /** One or two sentences: who the vendor is and what Bluedge delivers with them. */
  intro: string;
  /** "square" for stacked logos (icon above the name): shown taller. Default "wide". */
  logoShape?: "wide" | "square";
};

/** ⚠ TODO: confirm every capability against the team's current certifications. */
const CAPABILITIES: Record<string, string[]> = {
  cisco: ["Enterprise switching & routing", "Wireless", "Security", "Collaboration"],
  fortinet: ["Next-generation firewalls", "SD-WAN", "Secure access"],
  "dell-emc": ["Servers", "Storage", "Data protection"],
  huawei: ["Enterprise networking", "Wi-Fi", "Data centre & storage"],
  hpe: ["Servers", "Storage", "Hyperconverged"],
  lenovo: ["Servers", "Storage", "Hyperconverged"],
  h3c: ["Campus switching & routing", "Wireless", "Servers"],
  "juniper-networks": ["Campus switching", "Routing", "Cloud-managed networks"],
  "hpe-aruba-networking": ["Wi-Fi design", "Campus switching", "Network access control"],
  supermicro: ["Rack servers", "GPU systems"],
  nvidia: ["GPU infrastructure", "AI platforms"],
  "palo-alto-networks": ["Next-generation firewalls", "Secure remote access", "Cloud security"],
  crowdstrike: ["Endpoint protection", "EDR/XDR"],
  microsoft: ["Azure", "Microsoft 365", "Teams", "Security"],
  vmware: ["Virtualisation", "Private cloud"],
  "red-hat": ["Linux", "Hybrid cloud platforms"],
  veeam: ["Backup & replication", "Immutable backup"],
  veritas: ["Enterprise backup", "Data protection"],
  logitech: ["Video meeting rooms", "Teams Rooms hardware"],
  nexavm: ["Virtualisation", "Private cloud", "VM management"],
};

const INTROS: Record<string, string> = {
  cisco:
    "A global leader in enterprise networking, security and collaboration. We design, deploy and support Cisco switching, routing, wireless, firewalls and Webex.",
  fortinet:
    "The cybersecurity company behind FortiGate next-generation firewalls and the Fortinet Security Fabric. We deliver Fortinet firewalls, secure SD-WAN and secure access, from design to 24/7 support.",
  "dell-emc":
    "Dell Technologies, which brought EMC's storage into its portfolio, makes PowerEdge servers, PowerStore and PowerScale storage and data protection. We size, deploy and support Dell infrastructure.",
  huawei:
    "A global ICT provider of enterprise networking, Wi-Fi, data centre and storage solutions. We design and deploy Huawei campus networks, OceanStor storage and data centre infrastructure.",
  hpe: "Hewlett Packard Enterprise makes ProLiant servers, Alletra storage and the GreenLake edge-to-cloud platform. We deliver HPE compute and storage, from sizing to managed support.",
  lenovo:
    "Lenovo's data centre business builds ThinkSystem servers, ThinkAgile hyperconverged systems and storage. We deploy Lenovo infrastructure and support it after go-live.",
  h3c: "H3C (New H3C Group) provides enterprise switching, routing, wireless, servers and storage. We design and deploy H3C networks for campuses and data centres.",
  "juniper-networks":
    "Known for high-performance routing, switching and AI-driven Mist wireless. We deploy Juniper campus and data centre networks.",
  "hpe-aruba-networking":
    "HPE's networking brand for Wi-Fi, campus switching and network access control. We design and deploy Aruba wireless and switching with cloud management.",
  supermicro:
    "Builds high-density rack servers and GPU systems for compute-heavy workloads. We size and deploy Supermicro platforms for virtualisation, AI and HPC.",
  nvidia:
    "The leader in accelerated computing, whose GPUs power AI and high-performance workloads. We design GPU infrastructure around NVIDIA platforms.",
  "palo-alto-networks":
    "A cybersecurity company known for its next-generation firewalls and Prisma secure access. We deploy and manage Palo Alto Networks firewalls and remote access.",
  crowdstrike:
    "Cloud-native endpoint protection through the Falcon platform. We deploy CrowdStrike Falcon and can monitor it from our SOC.",
  microsoft:
    "Azure, Microsoft 365, Teams and Microsoft's security tools. We plan migrations, secure tenants and run Microsoft environments day to day.",
  vmware:
    "The virtualisation platform, now part of Broadcom, behind many private clouds. We design, upgrade and support VMware environments.",
  "red-hat":
    "Enterprise Linux and hybrid cloud platforms, including OpenShift. We build and support Red Hat systems for production workloads.",
  veeam:
    "Backup and recovery software for virtual, physical and cloud workloads. We deploy Veeam with immutable copies and tested restores.",
  veritas:
    "Enterprise data protection, including NetBackup. We design and support Veritas backup for large and regulated environments.",
  logitech:
    "Video conferencing hardware for Microsoft Teams Rooms and Zoom. We fit out meeting rooms with Logitech systems.",
  nexavm:
    "A virtualisation platform for running and managing virtual machines across the data centre and private cloud. We design, deploy and support NexaVM environments, from sizing to day-to-day operations.",
};

/**
 * Confirmed partnership levels (everything else stays "TODO" until the vendor
 * confirms it). Keep the exact wording the vendor uses.
 */
const LEVELS: Record<string, string> = {
  nexavm: "Authorized Tier-1 Partner",
};

function partner(
  name: string,
  slug: string,
  domain: PartnerDomain[],
  website: string,
  options: { officialLogo?: boolean; ext?: "svg" | "png"; logoShape?: "square" } = {},
): Partner {
  return {
    name,
    slug,
    logo: `/images/partners/${slug}.${options.ext ?? "svg"}`,
    ...(options.officialLogo ? { officialLogo: true } : {}),
    domain,
    website,
    level: LEVELS[slug] ?? "TODO",
    capabilities: CAPABILITIES[slug] ?? ["TODO: confirm"],
    intro: INTROS[slug] ?? "TODO: one or two sentences about this partner.",
    ...(options.logoShape ? { logoShape: options.logoShape } : {}),
  };
}

const official = { officialLogo: true };
/** Official logos supplied as PNG (Huawei's SVG is 800 kB; H3C publishes a PNG). */
const officialPng = { officialLogo: true, ext: "png" } as const;

export const partners: Partner[] = [
  partner(
    "Cisco",
    "cisco",
    ["network", "security", "collaboration"],
    "https://www.cisco.com",
    official,
  ),
  partner("Fortinet", "fortinet", ["security", "network"], "https://www.fortinet.com", official),
  partner("Dell/EMC", "dell-emc", ["compute", "storage"], "https://www.dell.com", official),
  partner("Huawei", "huawei", ["network", "compute", "storage"], "https://e.huawei.com", {
    ...officialPng,
    logoShape: "square",
  }),
  partner("HPE", "hpe", ["compute", "storage"], "https://www.hpe.com", official),
  partner("Lenovo", "lenovo", ["compute", "storage"], "https://www.lenovo.com", official),
  partner("H3C", "h3c", ["network", "compute"], "https://www.h3c.com/en/", officialPng),
  partner("Juniper Networks", "juniper-networks", ["network"], "https://www.juniper.net", official),
  partner(
    "HPE Aruba Networking",
    "hpe-aruba-networking",
    ["network"],
    "https://www.arubanetworks.com",
    official,
  ),
  partner("Supermicro", "supermicro", ["compute"], "https://www.supermicro.com", {
    ...official,
    logoShape: "square",
  }),
  partner("NVIDIA", "nvidia", ["compute"], "https://www.nvidia.com", official),
  partner(
    "Palo Alto Networks",
    "palo-alto-networks",
    ["security"],
    "https://www.paloaltonetworks.com",
    official,
  ),
  partner("CrowdStrike", "crowdstrike", ["security"], "https://www.crowdstrike.com", official),
  partner(
    "Microsoft",
    "microsoft",
    ["cloud", "security", "collaboration"],
    "https://www.microsoft.com",
    official,
  ),
  partner("VMware", "vmware", ["cloud"], "https://www.vmware.com", official),
  partner("Red Hat", "red-hat", ["cloud"], "https://www.redhat.com", official),
  partner("NexaVM", "nexavm", ["cloud", "compute"], "https://www.nexavm.com", official),
  partner("Veeam", "veeam", ["storage"], "https://www.veeam.com", {
    ...official,
    logoShape: "square",
  }),
  partner("Veritas", "veritas", ["storage"], "https://www.veritas.com", official),
  partner("Logitech", "logitech", ["collaboration"], "https://www.logitech.com", official),
];

/** Logo display heights from the image plan. */
export const partnerLogoHeight = { desktop: 40, mobile: 32 } as const;
