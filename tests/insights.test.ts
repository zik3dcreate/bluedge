/**
 * Insights: every item appears once (Inara listed one item twice), every
 * link resolves to a pre-rendered page, case study PDFs exist, and the RSS
 * feed lists every item.
 */
import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { generateStaticParams as caseStudyParams } from "@/app/case-studies/[slug]/page";
import { generateStaticParams as postParams } from "@/app/insights/[slug]/page";
import { GET as rss } from "@/app/insights/rss.xml/route";
import { loadContent } from "@/content/load";
import { buildInsightItems, caseStudyHref, extractToc, postHref } from "@/lib/insights";

const content = loadContent();
const items = buildInsightItems(content.posts, content.caseStudies);

describe("insights feed", () => {
  it("lists every post and case study exactly once", () => {
    expect(items).toHaveLength(content.posts.length + content.caseStudies.length);
    expect(new Set(items.map((i) => i.key)).size).toBe(items.length);
    expect(new Set(items.map((i) => i.href)).size).toBe(items.length);
  });

  it("drops duplicates instead of listing them twice", () => {
    const doubled = buildInsightItems(
      [...content.posts, ...content.posts],
      [...content.caseStudies, ...content.caseStudies],
    );
    expect(doubled).toHaveLength(items.length);
  });

  it("is sorted newest first", () => {
    const dates = items.map((i) => i.date);
    expect([...dates].sort().reverse()).toEqual(dates);
  });

  it("every item links to a pre-rendered page", async () => {
    const built = new Set([
      ...(await postParams()).map((p) => postHref(p.slug)),
      ...(await caseStudyParams()).map((p) => caseStudyHref(p.slug)),
    ]);
    expect(items.filter((i) => !built.has(i.href)).map((i) => i.href)).toEqual([]);
  });
});

describe("case studies", () => {
  it("each case study links to its own PDF, and the file exists", () => {
    for (const cs of content.caseStudies) {
      expect(cs.pdf).toBe(`/case-studies/${cs.slug}.pdf`);
      expect(existsSync(join(process.cwd(), "public", cs.pdf)), cs.pdf).toBe(true);
    }
  });
});

describe("table of contents", () => {
  it("builds unique heading ids and skips code blocks", () => {
    const toc = extractToc("## Intro\n\n```\n## not a heading\n```\n\n### Detail\n\n## Intro\n");
    expect(toc).toEqual([
      { id: "intro", text: "Intro", level: 2 },
      { id: "detail", text: "Detail", level: 3 },
      { id: "intro-1", text: "Intro", level: 2 },
    ]);
  });
});

describe("RSS feed", () => {
  it("is valid-looking RSS listing every item", async () => {
    const res = await rss();
    const body = await res.text();
    expect(res.headers.get("content-type")).toContain("application/rss+xml");
    expect(body.startsWith('<?xml version="1.0"')).toBe(true);
    expect((body.match(/<item>/g) ?? []).length).toBe(items.length);
    for (const i of items) expect(body).toContain(`${i.href}</link>`);
  });
});
