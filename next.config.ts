import { withSentryConfig } from "@sentry/nextjs/config";
import type { NextConfig } from "next";

/**
 * Permanent (308) redirects from the site-builder preview's URLs. /about and
 * /services already live at the same paths. Covered by tests/seo.test.ts.
 */
export const LEGACY_REDIRECTS = [
  { source: "/blog", destination: "/insights", permanent: true },
  { source: "/blog/:slug*", destination: "/insights/:slug*", permanent: true },
  { source: "/contacts", destination: "/contact", permanent: true },
];

const nextConfig: NextConfig = {
  async redirects() {
    return LEGACY_REDIRECTS;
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
      widenClientFileUpload: true,
      sourcemaps: { deleteSourcemapsAfterUpload: true },
    })
  : nextConfig;
