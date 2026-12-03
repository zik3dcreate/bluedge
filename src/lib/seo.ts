/**
 * SEO helpers: meta descriptions of 140–160 characters and absolute URLs.
 * Pure, so the rules are unit-tested.
 */
import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { seoFillers } from "@/content/seo";
import type { CaseStudy, Industry, Job, Post, Product, Service } from "@/content/schemas";

export const DESCRIPTION_LENGTH = { min: 140, max: 160 } as const;

const tidy = (s: string) => s.replace(/\s+/g, " ").trim();
const sentence = (s: string) => {
  const t = tidy(s);
  return /[.!?…]$/.test(t) ? t : `${t}.`;
};

/**
 * Builds a description from the page's own text plus as few filler sentences
 * as needed (kept in their given order) so it lands between 140 and 160
 * characters, as close to 150 as possible. Text that is already too long is
 * cut at a word boundary with an ellipsis (better: give the item a
 * `seoDescription`).
 */
export function fitDescription(primary: string, fillers: string[] = []): string {
  const { min, max } = DESCRIPTION_LENGTH;
  const base = sentence(primary);
  if (base.length > max) {
    const cut = base.slice(0, max - 1);
    return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:.\s]+$/, "")}…`;
  }
  if (base.length >= min) return base;

  const extra = fillers.map(sentence);
  let best: string | undefined;
  let bestScore = Infinity;
  // Every ordered subset of the fillers (there are only a handful).
  for (let mask = 1; mask < 1 << extra.length; mask++) {
    const parts = extra.filter((_, i) => mask & (1 << i));
    const text = [base, ...parts].join(" ");
    if (text.length < min || text.length > max) continue;
    const score = Math.abs(text.length - 150) + parts.length * 0.5;
    if (score < bestScore) {
      best = text;
      bestScore = score;
    }
  }
  return best ?? base;
}

/** Absolute URL on this site (for JSON-LD, sitemaps and share links). */
export function absoluteUrl(path: string): string {
  return new URL(path, siteConfig.url).toString();
}

/* ---------- Per-type descriptions (an item's seoDescription wins) ---------- */

export const describeService = (s: Service) =>
  s.seoDescription ?? fitDescription(s.summary, seoFillers.service(s.title));

export const describeProduct = (p: Product, ctx: { brand?: string; category: string }) =>
  p.seoDescription ?? fitDescription(`${p.name}: ${p.summary}`, seoFillers.product(ctx));

export const describeIndustry = (i: Industry) =>
  i.seoDescription ?? fitDescription(i.summary, seoFillers.industry(i.name));

export const describePost = (p: Post, typeLabel: string) =>
  p.seoDescription ??
  fitDescription(p.excerpt, seoFillers.post({ typeLabel, minutes: p.readingMinutes }));

export const describeCaseStudy = (c: CaseStudy, industry: string) =>
  c.seoDescription ?? fitDescription(c.summary, seoFillers.caseStudy(industry));

export const describeJob = (j: Job) =>
  j.seoDescription ?? fitDescription(j.summary, seoFillers.job(j));

/* ---------- Page metadata ---------- */

export const OG_IMAGE_SIZE = { width: 1200, height: 630 } as const;

/** The branded Open Graph image for a route (static PNG from src/app/og/[[...path]]/route.tsx). */
export const ogImagePath = (path: string) => (path === "/" ? "/og" : `/og${path}`);

type PageMetaInput = {
  /** Page name; the layout template adds " | Bluedge Systems". */
  title: string;
  description: string;
  /** Route path, e.g. "/services/cybersecurity". Used for the canonical URL and OG image. */
  path: string;
  type?: "website" | "article";
  publishedTime?: string;
  authors?: string[];
  tags?: string[];
  /** Override the full title (homepage). */
  absoluteTitle?: string;
};

/**
 * Complete metadata for a page. Next replaces (doesn't merge) a layout's
 * openGraph/twitter objects, so every page sets all of it here: canonical,
 * Open Graph (site name, en_GB, branded image) and Twitter card.
 */
export function pageMetadata(m: PageMetaInput): Metadata {
  const fullTitle = m.absoluteTitle ?? `${m.title} | ${siteConfig.name}`;
  const image = { url: ogImagePath(m.path), ...OG_IMAGE_SIZE, alt: fullTitle };
  return {
    title: m.absoluteTitle ? { absolute: m.absoluteTitle } : m.title,
    description: m.description,
    alternates: { canonical: m.path },
    openGraph: {
      type: m.type ?? "website",
      siteName: siteConfig.name,
      locale: "en_GB",
      title: fullTitle,
      description: m.description,
      url: m.path,
      images: [image],
      ...(m.type === "article"
        ? { publishedTime: m.publishedTime, authors: m.authors, tags: m.tags }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: m.description,
      images: [image.url],
    },
  };
}
