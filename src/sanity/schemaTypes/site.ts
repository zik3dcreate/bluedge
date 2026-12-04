/** Image slots and the Site settings singleton. */
import { defineField, defineType } from "sanity";
import { slotDefinitions, type ImageSlotId } from "@/config/images";
import { SLOT_IDS } from "./fields";

const size = (id: string) => {
  const d = slotDefinitions[id as ImageSlotId] as
    { desktop: number[]; mobile: number[] } | undefined;
  return d ? `desktop ${d.desktop.join("×")}, mobile ${d.mobile.join("×")}` : "";
};

const photo = (name: "desktop" | "mobile", title: string, description: string, required: boolean) =>
  defineField({
    name,
    title,
    type: "image",
    description,
    options: { hotspot: true, accept: "image/*" },
    validation: required ? (r) => r.required() : undefined,
  });

/**
 * One document per slot in src/config/images.ts. The slot's crop sizes stay
 * in code (design decisions); editors set the photo, its crop and hotspot,
 * and the alt text. Slots without a document keep the placeholder photo.
 */
export const imageSlot = defineType({
  name: "imageSlot",
  title: "Image slot",
  type: "document",
  fields: [
    defineField({
      name: "slotId",
      title: "Slot",
      type: "string",
      options: { list: SLOT_IDS.map((id) => ({ title: `${id} (${size(id)})`, value: id })) },
      readOnly: ({ document }) => Boolean(document?._createdAt && document?.slotId),
      validation: (r) =>
        r.required().custom(async (value, ctx) => {
          if (!value) return true;
          const id = ctx.document?._id.replace(/^drafts\./, "");
          const taken = await ctx
            .getClient({ apiVersion: "2025-06-01" })
            .fetch<number>(
              `count(*[_type == "imageSlot" && slotId == $value && !(_id in [$id, "drafts." + $id])])`,
              { value, id },
            );
          return taken ? "Another document already uses this slot" : true;
        }),
    }),
    defineField({
      name: "alt",
      title: "Alt text",
      type: "string",
      description: "Describe what the photo shows. Required: screen readers read it aloud.",
      validation: (r) => r.required().min(5).max(200),
    }),
    defineField({
      name: "subject",
      title: "What the final photo should show",
      type: "text",
      rows: 2,
      readOnly: true,
    }),
    photo(
      "desktop",
      "Photo (desktop crop)",
      "Use “Edit” to set the crop and the hotspot (the subject). Tablet and desktop crops are cut around the hotspot.",
      true,
    ),
    photo(
      "mobile",
      "Mobile photo (optional)",
      "Leave empty to reuse the desktop photo, cut around the same hotspot for phones.",
      false,
    ),
  ],
  preview: {
    select: { title: "slotId", subtitle: "alt", media: "desktop" },
  },
});

const contactField = (name: string, title: string, description?: string) =>
  defineField({ name, title, type: "string", description });

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  groups: [
    { name: "contact", title: "Contact details", default: true },
    { name: "social", title: "Social links" },
  ],
  fields: [
    {
      ...contactField("phoneDisplay", "Phone (as displayed)", "e.g. +92 21 1234 5678"),
      group: "contact",
    },
    {
      ...defineField({
        name: "phoneE164",
        title: "Phone for tap-to-call",
        type: "string",
        description: "International format, e.g. +922112345678",
        validation: (r) => r.regex(/^\+\d{8,15}$/, { name: "E.164 number" }),
      }),
      group: "contact",
    },
    {
      ...defineField({ name: "email", type: "string", validation: (r) => r.email() }),
      group: "contact",
    },
    {
      ...defineField({
        name: "whatsapp",
        title: "WhatsApp number",
        type: "string",
        description: "Digits only, with country code, e.g. 923001234567",
        validation: (r) => r.regex(/^\d{8,15}$/, { name: "digits" }),
      }),
      group: "contact",
    },
    { ...contactField("hours", "Opening hours", "e.g. Mon–Fri, 9:00–18:00"), group: "contact" },
    defineField({
      name: "address",
      type: "object",
      group: "contact",
      fields: [
        contactField("line1", "Street / building"),
        contactField("line2", "Area (optional)"),
        contactField("city", "City"),
        contactField("country", "Country"),
        defineField({ name: "mapUrl", title: "Google Maps link", type: "url" }),
        defineField({
          name: "mapEmbedUrl",
          title: "Map embed URL",
          type: "url",
          description:
            "The src of Google Maps “Embed a map” (starts with https://www.google.com/maps/embed). The office map appears once set.",
          // The site's Content-Security-Policy only allows Google Maps iframes.
          validation: (rule) =>
            rule.custom((value?: string) =>
              !value || /^https:\/\/(www|maps)\.google\.com\/maps\/embed\?/.test(value)
                ? true
                : "Use the src from Google Maps → Share → Embed a map (https://www.google.com/maps/embed?…).",
            ),
        }),
      ],
    }),
    defineField({
      name: "social",
      title: "Social links",
      type: "object",
      group: "social",
      description: "Only links filled in here are shown in the footer.",
      fields: (["linkedin", "facebook", "x", "instagram", "youtube"] as const).map((n) =>
        defineField({ name: n, type: "url" }),
      ),
    }),
  ],
  preview: { prepare: () => ({ title: "Site settings" }) },
});
