/**
 * Vercel build (`npm run vercel-build`, which Vercel runs instead of `build`).
 *
 * 1. Applies pending database migrations (`prisma migrate deploy`) when a
 *    real database is configured (DIRECT_URL, DATABASE_URL_UNPOOLED or DATABASE_URL). A failing
 *    migration fails the deployment, and the previous deployment keeps serving.
 *    When the URL is missing, unparsable or an obvious placeholder (host
 *    "host", "localhost", "example.com"…) it skips this step with a warning
 *    instead, so the site still deploys. Forms and /admin can't save until a
 *    real database is set.
 * 2. Runs `npm run build` (content check + next build).
 */
import { spawnSync } from "node:child_process";
import { unusableDatabaseUrl } from "./db-url.mjs";

function run(command, args) {
  const result = spawnSync(command, args, {
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

const dbUrl =
  process.env.DIRECT_URL?.trim() ||
  process.env.DATABASE_URL_UNPOOLED?.trim() ||
  process.env.DATABASE_URL?.trim();
const reason = unusableDatabaseUrl(dbUrl);
if (reason) {
  console.warn(
    `\n⚠ ${reason}: skipping database migrations.\n` +
      "  The site deploys, but forms and /admin can't save until DATABASE_URL (and DIRECT_URL)\n" +
      '  point at a real PostgreSQL database. See README → "Deploying to Vercel" → steps 3–4.\n',
  );
} else {
  console.log("▶ Applying database migrations (prisma migrate deploy)…");
  run("npx", ["prisma", "migrate", "deploy"]);
}

run("npm", ["run", "build"]);
