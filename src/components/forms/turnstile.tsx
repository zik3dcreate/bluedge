"use client";

import { useEffect, useImperativeHandle, useRef, type Ref } from "react";
import { formStatusCopy } from "@/content/forms";

type TurnstileApi = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

/** Cloudflare's always-pass test site key, used in development when no key is set. */
const DEV_TEST_SITE_KEY = "1x00000000000000000000AA";
const SITE_KEY =
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ||
  (process.env.NODE_ENV === "production" ? "" : DEV_TEST_SITE_KEY);
/**
 * False when the build has no site key (production without
 * NEXT_PUBLIC_TURNSTILE_SITE_KEY): the check can never load, so forms say so
 * straight away instead of making visitors wait.
 */
export const turnstileConfigured = Boolean(SITE_KEY);

const SCRIPT_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

let scriptPromise: Promise<void> | null = null;
function loadScript(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  scriptPromise ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = SCRIPT_URL;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      scriptPromise = null;
      reject(new Error("Turnstile failed to load"));
    };
    document.head.appendChild(s);
  });
  return scriptPromise;
}

export type TurnstileHandle = {
  /** The current token, waiting up to `timeoutMs` for the check to finish. Null if none. */
  getToken: (timeoutMs?: number) => Promise<string | null>;
  /** Tokens are single-use: call after every submission. */
  reset: () => void;
};

/**
 * Cloudflare Turnstile widget (managed mode, "interaction-only": invisible
 * unless Cloudflare needs the visitor to click). The server verifies the token.
 */
export function Turnstile({ ref, action }: { ref: Ref<TurnstileHandle>; action: string }) {
  const container = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const token = useRef<string | null>(null);
  const waiters = useRef<((t: string | null) => void)[]>([]);

  const setToken = (t: string | null) => {
    token.current = t;
    if (t) {
      waiters.current.forEach((w) => w(t));
      waiters.current = [];
    }
  };

  useEffect(() => {
    if (!SITE_KEY) {
      console.error(
        "[turnstile] NEXT_PUBLIC_TURNSTILE_SITE_KEY was not set when this site was built, so forms can't be sent. Set it in Vercel and redeploy.",
      );
      return;
    }
    let cancelled = false;
    loadScript()
      .then(() => {
        if (cancelled || !container.current || !window.turnstile) return;
        widgetId.current = window.turnstile.render(container.current, {
          sitekey: SITE_KEY,
          action,
          theme: "light",
          appearance: "interaction-only",
          callback: (t: string) => setToken(t),
          "expired-callback": () => setToken(null),
          "error-callback": () => setToken(null),
        });
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
      if (widgetId.current && window.turnstile) window.turnstile.remove(widgetId.current);
      widgetId.current = null;
    };
  }, [action]);

  useImperativeHandle(ref, () => ({
    getToken(timeoutMs = 8000) {
      if (token.current) return Promise.resolve(token.current);
      return new Promise((resolve) => {
        const timer = setTimeout(() => {
          waiters.current = waiters.current.filter((w) => w !== done);
          resolve(null);
        }, timeoutMs);
        const done = (t: string | null) => {
          clearTimeout(timer);
          resolve(t);
        };
        waiters.current.push(done);
      });
    },
    reset() {
      token.current = null;
      if (widgetId.current && window.turnstile) window.turnstile.reset(widgetId.current);
    },
  }));

  return (
    <div
      ref={container}
      role="group"
      aria-label={formStatusCopy.captchaLabel}
      className="empty:hidden [&_iframe]:max-w-full"
    />
  );
}
