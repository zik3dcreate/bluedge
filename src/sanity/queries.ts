/**
 * GROQ for the whole site in one request. The dataset is small (well under a
 * few hundred documents), so one cached query beats many: it is fetched once,
 * tagged "sanity", and revalidated by the /api/revalidate webhook on publish.
 *
 * Each projection returns exactly the field names of the zod schemas in
 * src/content/schemas.ts. References come back as slugs, image slots as slot IDs.
 */
import { groq } from "next-sanity";

const ordered = "| order(coalesce(order, 999) asc, _createdAt asc)";
const editorial = `"draft": coalesce(draft, false), todo, seoDescription`;
const slug = `"slug": slug.current`;
const titled = "{ title, text }";
const stat = "{ value, label }";

export const SITE_QUERY = groq`{
  "services": *[_type == "service" && defined(slug.current)] ${ordered} {
    ${editorial}, ${slug}, title, icon, "image": image->slotId, heroHeadline, summary,
    problem { title, text }, "detailImage": detailImage->slotId,
    stats[] ${stat}, included[] ${titled}, challenges[] ${titled}, approach[] ${titled},
    "partners": partners[]->slug.current,
    "faqs": faqs[] { "id": _key, question, answer }
  },
  "industries": *[_type == "industry" && defined(slug.current)] ${ordered} {
    ${editorial}, ${slug}, name, icon, "image": image->slotId, summary, headline, intro,
    priorities[] ${titled}, "services": services[]->slug.current,
    "compliance": compliance { title, text, "needsReview": coalesce(needsReview, true) }
  },
  "productCategories": *[_type == "productCategory" && defined(slug.current)] ${ordered} {
    ${editorial}, ${slug}, name, "service": service->slug.current, icon,
    "image": image->slotId, summary
  },
  "products": *[_type == "product" && defined(slug.current)] ${ordered} {
    ${editorial}, ${slug}, name, "brand": brand->slug.current,
    "category": category->slug.current, "image": image->slotId,
    "gallery": gallery[]->slotId, summary, keyFeatures, specs[] { label, value }, useCases,
    "datasheet": coalesce(datasheetFile.asset->url, datasheetPath)
  },
  "partners": *[_type == "partner" && defined(slug.current)] ${ordered} {
    name, ${slug}, "logo": coalesce(logoImage.asset->url, logoPath), domain, website, level,
    capabilities, intro, logoShape
  },
  "caseStudies": *[_type == "caseStudy" && defined(slug.current)] | order(date desc) {
    ${editorial}, ${slug}, title, client, date,
    "pdf": coalesce(pdfFile.asset->url, pdfPath),
    "industry": industry->slug.current, "services": services[]->slug.current,
    "image": image->slotId, summary, featuredStat ${stat}, challenge, solution,
    "vendors": vendors[]->slug.current, results[] ${stat}, quote { text, name, role }
  },
  "posts": *[_type == "post" && defined(slug.current)] | order(date desc) {
    ${editorial}, ${slug}, title, type, excerpt, date, "author": author->slug.current, tags,
    "image": image->slotId, "downloadUrl": coalesce(downloadFile.asset->url, downloadPath), body
  },
  "team": *[_type == "teamMember" && defined(slug.current)] ${ordered} {
    ${editorial}, ${slug}, name, role, group, bio, "image": image->slotId, linkedin
  },
  "jobs": *[_type == "job" && defined(slug.current)] ${ordered} {
    ${editorial}, ${slug}, title, department, location, type, experience, postedAt, summary,
    responsibilities, requirements, niceToHave
  },
  "testimonials": *[_type == "testimonial" && defined(id.current)] ${ordered} {
    ${editorial}, "id": id.current, quote, name, role, company,
    "industry": industry->slug.current
  },
  "faqs": *[_type == "faq" && defined(id.current)] ${ordered} {
    "id": id.current, question, answer
  },
  "imageSlots": *[_type == "imageSlot" && defined(slotId) && defined(desktop.asset)] {
    slotId, alt, desktop { asset, crop, hotspot }, mobile { asset, crop, hotspot }
  },
  "settings": *[_type == "siteSettings"][0] {
    phoneDisplay, phoneE164, email, whatsapp, hours,
    address { line1, line2, city, country, mapUrl, mapEmbedUrl },
    social { linkedin, facebook, x, instagram, youtube }
  }
}`;
