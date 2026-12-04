import type { APIRequestContext } from "@playwright/test";

/** Routes that aren't in the sitemap but should still be checked. */
export const EXTRA_ROUTES = [
  { path: "/privacy-policy", status: 200 },
  { path: "/terms-of-service", status: 200 },
  { path: "/newsletter/confirm", status: 200 },
  { path: "/this-page-does-not-exist", status: 404 },
];

/** Every page in the live sitemap, as paths, plus EXTRA_ROUTES. */
export async function allRoutes(request: APIRequestContext) {
  const xml = await (await request.get("/sitemap.xml")).text();
  const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]!).pathname);
  const fromSitemap = [...new Set(paths)].map((path) => ({ path, status: 200 }));
  const known = new Set(fromSitemap.map((r) => r.path));
  return [...fromSitemap, ...EXTRA_ROUTES.filter((r) => !known.has(r.path))];
}

/** "/services/cybersecurity" -> "services__cybersecurity" (screenshot file names). */
export const slugFor = (path: string) =>
  path === "/" ? "home" : path.replace(/^\//, "").replace(/\//g, "__");
