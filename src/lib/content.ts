/**
 * Content API: the ONLY way pages and sections read site content.
 *
 * Every function is async so a CMS (prompt 16) can replace the
 * implementation without changing any caller. Results always match the
 * zod schemas in src/content/schemas.ts.
 *
 * Drafts: shown by default (the site is pre-launch and all content is
 * draft). Set CONTENT_HIDE_DRAFTS=true to hide items marked `draft: true`.
 */
import "server-only";
import { loadContent, type SiteContent } from "@/content/load";
import type {
  CaseStudy,
  FAQ,
  Industry,
  Job,
  Partner,
  Post,
  PostType,
  Product,
  ProductCategory,
  Service,
  TeamMember,
  Testimonial,
} from "@/content/schemas";

let cache: SiteContent | undefined;

/** Validated content, loaded once per server process (build or runtime). */
function content(): SiteContent {
  cache ??= loadContent();
  return cache;
}

const hideDrafts = () => process.env.CONTENT_HIDE_DRAFTS === "true";

function visible<T extends { draft?: boolean }>(items: T[]): T[] {
  return hideDrafts() ? items.filter((i) => !i.draft) : items;
}

const find = <T extends { slug: string }>(items: T[], slug: string) =>
  items.find((i) => i.slug === slug);

/* Services */
export async function getServices(): Promise<Service[]> {
  return visible(content().services);
}
export async function getServiceBySlug(slug: string): Promise<Service | undefined> {
  return find(await getServices(), slug);
}

/* Industries */
export async function getIndustries(): Promise<Industry[]> {
  return visible(content().industries);
}
export async function getIndustryBySlug(slug: string): Promise<Industry | undefined> {
  return find(await getIndustries(), slug);
}

/* Products */
export async function getProductCategories(): Promise<ProductCategory[]> {
  return visible(content().productCategories);
}
export async function getProductCategoryBySlug(slug: string): Promise<ProductCategory | undefined> {
  return find(await getProductCategories(), slug);
}
export async function getProducts(): Promise<Product[]> {
  return visible(content().products);
}
export async function getProductsByCategory(category: string): Promise<Product[]> {
  return (await getProducts()).filter((p) => p.category === category);
}
export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  return find(await getProducts(), slug);
}

/* Partners */
export async function getPartners(): Promise<Partner[]> {
  return content().partners;
}
export async function getPartnerBySlug(slug: string): Promise<Partner | undefined> {
  return find(content().partners, slug);
}
export async function getPartnersBySlugs(slugs: string[]): Promise<Partner[]> {
  const all = content().partners;
  return slugs.map((s) => find(all, s)).filter((p): p is Partner => Boolean(p));
}

/* Case studies */
export async function getCaseStudies(): Promise<CaseStudy[]> {
  return visible(content().caseStudies);
}
export async function getCaseStudyBySlug(slug: string): Promise<CaseStudy | undefined> {
  return find(await getCaseStudies(), slug);
}
export async function getCaseStudiesForService(service: string): Promise<CaseStudy[]> {
  return (await getCaseStudies()).filter((c) => c.services.includes(service));
}
export async function getCaseStudiesForIndustry(industry: string): Promise<CaseStudy[]> {
  return (await getCaseStudies()).filter((c) => c.industry === industry);
}

/* Posts (blog / whitepaper / news) */
export async function getPosts(type?: PostType): Promise<Post[]> {
  const posts = visible(content().posts);
  return type ? posts.filter((p) => p.type === type) : posts;
}
export async function getPostBySlug(slug: string): Promise<Post | undefined> {
  return find(await getPosts(), slug);
}

/* People */
export async function getTeam(group?: TeamMember["group"]): Promise<TeamMember[]> {
  const team = visible(content().team);
  return group ? team.filter((m) => m.group === group) : team;
}
export async function getTeamMemberBySlug(slug: string): Promise<TeamMember | undefined> {
  return find(content().team, slug);
}
export async function getJobs(): Promise<Job[]> {
  return visible(content().jobs);
}
export async function getJobBySlug(slug: string): Promise<Job | undefined> {
  return find(await getJobs(), slug);
}
export async function getTestimonials(): Promise<Testimonial[]> {
  return visible(content().testimonials);
}
export async function getFaqs(): Promise<FAQ[]> {
  return content().faqs;
}
