import { defineConfig, devices } from "@playwright/test";

/**
 * Playwright: visual sweep (e2e/visual.spec.ts) and end-to-end flows
 * (e2e/flows.spec.ts) against a production build.
 *
 *   npm run build && npm run test:e2e
 *
 * Locally it uses the installed Google Chrome (no browser download) and
 * reuses a server already running on PORT. CI installs Playwright's Chromium
 * and starts a fresh server.
 */
const PORT = Number(process.env.PORT ?? 3100);
const baseURL = process.env.BASE_URL ?? `http://localhost:${PORT}`;
const channel = process.env.CI ? undefined : (process.env.PW_CHANNEL ?? "chrome");

export default defineConfig({
  testDir: "./e2e",
  outputDir: "test-results",
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  retries: process.env.CI ? 1 : 0,
  timeout: 5 * 60_000,
  expect: { timeout: 15_000 },
  reporter: process.env.CI
    ? [["github"], ["html", { open: "never", outputFolder: "playwright-report" }]]
    : [["list"]],
  use: {
    baseURL,
    channel,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"], channel } }],
  webServer: {
    command: `npx next start -p ${PORT}`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
