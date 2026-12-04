/**
 * Lighthouse (mobile) on the homepage, a service page and a product page.
 *
 *   npm run lighthouse -- [label] [baseUrl]
 *   npm run lighthouse -- before http://localhost:3100
 *
 * Needs a running production server (`npm run build && npx next start -p 3100`).
 * Each page runs 3 times; the median performance run is kept (single runs
 * vary a lot). JSON reports go to qa/lighthouse/<label>/ (gitignored) and a
 * summary table is printed. Uses the installed Chrome (CHROME_PATH to override).
 *
 * Scores depend on the machine: Lighthouse slows the CPU by a fixed 4x on top
 * of whatever the host is doing. The table prints Lighthouse's CPU benchmark
 * index; below ~1000 (a laptop on battery, a busy machine) TBT is inflated.
 * Measure on mains power, or set LH_CPU_SLOWDOWN to a calibrated multiplier
 * (about 4 x benchmark / 1700 matches a normal run on this project's dev laptop).
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const label = process.argv[2] ?? "run";
const base = (process.argv[3] ?? "http://localhost:3100").replace(/\/$/, "");
const PAGES = {
  home: "/",
  service: "/services/cybersecurity",
  product: "/products/cisco-catalyst-9300",
};
const RUNS = 3;
const slowdown = process.env.LH_CPU_SLOWDOWN;
// LH_PAGES=home,service to run a subset.
const only = process.env.LH_PAGES?.split(",");
const outDir = path.join("qa", "lighthouse", label);
mkdirSync(outDir, { recursive: true });

const bin = path.join("node_modules", "lighthouse", "cli", "index.js");
const scores = (r) => ({
  performance: Math.round(r.categories.performance.score * 100),
  accessibility: Math.round(r.categories.accessibility.score * 100),
  bestPractices: Math.round(r.categories["best-practices"].score * 100),
  seo: Math.round(r.categories.seo.score * 100),
  lcp: r.audits["largest-contentful-paint"].displayValue,
  cls: r.audits["cumulative-layout-shift"].displayValue,
  tbt: r.audits["total-blocking-time"].displayValue,
  fcp: r.audits["first-contentful-paint"].displayValue,
});

const summary = {};
for (const [name, route] of Object.entries(PAGES).filter(([n]) => !only || only.includes(n))) {
  const runs = [];
  for (let i = 1; i <= RUNS; i++) {
    const file = path.join(outDir, `${name}-${i}.json`);
    execFileSync(
      process.execPath,
      [
        bin,
        base + route,
        "--output=json",
        `--output-path=${file}`,
        "--only-categories=performance,accessibility,best-practices,seo",
        "--chrome-flags=--headless=new --no-first-run",
        "--quiet",
        ...(slowdown ? [`--throttling.cpuSlowdownMultiplier=${slowdown}`] : []),
      ],
      { stdio: "inherit" },
    );
    runs.push(JSON.parse(readFileSync(file, "utf8")));
  }
  runs.sort((a, b) => a.categories.performance.score - b.categories.performance.score);
  const median = runs[Math.floor(runs.length / 2)];
  summary[name] = {
    route,
    ...scores(median),
    cpuBench: Math.round(median.environment.benchmarkIndex),
  };
}

writeFileSync(path.join(outDir, "summary.json"), JSON.stringify(summary, null, 2));
console.log(`\nLighthouse (mobile, median of ${RUNS}) — ${label}`);
console.table(summary);
if (!slowdown && Object.values(summary).some((s) => s.cpuBench < 1000))
  console.warn(
    "Warning: CPU benchmark below 1000, so TBT and Performance are inflated. Plug in / close apps, or set LH_CPU_SLOWDOWN.",
  );
