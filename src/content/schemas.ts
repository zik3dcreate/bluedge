/**
 * Content schemas (zod) + types. The single contract between content and
 * components. Today the data lives in src/content/data and src/content/posts;
 * Sanity (src/sanity/content.ts) must return objects that pass these
 * schemas too, so no component changes.
 */
import { z } from "zod";
import { slotDefinitions, type ImageSlotId } from "@/config/images";
import { ICON_NAMES } from "@/content/icon-names";

/* ---------- shared ---------- */

export const slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "must be kebab-case (a-z, 0-9, hyphens)");

export const imageSlot = z.enum(Object.keys(slotDefinitions) as [ImageSlotId, ...ImageSlotId[]]);

export const iconName = z.enum(ICON_NAMES);

/** Files and images uploaded in Sanity are served from its CDN. */
export const SANITY_CDN = "https://cdn.sanity.io/";
const sanityAsset = z.string().startsWith(SANITY_CDN);

/** Every item can be a draft and carry TODO notes for facts that need confirming. */
const editorial = {
  draft: z.boolean(),
  todo: z.array(z.string().min(1)).optional(),
};

/**
 * Optional hand-written meta description (140–160 characters). Without it the
 * page builds one from the item's summary (src/lib/seo.ts).
 */
const seoDescription = z.string().trim().min(140).max(160).optional();

const text = (min = 1, max = 2000) => z.string().trim().min(min).max(max);

export const statSchema = z.object({
  value: text(1, 16),
  label: text(1, 60),
});

export const titledText = z.object({
  title: text(2, 80),
  text: text(10, 400),
});

/* ---------- FAQ ---------- */

export const faqSchema = z.object({
  id: slug,
  question: text(10, 200).refine((q) => q.endsWith("?"), "question must end with '?'"),
  /** Inara listed questions without answers; every FAQ here must have one. */
  answer: text(40, 1200),
});
export type FAQ = z.infer<typeof faqSchema>;

/* ---------- Partner ---------- */

export const partnerDomain = z.enum([
  "network",
  "compute",
  "security",
  "cloud",
  "storage",
  "collaboration",
]);

export const partnerSchema = z.object({
  name: text(2, 60),
  slug,
  /** Local file under /images/ or a logo uploaded in Sanity. */
  logo: z.union([z.string().startsWith("/images/"), sanityAsset]),
  domain: z.array(partnerDomain).min(1),
  website: z.url(),
  level: text(2, 60),
  /** Certified capabilities shown on the Partners page (TODO until confirmed). */
  capabilities: z.array(text(2, 60)).min(1).max(5),
  /** Shown on hover/focus of the logo on /partners, and in its panel. */
  intro: text(20, 320),
  /** "square" for stacked logos (icon above the name), shown taller so the name stays legible. */
  logoShape: z.enum(["wide", "square"]).optional(),
});
export type Partner = z.infer<typeof partnerSchema>;

/* ---------- Service ---------- */

export const serviceSchema = z.object({
  ...editorial,
  seoDescription,
  slug,
  title: text(3, 60),
  icon: iconName,
  image: imageSlot,
  heroHeadline: text(10, 90),
  summary: text(60, 400),
  /** Problem statement shown beside the 3 stats. */
  problem: z.object({ title: text(10, 90), text: text(80, 700) }),
  /** Image beside "Challenges we solve" (desktop only). */
  detailImage: imageSlot,
  stats: z.array(statSchema).length(3),
  included: z.array(titledText).length(6),
  challenges: z.array(titledText).length(5),
  approach: z.array(titledText).length(5),
  partners: z.array(slug).min(1),
  faqs: z.array(faqSchema).min(4).max(6),
});
export type Service = z.infer<typeof serviceSchema>;

/* ---------- Industry ---------- */

export const industrySchema = z.object({
  ...editorial,
  seoDescription,
  slug,
  name: text(3, 40),
  icon: iconName,
  image: imageSlot,
  /** One line for cards. */
  summary: text(20, 160),
  headline: text(10, 90),
  intro: text(60, 600),
  /** Exactly 4 sector challenges. */
  priorities: z.array(titledText).length(4),
  services: z.array(slug).min(2),
  /** Regulatory/compliance note. Always reviewed by legal before publishing. */
  compliance: z.object({
    title: text(5, 80),
    text: text(60, 700),
    /** Must stay true until a qualified reviewer signs off the wording. */
    needsReview: z.boolean(),
  }),
});
export type Industry = z.infer<typeof industrySchema>;

/* ---------- Products ---------- */

export const productCategorySchema = z.object({
  ...editorial,
  slug,
  name: text(3, 40),
  /** Related service slug (pre-selected in the product quote form). */
  service: slug,
  icon: iconName,
  image: imageSlot,
  summary: text(30, 300),
});
export type ProductCategory = z.infer<typeof productCategorySchema>;

export const productSchema = z.object({
  ...editorial,
  seoDescription,
  slug,
  name: text(3, 80),
  /** Partner slug (src/config/partners.ts). Optional: e.g. cabling with no listed partner. */
  brand: slug.optional(),
  category: slug,
  /** Card / main image. */
  image: imageSlot,
  /** Detail-page gallery (first item is shown first). */
  gallery: z.array(imageSlot).min(2).max(6),
  summary: text(30, 300),
  /** Short badges shown under the product name. */
  keyFeatures: z.array(text(2, 40)).min(3).max(5),
  specs: z
    .array(z.object({ label: text(2, 40), value: text(1, 120) }))
    .min(4)
    .refine(
      (rows) => ["Form factor", "Warranty"].every((l) => rows.some((r) => r.label === l)),
      "specs must include 'Form factor' and 'Warranty' rows",
    ),
  useCases: z.array(text(10, 200)).min(3),
  /** PDF under /public/datasheets (existence checked at build) or a PDF uploaded in Sanity. */
  datasheet: z.union([
    z.string().regex(/^\/datasheets\/[a-z0-9-]+\.pdf$/, "must be /datasheets/<name>.pdf"),
    sanityAsset,
  ]),
});
export type Product = z.infer<typeof productSchema>;

/* ---------- Case study ---------- */

export const caseStudySchema = z.object({
  ...editorial,
  seoDescription,
  slug,
  title: text(10, 90),
  /** Anonymised unless the client approved being named. */
  client: text(3, 80),
  /** Publish date (sorting, RSS, JSON-LD). */
  date: z.iso.date(),
  /**
   * Downloadable PDF: /case-studies/<slug>.pdf in /public (checked at build),
   * or a PDF uploaded in Sanity.
   */
  pdf: z.union([
    z.string().regex(/^\/case-studies\/[a-z0-9-]+\.pdf$/, "must be /case-studies/<slug>.pdf"),
    sanityAsset,
  ]),
  industry: slug,
  services: z.array(slug).min(1),
  image: imageSlot,
  summary: text(40, 300),
  /** Lead stat for cards (usually results[0]). */
  featuredStat: statSchema,
  challenge: z.array(text(40, 800)).min(1),
  solution: z.array(text(40, 800)).min(1),
  vendors: z.array(slug).min(1),
  results: z.array(statSchema).length(4),
  quote: z.object({ text: text(20, 400), name: text(2, 80), role: text(2, 80) }),
});
export type CaseStudy = z.infer<typeof caseStudySchema>;

/* ---------- Post (blog / whitepaper / news), from MDX frontmatter + body ---------- */

export const postType = z.enum(["blog", "whitepaper", "news"]);

export const postFrontmatterSchema = z.object({
  ...editorial,
  seoDescription,
  title: text(10, 110),
  type: postType,
  excerpt: text(40, 300),
  date: z.iso.date(),
  /** TeamMember slug. */
  author: slug,
  tags: z.array(slug).min(1),
  image: imageSlot,
  /** Whitepapers: PDF path, once it exists. */
  downloadUrl: z.union([z.string().startsWith("/"), sanityAsset]).optional(),
});

export const postSchema = postFrontmatterSchema.extend({
  slug,
  /** Raw MDX body (rendered in prompt 13). */
  body: text(200, 50_000),
  readingMinutes: z.number().int().min(1),
});
export type PostType = z.infer<typeof postType>;
export type Post = z.infer<typeof postSchema>;

/* ---------- Team ---------- */

export const teamMemberSchema = z.object({
  ...editorial,
  slug,
  name: text(2, 80),
  role: text(2, 80),
  group: z.enum(["leadership", "team"]),
  bio: text(20, 800),
  image: imageSlot,
  linkedin: z.url().optional(),
});
export type TeamMember = z.infer<typeof teamMemberSchema>;

/* ---------- Job ---------- */

export const jobSchema = z.object({
  ...editorial,
  seoDescription,
  slug,
  title: text(3, 80),
  department: text(2, 40),
  location: text(2, 80),
  type: z.enum(["full-time", "part-time", "contract", "internship"]),
  experience: text(2, 40),
  postedAt: z.iso.date(),
  summary: text(40, 500),
  responsibilities: z.array(text(10, 300)).min(3),
  requirements: z.array(text(10, 300)).min(3),
  niceToHave: z.array(text(10, 300)).optional(),
});
export type Job = z.infer<typeof jobSchema>;

/* ---------- Testimonial ---------- */

export const testimonialSchema = z.object({
  ...editorial,
  id: slug,
  quote: text(30, 500),
  name: text(2, 80),
  role: text(2, 80),
  company: text(2, 80),
  industry: slug.optional(),
});
export type Testimonial = z.infer<typeof testimonialSchema>;
