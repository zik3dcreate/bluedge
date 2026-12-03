"use client";

import { usePathname } from "next/navigation";
import type { ComponentPropsWithoutRef } from "react";
import { siteConfig, whatsappHref } from "@/config/site";
import { uiCopy } from "@/content/ui";

type WhatsAppLinkProps = Omit<ComponentPropsWithoutRef<"a">, "href" | "target" | "rel"> & {
  /** WhatsApp number, digits only (Site settings `contact.whatsapp`). */
  number: string;
};

/**
 * wa.me link with a pre-filled message naming the page the visitor is on,
 * so the team knows what they were looking at. Opens in a new tab.
 */
export function WhatsAppLink({ number, children, ...rest }: WhatsAppLinkProps) {
  const pathname = usePathname();
  const pageUrl = new URL(pathname || "/", siteConfig.url).toString();
  return (
    <a
      href={whatsappHref(number, uiCopy.whatsappMessage(pageUrl))}
      target="_blank"
      rel="noopener noreferrer"
      {...rest}
    >
      {children}
    </a>
  );
}
