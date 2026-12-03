/**
 * GA4 events. `track()` is a no-op until GA has loaded, which only happens
 * after analytics consent, so callers never need to check consent themselves.
 * Clicks are classified by one pure function (unit-tested) and reported by
 * <ClickTracker>; form submissions call `track("form_submit", …)` directly.
 * Event parameters never include phone numbers, emails or form contents.
 */

export const ANALYTICS_EVENTS = [
  "cta_click",
  "form_submit",
  "whatsapp_click",
  "phone_click",
  "email_click",
  "datasheet_download",
  "case_study_download",
] as const;
export type AnalyticsEvent = (typeof ANALYTICS_EVENTS)[number];

export type EventParams = Record<string, string | number | undefined>;

type Gtag = (command: "event", name: string, params?: EventParams) => void;

export function track(event: AnalyticsEvent, params: EventParams = {}): void {
  if (typeof window === "undefined") return;
  const gtag = (window as unknown as { gtag?: Gtag }).gtag;
  if (typeof gtag === "function") gtag("event", event, params);
}

export type ClickInfo = {
  href?: string | null;
  /** data-track: an explicit event name. */
  track?: string | null;
  /** data-cta: Button links (calls to action). */
  isCta?: boolean;
  /** data-track-location, else the nearest section id, header or footer. */
  location?: string | null;
  /** data-track-label, else the visible text. */
  label?: string | null;
  pagePath: string;
};

const isEvent = (v: string | null | undefined): v is AnalyticsEvent =>
  (ANALYTICS_EVENTS as readonly string[]).includes(v ?? "");

/** Which event (if any) a click on a link or button is, with its parameters. */
export function classifyClick(
  info: ClickInfo,
): { event: AnalyticsEvent; params: EventParams } | null {
  const href = info.href ?? "";
  const base: EventParams = { location: info.location || "page", page_path: info.pagePath };
  const label = info.label?.replace(/\s+/g, " ").trim().slice(0, 100) || undefined;

  let event: AnalyticsEvent | null = null;
  if (isEvent(info.track)) event = info.track;
  else if (href.startsWith("tel:")) event = "phone_click";
  else if (href.startsWith("mailto:")) event = "email_click";
  else if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(href)) event = "whatsapp_click";
  else if (/\/datasheets\/[^/]+\.pdf$/i.test(href)) event = "datasheet_download";
  else if (/\/case-studies\/[^/]+\.pdf$/i.test(href)) event = "case_study_download";
  else if (info.isCta) event = "cta_click";
  if (!event) return null;

  // Contact clicks carry no label: link text there is the phone number or email address.
  const contact = event === "phone_click" || event === "email_click" || event === "whatsapp_click";
  return { event, params: contact ? base : { ...base, label } };
}

/** Reads ClickInfo from a clicked element (browser only). */
export function clickInfoFrom(el: Element, pagePath: string): ClickInfo {
  const section = el.closest("section");
  const location =
    el.closest("[data-track-location]")?.getAttribute("data-track-location") ??
    (el.closest("header") ? "header" : el.closest("footer") ? "footer" : null) ??
    section?.id ??
    section?.getAttribute("aria-labelledby")?.replace(/-(title|heading|caption)$/, "") ??
    null;
  return {
    href: el.getAttribute("href"),
    track: el.getAttribute("data-track"),
    isCta: el.hasAttribute("data-cta"),
    location,
    label: el.getAttribute("data-track-label") ?? el.textContent,
    pagePath,
  };
}

/** After consent is withdrawn: stop GA in this tab and remove its cookies. */
export function disableGoogleAnalytics(gaId: string) {
  (window as unknown as Record<string, unknown>)[`ga-disable-${gaId}`] = true;
  const host = window.location.hostname;
  const domains = ["", host, `.${host}`, `.${host.split(".").slice(-2).join(".")}`];
  for (const name of document.cookie.split(";").map((c) => c.split("=")[0]!.trim())) {
    if (name !== "_ga" && !name.startsWith("_ga_")) continue;
    for (const d of domains) {
      document.cookie = `${name}=; Max-Age=0; Path=/${d ? `; Domain=${d}` : ""}`;
    }
  }
}
