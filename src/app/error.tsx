"use client";

/**
 * Branded error page for a route that throws while rendering. Unlike
 * global-error.tsx it renders inside the site layout, so the header and
 * footer stay usable. Reports to Sentry when configured.
 *
 * Deliberately dependency-free: an error boundary ships with every route, so
 * it uses plain elements styled with the site's utility classes instead of
 * Button/SectionHeading/Section (which would pull next/link, cva and
 * server-only image code into every page's JS). "Back to home" is a plain
 * link on purpose: a full page load is the most reliable way out of an error.
 */
import { useEffect } from "react";
import { errorPageContent as c } from "@/content/error-page";

const button =
  "inline-flex h-14 w-full items-center justify-center rounded-button px-8 text-base font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 sm:w-auto";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_SENTRY_DSN) return;
    void import("@sentry/nextjs").then((Sentry) => Sentry.captureException(error));
  }, [error]);

  return (
    <section className="bg-ice-50 py-20 lg:py-28">
      <div className="container-site flex max-w-3xl flex-col gap-8">
        <div className="flex flex-col gap-4">
          <p className="eyebrow text-brand-600">{c.eyebrow}</p>
          <h1 className="text-h1">
            {c.titleBefore} <span className="text-brand-600">{c.titleHighlight}</span>
          </h1>
          <p className="text-lead text-slate-600">{c.lead}</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={reset}
            className={`${button} bg-accent-400 text-navy-900 hover:bg-brand-500`}
          >
            {c.retry}
          </button>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- full reload is intended after an error */}
          <a
            href="/"
            className={`${button} border-2 border-navy-700 text-navy-700 hover:bg-navy-700 hover:text-white`}
          >
            {c.homeCta}
          </a>
        </div>
        {error.digest && (
          <p className="text-sm text-slate-600">
            {c.reference}: <code className="font-mono">{error.digest}</code>
          </p>
        )}
      </div>
    </section>
  );
}
