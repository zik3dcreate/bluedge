/**
 * Browser-side Sentry: runs before hydration. NEXT_PUBLIC_SENTRY_DSN is
 * inlined at build time, so without a DSN this whole block compiles away and
 * adds nothing to the page; with one, the SDK loads as a separate chunk.
 */
if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
  const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
  void Promise.all([import("@sentry/nextjs"), import("@/lib/sentry-options")]).then(
    ([Sentry, { sentryOptions }]) => Sentry.init(sentryOptions(dsn)),
  );
}

export {};
