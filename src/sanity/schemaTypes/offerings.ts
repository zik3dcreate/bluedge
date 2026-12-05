/** Services, industries, product categories, products and partners. */
import { defineArrayMember, defineField, defineType } from "sanity";
import { partnerDomain } from "@/content/schemas";
import {
  editorialFields,
  iconField,
  orderField,
  refArray,
  seoDescriptionField,
  requiredUnless,
  slotRef,
  slugField,
  str,
  stringArray,
  titledArray,
  txt,
} from "./fields";

const media = { select: { media: "image.desktop" } };

export const service = defineType({
  name: "service",
  title: "Service",
  type: "document",
  groups: [
    { name: "main", title: "Main", default: true },
    { name: "page", title: "Page sections" },
    { name: "meta", title: "Status" },
  ],
  fields: [
    { ...str("title", "Title", 3, 60), group: "main" },
    { ...slugField(), group: "main" },
    { ...orderField, group: "main" },
    { ...iconField, group: "main" },
    { ...slotRef("image", "Card and hero image"), group: "main" },
    { ...str("heroHeadline", "Hero headline (H1)", 10, 90), group: "main" },
    { ...txt("summary", "Summary", 60, 400, 3), group: "main" },
    { ...seoDescriptionField, group: "main" },
    defineField({
      name: "problem",
      title: "Problem statement",
      type: "object",
      group: "page",
      fields: [str("title", "Title", 10, 90), txt("text", "Text", 80, 700)],
      validation: (r) => r.required(),
    }),
    {
      ...slotRef("detailImage", "Image beside “Challenges we solve”", "Desktop only."),
      group: "page",
    },
    defineField({
      name: "stats",
      title: "Stats (3)",
      type: "array",
      group: "page",
      of: [defineArrayMember({ type: "stat" })],
      validation: (r) => r.required().length(3),
    }),
    { ...titledArray("included", "What's included", 6), group: "page" },
    { ...titledArray("challenges", "Challenges we solve", 5), group: "page" },
    { ...titledArray("approach", "Approach (steps)", 5), group: "page" },
    { ...refArray("partners", "Partners", "partner", { min: 1 }), group: "page" },
    defineField({
      name: "faqs",
      title: "FAQs (4–6)",
      type: "array",
      group: "page",
      of: [defineArrayMember({ type: "faqItem" })],
      validation: (r) => r.required().min(4).max(6),
    }),
    ...editorialFields.map((f) => ({ ...f, group: "meta" })),
  ],
  orderings: [{ title: "Sort order", name: "order", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "title", subtitle: "slug.current", media: "image.desktop" } },
});

export const industry = defineType({
  name: "industry",
  title: "Industry",
  type: "document",
  fields: [
    str("name", "Name", 3, 40),
    slugField("name"),
    orderField,
    iconField,
    slotRef(),
    str("summary", "Card summary (one line)", 20, 160),
    str("headline", "Hero headline (H1)", 10, 90),
    txt("intro", "Intro", 60, 600),
    seoDescriptionField,
    titledArray("priorities", "Sector challenges", 4),
    refArray("services", "Recommended services", "service", { min: 2 }),
    defineField({
      name: "compliance",
      title: "Compliance note",
      type: "object",
      description: "General wording, not legal advice. Keep “Needs review” on until signed off.",
      fields: [
        str("title", "Title", 5, 80),
        txt("text", "Text", 60, 700),
        defineField({
          name: "needsReview",
          title: "Needs review",
          type: "boolean",
          initialValue: true,
          description: "Shows a visible review warning on the page.",
        }),
      ],
      validation: (r) => r.required(),
    }),
    ...editorialFields,
  ],
  preview: { select: { title: "name", subtitle: "summary", ...media.select } },
});

export const productCategory = defineType({
  name: "productCategory",
  title: "Product category",
  type: "document",
  fields: [
    str("name", "Name", 3, 40),
    slugField("name"),
    orderField,
    defineField({
      name: "service",
      title: "Related service",
      type: "reference",
      to: [{ type: "service" }],
      description: "Pre-selected in the product quote form.",
      validation: (r) => r.required(),
    }),
    iconField,
    slotRef(),
    txt("summary", "Summary", 30, 300, 3),
    ...editorialFields,
  ],
  preview: { select: { title: "name", ...media.select } },
});

export const product = defineType({
  name: "product",
  title: "Product",
  type: "document",
  fields: [
    str("name", "Name", 3, 80),
    slugField("name"),
    orderField,
    defineField({
      name: "brand",
      title: "Brand (partner)",
      type: "reference",
      to: [{ type: "partner" }],
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "reference",
      to: [{ type: "productCategory" }],
      validation: (r) => r.required(),
    }),
    slotRef("image", "Card image"),
    defineField({
      name: "gallery",
      title: "Gallery (2–6 image slots)",
      type: "array",
      of: [defineArrayMember({ type: "reference", to: [{ type: "imageSlot" }] })],
      validation: (r) => r.required().min(2).max(6),
    }),
    txt("summary", "Summary", 30, 300, 3),
    seoDescriptionField,
    stringArray("keyFeatures", "Key features (badges)", { min: 3, max: 5, itemMax: 40 }),
    defineField({
      name: "specs",
      title: "Specifications",
      type: "array",
      description:
        "Must include “Form factor” and “Warranty”. Networking and security products also need “Ports” and “Throughput”.",
      of: [
        defineArrayMember({
          type: "object",
          name: "spec",
          fields: [str("label", "Label", 2, 40), str("value", "Value", 1, 120)],
          preview: { select: { title: "label", subtitle: "value" } },
        }),
      ],
      validation: (r) =>
        r
          .required()
          .min(4)
          .custom((rows?: { label?: string }[]) => {
            const labels = (rows ?? []).map((x) => x.label);
            const missing = ["Form factor", "Warranty"].filter((l) => !labels.includes(l));
            return missing.length ? `Add rows: ${missing.join(", ")}` : true;
          }),
    }),
    stringArray("useCases", "Use cases", { min: 3, itemMax: 200 }),
    defineField({
      name: "datasheetFile",
      title: "Datasheet (PDF)",
      type: "file",
      options: { accept: "application/pdf" },
      validation: requiredUnless("datasheetPath", "Upload the vendor datasheet PDF"),
    }),
    defineField({
      name: "datasheetPath",
      title: "Placeholder datasheet path",
      type: "string",
      readOnly: true,
      description: "Imported placeholder. An uploaded PDF above replaces it.",
    }),
    ...editorialFields,
  ],
  preview: { select: { title: "name", subtitle: "category.name", ...media.select } },
});

export const partner = defineType({
  name: "partner",
  title: "Partner",
  type: "document",
  fields: [
    str("name", "Name", 2, 60),
    slugField("name"),
    orderField,
    defineField({
      name: "logoImage",
      title: "Logo",
      type: "image",
      description: "Official logo from the vendor, used with permission (SVG or PNG).",
      fields: [
        defineField({
          name: "alt",
          title: "Alt text",
          type: "string",
          description: "The brand name.",
          validation: (r) => r.required(),
        }),
      ],
      validation: requiredUnless("logoPath", "Upload the partner logo"),
    }),
    defineField({
      name: "logoPath",
      title: "Placeholder logo path",
      type: "string",
      readOnly: true,
      description: "Imported text wordmark. An uploaded logo above replaces it.",
    }),
    defineField({
      name: "domain",
      title: "Domains",
      type: "array",
      description: "The first domain is where the partner is listed on /partners.",
      of: [defineArrayMember({ type: "string" })],
      options: { list: partnerDomain.options.map((d) => ({ title: d, value: d })) },
      validation: (r) => r.required().min(1).unique(),
    }),
    defineField({
      name: "website",
      type: "url",
      validation: (r) => r.required().uri({ scheme: ["https", "http"] }),
    }),
    str("level", "Partnership level", 2, 60, "Confirmed level, e.g. “Gold Partner”."),
    stringArray("capabilities", "Certified capabilities", { min: 1, max: 5, itemMax: 60 }),
    txt(
      "intro",
      "Introduction",
      20,
      320,
      3,
      "One or two sentences shown when a visitor hovers over the logo on /partners.",
    ),
    defineField({
      name: "logoShape",
      title: "Logo shape",
      type: "string",
      description: "Square for stacked logos (icon above the name); they are shown taller.",
      options: {
        list: [
          { title: "Wide", value: "wide" },
          { title: "Square", value: "square" },
        ],
        layout: "radio",
      },
      initialValue: "wide",
    }),
  ],
  preview: { select: { title: "name", subtitle: "level", media: "logoImage" } },
});
