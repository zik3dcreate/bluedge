/* eslint-disable @typescript-eslint/no-explicit-any -- the tests read untyped JSON-LD output. */
/**
 * JSON-LD: every object the site emits is checked against schema.org (each
 * property must exist on its @type, including inherited ones) and against
 * the fields Google needs for the matching rich result. Also: sitemap,
 * robots, legacy redirects, description fitting and page metadata.
 */
import { describe, expect, it } from "vitest";
import robots, { DISALLOWED_PATHS } from "@/app/robots";
import sitemap from "@/app/sitemap";
import { defaultSiteSettings, siteConfig, type SiteSettings } from "@/config/site";
import { loadContent } from "@/content/load";
import { jobPostingJsonLd } from "@/lib/careers";
import { indexableRoutes } from "@/lib/routes";
import { DESCRIPTION_LENGTH, fitDescription, ogImagePath, pageMetadata } from "@/lib/seo";
import {
  breadcrumbJsonLd,
  caseStudyJsonLd,
  faqPageJsonLd,
  organizationJsonLd,
  ORG_ID,
  postJsonLd,
  productJsonLd,
  serviceJsonLd,
} from "@/lib/structured-data";
import { LEGACY_REDIRECTS } from "../next.config";

/* ---------- schema.org vocabulary for the types we use ---------- */

const THING = ["name", "description", "url", "image", "sameAs", "identifier", "alternateName"];
const CREATIVE_WORK = [
  ...THING,
  "headline",
  "author",
  "publisher",
  "datePublished",
  "dateModified",
  "keywords",
  "mainEntityOfPage",
  "about",
  "inLanguage",
  "mainEntity",
];
const ORGANIZATION = [
  ...THING,
  "logo",
  "slogan",
  "contactPoint",
  "address",
  "telephone",
  "email",
  "parentOrganization",
  "areaServed",
];
const SCHEMA: Record<string, string[]> = {
  Organization: ORGANIZATION,
  LocalBusiness: [...ORGANIZATION, "openingHoursSpecification", "hasMap", "priceRange", "geo"],
  WebSite: [...CREATIVE_WORK],
  WebPage: [...CREATIVE_WORK],
  ContactPoint: [...THING, "contactType", "telephone", "email", "areaServed", "availableLanguage"],
  PostalAddress: [
    ...THING,
    "streetAddress",
    "addressLocality",
    "addressRegion",
    "postalCode",
    "addressCountry",
  ],
  OpeningHoursSpecification: [...THING, "dayOfWeek", "opens", "closes"],
  ImageObject: [...THING, "contentUrl", "width", "height"],
  Country: [...THING],
  Service: [...THING, "serviceType", "provider", "areaServed", "brand", "category"],
  Product: [...THING, "brand", "category", "additionalProperty", "offers", "sku"],
  Brand: [...THING, "logo"],
  PropertyValue: [...THING, "value"],
  Article: CREATIVE_WORK,
  BlogPosting: CREATIVE_WORK,
  Person: [...THING],
  FAQPage: CREATIVE_WORK,
  Question: [...THING, "acceptedAnswer"],
  Answer: [...THING, "text"],
  BreadcrumbList: [...THING, "itemListElement"],
  ListItem: [...THING, "position", "item"],
  JobPosting: [
    ...THING,
    "title",
    "datePosted",
    "validThrough",
    "employmentType",
    "hiringOrganization",
    "jobLocation",
    "experienceRequirements",
    "industry",
    "occupationalCategory",
    "baseSalary",
  ],
  Place: [...THING, "address"],
};

/** Every property on every typed object must exist on that schema.org type. */
function schemaErrors(node: unknown, path = "$"): string[] {
  if (Array.isArray(node)) return node.flatMap((n, i) => schemaErrors(n, `${path}[${i}]`));
  if (!node || typeof node !== "object") return [];
  const o = node as Record<string, unknown>;
  const errors: string[] = [];
  const type = o["@type"];
  if (typeof type === "string") {
    const allowed = SCHEMA[type];
    if (!allowed) errors.push(`${path}: unknown @type ${type}`);
    else
      for (const key of Object.keys(o)) {
        if (!key.startsWith("@") && !allowed.includes(key))
          errors.push(`${path}: ${type}.${key} is not a schema.org property`);
      }
  }
  for (const [k, v] of Object.entries(o)) errors.push(...schemaErrors(v, `${path}.${k}`));
  return errors;
}

const isAbsolute = (u: unknown) => typeof u === "string" && /^https?:\/\//.test(u);
const content = loadContent();
const realSettings: SiteSettings = {
  contact: {
    phoneDisplay: "+92 21 1234 5678",
    phoneE164: "+922112345678",
    email: "hello@bluedge.example",
    whatsapp: "923001234567",
    address: {
      line1: "Plot 12, Block 6",
      city: "Karachi",
      country: "Pakistan",
      mapUrl: "https://maps.google.com/?q=bluedge",
    },
    hours: "Mon–Fri, 9:00–18:00",
  },
  social: { linkedin: "https://www.linkedin.com/company/bluedge", x: "https://x.com/TODO" },
};

describe("JSON-LD builders", () => {
  const service = content.services[0]!;
  const product = content.products[0]!;
  const post = content.posts.find((p) => p.type === "blog")!;
  const cs = content.caseStudies[0]!;
  const job = content.jobs[0]!;
  const all = [
    organizationJsonLd(realSettings),
    organizationJsonLd(defaultSiteSettings),
    serviceJsonLd(service, `/services/${service.slug}`, "/images/x.jpg"),
    faqPageJsonLd(service.faqs),
    productJsonLd(product, {
      path: `/products/${product.slug}`,
      images: ["/images/a.jpg", "https://images.unsplash.com/b"],
      category: "Networking",
      brand: "Cisco",
    }),
    postJsonLd(post, `/insights/${post.slug}`, "/images/p.jpg", content.team[0]),
    caseStudyJsonLd(cs, `/case-studies/${cs.slug}`, "/images/c.jpg", "Government"),
    breadcrumbJsonLd([
      { label: "Home", href: "/" },
      { label: "Services", href: "/services" },
      { label: service.title },
    ]),
    jobPostingJsonLd(job, ["Benefit"], "Karachi"),
  ];

  it("only uses types and properties that exist in schema.org", () => {
    expect(all.flatMap((d) => schemaErrors(d))).toEqual([]);
  });

  it("homepage graph: Organization, LocalBusiness and WebSite linked by @id", () => {
    const graph = organizationJsonLd(realSettings)["@graph"] as Record<string, any>[];
    const [org, biz, site] = graph;
    expect(org).toMatchObject({ "@type": "Organization", "@id": ORG_ID, name: siteConfig.name });
    expect(isAbsolute(org!.logo.url)).toBe(true);
    expect(org!.sameAs).toEqual(["https://www.linkedin.com/company/bluedge"]); // TODO URLs dropped
    expect(biz).toMatchObject({
      "@type": "LocalBusiness",
      parentOrganization: { "@id": ORG_ID },
      telephone: "+922112345678",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Plot 12, Block 6",
        addressLocality: "Karachi",
        addressCountry: "PK",
      },
    });
    expect(biz!.openingHoursSpecification[0]).toMatchObject({ opens: "09:00", closes: "18:00" });
    expect(site).toMatchObject({ "@type": "WebSite", publisher: { "@id": ORG_ID } });
  });

  it("never publishes TODO placeholders", () => {
    // The shipped defaults are real now, so test with explicit placeholders.
    const todo = {
      ...defaultSiteSettings,
      contact: {
        ...defaultSiteSettings.contact,
        phoneDisplay: "TODO: +92 XX XXXX XXXX",
        phoneE164: "TODO",
        whatsapp: "TODO",
        email: "TODO@bluedge.example",
        address: { line1: "TODO: street / building", city: "TODO: city", country: "Pakistan" },
        hours: "TODO: Mon–Fri, 9:00–18:00",
      },
    };
    const json = JSON.stringify(organizationJsonLd(todo));
    expect(json).not.toMatch(/TODO/i);
    const biz = (organizationJsonLd(todo)["@graph"] as Record<string, any>[])[1]!;
    expect(biz.telephone).toBeUndefined();
    expect(biz.openingHoursSpecification).toBeUndefined();
  });

  it("Service, Product and Article carry the fields search engines need", () => {
    const s = serviceJsonLd(service, `/services/${service.slug}`, "/images/x.jpg");
    expect(s).toMatchObject({
      "@type": "Service",
      name: service.title,
      provider: { "@id": ORG_ID },
    });
    expect(isAbsolute(s.url) && isAbsolute(s.image)).toBe(true);

    const p = productJsonLd(product, { path: "/products/x", images: ["/images/a.jpg"] }) as Record<
      string,
      any
    >;
    expect(p.image.every(isAbsolute)).toBe(true);
    expect(JSON.stringify(p.additionalProperty)).not.toMatch(/TODO/);

    for (const a of [
      postJsonLd(post, `/insights/${post.slug}`, "/images/p.jpg"),
      caseStudyJsonLd(cs, `/case-studies/${cs.slug}`, "/images/c.jpg", "Government"),
    ] as Record<string, any>[]) {
      expect(a.headline.length).toBeLessThanOrEqual(110);
      expect(a.datePublished).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(a.image.every(isAbsolute)).toBe(true);
      expect(a.publisher.logo.url).toMatch(/^https?:\/\//);
      expect(isAbsolute(a.mainEntityOfPage["@id"])).toBe(true);
    }
    expect(postJsonLd(post, "/x", "/i.jpg")["@type"]).toBe("BlogPosting");
  });

  it("FAQPage answers every question, and breadcrumbs are numbered with absolute URLs", () => {
    const faq = faqPageJsonLd(service.faqs) as Record<string, any>;
    expect(faq.mainEntity).toHaveLength(service.faqs.length);
    for (const q of faq.mainEntity) expect(q.acceptedAnswer.text.length).toBeGreaterThan(20);

    const bc = breadcrumbJsonLd([
      { label: "Home", href: "/" },
      { label: "Products", href: "/products" },
      { label: "Switch" },
    ]) as Record<string, any>;
    expect(bc.itemListElement.map((i: { position: number }) => i.position)).toEqual([1, 2, 3]);
    expect(bc.itemListElement[1].item).toBe(new URL("/products", siteConfig.url).toString());
    expect(bc.itemListElement[2].item).toBeUndefined(); // current page
  });
});

describe("sitemap, robots and redirects", () => {
  it("sitemap lists every indexable route once, as absolute URLs", async () => {
    const map = await sitemap();
    const routes = await indexableRoutes();
    expect(map.map((e) => e.url)).toEqual(
      routes.map((r) => new URL(r.path, siteConfig.url).toString()),
    );
    expect(new Set(map.map((e) => e.url)).size).toBe(map.length);
    const paths = map.map((e) => new URL(e.url).pathname);
    for (const blocked of ["/admin", "/studio", "/styleguide", "/newsletter/confirm"]) {
      expect(paths.some((p) => p.startsWith(blocked))).toBe(false);
    }
    expect(paths).toContain(`/services/${content.services[0]!.slug}`);
    expect(paths).toContain(`/insights/${content.posts[0]!.slug}`);
  });

  it("robots.txt blocks admin, studio and the styleguide and points to the sitemap", () => {
    const r = robots();
    const rule = Array.isArray(r.rules) ? r.rules[0]! : r.rules;
    for (const p of ["/admin", "/studio", "/styleguide"]) expect(rule.disallow).toContain(p);
    expect(DISALLOWED_PATHS).toContain("/api/");
    expect(r.sitemap).toBe(new URL("/sitemap.xml", siteConfig.url).toString());
  });

  it("old site-builder URLs redirect permanently", () => {
    const map = Object.fromEntries(LEGACY_REDIRECTS.map((r) => [r.source, r]));
    expect(map["/blog"]).toMatchObject({ destination: "/insights", permanent: true });
    expect(map["/blog/:slug*"]).toMatchObject({ destination: "/insights/:slug*", permanent: true });
    expect(map["/contacts"]).toMatchObject({ destination: "/contact", permanent: true });
  });
});

describe("description fitting and page metadata", () => {
  const { min, max } = DESCRIPTION_LENGTH;

  it("pads short text with as few filler sentences as needed, in order", () => {
    const d = fitDescription("Stackable switches for campus networks", [
      "Supplied, configured and supported by Bluedge Systems engineers in Pakistan.",
      "Request a quote.",
      "Datasheet inside.",
    ]);
    expect(d.length).toBeGreaterThanOrEqual(min);
    expect(d.length).toBeLessThanOrEqual(max);
    expect(d.startsWith("Stackable switches for campus networks.")).toBe(true);
  });

  it("keeps in-range text as is and cuts over-long text at a word boundary", () => {
    const ok = "x".repeat(70) + " " + "y".repeat(80) + ".";
    expect(fitDescription(ok)).toBe(ok);
    const long = fitDescription("word ".repeat(60));
    expect(long.length).toBeLessThanOrEqual(max);
    expect(long.endsWith("…")).toBe(true);
    expect(long).not.toMatch(/\s…$/);
  });

  it("pageMetadata sets canonical, en_GB Open Graph and a matching Twitter card", () => {
    const m = pageMetadata({
      title: "Cybersecurity",
      description: "d".repeat(150),
      path: "/services/cybersecurity",
    });
    expect(m.alternates?.canonical).toBe("/services/cybersecurity");
    expect(m.openGraph).toMatchObject({
      siteName: siteConfig.name,
      locale: "en_GB",
      title: `Cybersecurity | ${siteConfig.name}`,
      images: [{ url: "/og/services/cybersecurity", width: 1200, height: 630 }],
    });
    expect(m.twitter).toMatchObject({
      card: "summary_large_image",
      images: ["/og/services/cybersecurity"],
    });
    expect(ogImagePath("/")).toBe("/og");
  });
});
