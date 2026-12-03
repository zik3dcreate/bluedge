"use client";

import { GoogleAnalytics as NextGoogleAnalytics } from "@next/third-parties/google";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { classifyClick, clickInfoFrom, track } from "@/lib/analytics";

/**
 * GA4 via @next/third-parties plus one delegated click listener for the
 * tracked events. Rendered only after analytics consent (see ConsentManager).
 */
export function GoogleAnalytics({ gaId }: { gaId: string }) {
  const pathname = usePathname();

  useEffect(() => {
    // Consent may have been withdrawn earlier in this tab and given again.
    delete (window as unknown as Record<string, unknown>)[`ga-disable-${gaId}`];
  }, [gaId]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest("a, button");
      if (!el) return;
      const hit = classifyClick(clickInfoFrom(el, pathname));
      if (hit) track(hit.event, hit.params);
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, [pathname]);

  return <NextGoogleAnalytics gaId={gaId} />;
}
