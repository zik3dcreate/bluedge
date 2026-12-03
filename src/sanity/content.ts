/**
 * Maps the SITE_QUERY result to the shapes the rest of the site already uses:
 * RawContent (validated by src/content/load.ts), image slot overrides and site
 * settings. Pure functions, so they are unit-tested without a Sanity project.
 */
import { images, type ImageSlot, type ImageSlotId } from "@/config/images";
import { defaultSiteSettings, type SiteContact, type SiteSettings } from "@/config/site";
import type { RawContent } from "@/content/load";
import { hotspotPosition, isSanityImage, sanityImageUrl, type SanityImageSource } from "./image";

/** Deep copy without nulls: GROQ returns null for empty fields, zod wants them absent. */
export function stripNulls<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.filter((v) => v !== null && v !== undefined).map(stripNulls) as T;
  }
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value))
      if (v !== null && v !== undefined) out[k] = stripNulls(v);
    return out as T;
  }
  return value;
}

type SanityImageSlot = {
  slotId: string;
  alt?: string;
  desktop?: SanityImageSource;
  mobile?: SanityImageSource;
};

type SanitySettings = Partial<Omit<SiteContact, "address">> & {
  address?: Partial<SiteContact["address"]>;
  social?: SiteSettings["social"];
};

export type SiteQueryResult = Partial<Record<keyof RawContent, unknown[] | null>> & {
  imageSlots?: SanityImageSlot[] | null;
  settings?: SanitySettings | null;
};

const COLLECTIONS: (keyof RawContent)[] = [
  "services",
  "industries",
  "productCategories",
  "products",
  "partners",
  "caseStudies",
  "posts",
  "team",
  "jobs",
  "testimonials",
  "faqs",
];

export function toRawContent(result: SiteQueryResult): RawContent {
  return Object.fromEntries(
    COLLECTIONS.map((key) => [key, stripNulls(result[key] ?? [])]),
  ) as RawContent;
}

export type ImageOverrides = Partial<Record<ImageSlotId, ImageSlot>>;

/**
 * An image slot edited in Sanity: same ID and crop sizes as the manifest
 * (sizes are design decisions, kept in code), new photo, alt and hotspot.
 * The mobile crop falls back to the desktop image when none is set.
 */
export function applySanityImage(base: ImageSlot, s: SanityImageSlot): ImageSlot {
  if (!isSanityImage(s.desktop)) return base;
  const desktopSrc = s.desktop;
  const mobileSrc = isSanityImage(s.mobile) ? s.mobile : s.desktop;
  const crop = (src: SanityImageSource, size: ImageSlot["desktop"]) => ({
    src: sanityImageUrl(src, size.width, size.height),
    width: size.width,
    height: size.height,
    focal: hotspotPosition(src),
    sanity: src,
  });
  return {
    ...base,
    alt: s.alt?.trim() || base.alt,
    desktop: crop(desktopSrc, base.desktop),
    mobile: crop(mobileSrc, base.mobile),
    source: "sanity",
  };
}

export function toImageOverrides(slots: SanityImageSlot[] | null | undefined): ImageOverrides {
  const out: ImageOverrides = {};
  for (const s of slots ?? []) {
    const base = images[s.slotId as ImageSlotId];
    if (base && isSanityImage(s.desktop)) out[s.slotId as ImageSlotId] = applySanityImage(base, s);
  }
  return out;
}

const filled = (v: unknown): v is string => typeof v === "string" && v.trim() !== "";

/**
 * Contact details and social links from the Site settings document, field by
 * field over the defaults in src/config/site.ts. Social links: when the
 * document has a social section, only the links filled in there are shown.
 */
export function toSiteSettings(
  s: SanitySettings | null | undefined,
  defaults: SiteSettings = defaultSiteSettings,
): SiteSettings {
  if (!s) return defaults;
  const pick = <T extends Record<string, unknown>>(over: Partial<T> | undefined, base: T): T => {
    const out = { ...base };
    for (const [k, v] of Object.entries(over ?? {}))
      if (filled(v)) (out as Record<string, unknown>)[k] = v.trim();
    return out;
  };
  const { address, social, ...contact } = s;
  return {
    contact: {
      ...pick(contact as Partial<SiteContact>, defaults.contact),
      address: pick(address, defaults.contact.address),
    },
    social: social
      ? (Object.fromEntries(
          Object.entries(social).filter(([, v]) => filled(v)),
        ) as SiteSettings["social"])
      : defaults.social,
  };
}
