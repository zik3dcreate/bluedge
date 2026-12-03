import type { NavLink } from "@/content/navigation";

export const footerContent = {
  description:
    "Multi-vendor certified engineers who design, deploy and support the infrastructure, security and software your business runs on.",

  headings: {
    services: "Services",
    company: "Company",
    contact: "Contact",
    social: "Follow us",
  },

  company: [
    { label: "About", href: "/about" },
    { label: "Partners", href: "/partners" },
    { label: "Careers", href: "/careers" },
    { label: "Insights", href: "/insights" },
    { label: "Contact", href: "/contact" },
  ] satisfies NavLink[],

  contactLabels: {
    address: "Address",
    phone: "Phone",
    email: "Email",
    whatsapp: "WhatsApp",
    whatsappAction: "Chat on WhatsApp",
    hours: "Office hours",
  },

  /**
   * TODO: confirm each certification (and get the official badge artwork)
   * before launch. Do not publish claims Bluedge does not hold.
   */
  certifications: {
    label: "Certifications",
    placeholderNote: "Placeholder badges: confirm before launch",
    items: [
      { id: "iso-9001", name: "ISO 9001", detail: "Quality management" },
      { id: "iso-27001", name: "ISO 27001", detail: "Information security" },
      { id: "pseb", name: "PSEB", detail: "Registered software house" },
    ],
  },

  newsletter: {
    title: "Bluedge Insights, once a month",
    text: "Practical security and infrastructure advice from our engineers. No spam; unsubscribe any time.",
  },

  legal: [
    { label: "Privacy Policy", href: "/privacy-policy" },
    { label: "Terms of Service", href: "/terms-of-service" },
  ] satisfies NavLink[],

  copyright: (year: number, name: string) => `© ${year} ${name}. All rights reserved.`,
};

export const socialLabels = {
  linkedin: "LinkedIn",
  facebook: "Facebook",
  instagram: "Instagram",
  x: "X (Twitter)",
  youtube: "YouTube",
} as const;
