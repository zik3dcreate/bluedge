"use client";

import { useSyncExternalStore } from "react";

/**
 * Tiny cross-component UI state (no provider needed).
 * Currently: whether the mobile nav drawer is open, so siblings such as the
 * floating WhatsApp button can react to it.
 */
let mobileNavOpen = false;
const listeners = new Set<() => void>();

export function setMobileNavOpen(open: boolean) {
  if (open === mobileNavOpen) return;
  mobileNavOpen = open;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useMobileNavOpen() {
  return useSyncExternalStore(
    subscribe,
    () => mobileNavOpen,
    () => false,
  );
}
