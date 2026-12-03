/**
 * Browser-side Sentry: runs before hydration. The SDK is a separate chunk
 * fetched only when NEXT_PUBLIC_SENTRY_DSN is set; otherwise nothing loads.
 */
import { integrations } from "@/config/integrations";
import { sentryOptions } from "@/lib/sentry-options";

if (integrations.sentry.enabled) {
  void import("@sentry/nextjs").then((Sentry) => {
    Sentry.init(sentryOptions(integrations.sentry.dsn));
  });
}
