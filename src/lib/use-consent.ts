"use client";

import { useSyncExternalStore } from "react";
import { getConsent, isConsentSettingsOpen, subscribeConsent, type Consent } from "@/lib/consent";

/** The visitor's choice, or null before they choose (and always null on the server). */
export function useConsent(): Consent | null {
  return useSyncExternalStore(subscribeConsent, getConsent, () => null);
}

/** Whether the preferences dialog was opened (e.g. from the footer). */
export function useConsentSettingsOpen(): boolean {
  return useSyncExternalStore(subscribeConsent, isConsentSettingsOpen, () => false);
}
