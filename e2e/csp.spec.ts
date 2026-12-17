/**
 * Content-Security-Policy in a real browser (src/config/security-headers.ts).
 *
 * 1. Key pages load with no CSP violations (Next's inline scripts, fonts,
 *    images, the real Turnstile widget on forms).
 * 2. Every third-party resource the site uses is allowed. Requests to those
 *    hosts are intercepted and answered locally, so no account or network
 *    access is needed: the browser applies the CSP before the request, so an
 *    answered route proves the policy allowed it.
 * 3. Anything else is blocked.
 */
import { expect, test, type Page } from "@playwright/test";

/** Record CSP violations from the first script on every page. */
async function recordViolations(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __csp: string[] };
    w.__csp = [];
    document.addEventListener("securitypolicyviolation", (e) =>
      w.__csp.push(`${e.effectiveDirective} ${e.blockedURI}`),
    );
  });
}
const violations = (page: Page) =>
  page.evaluate(() => (window as unknown as { __csp: string[] }).__csp);

test.describe("content security policy", () => {
  test("headers are set and key pages load without violations", async ({ page }) => {
    await recordViolations(page);
    for (const path of [
      "/",
      "/contact",
      "/services/cybersecurity",
      "/products/cisco-catalyst-9300",
      "/careers/network-engineer",
      "/insights/noc-vs-soc-explained",
    ]) {
      const res = await page.goto(path, { waitUntil: "load" });
      const headers = res!.headers();
      expect(headers["content-security-policy"], path).toContain("default-src 'self'");
      expect(headers["strict-transport-security"], path).toContain("max-age=");
      expect(headers["x-frame-options"], path).toBe("SAMEORIGIN");
      expect(headers["referrer-policy"], path).toBe("strict-origin-when-cross-origin");
      expect(headers["permissions-policy"], path).toContain("camera=()");
      expect(headers["x-powered-by"], path).toBeUndefined();
      // Give Turnstile and lazy chunks a moment.
      await page.waitForLoadState("networkidle", { timeout: 5_000 }).catch(() => {});
      expect(await violations(page), path).toEqual([]);
    }
  });

  test("allows GA4, Cloudflare analytics, Maps, Calendly, Turnstile, Sanity and Sentry; blocks others", async ({
    page,
  }) => {
    await recordViolations(page);
    const hits = new Set<string>();
    const stub = (host: string, body = "", contentType = "text/plain") =>
      page.route(`https://${host}/**`, (route) => {
        hits.add(host);
        return route.fulfill({
          status: 200,
          contentType,
          body,
          headers: { "Access-Control-Allow-Origin": "*" },
        });
      });
    await stub("www.googletagmanager.com", "/* gtag stub */", "application/javascript");
    await stub("region1.google-analytics.com");
    await stub("static.cloudflareinsights.com", "/* beacon stub */", "application/javascript");
    await stub("cloudflareinsights.com", "{}", "application/json");
    await stub("www.google.com", "<p>map</p>", "text/html");
    await stub("calendly.com", "<p>calendly</p>", "text/html");
    await stub("cdn.sanity.io", "", "image/png");
    await stub("abc123.api.sanity.io", "{}", "application/json");
    await stub("o1.ingest.us.sentry.io", "{}", "application/json");
    await stub("evil.example.com", "/* must never load */", "application/javascript");

    await page.goto("/contact", { waitUntil: "load" });
    await page.evaluate(async () => {
      const add = (el: HTMLElement) => document.body.append(el);
      const script = (src: string) => {
        const s = document.createElement("script");
        s.src = src;
        add(s);
      };
      const frame = (src: string) => {
        const f = document.createElement("iframe");
        f.src = src;
        add(f);
      };
      const img = document.createElement("img");
      img.src = "https://cdn.sanity.io/images/abc123/production/test-1x1.png";
      add(img);

      script("https://www.googletagmanager.com/gtag/js?id=G-TEST000000");
      script("https://static.cloudflareinsights.com/beacon.min.js");
      frame("https://www.google.com/maps/embed?pb=test");
      frame("https://calendly.com/bluedge/30min");
      await Promise.allSettled([
        fetch("https://region1.google-analytics.com/g/collect?v=2", { method: "POST" }),
        fetch("https://cloudflareinsights.com/cdn-cgi/rum", { method: "POST" }),
        fetch("https://abc123.api.sanity.io/v2025-06-01/ping"),
        fetch("https://o1.ingest.us.sentry.io/api/1/envelope/", { method: "POST" }),
      ]);
      script("https://evil.example.com/x.js");
      await new Promise((r) => setTimeout(r, 1_500));
    });

    // The real Turnstile script loads on /contact (test keys in CI).
    await expect
      .poll(() => page.evaluate(() => "turnstile" in window), { timeout: 15_000 })
      .toBe(true);

    expect([...hits].sort()).toEqual(
      [
        "abc123.api.sanity.io",
        "calendly.com",
        "cdn.sanity.io",
        "cloudflareinsights.com",
        "o1.ingest.us.sentry.io",
        "region1.google-analytics.com",
        "static.cloudflareinsights.com",
        "www.google.com",
        "www.googletagmanager.com",
      ].sort(),
    );
    // The only violation is the host that isn't on the list.
    expect(await violations(page)).toEqual(["script-src-elem https://evil.example.com/x.js"]);
  });
});
