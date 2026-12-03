"use client";

/** Event the (lazily loaded) consent manager listens for. */
export const OPEN_COOKIE_SETTINGS_EVENT = "bluedge:open-cookie-settings";

/**
 * Footer link that reopens the cookie preferences. It only dispatches an
 * event, so the consent store and dialog stay out of every page's JS until needed.
 */
export function CookieSettingsButton({ label, className }: { label: string; className?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS_EVENT))}
      className={className}
    >
      {label}
    </button>
  );
}
