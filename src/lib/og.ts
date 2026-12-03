/**
 * What each page's Open Graph image says. Titles come from the page's own
 * copy (src/content) or content item, never from the URL, so the image route
 * can only ever render real page titles.
 */
import { siteConfig } from "@/config/site";
import { aboutPage } from "@/content/about-page";
import { careersPage, jobTemplate } from "@/content/careers-page";
import { contactPage } from "@/content/contact-page";
import { homeHero } from "@/content/home";
import { industriesHub } from "@/content/industries-page";
import { insightsHub } from "@/content/insights-page";
import { privacyPolicy, termsOfService } from "@/content/legal";
import { serviceHref } from "@/content/navigation";
import { partnersPage } from "@/content/partners-page";
import { productsHub } from "@/content/products-page";
import { servicesHub } from "@/content/services-page";
import { jobHref } from "@/lib/careers";
import {
  getCaseStudies,
  getIndustries,
  getJobs,
  getPartners,
  getPosts,
  getProductCategories,
  getProducts,
  getServices,
} from "@/lib/content";
import { CATEGORY_LABELS, caseStudyHref, postHref } from "@/lib/insights";
import { productHref } from "@/lib/products";
import { industryHref } from "@/content/navigation";

export type OgEntry = {
  path: string;
  eyebrow: string;
  /** Title, optionally with one highlighted phrase (the site's two-tone headings). */
  before: string;
  highlight?: string;
  after?: string;
};

type Heading = {
  eyebrow: string;
  titleBefore: string;
  titleHighlight: string;
  titleAfter?: string;
};
const fromHeading = (path: string, h: Heading): OgEntry => ({
  path,
  eyebrow: h.eyebrow,
  before: h.titleBefore,
  highlight: h.titleHighlight,
  after: h.titleAfter,
});

export async function ogEntries(): Promise<OgEntry[]> {
  const [services, products, categories, partners, industries, posts, caseStudies, jobs] =
    await Promise.all([
      getServices(),
      getProducts(),
      getProductCategories(),
      getPartners(),
      getIndustries(),
      getPosts(),
      getCaseStudies(),
      getJobs(),
    ]);
  const brandName = (slug?: string) => partners.find((p) => p.slug === slug)?.name;
  const categoryName = (slug: string) => categories.find((c) => c.slug === slug)?.name ?? "";
  const industryName = (slug: string) => industries.find((i) => i.slug === slug)?.name ?? "";

  return [
    { path: "/", eyebrow: homeHero.eyebrow, before: siteConfig.brandLine },
    fromHeading("/services", servicesHub),
    fromHeading("/products", productsHub),
    fromHeading("/industries", industriesHub),
    fromHeading("/partners", partnersPage),
    fromHeading("/insights", insightsHub),
    fromHeading("/about", aboutPage),
    fromHeading("/careers", careersPage),
    fromHeading("/contact", contactPage),
    { path: `/${privacyPolicy.slug}`, eyebrow: siteConfig.name, before: privacyPolicy.title },
    { path: `/${termsOfService.slug}`, eyebrow: siteConfig.name, before: termsOfService.title },
    ...services.map((s) => ({
      path: serviceHref(s.slug),
      eyebrow: servicesHub.eyebrow,
      before: s.heroHeadline,
    })),
    ...products.map((p) => ({
      path: productHref(p.slug),
      eyebrow: [brandName(p.brand), categoryName(p.category)].filter(Boolean).join(" · "),
      before: p.name,
    })),
    ...industries.map((i) => ({
      path: industryHref(i.slug),
      eyebrow: `${industriesHub.eyebrow} · ${i.name}`,
      before: i.headline,
    })),
    ...posts.map((p) => ({
      path: postHref(p.slug),
      eyebrow: CATEGORY_LABELS[p.type],
      before: p.title,
    })),
    ...caseStudies.map((c) => ({
      path: caseStudyHref(c.slug),
      eyebrow: `${CATEGORY_LABELS["case-study"]} · ${industryName(c.industry)}`,
      before: c.title,
    })),
    ...jobs.map((j) => ({
      path: jobHref(j.slug),
      eyebrow: `${careersPage.eyebrow} · ${jobTemplate.typeLabels[j.type]}`,
      before: j.title,
    })),
  ];
}
