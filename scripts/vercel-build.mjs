/**
 * Vercel build (`npm run vercel-build`, which Vercel runs instead of `build`).
 *
 * 1. Applies pending database migrations (`prisma migrate deploy`) when a
 *    real database is configured (DIRECT_URL, DATABASE_URL_UNPOOLED or
 *    DATABASE_URL).
 *    - A missing, invalid or placeholder URL (host "host", "ep-xxxx.region…",
 *      "localhost"…) skips the step with a warning, so the site still deploys.
 *    - An unreachable server (Neon's compute may be asleep) is retried up to
 *      three times, then skipped with a warning: the site deploys, but forms
 *      can't save until the database answers.
 *    - Any other failure (a migration that errors) fails the deployment, and
 *      the previous deployment keeps serving.
 * 2. Runs `npm run build` (content check + next build).
 */
import { spawnSync } from "node:child_process";
import { isUnreachable, unusableDatabaseUrl } from "./db-url.mjs";

const shell = process.platform === "win32";
const ATTEMPTS = 3;
const WAIT_MS = 8000;

function run(command, args) {
  const result = spawnSync(command, args, { stdio: "inherit", shell });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

function sleep(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

/** Runs migrations; returns "ok", "unreachable" or exits the process on a real failure. */
function migrate() {
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    console.log(`▶ Applying database migrations (prisma migrate deploy), attempt ${attempt}…`);
    const result = spawnSync("npx", ["prisma", "migrate", "deploy"], { encoding: "utf8", shell });
    const output = `${result.stdout ?? ""}${result.stderr ?? ""}`;
    process.stdout.write(output);
    if (result.status === 0) return "ok";
    if (!isUnreachable(output)) process.exit(result.status ?? 1);
    if (attempt < ATTEMPTS) {
      console.warn(`  Database not reachable yet; retrying in ${WAIT_MS / 1000}s…`);
      sleep(WAIT_MS);
    }
  }
  return "unreachable";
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
} else if (migrate() === "unreachable") {
  console.warn(
    "\n⚠ The database server could not be reached after 3 attempts: skipping migrations.\n" +
      "  The site deploys, but forms and /admin can't save until it is reachable.\n" +
      "  Check the host in DIRECT_URL / DATABASE_URL_UNPOOLED / DATABASE_URL in Vercel (README → step 3).\n",
  );
}

run("npm", ["run", "build"]);
