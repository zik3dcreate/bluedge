/**
 * Server-side Sentry (Node runtime). Loaded only when a DSN is set, so a site
 * without Sentry imports none of it.
 *
 * The imports sit inside `if (process.env.NEXT_RUNTIME === "nodejs")` blocks
 * on purpose: Next replaces NEXT_RUNTIME at build time and webpack drops the
 * dead branch, so the edge bundle (middleware) contains no Sentry code. An
 * early `return` would not be removed, and would add ~110 kB to middleware.
 */
import type { Instrumentation } from "next";
import { sentryOptions, serverSentryDsn } from "@/lib/sentry-options";

export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const dsn = serverSentryDsn();
    if (dsn) {
      const Sentry = await import("@sentry/nextjs");
      Sentry.init(sentryOptions(dsn));
    }
  }
}

/** Errors thrown while rendering, in route handlers and in server actions. */
export const onRequestError: Instrumentation.onRequestError = async (...args) => {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    if (serverSentryDsn()) {
      const Sentry = await import("@sentry/nextjs");
      Sentry.captureRequestError(...args);
    }
  }
};
