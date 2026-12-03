/**
 * Form validation (CV upload rules, enquiry vs quote) and careers links.
 */
import { describe, expect, it } from "vitest";
import { generateStaticParams as jobParams } from "@/app/careers/[slug]/page";
import { loadContent } from "@/content/load";
import { jobHref, jobPostingJsonLd } from "@/lib/careers";
import { applicationSchema, CV_MAX_BYTES } from "@/lib/validation/application";
import { contactSchema } from "@/lib/validation/contact";

const file = (name: string, type: string, bytes = 1000) =>
  new File([new Uint8Array(bytes)], name, { type });

const application = (cv: unknown) => ({
  jobSlug: "network-engineer",
  name: "Test User",
  email: "test@example.com",
  phone: "+92 300 0000000",
  linkedin: "",
  message: "",
  cv,
  consent: true,
});

const cvError = (cv: unknown) => {
  const r = applicationSchema.safeParse(application(cv));
  return r.success ? undefined : r.error.issues.find((i) => i.path[0] === "cv")?.message;
};

describe("application form: CV upload", () => {
  it("accepts a PDF and a DOCX up to 5 MB", () => {
    expect(cvError(file("cv.pdf", "application/pdf"))).toBeUndefined();
    expect(
      cvError(
        file(
          "cv.docx",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          CV_MAX_BYTES,
        ),
      ),
    ).toBeUndefined();
  });

  it("rejects a missing CV", () => {
    expect(cvError(undefined)).toMatch(/attach your CV/);
  });

  it("rejects other file types, even when renamed", () => {
    expect(cvError(file("cv.exe", "application/x-msdownload"))).toMatch(/PDF or DOCX/);
    expect(cvError(file("cv.doc", "application/msword"))).toMatch(/PDF or DOCX/);
    expect(cvError(file("cv.pdf", "image/png"))).toMatch(/PDF or DOCX/);
  });

  it("rejects files over 5 MB", () => {
    expect(cvError(file("cv.pdf", "application/pdf", CV_MAX_BYTES + 1))).toMatch(/5 MB/);
  });
});

describe("contact form: enquiry vs quote", () => {
  const base = {
    name: "Test User",
    email: "test@example.com",
    phone: "",
    company: "",
    service: "cybersecurity",
    message: "We need help with our firewall refresh project.",
    product: "",
    scope: "",
    budget: "",
    timeline: "",
    consent: true as const,
  };

  it("an empty quote reports base and quote errors in one pass", () => {
    const r = contactSchema.safeParse({
      ...base,
      name: "",
      message: "",
      kind: "quote",
    });
    const fields = r.success ? [] : r.error.issues.map((i) => i.path[0]);
    expect(fields).toEqual(
      expect.arrayContaining(["name", "message", "company", "product", "budget", "timeline"]),
    );
  });

  it("enquiries don't need quote fields", () => {
    expect(contactSchema.safeParse({ ...base, kind: "enquiry" }).success).toBe(true);
  });

  it("quotes require company, product, budget and timeline", () => {
    const r = contactSchema.safeParse({ ...base, kind: "quote" });
    expect(r.success).toBe(false);
    const fields = r.success ? [] : r.error.issues.map((i) => i.path[0]);
    expect(fields).toEqual(expect.arrayContaining(["company", "product", "budget", "timeline"]));
    expect(
      contactSchema.safeParse({
        ...base,
        kind: "quote",
        company: "Acme",
        product: "2 firewalls",
        budget: "1m-5m",
        timeline: "asap",
      }).success,
    ).toBe(true);
  });
});

describe("careers", () => {
  const content = loadContent();

  it("every job links to a pre-rendered role page", async () => {
    const built = new Set((await jobParams()).map((p) => jobHref(p.slug)));
    for (const job of content.jobs) expect(built.has(jobHref(job.slug)), job.slug).toBe(true);
  });

  it("JobPosting JSON-LD has the required fields", () => {
    for (const job of content.jobs) {
      const ld = jobPostingJsonLd(job, ["Benefit"], "Karachi");
      expect(ld["@type"]).toBe("JobPosting");
      expect(ld.title).toBe(job.title);
      expect(ld.datePosted).toBe(job.postedAt);
      expect(ld.validThrough > job.postedAt).toBe(true);
      expect(ld.hiringOrganization.name).toBeTruthy();
      expect(ld.jobLocation.address.addressCountry).toBe("PK");
      expect(ld.description).toContain("<li>");
    }
  });
});
