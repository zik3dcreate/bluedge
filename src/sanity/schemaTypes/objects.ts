import { defineField, defineType } from "sanity";

export const titledText = defineType({
  name: "titledText",
  title: "Title and text",
  type: "object",
  fields: [
    defineField({
      name: "title",
      type: "string",
      validation: (r) => r.required().min(2).max(80),
    }),
    defineField({
      name: "text",
      type: "text",
      rows: 3,
      validation: (r) => r.required().min(10).max(400),
    }),
  ],
  preview: { select: { title: "title", subtitle: "text" } },
});

export const stat = defineType({
  name: "stat",
  title: "Stat",
  type: "object",
  fields: [
    defineField({
      name: "value",
      type: "string",
      description: 'Display value, e.g. "24/7", "99.9%", "<15 min".',
      validation: (r) => r.required().max(16),
    }),
    defineField({ name: "label", type: "string", validation: (r) => r.required().max(60) }),
  ],
  preview: { select: { title: "value", subtitle: "label" } },
});

/** FAQ inside a service page (its array key becomes the FAQ id). */
export const faqItem = defineType({
  name: "faqItem",
  title: "FAQ",
  type: "object",
  fields: [
    defineField({
      name: "question",
      type: "string",
      validation: (r) =>
        r
          .required()
          .min(10)
          .max(200)
          .custom((q) => (!q || q.trim().endsWith("?") ? true : "End the question with '?'")),
    }),
    defineField({
      name: "answer",
      type: "text",
      rows: 4,
      validation: (r) => r.required().min(40).max(1200),
    }),
  ],
  preview: { select: { title: "question", subtitle: "answer" } },
});
