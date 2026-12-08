/**
 * Sanity integration without a Sanity project: migration documents, the GROQ
 * result mapper, image slots, site settings, the revalidate webhook, and the
 * content API in both local-fallback and Sanity mode (mocked client).
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { images } from "@/config/images";
import { defaultSiteSettings } from "@/config/site";
import { loadContent, validateContent } from "@/content/load";
import {
  applySanityImage,
  stripNulls,
  toImageOverrides,
  toRawContent,
  toSiteSettings,
  type SiteQueryResult,
} from "@/sanity/content";
import {
  buildContentDocs,
  buildImageSlotDocs,
  buildSettingsDoc,
  focalToHotspot,
  type SanityDoc,
} from "@/sanity/migrate";

const content = loadContent();
const assets = Object.fromEntries(
  [
    ...Object.values(images).flatMap((s) => [s.desktop.src, s.mobile.src]),
    ...content.partners.map((p) => p.logo),
  ].map((src, i) => [src, `image-a${i}-800x600-jpg`]),
);
const slotDocs = buildImageSlotDocs(images, {}, assets);
const docs: SanityDoc[] = [
  buildSettingsDoc(defaultSiteSettings),
  ...slotDocs,
  ...buildContentDocs(content, assets),
];
const byId = new Map(docs.map((d) => [d._id, d]));

/**
 * A small stand-in for SITE_QUERY: dereferences references to slugs (or slot
 * IDs), unwraps slugs, maps the placeholder-path fields and drops system keys.
 */
function project(doc: SanityDoc): Record<string, unknown> {
  const rename: Record<string, string> = {
    datasheetPath: "datasheet",
    pdfPath: "pdf",
    logoPath: "logo",
    downloadPath: "downloadUrl",
  };
  const value = (v: unknown, key?: string): unknown => {
    if (Array.isArray(v)) return v.map((x) => value(x));
    if (v && typeof v === "object") {
      const o = v as Record<string, unknown>;
      if (o._type === "reference") {
        const target = byId.get(o._ref as string);
        if (!target) return null;
        return target._type === "imageSlot"
          ? target.slotId
          : ((target.slug ?? target.id) as { current: string }).current;
      }
      if (o._type === "slug") return o.current;
      if (o._type === "faqItem") return { id: o._key, question: o.question, answer: o.answer };
      const out: Record<string, unknown> = {};
      for (const [k, x] of Object.entries(o)) {
        if (k.startsWith("_") || k === "order" || k === "logoImage") continue;
        out[rename[k] ?? k] = value(x, k);
      }
      return out;
    }
    return key === undefined ? v : v;
  };
  return value(doc) as Record<string, unknown>;
}

function queryResult(): SiteQueryResult {
  const of = (type: string) => docs.filter((d) => d._type === type).map(project);
  return {
    services: of("service"),
    industries: of("industry"),
    productCategories: of("productCategory"),
    products: of("product"),
    partners: of("partner"),
    caseStudies: of("caseStudy"),
    posts: of("post"),
    team: of("teamMember"),
    jobs: of("job"),
    testimonials: of("testimonial"),
    faqs: of("faq"),
    imageSlots: slotDocs.map((d) => ({
      slotId: d.slotId as string,
      alt: d.alt as string,
      desktop: d.desktop as never,
      mobile: d.mobile as never,
    })),
    settings: { ...defaultSiteSettings.contact, social: defaultSiteSettings.social },
  };
}

describe("migration documents", () => {
  it("covers every collection and image slot once, with public (dot-free) IDs", () => {
    const ids = docs.map((d) => d._id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.every((i) => !i.includes("."))).toBe(true);
    expect(docs.filter((d) => d._type === "service")).toHaveLength(content.services.length);
    expect(docs.filter((d) => d._type === "product")).toHaveLength(content.products.length);
    expect(slotDocs).toHaveLength(Object.keys(images).length);
  });

  it("only references documents that are imported too", () => {
    const missing: string[] = [];
    const walk = (v: unknown) => {
      if (Array.isArray(v)) v.forEach(walk);
      else if (v && typeof v === "object") {
        const o = v as Record<string, unknown>;
        if (o._type === "reference" && typeof o._ref === "string" && !o._ref.startsWith("image-")) {
          if (!byId.has(o._ref)) missing.push(o._ref);
        }
        Object.values(o).forEach(walk);
      }
    };
    docs.forEach(walk);
    expect(missing).toEqual([]);
  });

  it("turns focal points into hotspots", () => {
    expect(focalToHotspot("30% 40%")).toMatchObject({ x: 0.3, y: 0.4 });
    expect(focalToHotspot("nonsense")).toMatchObject({ x: 0.5, y: 0.5 });
  });

  it("round-trips: imported documents, read back through the query shape, pass validation", () => {
    const { content: back, issues } = validateContent(toRawContent(queryResult()));
    expect(issues).toEqual([]);
    expect(back.services.map((s) => s.slug)).toEqual(content.services.map((s) => s.slug));
    expect(back.services[0]?.faqs).toEqual(content.services[0]?.faqs);
    expect(back.posts.map((p) => p.slug).sort()).toEqual(content.posts.map((p) => p.slug).sort());
    expect(back.products[0]?.gallery).toEqual(content.products[0]?.gallery);
  });
});

describe("GROQ result mapping", () => {
  it("drops nulls so optional fields validate", () => {
    expect(stripNulls({ a: null, b: [1, null, { c: null, d: 2 }] })).toEqual({ b: [1, { d: 2 }] });
    const job = { ...content.jobs[0], niceToHave: null, todo: null };
    const { issues } = validateContent({ ...toRawContent(queryResult()), jobs: [stripNulls(job)] });
    expect(issues.filter((i) => i.startsWith("jobs"))).toEqual([]);
  });

  it("leaves out invalid items and reports them instead of failing", () => {
    const raw = toRawContent(queryResult());
    raw.testimonials = [...raw.testimonials, { id: "Bad ID", quote: "short" }];
    const { content: c, issues } = validateContent(raw, { checkFiles: false });
    expect(c.testimonials).toHaveLength(content.testimonials.length);
    expect(issues.some((i) => i.startsWith("testimonials[Bad ID]"))).toBe(true);
  });
});

describe("image slots from Sanity", () => {
  const source = {
    asset: { _ref: "image-abc123-2400x1600-jpg" },
    hotspot: { x: 0.3, y: 0.7, width: 0.4, height: 0.4 },
  };

  it("keeps the slot's crop sizes and uses the hotspot as focal point", () => {
    const base = images["hero-main"];
    const slot = applySanityImage(base, { slotId: "hero-main", alt: "New alt", desktop: source });
    expect(slot.source).toBe("sanity");
    expect(slot.alt).toBe("New alt");
    expect(slot.desktop).toMatchObject({
      width: base.desktop.width,
      height: base.desktop.height,
      focal: "30% 70%",
    });
    expect(slot.desktop.src).toContain("cdn.sanity.io/images/");
    expect(slot.desktop.src).toContain(`w=${base.desktop.width}`);
    expect(slot.desktop.src).toContain(`h=${base.desktop.height}`);
    // No mobile photo: the desktop photo is cut to the mobile size.
    expect(slot.mobile.sanity).toBe(source);
    expect(slot.mobile.src).toContain(`h=${base.mobile.height}`);
  });

  it("ignores unknown slots and empty images, and keeps the manifest alt when blank", () => {
    const o = toImageOverrides([
      { slotId: "not-a-slot", desktop: source },
      { slotId: "svc-network" },
      { slotId: "svc-cloud", alt: " ", desktop: source },
    ]);
    expect(Object.keys(o)).toEqual(["svc-cloud"]);
    expect(o["svc-cloud"]?.alt).toBe(images["svc-cloud"].alt);
  });
});

describe("site settings", () => {
  it("falls back field by field and shows only the social links filled in", () => {
    const s = toSiteSettings({
      email: "hello@bluedge.test",
      phoneDisplay: "  ",
      address: { city: "Lahore" },
      social: { linkedin: "https://www.linkedin.com/company/bluedge", facebook: "" },
    });
    expect(s.contact.email).toBe("hello@bluedge.test");
    expect(s.contact.phoneDisplay).toBe(defaultSiteSettings.contact.phoneDisplay);
    expect(s.contact.address).toEqual({ ...defaultSiteSettings.contact.address, city: "Lahore" });
    expect(s.social).toEqual({ linkedin: "https://www.linkedin.com/company/bluedge" });
    expect(toSiteSettings(null)).toBe(defaultSiteSettings);
  });
});

describe("/api/revalidate", () => {
  afterEach(() => {
    vi.resetModules();
    vi.doUnmock("next-sanity/webhook");
    vi.doUnmock("next/cache");
    delete process.env.SANITY_REVALIDATE_SECRET;
  });

  async function route(isValidSignature: boolean) {
    const revalidateTag = vi.fn();
    vi.doMock("next/cache", () => ({ revalidateTag }));
    vi.doMock("next-sanity/webhook", () => ({
      parseBody: vi.fn(async () => ({ isValidSignature, body: { _type: "service" } })),
    }));
    const { POST } = await import("@/app/api/revalidate/route");
    return { POST, revalidateTag };
  }
  const request = () => new Request("http://x/api/revalidate", { method: "POST" }) as never;

  it("revalidates the sanity tag on a correctly signed call", async () => {
    process.env.SANITY_REVALIDATE_SECRET = "s3cret";
    const { POST, revalidateTag } = await route(true);
    const res = await POST(request());
    expect(res.status).toBe(200);
    expect(revalidateTag).toHaveBeenCalledWith("sanity");
  });

  it("rejects bad signatures and refuses to run without a secret", async () => {
    process.env.SANITY_REVALIDATE_SECRET = "s3cret";
    const bad = await route(false);
    expect((await bad.POST(request())).status).toBe(401);
    expect(bad.revalidateTag).not.toHaveBeenCalled();

    vi.resetModules();
    delete process.env.SANITY_REVALIDATE_SECRET;
    const none = await route(true);
    expect((await none.POST(request())).status).toBe(500);
  });
});

describe("content API", () => {
  afterEach(() => {
    vi.resetModules();
    vi.doUnmock("@/sanity/env");
    vi.doUnmock("@/sanity/client");
  });

  it("uses the local files when Sanity isn't configured", async () => {
    const api = await import("@/lib/content");
    expect((await api.getServices()).map((s) => s.slug)).toEqual(
      content.services.map((s) => s.slug),
    );
    expect(await api.getImageSlot("hero-main")).toEqual(images["hero-main"]);
    expect(await api.getSiteSettings()).toEqual(defaultSiteSettings);
  });

  it("reads Sanity through the cached, tagged query when configured", async () => {
    const result = queryResult();
    result.settings = { email: "cms@bluedge.test" };
    const fetch = vi.fn(async () => result);
    vi.doMock("@/sanity/env", async (orig) => ({
      ...(await orig<typeof import("@/sanity/env")>()),
      sanityConfigured: true,
    }));
    vi.doMock("@/sanity/client", () => ({ sanityClient: { fetch }, previewClient: vi.fn() }));
    const api = await import("@/lib/content");

    expect((await api.getProducts()).length).toBe(content.products.length);
    expect((await api.getSiteSettings()).contact.email).toBe("cms@bluedge.test");
    expect((await api.getImageSlot("hero-main")).source).toBe("sanity");
    expect(fetch).toHaveBeenCalledWith(
      expect.any(String),
      { cacheVersion: expect.any(Number) },
      {
        next: { tags: ["sanity"], revalidate: 86400 },
      },
    );
  });
});
