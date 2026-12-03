"use client";

import { WhatsAppIcon } from "@/components/ui/brand-icons";
import { WhatsAppLink } from "@/components/ui/whatsapp-link";
import { uiCopy } from "@/content/ui";
import { useMobileNavOpen } from "@/lib/ui-state";
import { cn } from "@/lib/utils";

/**
 * Floating WhatsApp chat button (bottom-right). Hidden while the mobile
 * drawer is open. Brand colours (navy-900 glyph on accent-400 = 7.51:1)
 * rather than WhatsApp green, which fails 3:1 with a white glyph.
 */
export function WhatsAppButton({ number }: { number: string }) {
  const drawerOpen = useMobileNavOpen();

  return (
    <aside aria-label={uiCopy.quickContact}>
      <WhatsAppLink
        number={number}
        data-track-location="floating_button"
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
      </WhatsAppLink>
    </aside>
  );
}
