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
