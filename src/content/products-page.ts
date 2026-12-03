/** Copy for /products and /products/[slug] (product data lives in data/products.ts). */

export const productsHub = {
  meta: {
    title: "Products",
    description:
      "Networking, compute, storage, security, cabling and collaboration products from leading vendors, selected, deployed and supported by Bluedge engineers.",
  },
  breadcrumb: "Products",
  eyebrow: "Products",
  titleBefore: "Infrastructure you can",
  titleHighlight: "depend",
  titleAfter: "on",
  lead: "Enterprise hardware and software from the vendors we know best, chosen for your requirements and backed by our own engineers from delivery to support.",
  heroImage: "products-hero" as const,
  /** Visually hidden H2 above the catalogue grid (keeps the heading order H1 → H2 → H3). */
  catalogueHeading: "Product catalogue",
  filters: {
    label: "Filter products",
    categoryLabel: "Category",
    categoryAll: "All",
    brandLabel: "Brand",
    brandAll: "All brands",
    searchLabel: "Search products",
    searchPlaceholder: "Search by name, brand or feature",
    openSheet: "Filters",
    sheetTitle: "Filter products",
    /** {n} is replaced with the number of matching products. */
    applyTemplate: "Show results ({n})",
    clear: "Clear filters",
  },
  resultsAll: "Showing all {total} products",
  resultsSome: "Showing {shown} of {total} products",
  empty: {
    title: "No products match these filters",
    text: "Try another category or brand, or clear the filters. Can't find what you need? We source from many more vendors.",
  },
  why: {
    eyebrow: "Why buy through Bluedge",
    titleBefore: "More than a",
    titleHighlight: "reseller",
    lead: "Every product we supply is chosen, installed and supported by the same engineers.",
    items: [
      {
        title: "Engineering-led selection",
        text: "Engineers, not sales targets, recommend the product. We size it against your real workload and requirements.",
      },
      {
        title: "Multi-vendor expertise",
        text: "Certified across leading vendors, so you get an honest comparison and a design that fits your existing estate.",
      },
      {
        title: "Deployment and support",
        text: "We install, configure, document and support what we sell, with one team to call when something needs attention.",
      },
    ],
  },
};

export const productTemplate = {
  galleryLabel: (name: string) => `${name} images`,
  showImage: (n: number, total: number) => `Show image ${n} of ${total}`,
  keyFeaturesLabel: "Key features",
  quoteCta: "Request a quote",
  datasheetCta: "Download datasheet",
  datasheetNote: "Placeholder PDF until the vendor datasheet is added.",
  specsTitle: "Specifications",
  specsNote:
    "Indicative family-level values. Exact figures depend on the model; we confirm them in your quote.",
  specsCaption: (name: string) => `${name} specifications`,
  specLabel: "Specification",
  specValue: "Value",
  useCasesTitle: "Use cases",
  relatedTitleBefore: "Related",
  relatedTitleHighlight: "products",
  quoteEyebrow: "Request a quote",
  quoteTitleBefore: "Get a",
  quoteTitleHighlight: "quote",
  quoteLead: (name: string) =>
    `Tell us about your requirements for the ${name}. An engineer will reply with options and pricing within one business day.`,
  quoteMessage: (name: string) => `I'd like a quote for the ${name}.`,
  ogAlt: (name: string) => `${name}, supplied by Bluedge Systems`,
};
