/** Case studies, posts, team, jobs, testimonials and FAQs. */
import { defineArrayMember, defineField, defineType } from "sanity";
import { postType } from "@/content/schemas";
import {
  editorialFields,
  orderField,
  refArray,
  requiredUnless,
  seoDescriptionField,
  slotRef,
  slugField,
  str,
  stringArray,
  txt,
} from "./fields";

const isoDate = (name: string, title: string) =>
  defineField({
    name,
    title,
    type: "date",
    options: { dateFormat: "D MMM YYYY" },
    validation: (r) => r.required(),
  });

const paragraphs = (name: string, title: string) =>
  defineField({
    name,
    title,
    type: "array",
    description: "One entry per paragraph.",
    of: [defineArrayMember({ type: "text", rows: 4, validation: (r) => r.min(40).max(800) })],
    validation: (r) => r.required().min(1),
  });

export const caseStudy = defineType({
  name: "caseStudy",
  title: "Case study",
  type: "document",
  fields: [
    str("title", "Title", 10, 90),
    slugField(),
    str("client", "Client", 3, 80, "Anonymised unless the client approved being named."),
    isoDate("date", "Published"),
    defineField({
      name: "industry",
      type: "reference",
      to: [{ type: "industry" }],
      validation: (r) => r.required(),
    }),
    refArray("services", "Services", "service", { min: 1 }),
    slotRef(),
    txt("summary", "Summary", 40, 300, 3),
    seoDescriptionField,
    defineField({
      name: "featuredStat",
      title: "Card stat",
      type: "stat",
      validation: (r) => r.required(),
    }),
    paragraphs("challenge", "Challenge"),
    paragraphs("solution", "Solution"),
    refArray("vendors", "Vendors used", "partner", { min: 1 }),
    defineField({
      name: "results",
      title: "Results (4)",
      type: "array",
      of: [defineArrayMember({ type: "stat" })],
      validation: (r) => r.required().length(4),
    }),
    defineField({
      name: "quote",
      title: "Client quote",
      type: "object",
      fields: [
        txt("text", "Quote", 20, 400, 3),
        str("name", "Name", 2, 80),
        str("role", "Role", 2, 80),
      ],
      validation: (r) => r.required(),
    }),
    defineField({
      name: "pdfFile",
      title: "Downloadable PDF",
      type: "file",
      options: { accept: "application/pdf" },
      validation: requiredUnless("pdfPath", "Upload the case study PDF"),
    }),
    defineField({
      name: "pdfPath",
      title: "Placeholder PDF path",
      type: "string",
      readOnly: true,
      description: "Imported placeholder. An uploaded PDF above replaces it.",
    }),
    ...editorialFields,
  ],
  orderings: [{ title: "Newest", name: "dateDesc", by: [{ field: "date", direction: "desc" }] }],
  preview: { select: { title: "title", subtitle: "client", media: "image.desktop" } },
});

export const post = defineType({
  name: "post",
  title: "Post",
  type: "document",
  fields: [
    str("title", "Title", 10, 110),
    slugField(),
    defineField({
      name: "type",
      type: "string",
      options: { list: postType.options.map((t) => ({ title: t, value: t })), layout: "radio" },
      validation: (r) => r.required(),
    }),
    txt("excerpt", "Excerpt", 40, 300, 3),
    seoDescriptionField,
    isoDate("date", "Published"),
    defineField({
      name: "author",
      type: "reference",
      to: [{ type: "teamMember" }],
      validation: (r) => r.required(),
    }),
    defineField({
      name: "tags",
      type: "array",
      of: [
        defineArrayMember({
          type: "string",
          validation: (r) =>
            r.custom((v) =>
              !v || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v)
                ? true
                : "Lowercase words joined by hyphens",
            ),
        }),
      ],
      options: { layout: "tags" },
      validation: (r) => r.required().min(1),
    }),
    slotRef("image", "Cover image"),
    defineField({
      name: "body",
      title: "Body (Markdown)",
      type: "text",
      rows: 30,
      description:
        'Markdown with ## headings (they build the table of contents), lists and tables. Also available: <Callout type="info|tip|warning" title="…">…</Callout> and <Figure slot="image-slot-id" caption="…" />. Images must be image slots.',
      validation: (r) => r.required().min(200).max(50000),
    }),
    defineField({
      name: "downloadFile",
      title: "Whitepaper PDF",
      type: "file",
      options: { accept: "application/pdf" },
      hidden: ({ document }) => document?.type !== "whitepaper",
    }),
    defineField({
      name: "downloadPath",
      title: "Download path",
      type: "string",
      readOnly: true,
      hidden: true,
    }),
    ...editorialFields,
  ],
  orderings: [{ title: "Newest", name: "dateDesc", by: [{ field: "date", direction: "desc" }] }],
  preview: { select: { title: "title", subtitle: "type", media: "image.desktop" } },
});

export const teamMember = defineType({
  name: "teamMember",
  title: "Team member",
  type: "document",
  fields: [
    str("name", "Name", 2, 80),
    slugField("name"),
    orderField,
    str("role", "Role", 2, 80),
    defineField({
      name: "group",
      type: "string",
      options: { list: ["leadership", "team"], layout: "radio" },
      initialValue: "team",
      validation: (r) => r.required(),
    }),
    txt("bio", "Bio", 20, 800),
    slotRef("image", "Headshot"),
    defineField({ name: "linkedin", title: "LinkedIn URL", type: "url" }),
    ...editorialFields,
  ],
  preview: { select: { title: "name", subtitle: "role", media: "image.desktop" } },
});

export const job = defineType({
  name: "job",
  title: "Job",
  type: "document",
  fields: [
    str("title", "Title", 3, 80),
    slugField(),
    orderField,
    str("department", "Department", 2, 40),
    str("location", "Location", 2, 80),
    defineField({
      name: "type",
      type: "string",
      options: { list: ["full-time", "part-time", "contract", "internship"] },
      validation: (r) => r.required(),
    }),
    str("experience", "Experience", 2, 40, "e.g. “3–5 years”"),
    isoDate("postedAt", "Posted"),
    txt("summary", "Summary", 40, 500, 3),
    seoDescriptionField,
    stringArray("responsibilities", "Responsibilities", { min: 3 }),
    stringArray("requirements", "Requirements", { min: 3 }),
    stringArray("niceToHave", "Nice to have", { min: 0 }),
    ...editorialFields,
  ],
  preview: { select: { title: "title", subtitle: "department" } },
});

export const testimonial = defineType({
  name: "testimonial",
  title: "Testimonial",
  type: "document",
  fields: [
    slugField("name", "id", "ID"),
    orderField,
    txt("quote", "Quote", 30, 500, 3),
    str("name", "Name", 2, 80),
    str("role", "Role", 2, 80),
    str("company", "Company", 2, 80),
    defineField({ name: "industry", type: "reference", to: [{ type: "industry" }] }),
    ...editorialFields,
  ],
  preview: { select: { title: "name", subtitle: "company" } },
});

export const faq = defineType({
  name: "faq",
  title: "FAQ",
  type: "document",
  description: "General FAQs (About page). Service FAQs live on each service.",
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
    slugField("question", "id", "ID"),
    orderField,
    txt("answer", "Answer", 40, 1200),
  ],
  preview: { select: { title: "question" } },
});
