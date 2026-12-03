"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { disableGoogleAnalytics } from "@/lib/analytics";
import { openConsentSettings } from "@/lib/consent";
import { OPEN_COOKIE_SETTINGS_EVENT } from "./cookie-settings-button";
import { useConsent, useConsentSettingsOpen } from "@/lib/use-consent";

// Loaded only when needed: returning visitors who already chose download neither.
const ConsentBanner = dynamic(() => import("./consent-banner").then((m) => m.ConsentBanner));
const ConsentPreferences = dynamic(() =>
  import("./consent-preferences").then((m) => m.ConsentPreferences),
);
const GoogleAnalytics = dynamic(() =>
  import("@/components/analytics/google-analytics").then((m) => m.GoogleAnalytics),
);

const noop = () => () => {};
const useIsClient = () =>
  useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );

type ConsentManagerProps = {
  /** Banner on/off (NEXT_PUBLIC_COOKIE_CONSENT_ENABLED). */
  enabled: boolean;
  /** Something on the site needs consent (GA, a map or Calendly is configured). */
  needed: boolean;
  /** GA4 measurement ID when analytics is enabled. */
  gaId?: string;
};

/**
 * Shows the banner until the visitor chooses, the preferences dialog when
 * opened from the footer, and loads GA4 only once analytics is allowed.
 * Renders nothing on the server (the choice lives in a browser cookie).
 */
export function ConsentManager({ enabled, needed, gaId }: ConsentManagerProps) {
  const isClient = useIsClient();
  const consent = useConsent();
  const settingsOpen = useConsentSettingsOpen();
  const analyticsOn = Boolean(enabled && gaId && consent?.analytics);

  // "Cookie settings" in the footer.
  useEffect(() => {
    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, openConsentSettings);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, openConsentSettings);
  }, []);

  // Withdrawn after GA loaded in this tab: stop it and clear its cookies.
  const wasOn = useRef(false);
  useEffect(() => {
    if (wasOn.current && !analyticsOn && gaId) disableGoogleAnalytics(gaId);
    wasOn.current = analyticsOn;
  }, [analyticsOn, gaId]);

  if (!isClient || !enabled || !needed) return null;
  return (
    <>
      {consent === null && !settingsOpen && <ConsentBanner />}
      {settingsOpen && <ConsentPreferences current={consent} />}
      {analyticsOn && gaId && <GoogleAnalytics gaId={gaId} />}
    </>
  );
}
