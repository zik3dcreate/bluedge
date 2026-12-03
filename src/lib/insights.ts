/**
 * Insights helpers: URLs, the unified feed (posts + case studies), related
 * posts, reading time and date formatting. Pure functions (no server-only),
 * shared by the pages, the RSS route and the tests.
 */
import GithubSlugger from "github-slugger";
import type { ImageSlotId } from "@/config/images";
import type { CaseStudy, Industry, Post, PostType } from "@/content/schemas";

export const INSIGHTS_PATH = "/insights";
export const PAGE_SIZE = 9;

/** The ONLY places insight URLs are built. */
export const postHref = (slug: string) => `${INSIGHTS_PATH}/${slug}`;
export const caseStudyHref = (slug: string) => `/case-studies/${slug}`;
export const insightsCategoryHref = (category: InsightCategory) =>
  `${INSIGHTS_PATH}?category=${category}`;

export type InsightCategory = PostType | "case-study";

export const CATEGORY_LABELS: Record<InsightCategory, string> = {
  blog: "Blog",
  "case-study": "Case Study",
  whitepaper: "Whitepaper",
  news: "News",
};

export type InsightItem = {
  /** Unique across the feed: `${category}:${slug}`. */
  key: string;
  category: InsightCategory;
  categoryLabel: string;
  slug: string;
  href: string;
  title: string;
  excerpt: string;
  image: ImageSlotId;
  /** ISO date (YYYY-MM-DD). */
  date: string;
  readingMinutes: number;
};

const WORDS_PER_MINUTE = 200;
export const readingMinutes = (text: string) =>
  Math.max(1, Math.ceil(text.split(/\s+/).filter(Boolean).length / WORDS_PER_MINUTE));

export function caseStudyReadingMinutes(cs: CaseStudy) {
  return readingMinutes([cs.summary, ...cs.challenge, ...cs.solution, cs.quote.text].join(" "));
}

/**
 * One list of everything on /insights, newest first. Each item appears once
 * (keyed by category + slug); duplicates are dropped, not shown twice.
 */
export function buildInsightItems(posts: Post[], caseStudies: CaseStudy[]): InsightItem[] {
  const items: InsightItem[] = [
    ...posts.map((p) => ({
      key: `${p.type}:${p.slug}`,
      category: p.type,
      categoryLabel: CATEGORY_LABELS[p.type],
      slug: p.slug,
      href: postHref(p.slug),
      title: p.title,
      excerpt: p.excerpt,
      image: p.image,
      date: p.date,
      readingMinutes: p.readingMinutes,
    })),
    ...caseStudies.map((cs) => ({
      key: `case-study:${cs.slug}`,
      category: "case-study" as const,
      categoryLabel: CATEGORY_LABELS["case-study"],
      slug: cs.slug,
      href: caseStudyHref(cs.slug),
      title: cs.title,
      excerpt: cs.summary,
      image: cs.image,
      date: cs.date,
      readingMinutes: caseStudyReadingMinutes(cs),
    })),
  ];
  const seen = new Set<string>();
  return items
    .filter((i) => (seen.has(i.key) ? false : (seen.add(i.key), true)))
    .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
}

/** Related posts: shared tags first, then same type, newest first. */
export function relatedPosts(post: Post, all: Post[], limit = 3): Post[] {
  return all
    .filter((p) => p.slug !== post.slug)
    .map((p) => ({
      p,
      score:
        p.tags.filter((t) => post.tags.includes(t)).length * 2 + (p.type === post.type ? 1 : 0),
    }))
    .sort((a, b) => b.score - a.score || b.p.date.localeCompare(a.p.date))
    .slice(0, limit)
    .map((x) => x.p);
}

/** "18 Nov 2026" (UTC, so server and client agree). */
export function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export type TocItem = { id: string; text: string; level: 2 | 3 };

/**
 * Table of contents from MDX source. Uses github-slugger, the same slugger
 * rehype-slug uses, so ids match the rendered headings.
 */
export function extractToc(mdx: string): TocItem[] {
  const slugger = new GithubSlugger();
  const toc: TocItem[] = [];
  let inCode = false;
  for (const line of mdx.split("\n")) {
    if (line.trim().startsWith("```")) inCode = !inCode;
    if (inCode) continue;
    const m = line.match(/^(##|###)\s+(.+?)\s*$/);
    if (!m) continue;
    const text = m[2]!.replace(/[*_`]/g, "");
    toc.push({ id: slugger.slug(text), text, level: m[1] === "##" ? 2 : 3 });
  }
  return toc;
}

export const industryNameFor = (industries: Industry[], slug: string) =>
  industries.find((i) => i.slug === slug)?.name ?? slug;
