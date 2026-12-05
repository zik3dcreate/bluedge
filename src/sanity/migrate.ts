/**
 * Builds Sanity documents from the local content (one-off migration, see
 * scripts/migrate-to-sanity.ts). Pure: asset IDs are passed in, so this is
 * unit-tested without a Sanity project.
 *
 * Document IDs are deterministic (`<type>-<slug>`), so re-running the script
 * replaces the same documents instead of duplicating them. IDs never contain
 * a dot: dotted IDs are private in Sanity and wouldn't be publicly readable.
 */
import type { ImageSlot, ImageSlotId } from "@/config/images";
import type { SiteSettings } from "@/config/site";
import type { SiteContent } from "@/content/load";

export type SanityDoc = { _id: string; _type: string } & Record<string, unknown>;

/** Uploaded asset IDs, keyed by the local/remote source path. */
export type AssetIds = Record<string, string>;

const id = (type: string, key: string) => `${type}-${key}`;
const ref = (type: string, key: string) => ({ _type: "reference", _ref: id(type, key) });
const refs = (type: string, keys: string[]) => keys.map((k) => ({ ...ref(type, k), _key: k }));
const slug = (current: string) => ({ _type: "slug", current });
const keyed = <T extends object>(items: T[], prefix: string) =>
  items.map((item, i) => ({ ...item, _key: `${prefix}${i}` }));
const slotRef = (slot: string) => ref("imageSlot", slot);
const editorial = (x: { draft: boolean; todo?: string[]; seoDescription?: string }) => ({
  draft: x.draft,
  ...(x.todo?.length ? { todo: x.todo } : {}),
  ...(x.seoDescription ? { seoDescription: x.seoDescription } : {}),
});

/** "30% 40%" → hotspot centred there (crop sizes come from the slot definition). */
export function focalToHotspot(focal: string) {
  const [x, y] = focal.split(/\s+/).map((v) => Number.parseFloat(v) / 100);
  const clamp = (v: number | undefined) =>
    Number.isFinite(v) ? Math.min(1, Math.max(0, v!)) : 0.5;
  return { _type: "sanity.imageHotspot", x: clamp(x), y: clamp(y), width: 0.5, height: 0.5 };
}

const image = (assetId: string, focal: string) => ({
  _type: "image",
  asset: { _type: "reference", _ref: assetId },
  hotspot: focalToHotspot(focal),
});

export function buildImageSlotDocs(
  slots: Record<ImageSlotId, ImageSlot>,
  subjects: Record<string, string>,
  assets: AssetIds,
): SanityDoc[] {
  return Object.values(slots).flatMap((s) => {
    const desktop = assets[s.desktop.src];
    if (!desktop) return [];
    const mobile = assets[s.mobile.src];
    return [
      {
        _id: id("imageSlot", s.id),
        _type: "imageSlot",
        slotId: s.id,
        alt: s.alt,
        subject: subjects[s.id] ?? s.subject,
        desktop: image(desktop, s.desktop.focal),
        ...(mobile ? { mobile: image(mobile, s.mobile.focal) } : {}),
      },
    ];
  });
}

export function buildContentDocs(c: SiteContent, assets: AssetIds): SanityDoc[] {
  const docs: SanityDoc[] = [];
  const push = (d: SanityDoc) => docs.push(d);

  c.partners.forEach((p, order) =>
    push({
      _id: id("partner", p.slug),
      _type: "partner",
      name: p.name,
      slug: slug(p.slug),
      order,
      logoPath: p.logo,
      ...(assets[p.logo]
        ? {
            logoImage: {
              _type: "image",
              asset: { _type: "reference", _ref: assets[p.logo] },
              alt: p.name,
            },
          }
        : {}),
      domain: p.domain,
      website: p.website,
      level: p.level,
      capabilities: p.capabilities,
      intro: p.intro,
      ...(p.logoShape ? { logoShape: p.logoShape } : {}),
    }),
  );

  c.services.forEach((s, order) =>
    push({
      _id: id("service", s.slug),
      _type: "service",
      ...editorial(s),
      title: s.title,
      slug: slug(s.slug),
      order,
      icon: s.icon,
      image: slotRef(s.image),
      heroHeadline: s.heroHeadline,
      summary: s.summary,
      problem: s.problem,
      detailImage: slotRef(s.detailImage),
      stats: keyed(
        s.stats.map((x) => ({ _type: "stat", ...x })),
        "stat",
      ),
      included: keyed(
        s.included.map((x) => ({ _type: "titledText", ...x })),
        "inc",
      ),
      challenges: keyed(
        s.challenges.map((x) => ({ _type: "titledText", ...x })),
        "chal",
      ),
      approach: keyed(
        s.approach.map((x) => ({ _type: "titledText", ...x })),
        "step",
      ),
      partners: refs("partner", s.partners),
      // The array key is the FAQ id on the site.
      faqs: s.faqs.map((f) => ({
        _type: "faqItem",
        _key: f.id,
        question: f.question,
        answer: f.answer,
      })),
    }),
  );

  c.industries.forEach((x, order) =>
    push({
      _id: id("industry", x.slug),
      _type: "industry",
      ...editorial(x),
      name: x.name,
      slug: slug(x.slug),
      order,
      icon: x.icon,
      image: slotRef(x.image),
      summary: x.summary,
      headline: x.headline,
      intro: x.intro,
      priorities: keyed(
        x.priorities.map((p) => ({ _type: "titledText", ...p })),
        "pri",
      ),
      services: refs("service", x.services),
      compliance: x.compliance,
    }),
  );

  c.productCategories.forEach((cat, order) =>
    push({
      _id: id("productCategory", cat.slug),
      _type: "productCategory",
      ...editorial(cat),
      name: cat.name,
      slug: slug(cat.slug),
      order,
      service: ref("service", cat.service),
      icon: cat.icon,
      image: slotRef(cat.image),
      summary: cat.summary,
    }),
  );

  c.products.forEach((p, order) =>
    push({
      _id: id("product", p.slug),
      _type: "product",
      ...editorial(p),
      name: p.name,
      slug: slug(p.slug),
      order,
      ...(p.brand ? { brand: ref("partner", p.brand) } : {}),
      category: ref("productCategory", p.category),
      image: slotRef(p.image),
      gallery: p.gallery.map((g, i) => ({ ...slotRef(g), _key: `g${i}` })),
      summary: p.summary,
      keyFeatures: p.keyFeatures,
      specs: keyed(
        p.specs.map((s) => ({ _type: "spec", ...s })),
        "spec",
      ),
      useCases: p.useCases,
      datasheetPath: p.datasheet,
    }),
  );

  c.caseStudies.forEach((cs) =>
    push({
      _id: id("caseStudy", cs.slug),
      _type: "caseStudy",
      ...editorial(cs),
      title: cs.title,
      slug: slug(cs.slug),
      client: cs.client,
      date: cs.date,
      industry: ref("industry", cs.industry),
      services: refs("service", cs.services),
      image: slotRef(cs.image),
      summary: cs.summary,
      featuredStat: { _type: "stat", ...cs.featuredStat },
      challenge: cs.challenge,
      solution: cs.solution,
      vendors: refs("partner", cs.vendors),
      results: keyed(
        cs.results.map((r) => ({ _type: "stat", ...r })),
        "res",
      ),
      quote: cs.quote,
      pdfPath: cs.pdf,
    }),
  );

  c.team.forEach((m, order) =>
    push({
      _id: id("teamMember", m.slug),
      _type: "teamMember",
      ...editorial(m),
      name: m.name,
      slug: slug(m.slug),
      order,
      role: m.role,
      group: m.group,
      bio: m.bio,
      image: slotRef(m.image),
      ...(m.linkedin ? { linkedin: m.linkedin } : {}),
    }),
  );

  c.posts.forEach((p) =>
    push({
      _id: id("post", p.slug),
      _type: "post",
      ...editorial(p),
      title: p.title,
      slug: slug(p.slug),
      type: p.type,
      excerpt: p.excerpt,
      date: p.date,
      author: ref("teamMember", p.author),
      tags: p.tags,
      image: slotRef(p.image),
      body: p.body,
      ...(p.downloadUrl ? { downloadPath: p.downloadUrl } : {}),
    }),
  );

  c.jobs.forEach((j, order) =>
    push({
      _id: id("job", j.slug),
      _type: "job",
      ...editorial(j),
      title: j.title,
      slug: slug(j.slug),
      order,
      department: j.department,
      location: j.location,
      type: j.type,
      experience: j.experience,
      postedAt: j.postedAt,
      summary: j.summary,
      responsibilities: j.responsibilities,
      requirements: j.requirements,
      ...(j.niceToHave ? { niceToHave: j.niceToHave } : {}),
    }),
  );

  c.testimonials.forEach((t, order) =>
    push({
      _id: id("testimonial", t.id),
      _type: "testimonial",
      ...editorial(t),
      id: slug(t.id),
      order,
      quote: t.quote,
      name: t.name,
      role: t.role,
      company: t.company,
      ...(t.industry ? { industry: ref("industry", t.industry) } : {}),
    }),
  );

  c.faqs.forEach((f, order) =>
    push({
      _id: id("faq", f.id),
      _type: "faq",
      id: slug(f.id),
      order,
      question: f.question,
      answer: f.answer,
    }),
  );

  return docs;
}

/** The Site settings singleton (fixed ID "siteSettings", as in the Studio structure). */
export function buildSettingsDoc(s: SiteSettings): SanityDoc {
  const { address, ...contact } = s.contact;
  return {
    _id: "siteSettings",
    _type: "siteSettings",
    ...contact,
    address,
    social: s.social,
  };
}
