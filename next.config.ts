import { withSentryConfig } from "@sentry/nextjs/config";
import type { NextConfig } from "next";
import { headerRoutes } from "./src/config/security-headers";

/**
 * Permanent (308) redirects from the site-builder preview's URLs. /about and
 * /services already live at the same paths. Covered by tests/seo.test.ts.
 */
export const LEGACY_REDIRECTS = [
  { source: "/blog", destination: "/insights", permanent: true },
  { source: "/blog/:slug*", destination: "/insights/:slug*", permanent: true },
  { source: "/contacts", destination: "/contact", permanent: true },
];

/**
 * Sentry release = the deployed commit (Vercel sets VERCEL_GIT_COMMIT_SHA),
 * or SENTRY_RELEASE when set. Exposed to the browser SDK at build time, and
 * the same name is used for the source-map upload below.
 */
const sentryRelease = process.env.SENTRY_RELEASE || process.env.VERCEL_GIT_COMMIT_SHA || "";
/** Sentry environment: production / preview / development on Vercel. */
const sentryEnvironment =
  process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT || process.env.VERCEL_ENV || "";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Files the chat route reads at runtime.
  outputFileTracingIncludes: {
    "/api/chat": ["./src/lib/chatbot/system-prompt.md", "./src/lib/chatbot/knowledge.json"],
  },
  env: {
    NEXT_PUBLIC_SENTRY_RELEASE: sentryRelease,
    NEXT_PUBLIC_SENTRY_ENVIRONMENT: sentryEnvironment,
  },
  async redirects() {
    return LEGACY_REDIRECTS;
  },
  /** CSP, HSTS and friends (src/config/security-headers.ts). */
  async headers() {
    return headerRoutes();
  },
  experimental: {
    // CVs (max 5 MB) are sent through the application action when storage is
    // local. With S3 they upload straight to the bucket, so this limit is unused.
    serverActions: { bodySizeLimit: "6mb" },
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      // Placeholder photos (see src/config/images.ts). Remove once all real photos are local.
      { protocol: "https", hostname: "images.unsplash.com", pathname: "/**" },
      // Images uploaded in Sanity (resized by Sanity's CDN or next/image).
      { protocol: "https", hostname: "cdn.sanity.io", pathname: "/images/**" },
    ],
  },
};

/**
 * Sentry's build plugin only uploads source maps (readable stack traces). It
 * runs when SENTRY_AUTH_TOKEN, SENTRY_ORG and SENTRY_PROJECT are set; error
 * reporting itself needs just the DSN (see src/instrumentation*.ts).
 */
const uploadSourceMaps = Boolean(
  process.env.SENTRY_AUTH_TOKEN && process.env.SENTRY_ORG && process.env.SENTRY_PROJECT,
);

export default uploadSourceMaps
  ? withSentryConfig(nextConfig, {
      org: process.env.SENTRY_ORG,
      project: process.env.SENTRY_PROJECT,
      authToken: process.env.SENTRY_AUTH_TOKEN,
      silent: !process.env.CI,
      // Create the release, attach commits (needs the GitHub integration in
      // Sentry) and record the deploy; on Vercel these are detected automatically.
      ...(sentryRelease ? { release: { name: sentryRelease } } : {}),
      widenClientFileUpload: true,
      sourcemaps: { deleteSourcemapsAfterUpload: true },
    })
  : nextConfig;
