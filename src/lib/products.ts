/**
 * Product view-model helpers. Pure functions (no server-only), shared by the
 * /products pages and their tests, so the link a card renders is exactly
 * the link the test checks.
 */
import type { ImageSlotId } from "@/config/images";
import type { Partner, Product, ProductCategory } from "@/content/schemas";

export const PRODUCTS_PATH = "/products";

/** The ONLY place a product URL is built. */
export const productHref = (slug: string) => `${PRODUCTS_PATH}/${slug}`;
export const productQuoteHref = (slug: string) => `${productHref(slug)}#quote`;

export type ProductCardData = {
  slug: string;
  href: string;
  quoteHref: string;
  name: string;
  summary: string;
  image: ImageSlotId;
  category: string;
  categoryName: string;
  brand?: string;
  brandName?: string;
  /** Lower-case text the search box matches against. */
  searchText: string;
};

export function buildProductCards(
  products: Product[],
  categories: ProductCategory[],
  partners: Partner[],
): ProductCardData[] {
  return products.map((p) => {
    const category = categories.find((c) => c.slug === p.category);
    const brand = p.brand ? partners.find((b) => b.slug === p.brand) : undefined;
    return {
      slug: p.slug,
      href: productHref(p.slug),
      quoteHref: productQuoteHref(p.slug),
      name: p.name,
      summary: p.summary,
      image: p.image,
      category: p.category,
      categoryName: category?.name ?? p.category,
      brand: brand?.slug,
      brandName: brand?.name,
      searchText: [p.name, p.summary, brand?.name, category?.name, ...p.keyFeatures]
        .filter(Boolean)
        .join(" ")
        .toLowerCase(),
    };
  });
}

/** Up to `limit` related products: same category first, then same brand. */
export function relatedProducts(product: Product, all: Product[], limit = 3): Product[] {
  const others = all.filter((p) => p.slug !== product.slug);
  const sameCategory = others.filter((p) => p.category === product.category);
  const sameBrand = others.filter(
    (p) => p.brand && p.brand === product.brand && p.category !== product.category,
  );
  return [...sameCategory, ...sameBrand].slice(0, limit);
}
