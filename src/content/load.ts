/**
 * Loads and validates ALL site content. Pure Node (no "server-only"), so the
 * build-time check (scripts/validate-content.ts) can run it too.
 *
 * Today: local TS data + MDX files. In prompt 16 a CMS adapter replaces the
 * raw sources here; the schemas and cross-reference checks stay the same.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";
import { z } from "zod";
import { partners as rawPartners } from "@/config/partners";
import { caseStudies as rawCaseStudies } from "@/content/data/case-studies";
import { industries as rawIndustries } from "@/content/data/industries";
import {
  faqs as rawFaqs,
  jobs as rawJobs,
  team as rawTeam,
  testimonials as rawTestimonials,
} from "@/content/data/people";
import {
  productCategories as rawCategories,
  products as rawProducts,
} from "@/content/data/products";
import { services as rawServices } from "@/content/data/services";
import { navServices } from "@/content/navigation";
import {
  caseStudySchema,
  faqSchema,
  industrySchema,
  jobSchema,
  partnerSchema,
  postFrontmatterSchema,
  postSchema,
  productCategorySchema,
  productSchema,
  serviceSchema,
  teamMemberSchema,
  testimonialSchema,
  type CaseStudy,
  type FAQ,
  type Industry,
  type Job,
  type Partner,
  type Post,
  type Product,
  type ProductCategory,
  type Service,
  type TeamMember,
  type Testimonial,
} from "@/content/schemas";

export type SiteContent = {
  services: Service[];
  industries: Industry[];
  productCategories: ProductCategory[];
  products: Product[];
  partners: Partner[];
  caseStudies: CaseStudy[];
  posts: Post[];
  team: TeamMember[];
  jobs: Job[];
  testimonials: Testimonial[];
  faqs: FAQ[];
};

export const POSTS_DIR = join(process.cwd(), "src", "content", "posts");
const WORDS_PER_MINUTE = 200;

export class ContentError extends Error {
  constructor(public issues: string[]) {
    super(
      `Invalid content (${issues.length} issue${issues.length === 1 ? "" : "s"}):\n  - ${issues.join("\n  - ")}`,
    );
    this.name = "ContentError";
  }
}

function formatZod(where: string, error: z.ZodError): string[] {
  return error.issues.map(
    (i) => `${where}${i.path.length ? `.${i.path.join(".")}` : ""}: ${i.message}`,
  );
}

/** Validate an array item by item so every error is reported, with its slug. */
function parseAll<T>(
  name: string,
  schema: z.ZodType<T>,
  items: unknown[],
  key: (item: unknown, i: number) => string,
  issues: string[],
): T[] {
  const out: T[] = [];
  items.forEach((item, i) => {
    const result = schema.safeParse(item);
    if (result.success) out.push(result.data);
    else issues.push(...formatZod(`${name}[${key(item, i)}]`, result.error));
  });
  return out;
}

const bySlug = (item: unknown, i: number) =>
  (item as { slug?: string; id?: string })?.slug ?? (item as { id?: string })?.id ?? String(i);

function readPosts(issues: string[]): Post[] {
  let files: string[] = [];
  try {
    files = readdirSync(POSTS_DIR).filter((f) => f.endsWith(".mdx"));
  } catch {
    issues.push(`posts: directory not found (${POSTS_DIR})`);
    return [];
  }
  const posts: Post[] = [];
  for (const file of files) {
    const slug = file.replace(/\.mdx$/, "");
    const { data, content } = matter(readFileSync(join(POSTS_DIR, file), "utf8"));
    const fm = postFrontmatterSchema.safeParse(data);
    if (!fm.success) {
      issues.push(...formatZod(`posts[${file}] frontmatter`, fm.error));
      continue;
    }
    const body = content.trim();
    const words = body.split(/\s+/).filter(Boolean).length;
    const post = postSchema.safeParse({
      ...fm.data,
      slug,
      body,
      readingMinutes: Math.max(1, Math.ceil(words / WORDS_PER_MINUTE)),
    });
    if (post.success) posts.push(post.data);
    else issues.push(...formatZod(`posts[${file}]`, post.error));
  }
  return posts.sort((a, b) => b.date.localeCompare(a.date));
}

function unique(name: string, keys: string[], issues: string[]) {
  const seen = new Set<string>();
  for (const k of keys) {
    if (seen.has(k)) issues.push(`${name}: duplicate slug/id "${k}"`);
    seen.add(k);
  }
}

function refs(
  where: string,
  values: (string | undefined)[],
  valid: Set<string>,
  target: string,
  issues: string[],
) {
  for (const v of values) {
    if (v !== undefined && !valid.has(v)) issues.push(`${where}: unknown ${target} "${v}"`);
  }
}

/** Parse + cross-check everything. Returns content and the list of issues (empty = valid). */
export function validateContent(): { content: SiteContent; issues: string[] } {
  const issues: string[] = [];

  const content: SiteContent = {
    services: parseAll("services", serviceSchema, rawServices, bySlug, issues),
    industries: parseAll("industries", industrySchema, rawIndustries, bySlug, issues),
    productCategories: parseAll(
      "productCategories",
      productCategorySchema,
      rawCategories,
      bySlug,
      issues,
    ),
    products: parseAll("products", productSchema, rawProducts, bySlug, issues),
    partners: parseAll("partners", partnerSchema, rawPartners, bySlug, issues),
    caseStudies: parseAll("caseStudies", caseStudySchema, rawCaseStudies, bySlug, issues),
    posts: readPosts(issues),
    team: parseAll("team", teamMemberSchema, rawTeam, bySlug, issues),
    jobs: parseAll("jobs", jobSchema, rawJobs, bySlug, issues),
    testimonials: parseAll("testimonials", testimonialSchema, rawTestimonials, bySlug, issues),
    faqs: parseAll("faqs", faqSchema, rawFaqs, bySlug, issues),
  };

  const c = content;
  const set = (xs: { slug: string }[]) => new Set(xs.map((x) => x.slug));
  const serviceSlugs = set(c.services);
  const industrySlugs = set(c.industries);
  const partnerSlugs = set(c.partners);
  const categorySlugs = set(c.productCategories);
  const teamSlugs = set(c.team);

  // Uniqueness
  unique(
    "services",
    c.services.map((x) => x.slug),
    issues,
  );
  unique(
    "industries",
    c.industries.map((x) => x.slug),
    issues,
  );
  unique(
    "productCategories",
    c.productCategories.map((x) => x.slug),
    issues,
  );
  unique(
    "products",
    c.products.map((x) => x.slug),
    issues,
  );
  unique(
    "partners",
    c.partners.map((x) => x.slug),
    issues,
  );
  unique(
    "caseStudies",
    c.caseStudies.map((x) => x.slug),
    issues,
  );
  unique(
    "posts",
    c.posts.map((x) => x.slug),
    issues,
  );
  unique(
    "team",
    c.team.map((x) => x.slug),
    issues,
  );
  unique(
    "jobs",
    c.jobs.map((x) => x.slug),
    issues,
  );
  unique(
    "testimonials",
    c.testimonials.map((x) => x.id),
    issues,
  );
  unique(
    "faqs",
    c.faqs.map((x) => x.id),
    issues,
  );
  c.services.forEach((s) =>
    unique(
      `services[${s.slug}].faqs`,
      s.faqs.map((f) => f.id),
      issues,
    ),
  );

  // References
  c.services.forEach((s) =>
    refs(`services[${s.slug}].partners`, s.partners, partnerSlugs, "partner", issues),
  );
  c.industries.forEach((x) =>
    refs(`industries[${x.slug}].services`, x.services, serviceSlugs, "service", issues),
  );
  c.productCategories.forEach((cat) =>
    refs(`productCategories[${cat.slug}].service`, [cat.service], serviceSlugs, "service", issues),
  );
  c.products.forEach((p) => {
    refs(`products[${p.slug}].brand`, [p.brand], partnerSlugs, "partner", issues);
    refs(`products[${p.slug}].category`, [p.category], categorySlugs, "product category", issues);
  });
  c.caseStudies.forEach((cs) => {
    refs(`caseStudies[${cs.slug}].industry`, [cs.industry], industrySlugs, "industry", issues);
    refs(`caseStudies[${cs.slug}].services`, cs.services, serviceSlugs, "service", issues);
    refs(`caseStudies[${cs.slug}].vendors`, cs.vendors, partnerSlugs, "partner", issues);
  });
  c.posts.forEach((p) =>
    refs(`posts[${p.slug}].author`, [p.author], teamSlugs, "team member", issues),
  );
  c.testimonials.forEach((t) =>
    refs(`testimonials[${t.id}].industry`, [t.industry], industrySlugs, "industry", issues),
  );

  // Structural rules from the brief
  c.productCategories.forEach((cat) => {
    const n = c.products.filter((p) => p.category === cat.slug).length;
    if (n < 3) issues.push(`productCategories[${cat.slug}]: has ${n} products (needs at least 3)`);
  });

  c.products.forEach((p) => {
    if (!existsSync(join(process.cwd(), "public", p.datasheet)))
      issues.push(`products[${p.slug}].datasheet: file not found in /public (${p.datasheet})`);
    if (["networking", "security"].includes(p.category)) {
      for (const label of ["Ports", "Throughput"]) {
        if (!p.specs.some((r) => r.label === label))
          issues.push(`products[${p.slug}].specs: ${p.category} products need a '${label}' row`);
      }
    }
  });

  // The header/footer service list (client-side, lightweight) must match the services content.
  const navSlugs = navServices.map((s) => s.slug);
  const missingInNav = [...serviceSlugs].filter((s) => !navSlugs.includes(s));
  const missingInContent = navSlugs.filter((s) => !serviceSlugs.has(s));
  if (missingInNav.length)
    issues.push(`navigation: services missing from navServices: ${missingInNav.join(", ")}`);
  if (missingInContent.length)
    issues.push(`navigation: navServices without content: ${missingInContent.join(", ")}`);

  return { content, issues };
}

/** Load content or throw a ContentError listing every problem. */
export function loadContent(): SiteContent {
  const { content, issues } = validateContent();
  if (issues.length) throw new ContentError(issues);
  return content;
}
