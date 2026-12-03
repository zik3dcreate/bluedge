/**
 * Shared validation schemas and the pure helpers behind the forms backend:
 * CV sniffing, rate limiting, admin auth, admin filters and CSV export.
 */
import { describe, expect, it } from "vitest";
import { isAdminAuthorized } from "@/lib/admin/auth";
import { csvCell, toCsv } from "@/lib/admin/csv";
import { filtersToQuery, parseAdminFilters, whereFor } from "@/lib/admin/filters";
import { cvExtension, cvMetaOk, isCvKey, newCvKey, sniffCv } from "@/lib/forms/cv";
import { memoryRateLimiter } from "@/lib/forms/rate-limit";
import { applicationFieldsSchema, cvUploadRequestSchema } from "@/lib/validation/application";
import { contactSchema } from "@/lib/validation/contact";
import { attributionSchema, formMetaSchema, newsletterSchema } from "@/lib/validation/submission";

const enquiry = {
  kind: "enquiry" as const,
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

describe("contact schema (server side)", () => {
  it("rejects values that aren't in the form's option lists", () => {
    const r = contactSchema.safeParse({ ...enquiry, service: "<script>" });
    expect(r.success).toBe(false);
    const q = contactSchema.safeParse({
      ...enquiry,
      kind: "quote",
      company: "Acme",
      product: "Firewalls",
      budget: "a-billion",
      timeline: "asap",
    });
    expect(q.success ? [] : q.error.issues.map((i) => i.path[0])).toContain("budget");
  });

  it("trims input and requires consent", () => {
    const r = contactSchema.safeParse({ ...enquiry, name: "  Ali  " });
    expect(r.success && r.data.name).toBe("Ali");
    expect(contactSchema.safeParse({ ...enquiry, consent: false }).success).toBe(false);
  });
});

describe("application fields schema", () => {
  const fields = {
    jobSlug: "network-engineer",
    name: "Test User",
    email: "test@example.com",
    phone: "+92 300 0000000",
    linkedin: "",
    message: "",
    consent: true,
  };
  it("accepts a slug and rejects anything that isn't one", () => {
    expect(applicationFieldsSchema.safeParse(fields).success).toBe(true);
    expect(applicationFieldsSchema.safeParse({ ...fields, jobSlug: "../etc" }).success).toBe(false);
  });
  it("only accepts https LinkedIn URLs", () => {
    expect(
      applicationFieldsSchema.safeParse({ ...fields, linkedin: "https://evil.example/x" }).success,
    ).toBe(false);
    expect(
      applicationFieldsSchema.safeParse({
        ...fields,
        linkedin: "https://www.linkedin.com/in/someone",
      }).success,
    ).toBe(true);
  });
  it("upload requests need a name, positive size and type", () => {
    expect(
      cvUploadRequestSchema.safeParse({ fileName: "cv.pdf", size: 0, contentType: "x" }).success,
    ).toBe(false);
  });
});

describe("newsletter, meta and attribution schemas", () => {
  it("normalises the email", () => {
    const r = newsletterSchema.safeParse({ email: "  Someone@Example.COM " });
    expect(r.success && r.data.email).toBe("someone@example.com");
    expect(newsletterSchema.safeParse({ email: "nope" }).success).toBe(false);
  });
  it("drops bad attribution instead of failing the submission", () => {
    expect(attributionSchema.parse({ utmSource: 42 })).toEqual({});
    expect(attributionSchema.parse({ utmSource: "linkedin", sourcePage: "/contact" })).toEqual({
      utmSource: "linkedin",
      sourcePage: "/contact",
    });
  });
  it("defaults missing meta fields", () => {
    expect(formMetaSchema.parse({})).toMatchObject({ turnstileToken: "", website: "" });
  });
});

describe("CV helpers", () => {
  const bytes = (s: string) => new TextEncoder().encode(s);
  it("sniffs the real file type from the first bytes", () => {
    expect(sniffCv(bytes("%PDF-1.7 ..."), "pdf")).toBe(true);
    expect(sniffCv(bytes("MZ\x90\x00 executable"), "pdf")).toBe(false);
    expect(sniffCv(new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0x14]), "docx")).toBe(true);
    expect(sniffCv(bytes("%PDF-"), "docx")).toBe(false);
  });
  it("only accepts keys it generated", () => {
    const key = newCvKey("pdf", new Date("2026-12-03T00:00:00Z"));
    expect(key).toMatch(/^cv\/2026\/12\/.+\.pdf$/);
    expect(isCvKey(key)).toBe(true);
    expect(isCvKey("cv/2026/12/../../secrets.pdf")).toBe(false);
    expect(isCvKey("other/2026/12/x.pdf")).toBe(false);
  });
  it("checks size and declared type", () => {
    expect(cvExtension("My CV.PDF")).toBe("pdf");
    expect(cvExtension("cv.doc")).toBeUndefined();
    expect(cvMetaOk({ size: 1000, contentType: "application/pdf", ext: "pdf" })).toBe(true);
    expect(cvMetaOk({ size: 6 * 1024 * 1024, contentType: "application/pdf", ext: "pdf" })).toBe(
      false,
    );
    expect(cvMetaOk({ size: 1000, contentType: "image/png", ext: "pdf" })).toBe(false);
  });
});

describe("in-memory rate limiter", () => {
  it("allows 5 per window per key, then blocks until the window passes", async () => {
    let t = 0;
    const limit = memoryRateLimiter(5, 600_000, () => t);
    for (let i = 0; i < 5; i++) expect((await limit("contact:1.2.3.4")).success).toBe(true);
    expect((await limit("contact:1.2.3.4")).success).toBe(false);
    expect((await limit("contact:5.6.7.8")).success).toBe(true);
    t = 600_001;
    expect((await limit("contact:1.2.3.4")).success).toBe(true);
  });
});

describe("admin basic auth", () => {
  const env = { ADMIN_USER: "admin", ADMIN_PASSWORD: "s3cret:with:colons" };
  const basic = (s: string) => `Basic ${btoa(s)}`;
  it("accepts the right credentials only", () => {
    expect(isAdminAuthorized(basic("admin:s3cret:with:colons"), env)).toBe(true);
    expect(isAdminAuthorized(basic("admin:wrong"), env)).toBe(false);
    expect(isAdminAuthorized(basic("root:s3cret:with:colons"), env)).toBe(false);
    expect(isAdminAuthorized("Bearer x", env)).toBe(false);
    expect(isAdminAuthorized(null, env)).toBe(false);
  });
  it("is disabled until both variables are set", () => {
    expect(isAdminAuthorized(basic("admin:"), { ADMIN_USER: "admin" })).toBe(false);
  });
});

describe("admin filters", () => {
  it("ignores unknown values", () => {
    expect(
      parseAdminFilters({ type: "users", status: "HIRED", from: "yesterday", page: "-2" }),
    ).toEqual({
      type: "leads",
      status: undefined,
      q: undefined,
      from: undefined,
      to: undefined,
      page: 1,
    });
    expect(parseAdminFilters({ type: "applications", status: "HIRED" }).status).toBe("HIRED");
  });
  it("builds an inclusive date range and a case-insensitive search", () => {
    const where = whereFor(parseAdminFilters({ q: "acme", from: "2026-12-01", to: "2026-12-03" }));
    expect(where.createdAt).toEqual({
      gte: new Date("2026-12-01T00:00:00Z"),
      lt: new Date("2026-12-04T00:00:00Z"),
    });
    expect(where.OR).toHaveLength(3);
  });
  it("round-trips through the query string", () => {
    expect(filtersToQuery({ type: "quotes", status: "NEW", page: 1, q: "" })).toBe(
      "?type=quotes&status=NEW",
    );
  });
});

describe("CSV export", () => {
  it("quotes special characters and neutralises formulas", () => {
    expect(csvCell('He said "hi", then left')).toBe('"He said ""hi"", then left"');
    expect(csvCell('=HYPERLINK("http://x")')).toBe('"\'=HYPERLINK(""http://x"")"');
    expect(csvCell("+92 300")).toBe("'+92 300");
    expect(csvCell(null)).toBe("");
  });
  it("writes a BOM, a header and CRLF rows", () => {
    const csv = toCsv([{ key: "name", label: "Name" }], [{ name: "Ali" }, { name: "Sara" }]);
    expect(csv).toBe("﻿Name\r\nAli\r\nSara\r\n");
  });
});
