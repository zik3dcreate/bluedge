/**
 * schema.org JSON-LD builders: one place for every type the site emits, so
 * they're consistent and unit-tested (tests/structured-data.test.ts).
 *
 * - URLs and images are absolute.
 * - Contact fields still holding a "TODO" placeholder are left out rather
 *   than published to search engines.
 * - Entities link by @id: pages point at the one Organization defined on the homepage.
 */
import { LOGO } from "@/components/layout/logo";
import { siteConfig, type SiteSettings } from "@/config/site";
import type { CaseStudy, FAQ, Post, Product, Service, TeamMember } from "@/content/schemas";
import { absoluteUrl } from "@/lib/seo";

const CONTEXT = "https://schema.org";
export const ORG_ID = absoluteUrl("/#organization");
export const LOCAL_BUSINESS_ID = absoluteUrl("/#localbusiness");
export const WEBSITE_ID = absoluteUrl("/#website");

type JsonLdObject = Record<string, unknown>;

/** The value, or undefined while it's still a placeholder. */
export const real = (v: string | undefined | null): string | undefined =>
  v && !/TODO/i.test(v) ? v : undefined;

/** Drops undefined fields so the JSON stays clean. */
function clean<T extends JsonLdObject>(o: T): T {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as T;
}

const logo = () => ({ "@type": "ImageObject", url: absoluteUrl(LOGO.color) });
const orgRef = { "@id": ORG_ID };

/* ---------- Homepage: Organization + LocalBusiness + WebSite ---------- */

export function organizationJsonLd(settings: SiteSettings): JsonLdObject {
  const { contact, social } = settings;
  const sameAs = Object.values(social).filter((u): u is string => Boolean(real(u)));
  const telephone = real(contact.phoneE164);
  const email = real(contact.email);
  const address = clean({
    "@type": "PostalAddress",
    streetAddress: real([contact.address.line1, contact.address.line2].filter(Boolean).join(", ")),
    addressLocality: real(contact.address.city),
    addressCountry: "PK",
  });
  const hours = real(contact.hours) ? siteConfig.openingHours : undefined;

  return {
    "@context": CONTEXT,
    "@graph": [
      clean({
        "@type": "Organization",
        "@id": ORG_ID,
        name: siteConfig.name,
        url: absoluteUrl("/"),
        logo: logo(),
        description: siteConfig.description,
        slogan: siteConfig.brandLine,
        sameAs: sameAs.length ? sameAs : undefined,
        contactPoint:
          telephone || email
            ? clean({
                "@type": "ContactPoint",
                contactType: "customer service",
                telephone,
                email,
                areaServed: "PK",
                availableLanguage: ["English", "Urdu"],
              })
            : undefined,
      }),
      clean({
        "@type": "LocalBusiness",
        "@id": LOCAL_BUSINESS_ID,
        name: siteConfig.name,
        url: absoluteUrl("/"),
        image: absoluteUrl(LOGO.color),
        logo: logo(),
        description: siteConfig.description,
        parentOrganization: orgRef,
        telephone,
        email,
        address,
        hasMap: real(contact.address.mapUrl),
        openingHoursSpecification: hours?.map((h) => ({
          "@type": "OpeningHoursSpecification",
          dayOfWeek: h.days,
          opens: h.opens,
          closes: h.closes,
        })),
        areaServed: { "@type": "Country", name: "Pakistan" },
        sameAs: sameAs.length ? sameAs : undefined,
      }),
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: absoluteUrl("/"),
        name: siteConfig.name,
        inLanguage: "en-GB",
        publisher: orgRef,
      },
    ],
  };
}

/* ---------- Pages ---------- */

export function serviceJsonLd(s: Service, path: string, image: string): JsonLdObject {
  return {
    "@context": CONTEXT,
    "@type": "Service",
    name: s.title,
    serviceType: s.title,
    description: s.summary,
    url: absoluteUrl(path),
    image: absoluteUrl(image),
    provider: orgRef,
    areaServed: { "@type": "Country", name: "Pakistan" },
  };
}

export function productJsonLd(
  p: Product,
  ctx: { path: string; images: string[]; category?: string; brand?: string },
): JsonLdObject {
  return clean({
    "@context": CONTEXT,
    "@type": "Product",
    name: p.name,
    description: p.summary,
    url: absoluteUrl(ctx.path),
    image: ctx.images.map(absoluteUrl),
    category: ctx.category,
    brand: ctx.brand ? { "@type": "Brand", name: ctx.brand } : undefined,
    additionalProperty: p.specs
      .filter((s) => !/TODO/i.test(s.value))
      .map((s) => ({ "@type": "PropertyValue", name: s.label, value: s.value })),
  });
}

/** Blog posts are BlogPosting; whitepapers, news and case studies are Article. */
export function articleJsonLd(a: {
  type: "BlogPosting" | "Article";
  headline: string;
  description: string;
  path: string;
  image: string;
  date: string;
  author?: Pick<TeamMember, "name" | "group">;
  keywords?: string[];
  about?: string;
}): JsonLdObject {
  return clean({
    "@context": CONTEXT,
    "@type": a.type,
    headline: a.headline,
    description: a.description,
    image: [absoluteUrl(a.image)],
    datePublished: a.date,
    dateModified: a.date,
    author: a.author
      ? { "@type": a.author.group === "team" ? "Organization" : "Person", name: a.author.name }
      : orgRef,
    publisher: { "@type": "Organization", "@id": ORG_ID, name: siteConfig.name, logo: logo() },
    mainEntityOfPage: { "@type": "WebPage", "@id": absoluteUrl(a.path) },
    keywords: a.keywords?.length ? a.keywords.join(", ") : undefined,
    about: a.about,
    inLanguage: "en-GB",
  });
}

export const postJsonLd = (p: Post, path: string, image: string, author?: TeamMember) =>
  articleJsonLd({
    type: p.type === "blog" ? "BlogPosting" : "Article",
    headline: p.title,
    description: p.excerpt,
    path,
    image,
    date: p.date,
    author,
    keywords: p.tags,
  });

export const caseStudyJsonLd = (c: CaseStudy, path: string, image: string, industry: string) =>
  articleJsonLd({
    type: "Article",
    headline: c.title,
    description: c.summary,
    path,
    image,
    date: c.date,
    about: industry,
  });

export function faqPageJsonLd(faqs: Pick<FAQ, "question" | "answer">[]): JsonLdObject {
  return {
    "@context": CONTEXT,
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}

/** Trail from <Breadcrumbs>. The last item (current page) may omit its URL. */
export function breadcrumbJsonLd(items: { label: string; href?: string }[]): JsonLdObject {
  return {
    "@context": CONTEXT,
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) =>
      clean({
        "@type": "ListItem",
        position: i + 1,
        name: item.label,
        item: item.href ? absoluteUrl(item.href) : undefined,
      }),
    ),
  };
}
