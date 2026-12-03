/**
 * Image manifest: the ONE file to edit when swapping images.
 *
 * Components never reference image paths directly; they use
 * <ResponsiveImage slot="..." /> (or `await getImageSlot(slot)` for metadata).
 * Editors can replace a slot's photo, alt text and hotspot in Sanity (Image
 * slots); crop sizes stay here because they are design decisions.
 *
 * Every slot has a desktop crop and a separate mobile crop (portrait/narrow
 * screens), each with its own focal point (CSS object-position).
 *
 * Placeholders: photos from Unsplash (free licence) chosen to match each
 * slot's `subject`. `npm run images:check` requests every URL; any that fail
 * are written to image-fallbacks.json and automatically served from the local
 * branded SVGs in /public/images/placeholders/ instead.
 *
 * Replacing with real photos: put the files in /public/images/<area>/, set
 * `desktop.src` / `mobile.src` to their paths, and keep the same aspect ratio
 * (exports at 2× the listed sizes are fine). Update `alt` to describe the new
 * photo. No text sits over photos on mobile; on desktop, text over a photo
 * always uses the navy overlay.
 */

import type { SanityImageSource } from "@/sanity/image";
import fallbacks from "./image-fallbacks.json";

export type ImageCrop = {
  src: string;
  width: number;
  height: number;
  /** CSS object-position, e.g. "50% 50%" or "30% 40%". */
  focal: string;
  /** Set when the photo comes from Sanity: ResponsiveImage builds sized URLs from it. */
  sanity?: SanityImageSource;
};

export type ImageSlot = {
  id: string;
  /** Describes the image as shown. Never empty. */
  alt: string;
  /** What the final, real photo should show. */
  subject: string;
  desktop: ImageCrop;
  mobile: ImageCrop;
  /** Where the current file comes from. */
  source: "unsplash" | "local" | "sanity";
};

/* ---------- helpers ---------- */

const CENTER = "50% 50%";

/** Unsplash CDN URL, server-cropped to the exact crop size. */
export function unsplashUrl(photoId: string, width: number, height: number): string {
  return `https://images.unsplash.com/${photoId}?w=${width}&h=${height}&fit=crop&crop=entropy&fm=jpg&q=80`;
}

type Size = [width: number, height: number];

type SlotInput = {
  alt: string;
  subject: string;
  desktop: Size;
  mobile: Size;
  /** Unsplash photo id, e.g. "photo-1558494949-ef010cbdcc31". Omit for local-only slots. */
  unsplashId?: string;
  focal?: { desktop?: string; mobile?: string };
};

export const placeholderPath = (id: string, crop: "desktop" | "mobile") =>
  `/images/placeholders/${id}-${crop}.svg`;

function crop(
  id: string,
  which: "desktop" | "mobile",
  [width, height]: Size,
  input: SlotInput,
  useLocal: boolean,
): ImageCrop {
  return {
    src:
      useLocal || !input.unsplashId
        ? placeholderPath(id, which)
        : unsplashUrl(input.unsplashId, width, height),
    width,
    height,
    focal: input.focal?.[which] ?? CENTER,
  };
}

/* Ratios (desktop / mobile) from the image plan. */
const HERO: Pick<SlotInput, "desktop" | "mobile"> = { desktop: [1200, 900], mobile: [800, 600] }; // 4:3 / 4:3
const PAGE_HERO: Pick<SlotInput, "desktop" | "mobile"> = {
  desktop: [1920, 1080],
  mobile: [800, 1000],
}; // 16:9 / 4:5
const SERVICE: Pick<SlotInput, "desktop" | "mobile"> = { desktop: [1200, 800], mobile: [800, 450] }; // 3:2 / 16:9
const CARD: Pick<SlotInput, "desktop" | "mobile"> = { desktop: [900, 600], mobile: [750, 500] }; // 3:2 / 3:2
const FEATURE: Pick<SlotInput, "desktop" | "mobile"> = { desktop: [1200, 900], mobile: [800, 600] }; // 4:3 / 4:3

/* ---------- slot definitions ---------- */

export const slotDefinitions = {
  /* Homepage hero slides */
  "hero-main": {
    ...HERO,
    unsplashId: "photo-1558494949-ef010cbdcc31",
    alt: "Server racks and network cabling lit in blue inside a data centre",
    subject: "Modern data centre aisle with blue light, server racks",
  },
  "hero-security": {
    ...HERO,
    unsplashId: "photo-1550751827-4bd374c3f58b",
    alt: "Glowing blue circuit panel in a dark room",
    subject: "Padlock or shield over network lines, dark blue",
  },
  "hero-cloud": {
    ...HERO,
    unsplashId: "photo-1739054730201-4b6463484e3c",
    alt: "Abstract blue lines suggesting connected cloud infrastructure",
    subject: "Cloud infrastructure abstract, blue tones",
  },
  "hero-software": {
    ...HERO,
    unsplashId: "photo-1603201667141-5a2d4c673378",
    alt: "Developers working side by side at laptop computers",
    subject: "Developers at screens with code",
  },

  /* Services */
  "services-hero": {
    ...PAGE_HERO,
    unsplashId: "photo-1785682117028-6fcf2c0b515b",
    alt: "Technician working on server equipment with tools",
    subject: "Engineer working in a server room",
  },
  "svc-network": {
    ...SERVICE,
    unsplashId: "photo-1594915440248-1e419eba6611",
    alt: "Fibre optic cables connected to a network switch in a server rack",
    subject: "Network switches and patch cables",
  },
  "svc-compute": {
    ...SERVICE,
    unsplashId: "photo-1695668548342-c0c1ad479aee",
    alt: "Rack of servers in a server room",
    subject: "Rack servers close-up",
  },
  "svc-security": {
    ...SERVICE,
    unsplashId: "photo-1763128516808-785e80c1dd68",
    alt: "Analyst typing in front of multiple computer monitors",
    subject: "SOC analyst at multiple monitors",
  },
  "svc-managed": {
    ...SERVICE,
    unsplashId: "photo-1526628953301-3e589a6a8b74",
    alt: "Monitoring screen showing live system dashboards",
    subject: "NOC wall of dashboards",
  },
  "svc-cloud": {
    ...SERVICE,
    unsplashId: "photo-1644088379091-d574269d422f",
    alt: "Blue abstract pattern of connected lines and dots",
    subject: "Virtualisation / cloud abstract",
  },
  "svc-storage": {
    ...SERVICE,
    unsplashId: "photo-1531492746076-161ca9bcad58",
    alt: "Close-up of an internal hard disk drive",
    subject: "Storage arrays / backup appliance",
  },
  "svc-collaboration": {
    ...SERVICE,
    unsplashId: "photo-1661169399398-dd271af8f651",
    alt: "Meeting room with a conference table, chairs and a wall-mounted screen",
    subject: "Video-conference meeting room",
  },
  "svc-software": {
    ...SERVICE,
    unsplashId: "photo-1598520106830-8c45c2035460",
    alt: "Person sketching diagrams on a glass whiteboard",
    subject: "Team planning an app on a whiteboard / laptop UI",
  },

  /* Products */
  "products-hero": {
    ...PAGE_HERO,
    unsplashId: "photo-1698668975271-2ba9a323be6b",
    alt: "Server rack with neatly connected network cables",
    subject: "Neatly cabled network rack",
  },

  /* Industries */
  "ind-banking": {
    ...CARD,
    unsplashId: "photo-1556742031-c6961e8560b0",
    alt: "Customer inserting a card into a payment terminal",
    subject: "Bank building or card payment terminal",
  },
  "ind-government": {
    ...CARD,
    unsplashId: "photo-1768617154318-b2caa1e97a60",
    alt: "Neoclassical government building with tall columns",
    subject: "Government building / secure office",
  },
  "ind-telecom": {
    ...CARD,
    unsplashId: "photo-1782055984204-43c6cdfb99b1",
    alt: "Telecommunications tower with many antennas against a blue sky",
    subject: "Telecom tower against the sky",
  },
  "ind-healthcare": {
    ...CARD,
    unsplashId: "photo-1766299892683-d50398e31823",
    alt: "Medical equipment in a hospital room",
    subject: "Hospital with digital equipment",
  },
  "ind-education": {
    ...CARD,
    unsplashId: "photo-1778489769184-45868633c527",
    alt: "Teacher guiding students working on a computer in a classroom",
    subject: "Students using laptops in a campus lab",
  },
  "ind-enterprise": {
    ...CARD,
    unsplashId: "photo-1497366754035-f200968a6e72",
    alt: "Modern office hallway lined with glass-panelled rooms",
    subject: "Modern corporate office",
  },

  /* Case studies */
  "case-1": {
    ...CARD,
    unsplashId: "photo-1629837093109-11325d6e7afd",
    alt: "Engineer standing beside an equipment rack during a network rollout",
    subject: "Project photo: network rollout",
  },
  "case-2": {
    ...CARD,
    unsplashId: "photo-1662638600476-d563fffbb072",
    alt: "Operations desk with several monitors",
    subject: "Project photo: SOC",
  },
  "case-3": {
    ...CARD,
    unsplashId: "photo-1506399558188-acca6f8cbf41",
    alt: "Rows of black server racks in a data centre",
    subject: "Project photo: data centre",
  },

  /* Insights */
  "insights-default": {
    desktop: [1200, 675],
    mobile: [800, 450], // 16:9 / 16:9
    unsplashId: "photo-1758073519996-6d3c63b4922c",
    alt: "Abstract blue glowing dots forming wave patterns",
    subject: "Abstract tech pattern for posts without a cover",
  },

  /* About, careers, contact */
  "about-hero": {
    ...PAGE_HERO,
    unsplashId: "photo-1606857521015-7f9fcf423740",
    alt: "Team members working at computers in an office",
    subject: "Bluedge team or office exterior",
  },
  "about-story": {
    ...FEATURE,
    unsplashId: "photo-1522071820081-009f0129c71c",
    alt: "Colleagues collaborating around a laptop at a table",
    subject: "Team collaborating at a table",
  },
  "careers-hero": {
    ...PAGE_HERO,
    unsplashId: "photo-1559136555-9303baea8ebd",
    alt: "Two engineers working together at a computer",
    subject: "Engineers working together, candid",
  },
  "cta-background": {
    desktop: [1920, 820],
    mobile: [750, 1000], // 21:9 / 3:4
    unsplashId: "photo-1574012716378-0ca6f4c18c08",
    alt: "Close-up of a dark computer keyboard",
    subject: "Dark keyboard / circuit board texture",
  },
  "contact-office": {
    ...FEATURE,
    unsplashId: "photo-1758448500688-3ababa93fd67",
    alt: "Modern office lobby with a reception desk and plants",
    subject: "Office reception or building entrance",
  },

  /* Team headshots: one local silhouette until real photos exist.
     Real headshots: add slots "team-<name>" at 600×600 / 400×400. */
  "team-placeholder": {
    desktop: [600, 600],
    mobile: [400, 400], // 1:1 / 1:1
    alt: "Placeholder silhouette for a team member photo",
    subject: "Headshots, plain light background",
  },
} satisfies Record<string, SlotInput>;

export type ImageSlotId = keyof typeof slotDefinitions;

const failed = new Set<string>(fallbacks.failed);

/** Resolved manifest. Failing remote URLs fall back to local SVG placeholders. */
export const images = Object.fromEntries(
  (Object.entries(slotDefinitions) as [ImageSlotId, SlotInput][]).map(([id, input]) => {
    const useLocal = failed.has(id) || !input.unsplashId;
    const slot: ImageSlot = {
      id,
      alt: input.alt,
      subject: input.subject,
      desktop: crop(id, "desktop", input.desktop, input, useLocal),
      mobile: crop(id, "mobile", input.mobile, input, useLocal),
      source: useLocal ? "local" : "unsplash",
    };
    return [id, slot];
  }),
) as Record<ImageSlotId, ImageSlot>;
