/**
 * Field helpers shared by the Studio schemas. Limits mirror the zod schemas
 * in src/content/schemas.ts, so content that publishes in Studio also passes
 * the site's validation.
 */
import { defineArrayMember, defineField, type StringRule, type ValidationContext } from "sanity";
import { slotDefinitions } from "@/config/images";
import { ICON_NAMES } from "@/content/icon-names";

const KEBAB = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Short single-line text with zod-matching length limits. */
export const str = (name: string, title: string, min = 1, max = 120, description?: string) =>
  defineField({
    name,
    title,
    type: "string",
    description,
    validation: (r: StringRule) => r.required().min(min).max(max),
  });

/** Multi-line plain text. */
export const txt = (
  name: string,
  title: string,
  min = 1,
  max = 2000,
  rows = 4,
  description?: string,
) =>
  defineField({
    name,
    title,
    type: "text",
    rows,
    description,
    validation: (r) => r.required().min(min).max(max),
  });

export const slugField = (source = "title", name = "slug", title = "URL slug") =>
  defineField({
    name,
    title,
    type: "slug",
    description: "Lowercase words joined by hyphens. Changing it changes the page URL.",
    options: { source, maxLength: 96 },
    validation: (r) =>
      r
        .required()
        .custom((v) =>
          !v?.current || KEBAB.test(v.current) ? true : "Use a-z, 0-9 and hyphens only",
        ),
  });

/** Optional hand-written meta description (search results). */
export const seoDescriptionField = defineField({
  name: "seoDescription",
  title: "Search description (optional)",
  type: "text",
  rows: 3,
  description:
    "140–160 characters, shown in Google results. Leave empty to build one from the summary.",
  validation: (r) => r.min(140).max(160),
});

export const orderField = defineField({
  name: "order",
  title: "Sort order",
  type: "number",
  description: "Lower numbers come first.",
  initialValue: 100,
});

/** "Draft" here means the facts still need confirming, not Sanity's own draft/publish. */
export const editorialFields = [
  defineField({
    name: "draft",
    title: "Needs confirming",
    type: "boolean",
    description: "Content not final yet. Hidden on the live site when CONTENT_HIDE_DRAFTS=true.",
    initialValue: true,
  }),
  defineField({
    name: "todo",
    title: "TODO notes",
    type: "array",
    description: "Facts to check before launch (not shown on the site).",
    of: [defineArrayMember({ type: "string" })],
  }),
];

export const iconField = defineField({
  name: "icon",
  title: "Icon",
  type: "string",
  options: { list: ICON_NAMES.map((n) => ({ title: n, value: n })) },
  validation: (r) => r.required(),
});

/** Reference to an Image slot document (photo, alt and crops are edited there). */
export const slotRef = (name = "image", title = "Image", description?: string) =>
  defineField({
    name,
    title,
    type: "reference",
    to: [{ type: "imageSlot" }],
    description: description ?? "Pick an image slot. Replace the photo by editing the slot.",
    validation: (r) => r.required(),
  });

export const refArray = (
  name: string,
  title: string,
  to: string,
  { min = 0, max }: { min?: number; max?: number } = {},
) =>
  defineField({
    name,
    title,
    type: "array",
    of: [defineArrayMember({ type: "reference", to: [{ type: to }] })],
    validation: (r) => {
      let rule = r.unique();
      if (min) rule = rule.required().min(min);
      if (max) rule = rule.max(max);
      return rule;
    },
  });

/** Array of {title, text} objects, optionally with an exact length. */
export const titledArray = (name: string, title: string, length?: number) =>
  defineField({
    name,
    title,
    type: "array",
    of: [defineArrayMember({ type: "titledText" })],
    description: length ? `Exactly ${length}.` : undefined,
    validation: (r) => (length ? r.required().length(length) : r.required().min(1)),
  });

export const stringArray = (
  name: string,
  title: string,
  { min = 1, max, itemMax = 300 }: { min?: number; max?: number; itemMax?: number } = {},
) =>
  defineField({
    name,
    title,
    type: "array",
    of: [defineArrayMember({ type: "string", validation: (r) => r.max(itemMax) })],
    validation: (r) => {
      let rule = min ? r.required().min(min) : r;
      if (max) rule = rule.max(max);
      return rule;
    },
  });

export const SLOT_IDS = Object.keys(slotDefinitions);

type CustomRule<R> = {
  custom: (fn: (value: unknown, ctx: ValidationContext) => true | string) => R;
};

/** Rule helper: a file/image field is required unless a sibling field is filled. */
export const requiredUnless =
  (other: string, message: string) =>
  <R extends CustomRule<R>>(r: R): R =>
    r.custom((value, ctx) =>
      value || (ctx.document as Record<string, unknown> | undefined)?.[other] ? true : message,
    );
