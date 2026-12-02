import {
  Briefcase,
  Building2,
  Cable,
  Cloud,
  CodeXml,
  Cpu,
  Database,
  GraduationCap,
  HardDrive,
  Headphones,
  HeartPulse,
  Landmark,
  Lock,
  MonitorCog,
  Network,
  RadioTower,
  Router,
  Server,
  Shield,
  ShieldCheck,
  Video,
  Wifi,
  type LucideIcon,
  type LucideProps,
} from "lucide-react";
import type { IconName } from "@/content/icon-names";

/** Maps content icon names to Lucide components. Add both here and in icon-names.ts. */
export const CONTENT_ICONS: Record<IconName, LucideIcon> = {
  network: Network,
  cpu: Cpu,
  "shield-check": ShieldCheck,
  "monitor-cog": MonitorCog,
  cloud: Cloud,
  "hard-drive": HardDrive,
  video: Video,
  "code-xml": CodeXml,
  landmark: Landmark,
  building: Building2,
  "radio-tower": RadioTower,
  "heart-pulse": HeartPulse,
  "graduation-cap": GraduationCap,
  briefcase: Briefcase,
  router: Router,
  server: Server,
  shield: Shield,
  database: Database,
  cable: Cable,
  headphones: Headphones,
  wifi: Wifi,
  lock: Lock,
};

export function ContentIcon({ name, ...props }: { name: IconName } & LucideProps) {
  const Icon = CONTENT_ICONS[name];
  return <Icon aria-hidden {...props} />;
}
