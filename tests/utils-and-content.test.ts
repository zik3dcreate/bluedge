/**
 * Shared utilities (class merging, contrast maths, URL helpers, dates,
 * reading time, table of contents, related items) and content validation:
 * the build-time checks must catch broken references, duplicate slugs and
 * the structural rules, not just pass on today's content.
 */
import { describe, expect, it } from "vitest";
import { colors } from "@/config/tokens";
import { contactLinksFor, formatAddress, siteConfig } from "@/config/site";
import { readLocalContent, validateContent, type RawContent } from "@/content/load";
import { contrastRatio, wcagLevel } from "@/lib/contrast";
import {
  caseStudyHref,
  extractToc,
  formatDate,
  insightsCategoryHref,
  postHref,
  readingMinutes,
  relatedPosts,
} from "@/lib/insights";
import { productHref, productQuoteHref, relatedProducts } from "@/lib/products";
import { cn } from "@/lib/utils";

describe("cn (tailwind-merge with our tokens)", () => {
  it("keeps custom font sizes alongside colours", () => {
    // Without the custom config tailwind-merge treats text-h2 as a colour and drops it.
    expect(cn("text-h2", "text-white")).toBe("text-h2 text-white");
    expect(cn("text-display text-navy-700")).toBe("text-display text-navy-700");
  });
  it("resolves conflicts within the same group, last one wins", () => {
    expect(cn("text-h2", "text-h3")).toBe("text-h3");
    expect(cn("rounded-card", "rounded-button")).toBe("rounded-button");
    expect(cn("px-4", false, undefined, "px-6")).toBe("px-6");
  });
});

describe("contrast (WCAG)", () => {
  it("matches the documented brand pairs", () => {
    expect(contrastRatio(colors.white, colors["navy-700"])).toBeGreaterThan(7);
    expect(wcagLevel(contrastRatio(colors["brand-600"], colors.white))).toBe("AA");
    // accent-400 on white fails even for large text (CLAUDE.md).
    expect(wcagLevel(contrastRatio(colors["accent-400"], colors.white))).toBe("Fail");
    // Navy-900 text on an accent-400 CTA passes AAA.
    expect(wcagLevel(contrastRatio(colors["navy-900"], colors["accent-400"]))).toBe("AAA");
  });
  it("is symmetric and 1:1 for identical colours", () => {
    expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 0);
    expect(contrastRatio("#1674AF", "#FFFFFF")).toBeCloseTo(contrastRatio("#FFFFFF", "#1674AF"), 5);
    expect(contrastRatio("#123456", "#123456")).toBe(1);
  });
});

describe("URL helpers", () => {
  it("build every content URL in one place", () => {
    expect(productHref("cisco-catalyst-9300")).toBe("/products/cisco-catalyst-9300");
    expect(productQuoteHref("cisco-catalyst-9300")).toBe("/products/cisco-catalyst-9300#quote");
    expect(postHref("x")).toBe("/insights/x");
    expect(caseStudyHref("x")).toBe("/case-studies/x");
    expect(insightsCategoryHref("case-study")).toBe("/insights?category=case-study");
  });
  it("contact links and address come from the given contact details", () => {
    const contact = {
      ...siteConfig.contact,
      phoneE164: "+922112345678",
      email: "a@b.co",
      whatsapp: "923001234567",
    };
    expect(contactLinksFor(contact)).toEqual({
      tel: "tel:+922112345678",
      mailto: "mailto:a@b.co",
      whatsapp: "https://wa.me/923001234567",
    });
    expect(
      formatAddress({
        ...contact,
        address: { line1: "Plot 1", city: "Karachi", country: "Pakistan" },
      }),
    ).toBe("Plot 1, Karachi, Pakistan");
  });
});

describe("insights helpers", () => {
  it("formats dates in British style and estimates reading time", () => {
    expect(formatDate("2026-12-03")).toMatch(/3 Dec(ember)? 2026/);
    expect(readingMinutes("word ".repeat(400))).toBe(2);
    expect(readingMinutes("short")).toBe(1);
  });
  it("builds the table of contents from ## and ### headings with matching ids", () => {
    const toc = extractToc(
      "Intro\n\n## Why backups fail\n\ntext\n\n### Test restores\n\n## Why backups fail\n",
    );
    expect(toc).toEqual([
      { id: "why-backups-fail", text: "Why backups fail", level: 2 },
      { id: "test-restores", text: "Test restores", level: 3 },
      { id: "why-backups-fail-1", text: "Why backups fail", level: 2 },
    ]);
  });
  it("related items never include the item itself", () => {
    const content = validateContent().content;
    const post = content.posts[0]!;
    expect(relatedPosts(post, content.posts).map((p) => p.slug)).not.toContain(post.slug);
    const product = content.products[0]!;
    const related = relatedProducts(product, content.products);
    expect(related.map((p) => p.slug)).not.toContain(product.slug);
    expect(related.length).toBeLessThanOrEqual(3);
  });
});

describe("content validation", () => {
  /** A deep copy of the local content to break on purpose. */
  const raw = (): RawContent => structuredClone(readLocalContent());
  const issuesFor = (mutate: (r: Record<string, Record<string, unknown>[]>) => void) => {
    const r = raw() as unknown as Record<string, Record<string, unknown>[]>;
    mutate(r);
    return validateContent(r as unknown as RawContent).issues;
  };

  it("today's content is valid", () => {
    expect(validateContent().issues).toEqual([]);
  });

  it("catches broken references", () => {
    expect(
      issuesFor((r) => ((r.products![0]! as { category: string }).category = "teleporters")),
    ).toEqual(
      expect.arrayContaining([
        expect.stringMatching(/products\[.+\]\.category: unknown product category "teleporters"/),
      ]),
    );
    expect(
      issuesFor((r) => ((r.services![0]! as { partners: string[] }).partners = ["acme-made-up"])),
    ).toEqual(expect.arrayContaining([expect.stringMatching(/unknown partner "acme-made-up"/)]));
    expect(issuesFor((r) => ((r.posts![0]! as { author: string }).author = "nobody"))).toEqual(
      expect.arrayContaining([expect.stringMatching(/unknown team member "nobody"/)]),
    );
  });

  it("catches duplicate slugs and schema violations", () => {
    expect(issuesFor((r) => r.jobs!.push({ ...r.jobs![0]! }))).toEqual(
      expect.arrayContaining([expect.stringMatching(/jobs: duplicate slug\/id/)]),
    );
    expect(
      issuesFor((r) => ((r.faqs![0]! as { question: string }).question = "No question mark here")),
    ).toEqual(expect.arrayContaining([expect.stringMatching(/question must end with '\?'/)]));
    expect(issuesFor((r) => ((r.services![0]! as { stats: unknown[] }).stats = []))).toEqual(
      expect.arrayContaining([expect.stringMatching(/services\[.+\]\.stats/)]),
    );
  });

  it("enforces the structural rules (3+ products per category, nav services match content)", () => {
    const issues = issuesFor((r) => {
      const cat = (r.productCategories![0]! as { slug: string }).slug;
      r.products = r.products!.filter((p) => (p as { category: string }).category !== cat);
    });
    expect(issues).toEqual(
      expect.arrayContaining([expect.stringMatching(/has 0 products \(needs at least 3\)/)]),
    );
    expect(issuesFor((r) => r.services!.pop())).toEqual(
      expect.arrayContaining([expect.stringMatching(/navigation: navServices without content/)]),
    );
  });

  it("checks that local datasheets exist, but not uploaded (CDN) files", () => {
    const missing = issuesFor(
      (r) =>
        ((r.products![0]! as { datasheet: string }).datasheet = "/datasheets/missing-file.pdf"),
    );
    expect(missing).toEqual(
      expect.arrayContaining([expect.stringMatching(/datasheet: file not found/)]),
    );
    const cdn = issuesFor(
      (r) =>
        ((r.products![0]! as { datasheet: string }).datasheet =
          "https://cdn.sanity.io/files/x/production/abc.pdf"),
    );
    expect(cdn.filter((i) => i.includes("datasheet"))).toEqual([]);
  });
});
