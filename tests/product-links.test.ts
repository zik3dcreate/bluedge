/**
 * Every product card on /products must link to the matching product page.
 * (Inara's product cards linked to products with different names.)
 *
 * Uses the same helpers as the page (buildProductCards) and the detail
 * route's own generateStaticParams, so a renamed slug, a missing page or a
 * mismatched link fails here.
 */
import { describe, expect, it } from "vitest";
import { generateStaticParams } from "@/app/products/[slug]/page";
import { loadContent } from "@/content/load";
import { buildProductCards, productHref } from "@/lib/products";

const content = loadContent();
const cards = buildProductCards(content.products, content.productCategories, content.partners);

describe("product card links", () => {
  it("renders one card per product", () => {
    expect(cards).toHaveLength(content.products.length);
    expect(new Set(cards.map((c) => c.href)).size).toBe(cards.length);
  });

  it("every card link resolves to a pre-rendered product page", async () => {
    const built = new Set((await generateStaticParams()).map((p) => productHref(p.slug)));
    const unresolved = cards.filter((c) => !built.has(c.href)).map((c) => c.href);
    expect(unresolved).toEqual([]);
  });

  it("every card links to the product with the same name", () => {
    for (const card of cards) {
      const slug = card.href.replace(/^\/products\//, "");
      const product = content.products.find((p) => p.slug === slug);
      expect(product, `${card.href} has no product`).toBeDefined();
      expect(product?.name).toBe(card.name);
    }
  });

  it("every 'Request quote' link targets that product's quote form", () => {
    for (const card of cards) expect(card.quoteHref).toBe(`${card.href}#quote`);
  });
});
