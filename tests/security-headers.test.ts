import { describe, expect, it } from "vitest";
import {
  contentSecurityPolicy,
  headerRoutes,
  securityHeaders,
  studioContentSecurityPolicy,
} from "@/config/security-headers";

/** Parse "a x y; b z" into { a: ["x","y"], b: ["z"] }. */
const parse = (csp: string) =>
  Object.fromEntries(
    csp.split(";").map((d) => {
      const [name, ...values] = d.trim().split(/\s+/);
      return [name!, values];
    }),
  );

const prod = { NODE_ENV: "production" };

describe("content security policy", () => {
  const csp = parse(contentSecurityPolicy(prod));

  it("allows only our third parties", () => {
    expect(csp["script-src"]).toEqual(
      expect.arrayContaining([
        "'self'",
        "https://www.googletagmanager.com",
        "https://challenges.cloudflare.com",
        "https://static.cloudflareinsights.com",
      ]),
    );
    expect(csp["frame-src"]).toEqual(
      expect.arrayContaining([
        "https://www.google.com",
        "https://challenges.cloudflare.com",
        "https://calendly.com",
      ]),
    );
    expect(csp["connect-src"]).toEqual(
      expect.arrayContaining([
        "https://*.google-analytics.com",
        "https://cloudflareinsights.com",
        "https://*.api.sanity.io",
        "https://*.sentry.io",
      ]),
    );
    expect(csp["img-src"]).toContain("https://cdn.sanity.io");
  });

  it("locks down plugins, base URI, form targets and framing", () => {
    expect(csp["object-src"]).toEqual(["'none'"]);
    expect(csp["base-uri"]).toEqual(["'self'"]);
    expect(csp["form-action"]).toEqual(["'self'"]);
    expect(csp["frame-ancestors"]).toEqual(["'self'"]);
    expect(csp["default-src"]).toEqual(["'self'"]);
  });

  it("never allows eval or wildcard hosts in production", () => {
    const all = Object.values(csp).flat();
    expect(all).not.toContain("'unsafe-eval'");
    expect(all).not.toContain("*");
    expect(all).not.toContain("https:");
    expect(csp["upgrade-insecure-requests"]).toEqual([]);
  });

  it("adds eval and hot-reload sockets only in development", () => {
    const dev = parse(contentSecurityPolicy({ NODE_ENV: "development" }));
    expect(dev["script-src"]).toContain("'unsafe-eval'");
    expect(dev["connect-src"]).toContain("ws:");
    expect(dev["upgrade-insecure-requests"]).toBeUndefined();
  });

  it("adds the Vercel toolbar only on preview deployments", () => {
    expect(csp["script-src"]).not.toContain("https://vercel.live");
    const preview = parse(contentSecurityPolicy({ ...prod, VERCEL_ENV: "preview" }));
    expect(preview["script-src"]).toContain("https://vercel.live");
    expect(preview["frame-src"]).toContain("https://vercel.live");
  });

  it("allows CV uploads to the configured S3 endpoint's origin only", () => {
    const withS3 = parse(
      contentSecurityPolicy({
        ...prod,
        S3_ENDPOINT: "https://abc123.r2.cloudflarestorage.com/some/path",
      }),
    );
    expect(withS3["connect-src"]).toContain("https://abc123.r2.cloudflarestorage.com");
    const bad = parse(contentSecurityPolicy({ ...prod, S3_ENDPOINT: "not a url" }));
    expect(bad["connect-src"]).not.toContain("not");
  });
});

describe("security headers", () => {
  const byKey = Object.fromEntries(securityHeaders(prod).map((h) => [h.key, h.value]));

  it("sets HSTS, framing, sniffing, referrer and permissions headers", () => {
    expect(byKey["Strict-Transport-Security"]).toMatch(/^max-age=63072000; includeSubDomains/);
    expect(byKey["X-Frame-Options"]).toBe("SAMEORIGIN");
    expect(byKey["X-Content-Type-Options"]).toBe("nosniff");
    expect(byKey["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
    expect(byKey["Permissions-Policy"]).toContain("camera=()");
    expect(byKey["Permissions-Policy"]).toContain("geolocation=()");
  });

  it("gives /studio its own policy and everything else the site policy", () => {
    const routes = headerRoutes(prod);
    const site = routes.find((r) => r.source === "/((?!studio).*)")!;
    const studio = routes.find((r) => r.source === "/studio/:path*")!;
    const cspOf = (r: typeof site) =>
      r.headers.find((h) => h.key === "Content-Security-Policy")!.value;
    expect(cspOf(site)).toBe(contentSecurityPolicy(prod));
    expect(cspOf(studio)).toBe(studioContentSecurityPolicy(prod));
    expect(parse(cspOf(studio))["connect-src"]).toContain("wss://*.sanity.io");
    // next-sanity loads core.sanity-cdn.com/bridge.js in the Studio.
    expect(parse(cspOf(studio))["script-src"]).toContain("https://*.sanity-cdn.com");
    // The site pattern must not match Studio paths.
    const re = new RegExp(`^${site.source}$`);
    expect(re.test("/")).toBe(true);
    expect(re.test("/services/cybersecurity")).toBe(true);
    expect(re.test("/studio")).toBe(false);
    expect(re.test("/studio/desk")).toBe(false);
  });
});
