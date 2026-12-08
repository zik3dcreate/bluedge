/**
 * Content API: the ONLY way pages and sections read site content.
 *
 * Source: Sanity when NEXT_PUBLIC_SANITY_PROJECT_ID and _DATASET are set,
 * otherwise the local files (src/content/data, src/content/posts,
 * src/config/partners.ts), so the site always builds locally. Function
 * signatures don't depend on the source, and results always match the zod
 * schemas in src/content/schemas.ts.
 *
 * Caching (Sanity): one GROQ query per request, deduplicated with React
 * `cache()` and stored in Next's data cache under the "sanity" tag. Pages
 * stay static (ISR); /api/revalidate calls revalidateTag("sanity") when an
 * editor publishes. In Draft Mode the query bypasses the cache and reads drafts.
 *
 * Drafts: items marked `draft: true` are shown by default (the site is
 * pre-launch). Set CONTENT_HIDE_DRAFTS=true to hide them.
 */
import "server-only";
import { draftMode } from "next/headers";
import { cache } from "react";
import { images, type ImageSlot, type ImageSlotId } from "@/config/images";
import { defaultSiteSettings, type SiteSettings } from "@/config/site";
import { loadContent, validateContent, type SiteContent } from "@/content/load";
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
import { previewClient, sanityClient } from "@/sanity/client";
import {
  toImageOverrides,
  toRawContent,
  toSiteSettings,
  type ImageOverrides,
  type SiteQueryResult,
} from "@/sanity/content";
import { sanityConfigured } from "@/sanity/env";
import { SITE_QUERY } from "@/sanity/queries";

/** Cache tag for everything fetched from Sanity (revalidated by /api/revalidate). */
export const SANITY_TAG = "sanity";

/**
 * Part of the Sanity request, so bumping it makes every deployment fetch fresh
 * content instead of reusing Vercel's Data Cache (which survives redeploys).
 * Only needed while the /api/revalidate webhook isn't set up.
 */
const SANITY_CACHE_VERSION = 2;
/** Safety net: refetch at least daily even if a webhook is missed. */
const REVALIDATE_SECONDS = 60 * 60 * 24;

type Loaded = { content: SiteContent; imageOverrides: ImageOverrides; settings: SiteSettings };

let localCache: Loaded | undefined;

/** Local files, validated once per server process. Throws on invalid content. */
function fromLocal(): Loaded {
  localCache ??= { content: loadContent(), imageOverrides: {}, settings: defaultSiteSettings };
  return localCache;
}

/** Draft Mode is request-scoped; outside a request (e.g. generateStaticParams) it's off. */
async function isDraftMode(): Promise<boolean> {
  try {
    return (await draftMode()).isEnabled;
  } catch {
    return false;
  }
}

/**
 * Sanity content for this request. Invalid items are left out and logged
 * rather than taking the site down; fetch errors throw, so ISR keeps serving
 * the last good page.
 */
const fromSanity = cache(async (draft: boolean): Promise<Loaded> => {
  const result = draft
    ? await previewClient().fetch<SiteQueryResult>(SITE_QUERY, {}, { cache: "no-store" })
    : await sanityClient!.fetch<SiteQueryResult>(
        SITE_QUERY,
        { cacheVersion: SANITY_CACHE_VERSION },
        { next: { tags: [SANITY_TAG], revalidate: REVALIDATE_SECONDS } },
      );
  const { content, issues } = validateContent(toRawContent(result), { checkFiles: false });
  if (issues.length) {
    console.warn(
      `[content] Sanity content has ${issues.length} issue(s):\n  - ${issues.join("\n  - ")}`,
    );
  }
  return {
    content,
    imageOverrides: toImageOverrides(result.imageSlots),
    settings: toSiteSettings(result.settings),
  };
});

async function load(): Promise<Loaded> {
  return sanityConfigured ? fromSanity(await isDraftMode()) : fromLocal();
}

async function content(): Promise<SiteContent> {
  return (await load()).content;
}

/* Site settings (contact details, social links) */
export async function getSiteSettings(): Promise<SiteSettings> {
  return (await load()).settings;
}

/* Image slots: the manifest, with photos replaced in Sanity applied on top */
export async function getImageSlot(id: ImageSlotId): Promise<ImageSlot> {
  return (await load()).imageOverrides[id] ?? images[id];
}
export async function getImageSlots(): Promise<Record<ImageSlotId, ImageSlot>> {
  const { imageOverrides } = await load();
  return { ...images, ...imageOverrides };
}

const hideDrafts = () => process.env.CONTENT_HIDE_DRAFTS === "true";

function visible<T extends { draft?: boolean }>(items: T[]): T[] {
  return hideDrafts() ? items.filter((i) => !i.draft) : items;
}

const find = <T extends { slug: string }>(items: T[], slug: string) =>
  items.find((i) => i.slug === slug);

/* Services */
export async function getServices(): Promise<Service[]> {
  return visible((await content()).services);
}
export async function getServiceBySlug(slug: string): Promise<Service | undefined> {
  return find(await getServices(), slug);
}

/* Industries */
export async function getIndustries(): Promise<Industry[]> {
  return visible((await content()).industries);
}
export async function getIndustryBySlug(slug: string): Promise<Industry | undefined> {
  return find(await getIndustries(), slug);
}

/* Products */
export async function getProductCategories(): Promise<ProductCategory[]> {
  return visible((await content()).productCategories);
}
export async function getProductCategoryBySlug(slug: string): Promise<ProductCategory | undefined> {
  return find(await getProductCategories(), slug);
}
export async function getProducts(): Promise<Product[]> {
  return visible((await content()).products);
}
export async function getProductsByCategory(category: string): Promise<Product[]> {
  return (await getProducts()).filter((p) => p.category === category);
}
export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  return find(await getProducts(), slug);
}

/* Partners */
export async function getPartners(): Promise<Partner[]> {
  return (await content()).partners;
}
export async function getPartnerBySlug(slug: string): Promise<Partner | undefined> {
  return find((await content()).partners, slug);
}
export async function getPartnersBySlugs(slugs: string[]): Promise<Partner[]> {
  const all = (await content()).partners;
  return slugs.map((s) => find(all, s)).filter((p): p is Partner => Boolean(p));
}

/* Case studies */
export async function getCaseStudies(): Promise<CaseStudy[]> {
  return visible((await content()).caseStudies);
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
  const posts = visible((await content()).posts);
  return type ? posts.filter((p) => p.type === type) : posts;
}
export async function getPostBySlug(slug: string): Promise<Post | undefined> {
  return find(await getPosts(), slug);
}

/* People */
export async function getTeam(group?: TeamMember["group"]): Promise<TeamMember[]> {
  const team = visible((await content()).team);
  return group ? team.filter((m) => m.group === group) : team;
}
export async function getTeamMemberBySlug(slug: string): Promise<TeamMember | undefined> {
  return find((await content()).team, slug);
}
export async function getJobs(): Promise<Job[]> {
  return visible((await content()).jobs);
}
export async function getJobBySlug(slug: string): Promise<Job | undefined> {
  return find(await getJobs(), slug);
}
export async function getTestimonials(): Promise<Testimonial[]> {
  return visible((await content()).testimonials);
}
export async function getFaqs(): Promise<FAQ[]> {
  return (await content()).faqs;
}
