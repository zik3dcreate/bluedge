/**
 * HTTP Basic auth for /admin, using ADMIN_USER and ADMIN_PASSWORD. Edge-safe
 * (used by middleware) and re-checked inside admin actions and route handlers.
 * Admin is disabled entirely until both variables are set.
 */

type AdminEnv = Record<string, string | undefined>;

export const ADMIN_REALM = 'Basic realm="Bluedge admin", charset="UTF-8"';

export function adminConfigured(env: AdminEnv = process.env): boolean {
  return Boolean(env.ADMIN_USER && env.ADMIN_PASSWORD);
}

/** Compares in time that depends only on the lengths, not on where the strings differ. */
function safeEqual(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const x = enc.encode(a);
  const y = enc.encode(b);
  let diff = x.length ^ y.length;
  const len = Math.max(x.length, y.length);
  for (let i = 0; i < len; i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

export function isAdminAuthorized(
  authorization: string | null | undefined,
  env: AdminEnv = process.env,
): boolean {
  if (!adminConfigured(env) || !authorization?.startsWith("Basic ")) return false;
  let decoded: string;
  try {
    const bytes = Uint8Array.from(atob(authorization.slice(6).trim()), (ch) => ch.charCodeAt(0));
    decoded = new TextDecoder().decode(bytes);
  } catch {
    return false;
  }
  const sep = decoded.indexOf(":");
  if (sep < 0) return false;
  const user = decoded.slice(0, sep);
  const pass = decoded.slice(sep + 1);
  // Evaluate both so timing doesn't reveal which one was wrong.
  const okUser = safeEqual(user, env.ADMIN_USER!);
  const okPass = safeEqual(pass, env.ADMIN_PASSWORD!);
  return okUser && okPass;
}
