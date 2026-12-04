/**
 * Shared Sentry options. Errors only by default (tracing off, no replays, no
 * personal data); set SENTRY_TRACES_SAMPLE_RATE (e.g. 0.1) to sample performance.
 */
export function sentryOptions(dsn: string) {
  const rate = Number(process.env.NEXT_PUBLIC_SENTRY_TRACES_SAMPLE_RATE ?? "0");
  return {
    dsn,
    // Both are set in next.config.ts from Vercel's commit SHA and environment.
    release: process.env.NEXT_PUBLIC_SENTRY_RELEASE || undefined,
    environment: process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT || process.env.NODE_ENV,
    tracesSampleRate: Number.isFinite(rate) ? Math.min(1, Math.max(0, rate)) : 0,
    // Never send IPs, cookies or request bodies (forms contain personal data).
    sendDefaultPii: false,
  };
}

/** Server DSN (SENTRY_DSN), falling back to the public one. Empty = Sentry off. */
export const serverSentryDsn = () =>
  process.env.SENTRY_DSN?.trim() || process.env.NEXT_PUBLIC_SENTRY_DSN?.trim() || "";
