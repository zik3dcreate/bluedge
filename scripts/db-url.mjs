/**
 * Decide whether a database URL can be migrated at build time. Used by
 * scripts/vercel-build.mjs; unit-tested in tests/db-url.test.ts.
 */

/** Hosts that can't be a real database on Vercel (copied example values, local addresses). */
const PLACEHOLDER_HOSTS = new Set([
  "host",
  "hostname",
  "your-host",
  "db-host",
  "example.com",
  "localhost",
  "127.0.0.1",
  "0.0.0.0",
]);

/** Example text people copy from docs: ep-xxxx.region.aws.neon.tech, your-project…, <host>. */
function looksLikeExample(host) {
  return (
    /x{3,}/.test(host) ||
    host.split(".").some((part) => part === "region" || part === "project") ||
    /^(your|my)[-_]/.test(host) ||
    /[<>[\]{}]/.test(host)
  );
}

/**
 * Why the URL can't be migrated, or null when it looks like a real database.
 * @param {string | undefined} url
 * @returns {string | null}
 */
export function unusableDatabaseUrl(url) {
  if (!url) return "DATABASE_URL is not set";
  let host;
  try {
    host = new URL(url).hostname.toLowerCase();
  } catch {
    return "DATABASE_URL is not a valid URL";
  }
  if (!host) return "DATABASE_URL has no host";
  if (PLACEHOLDER_HOSTS.has(host) || host.endsWith(".example.com") || looksLikeExample(host))
    return `DATABASE_URL points at the placeholder host "${host}"`;
  return null;
}

/** True when Prisma's output says the database server could not be reached at all. */
export function isUnreachable(output) {
  return /P100[12]|P1017|Can't reach database server|timed out trying to connect/i.test(output);
}
