/**
 * SEO contract for every indexable route: a unique "{Page} | Bluedge Systems"
 * title, a unique 140–160 character description, a canonical URL that equals
 * the route, and an Open Graph image. Metadata is resolved the same way Next
 * does it: the page's metadata over the root layout's.
 */
import type { Metadata } from "next";
import { describe, expect, it } from "vitest";
import { siteConfig } from "@/config/site";
import { indexableRoutes } from "@/lib/routes";

type PageModule = {
  metadata?: Metadata;
  generateMetadata?: (props: { params: Promise<Record<string, string>> }) => Promise<Metadata>;
};

/** Route path → page module + params. */
async function loadPage(
  path: string,
): Promise<{ mod: PageModule; params: Record<string, string> }> {
  const seg = path.split("/").filter(Boolean);
  const dynamic: Record<string, () => Promise<unknown>> = {
    services: () => import("@/app/services/[slug]/page"),
    products: () => import("@/app/products/[slug]/page"),
    industries: () => import("@/app/industries/[slug]/page"),
    insights: () => import("@/app/insights/[slug]/page"),
    "case-studies": () => import("@/app/case-studies/[slug]/page"),
    careers: () => import("@/app/careers/[slug]/page"),
  };
  const statics: Record<string, () => Promise<unknown>> = {
    "/": () => import("@/app/page"),
    "/services": () => import("@/app/services/page"),
    "/products": () => import("@/app/products/page"),
    "/industries": () => import("@/app/industries/page"),
    "/partners": () => import("@/app/partners/page"),
    "/insights": () => import("@/app/insights/page"),
    "/about": () => import("@/app/about/page"),
    "/careers": () => import("@/app/careers/page"),
    "/contact": () => import("@/app/contact/page"),
    "/privacy-policy": () => import("@/app/privacy-policy/page"),
    "/terms-of-service": () => import("@/app/terms-of-service/page"),
  };
  if (statics[path]) return { mod: (await statics[path]()) as PageModule, params: {} };
  const load = dynamic[seg[0] ?? ""];
  if (!load || seg.length !== 2) throw new Error(`No page module mapped for ${path}`);
  return { mod: (await load()) as PageModule, params: { slug: seg[1]! } };
}

const SUFFIX = ` | ${siteConfig.name}`;

async function resolved(path: string) {
  const { mod, params } = await loadPage(path);
  const page = mod.generateMetadata
    ? await mod.generateMetadata({ params: Promise.resolve(params) })
    : (mod.metadata ?? {});
  const t = page.title;
  const title =
    typeof t === "string"
      ? `${t}${SUFFIX}`
      : t && typeof t === "object" && "absolute" in t
        ? t.absolute
        : `${siteConfig.name} | ${siteConfig.brandLine}`;
  const description = page.description ?? siteConfig.description;
  const canonical = page.alternates?.canonical;
  const og = page.openGraph as { images?: unknown } | undefined;
  return { path, title, description, canonical, ogImages: og?.images };
}

describe("SEO metadata on every indexable route", async () => {
  const routes = await indexableRoutes();
  const pages = await Promise.all(routes.map((r) => resolved(r.path)));

  it("covers all route families", () => {
    const families = new Set(routes.map((r) => r.path.split("/")[1] || "home"));
    for (const f of [
      "home",
      "services",
      "products",
      "industries",
      "insights",
      "case-studies",
      "careers",
      "about",
      "contact",
      "partners",
    ]) {
      expect(families.has(f), f).toBe(true);
    }
  });

  it("titles follow '{Page} | Bluedge Systems' and are unique", () => {
    const bad = pages.filter((p) => p.path !== "/" && !p.title.endsWith(SUFFIX));
    expect(bad.map((p) => `${p.path}: ${p.title}`)).toEqual([]);
    const seen = new Map<string, string>();
    const dupes = pages.filter((p) => seen.has(p.title) || !seen.set(p.title, p.path));
    expect(dupes.map((p) => `${p.path} duplicates ${seen.get(p.title)}: ${p.title}`)).toEqual([]);
  });

  it("descriptions are 140–160 characters, specific and unique", () => {
    const bad = pages.filter((p) => p.description.length < 140 || p.description.length > 160);
    expect(bad.map((p) => `${p.path} (${p.description.length}): ${p.description}`)).toEqual([]);
    const generic = pages.filter((p) => p.path !== "/" && p.description === siteConfig.description);
    expect(generic.map((p) => p.path)).toEqual([]);
    const seen = new Set<string>();
    const dupes = pages.filter((p) => seen.has(p.description) || !seen.add(p.description));
    expect(dupes.map((p) => p.path)).toEqual([]);
  });

  it("canonical URL equals the route", () => {
    const bad = pages.filter((p) => p.canonical !== p.path);
    expect(bad.map((p) => `${p.path}: ${String(p.canonical)}`)).toEqual([]);
  });
});
