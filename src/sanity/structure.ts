import type { StructureResolver } from "sanity/structure";

const list = (S: Parameters<StructureResolver>[0], type: string, title: string) =>
  S.documentTypeListItem(type).title(title);

/** Studio sidebar, grouped the way the site is organised. */
export const structure: StructureResolver = (S) =>
  S.list()
    .title("Bluedge content")
    .items([
      S.listItem()
        .title("Site settings")
        .id("siteSettings")
        .child(
          S.document().schemaType("siteSettings").documentId("siteSettings").title("Site settings"),
        ),
      S.divider(),
      list(S, "service", "Services"),
      list(S, "industry", "Industries"),
      S.listItem()
        .title("Products")
        .child(
          S.list()
            .title("Products")
            .items([list(S, "productCategory", "Categories"), list(S, "product", "Products")]),
        ),
      list(S, "partner", "Partners"),
      S.divider(),
      list(S, "caseStudy", "Case studies"),
      list(S, "post", "Posts"),
      S.divider(),
      list(S, "teamMember", "Team"),
      list(S, "job", "Jobs"),
      list(S, "testimonial", "Testimonials"),
      list(S, "faq", "FAQs"),
      S.divider(),
      list(S, "imageSlot", "Image slots"),
    ]);
