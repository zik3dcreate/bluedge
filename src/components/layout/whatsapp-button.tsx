"use client";

import { WhatsAppIcon } from "@/components/ui/brand-icons";
import { contactLinks } from "@/config/site";
import { uiCopy } from "@/content/ui";
import { useMobileNavOpen } from "@/lib/ui-state";
import { cn } from "@/lib/utils";

/**
 * Floating WhatsApp chat button (bottom-right). Hidden while the mobile
 * drawer is open. Brand colours (navy-900 glyph on accent-400 = 7.51:1)
 * rather than WhatsApp green, which fails 3:1 with a white glyph.
 */
export function WhatsAppButton() {
  const drawerOpen = useMobileNavOpen();

  return (
    <a
      href={contactLinks.whatsapp}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={uiCopy.whatsappChat}
      aria-hidden={drawerOpen || undefined}
      tabIndex={drawerOpen ? -1 : undefined}
      className={cn(
        "fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex size-14 items-center justify-center rounded-button bg-accent-400 text-navy-900 shadow-card ring-4 ring-white/70",
        "transition-[transform,opacity,background-color] duration-200 hover:scale-105 hover:bg-brand-500 motion-reduce:transition-none motion-reduce:hover:scale-100",
        "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-500",
        "md:right-6 md:bottom-6",
        drawerOpen && "pointer-events-none scale-90 opacity-0",
      )}
    >
      <WhatsAppIcon className="size-7" />
    </a>
  );
}
