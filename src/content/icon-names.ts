/**
 * Icon names content may reference (a CMS stores a string, not a component).
 * Rendered by <ContentIcon name="..."/> (src/components/ui/content-icon.tsx).
 */
export const ICON_NAMES = [
  "network",
  "cpu",
  "shield-check",
  "monitor-cog",
  "cloud",
  "hard-drive",
  "video",
  "code-xml",
  "landmark",
  "building",
  "radio-tower",
  "heart-pulse",
  "graduation-cap",
  "briefcase",
  "router",
  "server",
  "shield",
  "database",
  "cable",
  "headphones",
  "wifi",
  "lock",
] as const;

export type IconName = (typeof ICON_NAMES)[number];
