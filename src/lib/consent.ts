/**
 * Cookie consent: one first-party cookie holding the visitor's choice,
 * remembered for 6 months. Pure helpers (parse/serialize) are unit-tested;
 * the store below wraps document.cookie for client components.
 */

export const CONSENT_COOKIE = "bluedge_consent";
export const CONSENT_VERSION = 1;
/** About 6 months. */
export const CONSENT_MAX_AGE = 60 * 60 * 24 * 182;

export type ConsentChoice = { analytics: boolean; embeds: boolean };
export type Consent = ConsentChoice & { v: number; at: string };

export const ALL_GRANTED: ConsentChoice = { analytics: true, embeds: true };
export const ALL_DENIED: ConsentChoice = { analytics: false, embeds: false };

/** Reads our cookie from a Cookie header string. Old versions and junk count as "not chosen". */
export function parseConsent(cookieHeader: string | undefined | null): Consent | null {
  if (!cookieHeader) return null;
  const raw = cookieHeader
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${CONSENT_COOKIE}=`));
  if (!raw) return null;
  try {
    const value = JSON.parse(
      decodeURIComponent(raw.slice(CONSENT_COOKIE.length + 1)),
    ) as Partial<Consent>;
    if (value.v !== CONSENT_VERSION) return null;
    if (typeof value.analytics !== "boolean" || typeof value.embeds !== "boolean") return null;
    return {
      v: value.v,
      analytics: value.analytics,
      embeds: value.embeds,
      at: String(value.at ?? ""),
    };
  } catch {
    return null;
  }
}

/** Set-Cookie style string for a choice (first-party, Lax, 6 months, Secure on https). */
export function serializeConsent(choice: ConsentChoice, now = new Date(), secure = false): string {
  const value: Consent = { v: CONSENT_VERSION, ...choice, at: now.toISOString() };
  return [
    `${CONSENT_COOKIE}=${encodeURIComponent(JSON.stringify(value))}`,
    "Path=/",
    `Max-Age=${CONSENT_MAX_AGE}`,
    "SameSite=Lax",
    ...(secure ? ["Secure"] : []),
  ].join("; ");
}

/* ---------- client store ---------- */

const listeners = new Set<() => void>();
let settingsOpen = false;
let cachedCookie: string | undefined;
let cachedConsent: Consent | null = null;

const emit = () => listeners.forEach((l) => l());

export function subscribeConsent(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Current consent (memoised on the cookie string so useSyncExternalStore stays stable). */
export function getConsent(): Consent | null {
  if (typeof document === "undefined") return null;
  const cookie = document.cookie;
  if (cookie !== cachedCookie) {
    cachedCookie = cookie;
    cachedConsent = parseConsent(cookie);
  }
  return cachedConsent;
}

export function saveConsent(choice: ConsentChoice) {
  document.cookie = serializeConsent(choice, new Date(), window.location.protocol === "https:");
  settingsOpen = false;
  emit();
}

/** Opens the preferences dialog (footer "Cookie settings"). */
export function openConsentSettings() {
  settingsOpen = true;
  emit();
}
export function closeConsentSettings() {
  settingsOpen = false;
  emit();
}
export const isConsentSettingsOpen = () => settingsOpen;
