import {
  Cloud,
  CodeXml,
  Cpu,
  HardDrive,
  MonitorCog,
  Network,
  ShieldCheck,
  Video,
  type LucideIcon,
} from "lucide-react";
import type { ImageSlotId } from "@/config/images";

export type NavService = {
  slug: string;
  name: string;
  /** One line, shown in the mega menu. */
  description: string;
  icon: LucideIcon;
};

export type NavLink = {
  label: string;
  href: string;
};

/** The 8 services (structure doc). Order = mega menu order (two columns). */
export const navServices: NavService[] = [
  {
    slug: "network-connectivity",
    name: "Network & Connectivity",
    description: "Campus, data centre, SD-WAN and Wi-Fi",
    icon: Network,
  },
  {
    slug: "compute-data-center",
    name: "Compute & Data Centre",
    description: "Servers, virtualisation and HCI",
    icon: Cpu,
  },
  {
    slug: "cybersecurity",
    name: "Cybersecurity",
    description: "Firewalls, EDR/XDR and zero trust",
    icon: ShieldCheck,
  },
  {
    slug: "managed-services",
    name: "Managed Services (NOC/SOC)",
    description: "24/7 monitoring, detection and response",
    icon: MonitorCog,
  },
  {
    slug: "cloud-virtualization",
    name: "Cloud & Virtualisation",
    description: "Private, public and hybrid cloud",
    icon: Cloud,
  },
  {
    slug: "storage-backup",
    name: "Storage & Backup",
    description: "Enterprise storage, backup and DR",
    icon: HardDrive,
  },
  {
    slug: "collaboration-uc",
    name: "Collaboration & UC",
    description: "IP telephony, meeting rooms and Teams",
    icon: Video,
  },
  {
    slug: "software-development",
    name: "Software Development",
    description: "Web, mobile, APIs and modernisation",
    icon: CodeXml,
  },
];

export const servicesNav = {
  label: "Services",
  href: "/services",
  allLabel: "All services",
};

/** Top-level links after "Services". */
export const mainNav: NavLink[] = [
  { label: "Products", href: "/products" },
  { label: "Industries", href: "/industries" },
  { label: "Partners", href: "/partners" },
  { label: "Insights", href: "/insights" },
  { label: "About", href: "/about" },
];

/** Featured case study in the Services mega menu. TODO: replace with a real case study. */
export const megaMenuFeature = {
  eyebrow: "Featured case study",
  image: "case-2" as const satisfies ImageSlotId,
  stat: { value: "6 wks", label: "to live SOC" },
  tag: "Enterprise",
  title: "Managed SOC for 2,000+ users",
  excerpt: "A fully staffed SOC went live in six weeks, with a sharp drop in unhandled alerts.",
  href: "/case-studies/managed-soc",
};

export const serviceHref = (slug: string) => `/services/${slug}`;
/** The ONLY place an industry URL is built. */
export const industryHref = (slug: string) => `/industries/${slug}`;
