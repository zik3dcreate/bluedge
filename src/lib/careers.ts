/** Careers helpers: URLs and JobPosting structured data. Pure (no server-only). */
import { LOGO } from "@/components/layout/logo";
import { siteConfig } from "@/config/site";
import type { Job } from "@/content/schemas";

/** The ONLY place a job URL is built. */
export const jobHref = (slug: string) => `/careers/${slug}`;

const EMPLOYMENT_TYPE: Record<Job["type"], string> = {
  "full-time": "FULL_TIME",
  "part-time": "PART_TIME",
  contract: "CONTRACTOR",
  internship: "INTERN",
};

const list = (title: string, items?: string[]) =>
  items?.length
    ? `<p><strong>${title}</strong></p><ul>${items.map((i) => `<li>${i}</li>`).join("")}</ul>`
    : "";

/**
 * Google JobPosting JSON-LD. `validThrough` defaults to 60 days after
 * posting. The location uses the city from site config (TODO until set).
 */
export function jobPostingJsonLd(job: Job, benefits: string[]) {
  const posted = new Date(`${job.postedAt}T00:00:00Z`);
  const validThrough = new Date(posted.getTime() + 60 * 24 * 60 * 60 * 1000);
  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: [
      `<p>${job.summary}</p>`,
      list("Responsibilities", job.responsibilities),
      list("Requirements", job.requirements),
      list("Nice to have", job.niceToHave),
      list("Benefits", benefits),
    ].join(""),
    datePosted: job.postedAt,
    validThrough: validThrough.toISOString().slice(0, 10),
    employmentType: EMPLOYMENT_TYPE[job.type],
    experienceRequirements: job.experience,
    industry: "Information Technology",
    occupationalCategory: job.department,
    hiringOrganization: {
      "@type": "Organization",
      name: siteConfig.name,
      sameAs: siteConfig.url,
      logo: new URL(LOGO.color, siteConfig.url).toString(),
    },
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: siteConfig.contact.address.city,
        addressCountry: "PK",
      },
    },
    url: new URL(jobHref(job.slug), siteConfig.url).toString(),
  };
}
