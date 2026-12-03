import { faqItem, stat, titledText } from "./objects";
import { industry, partner, product, productCategory, service } from "./offerings";
import { imageSlot, siteSettings } from "./site";
import { caseStudy, faq, job, post, teamMember, testimonial } from "./stories";

export const schemaTypes = [
  // objects
  titledText,
  stat,
  faqItem,
  // documents
  siteSettings,
  service,
  industry,
  productCategory,
  product,
  partner,
  caseStudy,
  post,
  teamMember,
  job,
  testimonial,
  faq,
  imageSlot,
];

/** Singletons: one fixed document each, no "create new" or delete. */
export const SINGLETONS = ["siteSettings"];
