/**
 * Turns site content into the assistant's knowledge base. Leaves out anything
 * that is still a placeholder (TODO values, invented case studies,
 * testimonials, statistics, certifications and team members), so the assistant
 * never states it as fact.
 */
export type KnowledgePage = { title: string; url: string; content: string };

/** Keys holding identifiers, assets or interface text rather than page copy. */
const SKIP_KEY =
  /^(slug|id|href|url|icon|image|images|slot|\w*Image|\w*Slot|draft|todo|needsReview|reviewed|website|logo|logoShape|officialLogo|kind|type|category|services|partners|products|industries|author|date|postedAt|pdf|datasheet|download|gallery|aria\w*|\w*Label|labels|form|errors?|\w*Error|placeholder|\w*Note|certifications?|leadership|timeline|stats)$/;

const PLACEHOLDER = /TODO|20XX|lorem ipsum|placeholder:|\bbluedge\.example/i;

export function textOf(value: unknown): string[] {
  if (typeof value === "string") {
    const text = value.replace(/\[Placeholder\]\s*/gi, "").trim();
    return text && !PLACEHOLDER.test(text) && !/^(\/|https?:)/.test(text) ? [text] : [];
  }
  if (Array.isArray(value)) return value.flatMap(textOf);
  if (value && typeof value === "object")
    return Object.entries(value).flatMap(([key, v]) => (SKIP_KEY.test(key) ? [] : textOf(v)));
  return [];
}

export function page(title: string, url: string, ...parts: unknown[]): KnowledgePage {
  return { title, url, content: [...new Set(parts.flatMap(textOf))].join("\n") };
}
