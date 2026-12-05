/**
 * Form handlers end to end with every side effect faked: database repo,
 * mailer (and the Resend SDK itself), storage, Turnstile and the rate limiter.
 */
import { render } from "@react-email/render";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { prismaSubmissionRepo, type SubmissionRepo } from "@/lib/db/submissions";
import type { EmailMessage } from "@/lib/email/mailer";
import {
  handleApplication,
  handleContact,
  handleCvUploadRequest,
  handleNewsletter,
  type FormDeps,
} from "@/lib/forms/handlers";
import type { CvStorage } from "@/lib/forms/storage";

const sendMock = vi.fn();
vi.mock("resend", () => ({
  Resend: class {
    emails = { send: sendMock };
  },
}));

const PDF = new TextEncoder().encode("%PDF-1.7\n fake pdf body");
const EXE = new TextEncoder().encode("MZ\x90\x00 not a pdf at all");

function setup(overrides: Partial<FormDeps> = {}) {
  const repo = {
    createLead: vi.fn(async () => ({ id: "lead_1" })),
    createQuote: vi.fn(async () => ({ id: "quote_1" })),
    createApplication: vi.fn(async () => ({ id: "app_1" })),
    upsertSubscriber: vi.fn(async () => ({ confirmed: false })),
    confirmSubscriber: vi.fn(
      async () => ({ email: "reader@example.com" }) as { email: string } | null,
    ),
  } satisfies SubmissionRepo;
  const sent: EmailMessage[] = [];
  const files = new Map<string, { bytes: Uint8Array; contentType: string }>();
  const storage = {
    createUpload: vi.fn(async () => null as { url: string } | null),
    put: vi.fn(async (key: string, bytes: Uint8Array, contentType: string) => {
      files.set(key, { bytes, contentType });
    }),
    inspect: vi.fn(async (key: string) => {
      const f = files.get(key);
      return f
        ? { size: f.bytes.byteLength, contentType: f.contentType, head: f.bytes.subarray(0, 16) }
        : null;
    }),
    get: vi.fn(async () => null),
    delete: vi.fn(async (key: string) => void files.delete(key)),
  } satisfies CvStorage;
  const deps: FormDeps = {
    repo,
    mailer: { send: vi.fn(async (m: EmailMessage) => void sent.push(m)) },
    storage: () => storage,
    verifyTurnstile: vi.fn(async (token: string) => token === "good-token"),
    rateLimit: vi.fn(async () => ({ success: true })),
    findJobTitle: vi.fn(async (slug: string) =>
      slug === "network-engineer" ? "Network Engineer" : undefined,
    ),
    teamEmail: "team@bluedge.test",
    siteUrl: "https://bluedge.test",
    log: vi.fn(),
    ...overrides,
  };
  return { deps, repo, sent, storage, files };
}

const meta = (extra: Record<string, unknown> = {}) => ({
  turnstileToken: "good-token",
  website: "",
  attribution: { sourcePage: "/services/cybersecurity", utmSource: "linkedin", utmMedium: "cpc" },
  ...extra,
});

const enquiry = {
  kind: "enquiry",
  name: "Ayesha Khan",
  email: "ayesha@example.com",
  phone: "+92 300 1234567",
  company: "",
  service: "cybersecurity",
  message: "We need a review of our firewall rules before an audit.",
  product: "",
  scope: "",
  budget: "",
  timeline: "",
  consent: true,
};

const ctx = { ip: "203.0.113.7" };

describe("handleContact", () => {
  it("saves an enquiry with attribution and sends the team email and the auto-reply", async () => {
    const { deps, repo, sent } = setup();
    const result = await handleContact({ values: enquiry, meta: meta() }, ctx, deps);
    expect(result).toEqual({ ok: true });
    expect(deps.rateLimit).toHaveBeenCalledWith("enquiry:203.0.113.7");
    expect(repo.createLead).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "Ayesha Khan",
        company: null,
        service: "cybersecurity",
        sourcePage: "/services/cybersecurity",
        utmSource: "linkedin",
        utmMedium: "cpc",
        utmCampaign: null,
      }),
    );
    expect(sent.map((m) => m.to)).toEqual(["team@bluedge.test", "ayesha@example.com"]);
    expect(sent[0]?.replyTo).toBe("ayesha@example.com");
    expect(sent[0]?.subject).toMatch(/Ayesha Khan/);
  });

  it("saves a quote with product, quantity, budget and timeline", async () => {
    const { deps, repo } = setup();
    const values = {
      ...enquiry,
      kind: "quote",
      company: "Acme Textiles",
      product: "2 × next-gen firewalls",
      scope: "3 sites",
      budget: "1m-5m",
      timeline: "1-3-months",
    };
    expect(await handleContact({ values, meta: meta() }, ctx, deps)).toEqual({ ok: true });
    expect(deps.rateLimit).toHaveBeenCalledWith("quote:203.0.113.7");
    expect(repo.createLead).not.toHaveBeenCalled();
    expect(repo.createQuote).toHaveBeenCalledWith(
      expect.objectContaining({
        company: "Acme Textiles",
        product: "2 × next-gen firewalls",
        quantity: "3 sites",
        budgetRange: "1m-5m",
        timeline: "1-3-months",
      }),
    );
  });

  it("silently drops honeypot submissions (fake success, nothing saved or sent)", async () => {
    const { deps, repo, sent } = setup();
    const result = await handleContact(
      { values: enquiry, meta: meta({ website: "http://spam.example" }) },
      ctx,
      deps,
    );
    expect(result).toEqual({ ok: true });
    expect(deps.rateLimit).not.toHaveBeenCalled();
    expect(repo.createLead).not.toHaveBeenCalled();
    expect(sent).toHaveLength(0);
  });

  it("returns rate_limited before doing any work", async () => {
    const { deps, repo } = setup({ rateLimit: vi.fn(async () => ({ success: false })) });
    expect(await handleContact({ values: enquiry, meta: meta() }, ctx, deps)).toEqual({
      ok: false,
      code: "rate_limited",
    });
    expect(deps.verifyTurnstile).not.toHaveBeenCalled();
    expect(repo.createLead).not.toHaveBeenCalled();
  });

  it("returns field errors from the shared schema without calling Turnstile", async () => {
    const { deps } = setup();
    const result = await handleContact(
      { values: { ...enquiry, email: "nope", message: "short" }, meta: meta() },
      ctx,
      deps,
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.code).toBe("validation");
    expect(Object.keys(result.fieldErrors ?? {})).toEqual(
      expect.arrayContaining(["email", "message"]),
    );
    expect(deps.verifyTurnstile).not.toHaveBeenCalled();
  });

  it("rejects a bad Turnstile token", async () => {
    const { deps, repo } = setup();
    const result = await handleContact(
      { values: enquiry, meta: meta({ turnstileToken: "forged" }) },
      ctx,
      deps,
    );
    expect(result).toEqual({ ok: false, code: "captcha" });
    expect(deps.verifyTurnstile).toHaveBeenCalledWith("forged", "203.0.113.7");
    expect(repo.createLead).not.toHaveBeenCalled();
  });

  it("returns a server error (and sends nothing) when the database fails", async () => {
    const { deps, repo, sent } = setup();
    repo.createLead.mockRejectedValueOnce(new Error("connection refused"));
    expect(await handleContact({ values: enquiry, meta: meta() }, ctx, deps)).toEqual({
      ok: false,
      code: "server",
    });
    expect(sent).toHaveLength(0);
  });

  it("still succeeds when an email fails (the submission is saved)", async () => {
    const { deps } = setup({
      mailer: { send: vi.fn(async () => Promise.reject(new Error("Resend down"))) },
    });
    expect(await handleContact({ values: enquiry, meta: meta() }, ctx, deps)).toEqual({
      ok: true,
    });
    expect(deps.log).toHaveBeenCalledWith(expect.stringMatching(/email failed/), expect.any(Error));
  });

  it("pushes quotes to the CRM with readable labels when one is configured", async () => {
    const crm = { name: "hubspot", pushLead: vi.fn(async () => {}) };
    const { deps } = setup({ crm });
    const values = {
      ...enquiry,
      kind: "quote",
      company: "Acme Textiles",
      product: "2 × firewalls",
      scope: "",
      budget: "1m-5m",
      timeline: "asap",
    };
    expect(await handleContact({ values, meta: meta() }, ctx, deps)).toEqual({ ok: true });
    expect(crm.pushLead).toHaveBeenCalledWith(
      expect.objectContaining({
        kind: "quote",
        email: "ayesha@example.com",
        company: "Acme Textiles",
        service: "Cybersecurity",
        reference: "quote_1",
        sourcePage: "/services/cybersecurity",
        details: expect.arrayContaining([{ label: "Budget range", value: "PKR 1–5 million" }]),
      }),
    );
  });

  it("still succeeds (and logs) when the CRM push fails", async () => {
    const crm = { name: "hubspot", pushLead: vi.fn(async () => Promise.reject(new Error("429"))) };
    const { deps, repo } = setup({ crm });
    expect(await handleContact({ values: enquiry, meta: meta() }, ctx, deps)).toEqual({ ok: true });
    expect(repo.createLead).toHaveBeenCalled();
    expect(deps.log).toHaveBeenCalledWith(expect.stringMatching(/hubspot/), expect.any(Error));
  });

  it("doesn't push honeypot or invalid submissions to the CRM", async () => {
    const crm = { name: "hubspot", pushLead: vi.fn(async () => {}) };
    const { deps } = setup({ crm });
    await handleContact({ values: enquiry, meta: meta({ website: "spam" }) }, ctx, deps);
    await handleContact({ values: { ...enquiry, email: "nope" }, meta: meta() }, ctx, deps);
    expect(crm.pushLead).not.toHaveBeenCalled();
  });
});

const appFields = {
  jobSlug: "network-engineer",
  name: "Bilal Ahmed",
  email: "bilal@example.com",
  phone: "+92 321 7654321",
  linkedin: "https://www.linkedin.com/in/bilal",
  message: "I run a 40-site MPLS network today.",
  consent: true,
};
const pdfFile = (bytes = PDF, name = "Bilal CV.pdf", type = "application/pdf") =>
  new File([bytes], name, { type });

describe("handleApplication", () => {
  it("stores an inline CV privately, saves the application and links the CV in the team email", async () => {
    const { deps, repo, sent, storage } = setup();
    const result = await handleApplication(
      { fields: appFields, cv: pdfFile(), meta: meta() },
      ctx,
      deps,
    );
    expect(result).toEqual({ ok: true });
    expect(storage.put).toHaveBeenCalledWith(
      expect.stringMatching(/^cv\/\d{4}\/\d{2}\/.+\.pdf$/),
      expect.any(Uint8Array),
      "application/pdf",
    );
    expect(repo.createApplication).toHaveBeenCalledWith(
      expect.objectContaining({
        jobSlug: "network-engineer",
        jobTitle: "Network Engineer",
        cvFileName: "Bilal CV.pdf",
        cvMimeType: "application/pdf",
        cvSize: PDF.byteLength,
        cvUrl: expect.stringMatching(/^cv\//),
      }),
    );
    const team = sent.find((m) => m.to === "team@bluedge.test");
    const html = await render(team!.react);
    expect(html).toContain("https://bluedge.test/admin/cv/app_1");
    expect(html).toContain("Bluedge Systems");
    expect(sent.map((m) => m.to)).toContain("bilal@example.com");
  });

  it("rejects a renamed executable by its content, even with a PDF name and type", async () => {
    const { deps, storage, repo } = setup();
    const result = await handleApplication(
      { fields: appFields, cv: pdfFile(EXE), meta: meta() },
      ctx,
      deps,
    );
    expect(result).toMatchObject({
      ok: false,
      code: "validation",
      fieldErrors: { cv: expect.stringMatching(/PDF or DOCX/) },
    });
    expect(storage.put).not.toHaveBeenCalled();
    expect(repo.createApplication).not.toHaveBeenCalled();
  });

  it("reports field and CV errors together, and rejects unknown roles", async () => {
    const { deps } = setup();
    const result = await handleApplication(
      { fields: { ...appFields, jobSlug: "astronaut", phone: "" }, meta: meta() },
      ctx,
      deps,
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(Object.keys(result.fieldErrors ?? {})).toEqual(expect.arrayContaining(["phone", "cv"]));
    const roleOnly = await handleApplication(
      { fields: { ...appFields, jobSlug: "astronaut" }, cv: pdfFile(), meta: meta() },
      ctx,
      deps,
    );
    expect(roleOnly).toMatchObject({ ok: false, fieldErrors: { jobSlug: expect.any(String) } });
  });

  it("accepts general applications", async () => {
    const { deps, repo } = setup();
    await handleApplication(
      { fields: { ...appFields, jobSlug: "general" }, cv: pdfFile(), meta: meta() },
      ctx,
      deps,
    );
    expect(repo.createApplication).toHaveBeenCalledWith(
      expect.objectContaining({ jobSlug: "general", jobTitle: "General application" }),
    );
  });

  it("verifies an already-uploaded (presigned) CV in storage instead of re-uploading it", async () => {
    const { deps, files, storage, repo } = setup();
    const key = "cv/2026/12/0b6c2f9e-1f7a-4c1e-9d55-3e1f7c2a9b10.pdf";
    files.set(key, { bytes: PDF, contentType: "application/pdf" });
    const result = await handleApplication(
      { fields: appFields, cvKey: key, cvFileName: "cv.pdf", meta: meta() },
      ctx,
      deps,
    );
    expect(result).toEqual({ ok: true });
    expect(storage.put).not.toHaveBeenCalled();
    expect(repo.createApplication).toHaveBeenCalledWith(expect.objectContaining({ cvUrl: key }));
  });

  it("deletes an uploaded object that fails the content check", async () => {
    const { deps, files, storage } = setup();
    const key = "cv/2026/12/0b6c2f9e-1f7a-4c1e-9d55-3e1f7c2a9b11.pdf";
    files.set(key, { bytes: EXE, contentType: "application/pdf" });
    const result = await handleApplication(
      { fields: appFields, cvKey: key, cvFileName: "cv.pdf", meta: meta() },
      ctx,
      deps,
    );
    expect(result).toMatchObject({ ok: false, code: "validation" });
    expect(storage.delete).toHaveBeenCalledWith(key);
  });

  it("refuses keys it didn't issue", async () => {
    const { deps, storage } = setup();
    const result = await handleApplication(
      { fields: appFields, cvKey: "cv/../../.env", cvFileName: "cv.pdf", meta: meta() },
      ctx,
      deps,
    );
    expect(result).toMatchObject({ ok: false, code: "validation" });
    expect(storage.inspect).not.toHaveBeenCalled();
  });
});

describe("handleCvUploadRequest", () => {
  it("returns a presigned URL when storage supports direct uploads", async () => {
    const { deps, storage } = setup();
    storage.createUpload.mockResolvedValueOnce({ url: "https://s3.test/signed" });
    const r = await handleCvUploadRequest(
      { fileName: "cv.pdf", size: 1000, contentType: "application/pdf" },
      ctx,
      deps,
    );
    expect(r).toMatchObject({ ok: true, mode: "presigned", url: "https://s3.test/signed" });
    expect(deps.rateLimit).toHaveBeenCalledWith("cv-upload:203.0.113.7");
  });
  it("falls back to inline uploads and rejects oversize or wrong-type files", async () => {
    const { deps } = setup();
    const ok = {
      fileName: "cv.docx",
      size: 1000,
      contentType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    };
    expect(await handleCvUploadRequest(ok, ctx, deps)).toEqual({ ok: true, mode: "inline" });
    expect(
      await handleCvUploadRequest({ ...ok, size: 5 * 1024 * 1024 + 1 }, ctx, deps),
    ).toMatchObject({ ok: false, fieldErrors: { cv: expect.stringMatching(/5 MB/) } });
    expect(
      await handleCvUploadRequest({ fileName: "cv.exe", size: 10, contentType: "x" }, ctx, deps),
    ).toMatchObject({ ok: false, code: "validation" });
  });
});

describe("handleNewsletter", () => {
  it("adds an unconfirmed subscriber and emails a confirmation link", async () => {
    const { deps, repo, sent } = setup();
    expect(
      await handleNewsletter({ email: "Reader@Example.com", meta: meta() }, ctx, deps),
    ).toEqual({ ok: true });
    expect(repo.upsertSubscriber).toHaveBeenCalledWith(
      expect.objectContaining({
        email: "reader@example.com",
        confirmToken: expect.stringMatching(/^[a-f0-9]{64}$/),
      }),
    );
    expect(sent).toHaveLength(1);
    const html = await render(sent[0]!.react);
    expect(html).toMatch(/https:\/\/bluedge\.test\/newsletter\/confirm\?token=[a-f0-9]{64}/);
  });
  it("reports a failure when the confirmation email can't be sent (the address stays saved)", async () => {
    const { deps, repo } = setup();
    deps.mailer = {
      send: vi.fn(async () => Promise.reject(new Error("Resend: domain not verified"))),
    };
    expect(
      await handleNewsletter({ email: "reader@example.com", meta: meta() }, ctx, deps),
    ).toEqual({ ok: false, code: "email" });
    expect(repo.upsertSubscriber).toHaveBeenCalled();
    expect(deps.log).toHaveBeenCalledWith(expect.stringMatching(/email failed/), expect.any(Error));
  });
  it("gives the same answer for an already-confirmed email but sends nothing", async () => {
    const { deps, repo, sent } = setup();
    repo.upsertSubscriber.mockResolvedValueOnce({ confirmed: true });
    expect(
      await handleNewsletter({ email: "reader@example.com", meta: meta() }, ctx, deps),
    ).toEqual({ ok: true });
    expect(sent).toHaveLength(0);
  });
});

describe("Prisma repo (mocked client)", () => {
  it("doesn't overwrite a confirmed subscriber, and confirms by token", async () => {
    const prisma = {
      lead: { create: vi.fn() },
      quoteRequest: { create: vi.fn() },
      jobApplication: { create: vi.fn() },
      newsletterSubscriber: {
        findUnique: vi.fn(async () => ({ id: "sub_1", email: "a@b.co", confirmed: true })),
        upsert: vi.fn(),
        update: vi.fn(async () => ({})),
      },
    };
    const repo = prismaSubmissionRepo(prisma as never);
    expect(await repo.upsertSubscriber({ email: "a@b.co", confirmToken: "t" })).toEqual({
      confirmed: true,
    });
    expect(prisma.newsletterSubscriber.upsert).not.toHaveBeenCalled();
    expect(await repo.confirmSubscriber("t")).toEqual({ email: "a@b.co" });
    expect(prisma.newsletterSubscriber.findUnique).toHaveBeenLastCalledWith({
      where: { confirmToken: "t" },
    });
    expect(prisma.newsletterSubscriber.update).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: "sub_1" } }),
    );
    prisma.newsletterSubscriber.findUnique.mockResolvedValueOnce(null as never);
    expect(await repo.confirmSubscriber("unknown")).toBeNull();
  });
});

describe("Resend mailer (mocked SDK)", () => {
  beforeEach(() => sendMock.mockReset());
  it("passes the React template and reply-to to Resend, and throws on API errors", async () => {
    const { resendMailer } = await import("@/lib/email/mailer");
    const mailer = resendMailer("re_test", "Bluedge <no-reply@bluedge.test>");
    sendMock.mockResolvedValueOnce({ data: { id: "1" }, error: null });
    const react = <p>Hi</p>;
    await mailer.send({ to: "x@y.co", subject: "S", react, replyTo: "r@y.co" });
    expect(sendMock).toHaveBeenCalledWith({
      from: "Bluedge <no-reply@bluedge.test>",
      to: "x@y.co",
      subject: "S",
      react,
      replyTo: "r@y.co",
    });
    sendMock.mockResolvedValueOnce({
      data: null,
      error: { name: "validation_error", message: "bad from" },
    });
    await expect(mailer.send({ to: "x@y.co", subject: "S", react })).rejects.toThrow(/bad from/);
  });
});
