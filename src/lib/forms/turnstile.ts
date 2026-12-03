import "server-only";

/**
 * Cloudflare's documented test secret: every token passes. Used only outside
 * production when TURNSTILE_SECRET_KEY is unset, so local forms work.
 * https://developers.cloudflare.com/turnstile/troubleshooting/testing/
 */
const DEV_TEST_SECRET = "1x0000000000000000000000000000000AA";
const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

function secret(): string | undefined {
  if (process.env.TURNSTILE_SECRET_KEY) return process.env.TURNSTILE_SECRET_KEY;
  return process.env.NODE_ENV === "production" ? undefined : DEV_TEST_SECRET;
}

/**
 * Verifies a Turnstile token server-side. Fails closed: a missing secret in
 * production, a network error or a non-success response all return false.
 */
export async function verifyTurnstile(token: string, ip?: string): Promise<boolean> {
  const key = secret();
  if (!key) {
    console.error("[turnstile] TURNSTILE_SECRET_KEY is not set; rejecting submission.");
    return false;
  }
  if (!token) return false;
  try {
    const body = new URLSearchParams({ secret: key, response: token });
    if (ip && ip !== "unknown") body.set("remoteip", ip);
    const res = await fetch(VERIFY_URL, { method: "POST", body, cache: "no-store" });
    if (!res.ok) return false;
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch (err) {
    console.error("[turnstile] verification failed", err);
    return false;
  }
}
