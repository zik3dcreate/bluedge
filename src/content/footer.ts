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
    hours: "Office hours",
    whatsappAction: "Chat on WhatsApp",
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
