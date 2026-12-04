/**
 * End-to-end flows against a production build:
 * - contact enquiry, quote request and job application (with Cloudflare's
 *   Turnstile test keys, a real database and local CV storage) reach their
 *   success states;
 * - the mobile menu opens, navigates and closes;
 * - product filters update the URL;
 * - every internal link on every page returns 200.
 *
 * Needs: NEXT_PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA at build time,
 * TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA, DATABASE_URL and
 * CV_STORAGE=local at runtime (see README "Testing").
 */
import { expect, test } from "@playwright/test";
import { allRoutes } from "./routes";

const unique = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

test.describe("forms", () => {
  test("contact enquiry reaches the success state", async ({ page }) => {
    await page.goto("/contact");
    const form = page.locator("form", {
      has: page.getByRole("heading", { name: "Send us a message" }),
    });
    await form.getByLabel("Full name").fill("E2E Tester");
    await form.getByLabel("Work email").fill(`e2e-${unique()}@example.com`);
    await form.getByLabel("Service of interest").selectOption("cybersecurity");
    await form.getByLabel("Message").fill("Automated end-to-end test of the contact enquiry form.");
    await form.getByRole("checkbox").check();
    await form.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByRole("heading", { name: "Message sent" })).toBeVisible({
      timeout: 30_000,
    });
  });

  test("quote request reaches the success state", async ({ page }) => {
    await page.goto("/contact?tab=quote");
    await expect(page.getByRole("tab", { name: "Request a quote" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    const form = page.locator("form", {
      has: page.getByRole("heading", { name: "Request a quote" }),
    });
    await form.getByLabel("Full name").fill("E2E Tester");
    await form.getByLabel("Work email").fill(`e2e-${unique()}@example.com`);
    await form.getByLabel("Company").fill("E2E Testing Ltd");
    await form.getByLabel("Service of interest").selectOption("network-connectivity");
    await form.getByLabel("Product or solution").fill("2 × campus switches");
    await form.getByLabel("Budget range").selectOption("1m-5m");
    await form.getByLabel("Timeline").selectOption("1-3-months");
    await form
      .getByLabel("Requirements")
      .fill("Automated end-to-end test of the quote request form.");
    await form.getByRole("checkbox").check();
    await form.getByRole("button", { name: "Request quote" }).click();
    await expect(page.getByRole("heading", { name: "Quote request sent" })).toBeVisible({
      timeout: 30_000,
    });
  });

  test("job application with a CV reaches the success state", async ({ page }) => {
    await page.goto("/careers/network-engineer");
    const form = page.locator("#apply form");
    await form.getByLabel("Full name").fill("E2E Applicant");
    await form.getByLabel("Email").fill(`e2e-${unique()}@example.com`);
    await form.getByLabel("Phone").fill("+92 300 1234567");
    await form.locator('input[type="file"]').setInputFiles({
      name: "e2e-cv.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from(
        "%PDF-1.4\n% Bluedge E2E test CV\n1 0 obj << >> endobj\ntrailer << >>\n%%EOF\n",
      ),
    });
    await expect(form.getByText("e2e-cv.pdf")).toBeVisible();
    await form.getByRole("checkbox").check();
    await form.getByRole("button", { name: "Submit application" }).click();
    await expect(page.getByRole("heading", { name: "Application received" })).toBeVisible({
      timeout: 30_000,
    });
  });
});

test.describe("mobile menu", () => {
  test.use({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });

  test("opens, navigates and closes", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    const drawer = page.getByRole("dialog");
    await expect(drawer).toBeVisible();

    // Escape closes and returns focus to the trigger.
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
    await expect(page.getByRole("button", { name: "Open menu" })).toBeFocused();

    // Navigating closes the drawer.
    await page.getByRole("button", { name: "Open menu" }).click();
    await drawer.getByRole("link", { name: "Products", exact: true }).click();
    await expect(page).toHaveURL(/\/products$/);
    await expect(page.getByRole("dialog")).toBeHidden();
  });
});

test.describe("product filters", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test("category, brand and search update the URL", async ({ page }) => {
    await page.goto("/products");
    const categories = page.getByRole("group", { name: "Category" });
    await categories.getByRole("button", { name: /^Networking/ }).click();
    await expect(page).toHaveURL(/[?&]category=networking/);
    await expect(categories.getByRole("button", { name: /^Networking/ })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await page.getByLabel("Brand").selectOption({ label: "Cisco" });
    await expect(page).toHaveURL(/[?&]brand=cisco/);

    await page.getByLabel("Search products").fill("catalyst");
    await expect(page).toHaveURL(/[?&]q=catalyst/);
    await expect(page.getByRole("link", { name: /Cisco Catalyst 9300/ }).first()).toBeVisible();

    // The URL restores the same filters on reload.
    await page.reload();
    await expect(categories.getByRole("button", { name: /^Networking/ })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(page.getByLabel("Search products")).toHaveValue("catalyst");
  });
});

test.describe("links", () => {
  test("every internal link returns 200", async ({ page, request }) => {
    test.setTimeout(10 * 60_000);
    const routes = (await allRoutes(request)).filter((r) => r.status === 200);
    const links = new Map<string, string>(); // href -> first page it was found on
    for (const route of routes) {
      await page.goto(route.path, { waitUntil: "domcontentloaded" });
      const hrefs = await page.$$eval("a[href]", (as) =>
        as
          .map((a) => a.getAttribute("href") ?? "")
          .filter((h) => h.startsWith("/") && !h.startsWith("//")),
      );
      for (const href of hrefs) {
        const clean = href.split("#")[0]!;
        if (clean && !links.has(clean)) links.set(clean, route.path);
      }
    }
    const broken: string[] = [];
    for (const [href, from] of links) {
      const res = await request.get(href);
      if (res.status() !== 200) broken.push(`${href} → ${res.status()} (linked from ${from})`);
    }
    expect(broken, `${links.size} internal links checked`).toEqual([]);
  });
});
