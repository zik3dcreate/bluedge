import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * A short-lived signed pass, issued after the Turnstile check on the first
 * message, so later messages don't need a new check. Stateless: any server
 * instance can verify it.
 */
const TTL_MS = 60 * 60 * 1000;

const sign = (value: string, secret: string) =>
  createHmac("sha256", `chat-session:${secret}`).update(value).digest("base64url");

export function sessionSecret(): string | undefined {
  return (
    process.env.TURNSTILE_SECRET_KEY ||
    process.env.ANTHROPIC_API_KEY ||
    (process.env.NODE_ENV === "production" ? undefined : "dev-only")
  );
}

export function issueSession(ip: string, secret: string, now = Date.now()): string {
  const expires = String(now + TTL_MS);
  return `${expires}.${sign(`${expires}|${ip}`, secret)}`;
}

export function verifySession(
  token: string,
  ip: string,
  secret: string,
  now = Date.now(),
): boolean {
  const [expires, mac] = token.split(".");
  if (!expires || !mac || !(Number(expires) > now)) return false;
  const expected = Buffer.from(sign(`${expires}|${ip}`, secret));
  const actual = Buffer.from(mac);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
