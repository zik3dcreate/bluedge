/**
 * Visit attribution for form submissions (browser only). UTM tags are kept
 * first-touch in sessionStorage, so a visitor who lands on /?utm_source=x and
 * later fills in /contact is still attributed to x.
 */
import type { Attribution } from "@/lib/validation/submission";

const KEY = "bluedge:utm";
const UTM = {
  utm_source: "utmSource",
  utm_medium: "utmMedium",
  utm_campaign: "utmCampaign",
  utm_term: "utmTerm",
  utm_content: "utmContent",
} as const;

/** Stores the current URL's UTM tags unless this visit already has some. */
export function captureUtm(): void {
  try {
    if (sessionStorage.getItem(KEY)) return;
    const params = new URLSearchParams(window.location.search);
    const found: Record<string, string> = {};
    for (const [param, field] of Object.entries(UTM)) {
      const value = params.get(param);
      if (value) found[field] = value.slice(0, 200);
    }
    if (Object.keys(found).length) sessionStorage.setItem(KEY, JSON.stringify(found));
  } catch {
    // Storage blocked (privacy mode): attribution is best-effort.
  }
}

/** UTM tags of this visit plus the current page path. */
export function getAttribution(): Attribution {
  captureUtm();
  let utm: Attribution = {};
  try {
    utm = JSON.parse(sessionStorage.getItem(KEY) ?? "{}") as Attribution;
  } catch {
    utm = {};
  }
  return { ...utm, sourcePage: window.location.pathname };
}
