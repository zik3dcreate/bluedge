/**
 * Visual sweep: every route at four viewports. Takes full-page screenshots
 * into qa/screenshots/<viewport>/ and fails on horizontal overflow, broken
 * images, console errors, unexpected status codes or tap targets under 44px.
 * All findings are collected first (one run shows everything) and written to
 * qa/screenshots/<viewport>/report.json.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { allRoutes, slugFor } from "./routes";

const VIEWPORTS = [
  { name: "mobile-375", width: 375, height: 812, mobile: true },
  { name: "tablet-768", width: 768, height: 1024, mobile: true },
  { name: "desktop-1280", width: 1280, height: 800, mobile: false },
  { name: "desktop-1440", width: 1440, height: 900, mobile: false },
] as const;

const MIN_TAP = 44;

type Findings = {
  status?: string;
  overflow?: { scrollWidth: number; viewport: number; culprits: string[] };
  brokenImages?: string[];
  consoleErrors?: string[];
  smallTargets?: string[];
};

/**
 * Wait until React has hydrated the page: hydrated elements carry a
 * `__reactFiber…` key, and the footer is the last part of every page. The
 * test changes the DOM next (image `loading` attributes, a style tag); doing
 * that before hydration finishes makes React report a hydration mismatch
 * (#418) that real visitors never see. Slow pages on a busy machine hit it.
 */
async function waitForHydration(page: Page) {
  await page.waitForFunction(
    () => {
      const footer = document.querySelector("footer");
      return !!footer && Object.keys(footer).some((k) => k.startsWith("__reactFiber"));
    },
    null,
    { timeout: 30_000 },
  );
}

/** Scroll top to bottom so lazy images load and in-view effects run. */
async function scrollThrough(page: Page) {
  await page.evaluate(async () => {
    document
      .querySelectorAll("img[loading=lazy]")
      .forEach((img) => img.setAttribute("loading", "eager"));
    for (let y = 0; y < document.documentElement.scrollHeight; y += window.innerHeight * 0.8) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 80));
    }
    window.scrollTo(0, 0);
  });
  // Wait for every image to finish (or fail), then to decode so the capture has pixels.
  await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, {
    timeout: 20_000,
  });
  await page.evaluate(() =>
    Promise.all([...document.images].map((i) => i.decode().catch(() => {}))),
  );
}

async function inspect(page: Page) {
  return page.evaluate((minTap) => {
    const vw = window.innerWidth;
    const scrollWidth = document.documentElement.scrollWidth;
    const describe = (el: Element) => {
      const id = el.id ? `#${el.id}` : "";
      const cls =
        typeof el.className === "string" ? `.${el.className.split(" ").slice(0, 3).join(".")}` : "";
      return `${el.tagName.toLowerCase()}${id}${cls}`.slice(0, 120);
    };

    // Elements sticking out of the viewport (not fixed, not inside a scroll container).
    const culprits: string[] = [];
    if (scrollWidth > vw) {
      for (const el of document.body.querySelectorAll("*")) {
        const r = el.getBoundingClientRect();
        if (r.right <= vw + 1 || r.width === 0) continue;
        if (getComputedStyle(el).position === "fixed") continue;
        let p = el.parentElement,
          clipped = false;
        while (p && p !== document.body) {
          const ox = getComputedStyle(p).overflowX;
          if (ox === "auto" || ox === "scroll" || ox === "hidden" || ox === "clip") {
            clipped = true;
            break;
          }
          p = p.parentElement;
        }
        if (!clipped) culprits.push(describe(el));
        if (culprits.length >= 5) break;
      }
    }

    const brokenImages = [...document.images]
      .filter((i) => i.complete && i.naturalWidth === 0 && i.getAttribute("src"))
      .map((i) => (i.currentSrc || i.src).slice(0, 140));

    // Tap targets: visible interactive elements smaller than minTap in either
    // direction. Links inside running text are exempt (WCAG 2.5.5 / 2.5.8).
    const smallTargets: string[] = [];
    const interactive = document.querySelectorAll(
      "a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=tab], [role=switch]",
    );
    for (const el of interactive) {
      const cs = getComputedStyle(el);
      if (cs.visibility === "hidden") continue;
      if (el.closest("[aria-hidden=true], [inert], .sr-only")) continue;
      if (el.matches("a[href='#main-content']")) continue; // skip link: off-screen until focused
      // Links inside running text (or a label's sentence) are exempt.
      const inText =
        el.tagName === "A" &&
        el.closest("p, li p, td, figcaption, dd, label") &&
        cs.display === "inline";
      if (inText) continue;
      // Measure what is actually tapped: a stretched-link card's whole card,
      // and a checkbox/radio's wrapping <label>.
      const target =
        el.closest("[data-stretched]") === el
          ? (el.closest("article, li, [class*='card']") ?? el)
          : el.matches("input[type=checkbox], input[type=radio]")
            ? (el.closest("label") ?? el)
            : el;
      const r = target.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if (r.width < minTap || r.height < minTap) {
        const label = (
          el.getAttribute("aria-label") ||
          (el as HTMLElement).innerText ||
          el.getAttribute("href") ||
          ""
        )
          .trim()
          .replace(/\s+/g, " ")
          .slice(0, 40);
        smallTargets.push(
          `${describe(el)} "${label}" ${Math.round(r.width)}×${Math.round(r.height)}`,
        );
      }
    }
    return { scrollWidth, vw, culprits, brokenImages, smallTargets };
  }, MIN_TAP);
}

for (const vp of VIEWPORTS) {
  test.describe(vp.name, () => {
    test.use({
      viewport: { width: vp.width, height: vp.height },
      isMobile: vp.mobile,
      hasTouch: vp.mobile,
      reducedMotion: "reduce",
    });

    test(`every route at ${vp.width}×${vp.height}`, async ({ page, request }) => {
      // ~53 routes per viewport; slow machines and parallel runs need headroom.
      test.setTimeout(10 * 60_000);
      const routes = await allRoutes(request);
      const dir = path.join("qa", "screenshots", vp.name);
      mkdirSync(dir, { recursive: true });
      const report: Record<string, Findings> = {};

      for (const route of routes) {
        await test.step(route.path, async () => {
          const findings: Findings = {};
          const consoleErrors: string[] = [];
          const onConsole = (m: { type(): string; text(): string }) => {
            if (m.type() === "error") consoleErrors.push(m.text().slice(0, 200));
          };
          const onPageError = (e: Error) =>
            consoleErrors.push(`pageerror: ${e.message.slice(0, 200)}`);
          page.on("console", onConsole);
          page.on("pageerror", onPageError);

          // "load", then a capped wait for the network to settle: pages with a
          // Turnstile widget keep polling Cloudflare and never reach networkidle.
          const res = await page.goto(route.path, { waitUntil: "load" });
          await page.waitForLoadState("networkidle", { timeout: 5_000 }).catch(() => {});
          if (res?.status() !== route.status)
            findings.status = `${res?.status()} (expected ${route.status})`;
          await waitForHydration(page);
          // Full-page captures: render content-visibility sections and hide the
          // fixed WhatsApp button (it would be drawn once, over the top section).
          await page.addStyleTag({
            content:
              ".defer-render{content-visibility:visible!important}aside[aria-label='Quick contact']{display:none!important}",
          });
          await scrollThrough(page);
          const r = await inspect(page);
          await page.screenshot({
            path: path.join(dir, `${slugFor(route.path)}.png`),
            fullPage: true,
          });

          page.off("console", onConsole);
          page.off("pageerror", onPageError);
          // The 404 response itself is logged as a console error; that's expected.
          const errors = consoleErrors.filter((e) => !(route.status === 404 && /404/.test(e)));

          if (r.scrollWidth > r.vw)
            findings.overflow = {
              scrollWidth: r.scrollWidth,
              viewport: r.vw,
              culprits: r.culprits,
            };
          if (r.brokenImages.length) findings.brokenImages = r.brokenImages;
          if (errors.length) findings.consoleErrors = errors;
          if (r.smallTargets.length) findings.smallTargets = r.smallTargets;
          if (Object.keys(findings).length) report[route.path] = findings;
        });
      }

      writeFileSync(path.join(dir, "report.json"), JSON.stringify(report, null, 2));
      const problems = Object.entries(report).flatMap(([p, f]) =>
        Object.entries(f).map(([k, v]) => `${p} → ${k}: ${JSON.stringify(v)}`),
      );
      expect(problems, `${routes.length} routes checked at ${vp.name}`).toEqual([]);
    });
  });
}
