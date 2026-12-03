"use client";

/**
 * Last-resort error page (replaces the root layout when it crashes). Reports
 * the error to Sentry when configured. Inline styles: the layout's CSS and
 * fonts may not have loaded. Colours mirror src/config/tokens.ts.
 */
import { useEffect } from "react";
import { integrations } from "@/config/integrations";
import { colors } from "@/config/tokens";
import { globalErrorContent as c } from "@/content/not-found";

export default function GlobalError({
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
    <html lang="en-GB">
      <body
        style={{
          margin: 0,
          minHeight: "100dvh",
          display: "grid",
          placeItems: "center",
          background: colors["ice-50"],
          color: colors["navy-700"],
          fontFamily: "system-ui, sans-serif",
          padding: 24,
        }}
      >
        <main style={{ maxWidth: 480, textAlign: "center" }}>
          <h1 style={{ fontSize: 32, margin: "0 0 12px" }}>{c.title}</h1>
          <p style={{ color: colors["slate-600"], lineHeight: 1.6, margin: "0 0 24px" }}>
            {c.text}
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              background: colors["accent-400"],
              color: colors["navy-900"],
              border: 0,
              borderRadius: 999,
              padding: "12px 24px",
              fontWeight: 600,
              fontSize: 16,
              cursor: "pointer",
            }}
          >
            {c.retry}
          </button>
        </main>
      </body>
    </html>
  );
}
