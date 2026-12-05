/**
 * Vercel build (`npm run vercel-build`, which Vercel runs instead of `build`).
 *
 * 1. Applies pending database migrations (`prisma migrate deploy`) when a
 *    database is configured (DIRECT_URL or DATABASE_URL). A failing migration
 *    fails the deployment, and the previous deployment keeps serving.
 *    Without a database URL it skips this step with a warning instead of
 *    failing, so the site still deploys (forms can't save until one is set).
 * 2. Runs `npm run build` (content check + next build).
 */
import { spawnSync } from "node:child_process";

function run(command, args) {
  const result = spawnSync(command, args, {
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

const dbUrl = process.env.DIRECT_URL?.trim() || process.env.DATABASE_URL?.trim();
if (dbUrl) {
  console.log("▶ Applying database migrations (prisma migrate deploy)…");
  run("npx", ["prisma", "migrate", "deploy"]);
} else {
  console.warn(
    "⚠ DATABASE_URL is not set: skipping database migrations. Forms and /admin need a database; see README → Deploying to Vercel.",
  );
}

run("npm", ["run", "build"]);
