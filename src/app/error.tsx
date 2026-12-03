"use client";

/**
 * Branded error page for a route that throws while rendering. Unlike
 * global-error.tsx it renders inside the site layout, so the header and
 * footer stay usable. Reports to Sentry when configured.
 *
 * Plain markup instead of <Section>: Section can render ResponsiveImage, a
 * server component, which can't be bundled into this client component.
 */
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { CircuitPattern } from "@/components/ui/circuit-pattern";
import { SectionHeading, TwoTone } from "@/components/ui/section-heading";
import { integrations } from "@/config/integrations";
import { errorPageContent as c } from "@/content/not-found";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (!integrations.sentry.enabled) return;
    void import("@sentry/nextjs").then((Sentry) => Sentry.captureException(error));
  }, [error]);

  return (
    <section className="relative isolate overflow-hidden bg-ice-50 py-20 lg:py-28">
      <CircuitPattern className="absolute inset-0 -z-10 size-full text-brand-500/10" />
      <div className="container-site flex flex-col gap-8">
        <div className="flex max-w-3xl flex-col gap-8">
          <SectionHeading
            as="h1"
            eyebrow={c.eyebrow}
            title={<TwoTone before={c.titleBefore} highlight={c.titleHighlight} />}
            lead={c.lead}
          />
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button size="lg" onClick={reset} className="w-full sm:w-auto">
              {c.retry}
            </Button>
            <Button href="/" size="lg" variant="secondary" className="w-full sm:w-auto">
              {c.homeCta}
            </Button>
          </div>
          {error.digest && (
            <p className="text-sm text-slate-600">
              {c.reference}: <code className="font-mono">{error.digest}</code>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
