/**
 * Security headers for every response (applied in next.config.ts).
 *
 * The Content-Security-Policy allows our own origin plus only the third
 * parties the site uses:
 * - Google Analytics 4 (after analytics consent): googletagmanager.com, google-analytics.com
 * - Google Maps "Embed a map" iframe (click-to-load): www.google.com, maps.google.com
 * - Cloudflare Turnstile (forms): challenges.cloudflare.com
 * - Cloudflare Web Analytics (cookieless; Cloudflare injects the beacon into pages it
 *   proxies, so it loads without the consent banner): static.cloudflareinsights.com,
 *   reporting to cloudflareinsights.com
 * - Calendly (click-to-load booking iframe on /contact): calendly.com
 * - Sanity: image CDN, the API for Draft Mode / Visual Editing, and the Studio
 * - Sentry (browser errors, only when a DSN is set): *.sentry.io
 * - CV uploads: the origin of S3_ENDPOINT (presigned PUT straight from the browser)
 * - Vercel's preview toolbar, on Preview deployments only
 *
 * Why 'unsafe-inline' for scripts: Next.js streams page data in inline
 * <script> tags. A nonce would make every page dynamic (no static/ISR), and
 * hashes change with every page. The external hosts above are still the only
 * places scripts can load from, and object/base/form/frame-ancestors are locked.
 *
 * Adding an integration: add its hosts here, update the tests in
 * tests/security-headers.test.ts and e2e/csp.spec.ts, and the privacy policy.
 */

type Env = Record<string, string | undefined>;

/** Origin of an absolute URL, or null when it isn't one. */
function originOf(url: string | undefined): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    return u.protocol === "https:" || u.protocol === "http:" ? u.origin : null;
  } catch {
    return null;
  }
}

export function contentSecurityPolicy(env: Env = process.env): string {
  const dev = env.NODE_ENV === "development";
  const preview = env.VERCEL_ENV === "preview";
  const s3 = originOf(env.S3_ENDPOINT);

  const vercelLive = preview ? ["https://vercel.live"] : [];

  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": [
      "'self'",
      "'unsafe-inline'",
      // React's development build needs eval (never in production).
      ...(dev ? ["'unsafe-eval'"] : []),
      "https://www.googletagmanager.com",
      "https://challenges.cloudflare.com",
      "https://static.cloudflareinsights.com",
      ...vercelLive,
    ],
    "style-src": ["'self'", "'unsafe-inline'", ...vercelLive],
    "img-src": [
      "'self'",
      "data:",
      "blob:",
      "https://cdn.sanity.io",
      "https://*.googletagmanager.com",
      "https://*.google-analytics.com",
      ...vercelLive,
      ...(preview ? ["https://vercel.com"] : []),
    ],
    "font-src": ["'self'", ...vercelLive],
    "connect-src": [
      "'self'",
      "https://*.google-analytics.com",
      "https://*.analytics.google.com",
      "https://*.googletagmanager.com",
      "https://challenges.cloudflare.com",
      "https://cloudflareinsights.com",
      "https://*.api.sanity.io",
      "https://*.apicdn.sanity.io",
      "wss://*.api.sanity.io",
      // DSN hosts look like o1.ingest.sentry.io or o1.ingest.us.sentry.io / .de.;
      // a leading wildcard matches any depth.
      "https://*.sentry.io",
      ...(s3 ? [s3] : []),
      ...(preview ? ["https://vercel.live", "wss://ws-us3.pusher.com"] : []),
      // Next's dev server (hot reload).
      ...(dev ? ["ws:", "wss:"] : []),
    ],
    "frame-src": [
      "'self'",
      "https://www.google.com",
      "https://maps.google.com",
      "https://challenges.cloudflare.com",
      "https://calendly.com",
      ...vercelLive,
    ],
    "worker-src": ["'self'", "blob:"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    // The Studio's Presentation tool frames the site on the same origin.
    "frame-ancestors": ["'self'"],
    ...(dev ? {} : { "upgrade-insecure-requests": [] }),
  };

  return Object.entries(directives)
    .map(([name, values]) => [name, ...values].join(" "))
    .join("; ");
}

/**
 * The embedded Sanity Studio (/studio) is a large single-page app with its own
 * needs (avatars from login providers, live API sockets, the Presentation
 * iframe). It is only reachable for logged-in project members, so it gets a
 * broader policy that still blocks plugins, base hijacking and outside framing.
 */
export function studioContentSecurityPolicy(env: Env = process.env): string {
  const dev = env.NODE_ENV === "development";
  return [
    "default-src 'self'",
    // next-sanity's Studio layout loads https://core.sanity-cdn.com/bridge.js.
    `script-src 'self' 'unsafe-inline' https://*.sanity-cdn.com${dev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data:",
    `connect-src 'self' https://*.sanity.io wss://*.sanity.io https://*.sanity-cdn.com${dev ? " ws: wss:" : ""}`,
    "frame-src 'self'",
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "frame-ancestors 'self'",
  ].join("; ");
}

const PERMISSIONS_POLICY = [
  "camera=()",
  "microphone=()",
  "geolocation=()",
  "payment=()",
  "usb=()",
  "serial=()",
  "bluetooth=()",
  "magnetometer=()",
  "gyroscope=()",
  "accelerometer=()",
  "browsing-topics=()",
].join(", ");

type Header = { key: string; value: string };

export function securityHeaders(
  env: Env = process.env,
  csp = contentSecurityPolicy(env),
): Header[] {
  return [
    { key: "Content-Security-Policy", value: csp },
    // Two years, all subdomains. Add "; preload" and submit to hstspreload.org
    // only once every subdomain serves HTTPS (preload is hard to undo).
    { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
    // SAMEORIGIN, not DENY: the Studio's Presentation tool frames the site.
    { key: "X-Frame-Options", value: "SAMEORIGIN" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: PERMISSIONS_POLICY },
  ];
}

/** next.config `headers()` entries: the site policy everywhere, the Studio policy on /studio. */
export function headerRoutes(env: Env = process.env) {
  return [
    { source: "/((?!studio).*)", headers: securityHeaders(env) },
    { source: "/studio", headers: securityHeaders(env, studioContentSecurityPolicy(env)) },
    { source: "/studio/:path*", headers: securityHeaders(env, studioContentSecurityPolicy(env)) },
  ];
}
