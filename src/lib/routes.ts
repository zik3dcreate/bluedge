/**
 * Every indexable route, from one place: used by app/sitemap.ts and by the
 * SEO tests (unique titles/descriptions, canonicals, JSON-LD). Routes that
 * are noindex (admin, studio, styleguide, newsletter confirm, unreviewed
 * legal pages) are deliberately absent.
 */
import { privacyPolicy, termsOfService } from "@/content/legal";
import { industryHref, serviceHref } from "@/content/navigation";
import { jobHref } from "@/lib/careers";
import {
  getCaseStudies,
  getIndustries,
  getJobs,
  getPosts,
  getProducts,
  getServices,
} from "@/lib/content";
import { caseStudyHref, postHref } from "@/lib/insights";
import { productHref } from "@/lib/products";

export { industryHref };

export type SiteRoute = {
  path: string;
  /** ISO date of the last meaningful change, when known. */
  lastModified?: string;
  changeFrequency: "weekly" | "monthly" | "yearly";
  priority: number;
};

const STATIC_ROUTES: SiteRoute[] = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/services", changeFrequency: "monthly", priority: 0.9 },
  { path: "/products", changeFrequency: "monthly", priority: 0.8 },
  { path: "/industries", changeFrequency: "monthly", priority: 0.7 },
  { path: "/partners", changeFrequency: "monthly", priority: 0.6 },
  { path: "/insights", changeFrequency: "weekly", priority: 0.7 },
  { path: "/about", changeFrequency: "yearly", priority: 0.6 },
  { path: "/careers", changeFrequency: "weekly", priority: 0.6 },
  { path: "/contact", changeFrequency: "yearly", priority: 0.8 },
];

export async function indexableRoutes(): Promise<SiteRoute[]> {
  const [services, products, industries, posts, caseStudies, jobs] = await Promise.all([
    getServices(),
    getProducts(),
    getIndustries(),
    getPosts(),
    getCaseStudies(),
    getJobs(),
  ]);
  const legal = [privacyPolicy, termsOfService]
    .filter((d) => d.reviewed)
    .map((d): SiteRoute => ({ path: `/${d.slug}`, changeFrequency: "yearly", priority: 0.2 }));

  return [
    ...STATIC_ROUTES,
    ...services.map((s): SiteRoute => ({
      path: serviceHref(s.slug),
      changeFrequency: "monthly",
      priority: 0.9,
    })),
    ...industries.map((i): SiteRoute => ({
      path: industryHref(i.slug),
      changeFrequency: "monthly",
      priority: 0.7,
    })),
    ...products.map((p): SiteRoute => ({
      path: productHref(p.slug),
      changeFrequency: "monthly",
      priority: 0.7,
    })),
    ...posts.map((p): SiteRoute => ({
      path: postHref(p.slug),
      lastModified: p.date,
      changeFrequency: "yearly",
      priority: 0.6,
    })),
    ...caseStudies.map((c): SiteRoute => ({
      path: caseStudyHref(c.slug),
      lastModified: c.date,
      changeFrequency: "yearly",
      priority: 0.6,
    })),
    ...jobs.map((j): SiteRoute => ({
      path: jobHref(j.slug),
      lastModified: j.postedAt,
      changeFrequency: "weekly",
      priority: 0.5,
    })),
    ...legal,
  ];
}
