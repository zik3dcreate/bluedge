/**
 * Form handlers: the whole server-side flow for each form, with every side
 * effect injected (database, email, storage, Turnstile, rate limiter). The
 * server actions in ./actions.ts wire in the real services; tests pass fakes.
 *
 * Order for each submission:
 *   honeypot → rate limit → validation → Turnstile → store → save → email
 * A filled honeypot gets a fake success so bots learn nothing. Email failures
 * are logged but don't fail the submission (it's already saved).
 */
import { createElement } from "react";
import type { z } from "zod";
import { contactFormContent } from "@/content/contact-form";
import { emailCopy } from "@/content/emails";
import type { Crm, CrmLead } from "@/lib/crm/hubspot";
import type { SubmissionRepo } from "@/lib/db/submissions";
import type { EmailMessage, Mailer } from "@/lib/email/mailer";
import { CustomerEmail } from "@/lib/email/templates/customer-email";
import { TeamNotificationEmail } from "@/lib/email/templates/team-notification";
import { CV_MIME_BY_EXT, cvExtension, cvMetaOk, isCvKey, newCvKey, sniffCv } from "@/lib/forms/cv";
import type { CvUploadResult, FormResult } from "@/lib/forms/result";
import type { CvStorage } from "@/lib/forms/storage";
import { applicationFormContent, careersPage } from "@/content/careers-page";
import {
  applicationFieldsSchema,
  cvSchema,
  cvUploadRequestSchema,
  GENERAL_APPLICATION,
} from "@/lib/validation/application";
import { contactSchema, type ContactValues } from "@/lib/validation/contact";
import { formMetaSchema, newsletterSchema, type Attribution } from "@/lib/validation/submission";

export type FormContext = { ip: string };

export type FormDeps = {
  repo: SubmissionRepo;
  mailer: Mailer;
  storage: () => CvStorage;
  verifyTurnstile: (token: string, ip: string) => Promise<boolean>;
  rateLimit: (key: string) => Promise<{ success: boolean }>;
  /** Job title for a slug, or undefined if there's no such (visible) job. */
  findJobTitle: (slug: string) => Promise<string | undefined>;
  teamEmail: string;
  siteUrl: string;
  log?: (message: string, err?: unknown) => void;
  /** Optional CRM (HubSpot); new enquiries and quotes are pushed after saving. */
  crm?: Crm | null;
};

/* ------------------------------------------------------------------ */
/* Helpers                                                              */
/* ------------------------------------------------------------------ */

const OK: FormResult = { ok: true };
const fail = (
  code: Exclude<FormResult, { ok: true }>["code"],
  fieldErrors?: Record<string, string>,
) => ({ ok: false, code, ...(fieldErrors ? { fieldErrors } : {}) }) as const;

/** First message per top-level field. */
export function fieldErrorsFrom(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}

const obj = (v: unknown): Record<string, unknown> =>
  v && typeof v === "object" ? (v as Record<string, unknown>) : {};

const blank = (v?: string | null) => (v ? v : null);

const label = (options: { value: string; label: string }[], value: string) =>
  options.find((o) => o.value === value)?.label ?? value;

function attributionColumns(a: Attribution | undefined) {
  return {
    sourcePage: blank(a?.sourcePage),
    utmSource: blank(a?.utmSource),
    utmMedium: blank(a?.utmMedium),
    utmCampaign: blank(a?.utmCampaign),
    utmTerm: blank(a?.utmTerm),
    utmContent: blank(a?.utmContent),
  };
}

const campaign = (a: Attribution | undefined) =>
  [a?.utmSource, a?.utmMedium, a?.utmCampaign].filter(Boolean).join(" / ") || null;

/** Sends every message; failures are logged. Returns true only when all were sent. */
async function sendAll(deps: FormDeps, messages: EmailMessage[]): Promise<boolean> {
  const results = await Promise.allSettled(messages.map((m) => deps.mailer.send(m)));
  results.forEach((r, i) => {
    if (r.status === "rejected")
      deps.log?.(`[forms] email failed: ${messages[i]?.subject}`, r.reason);
  });
  return results.every((r) => r.status === "fulfilled");
}

/** Honeypot + rate limit + meta parsing, shared by every handler. */
async function guard(raw: unknown, form: string, ctx: FormContext, deps: FormDeps) {
  const meta = formMetaSchema.parse(obj(obj(raw).meta));
  if (meta.website.trim() !== "") return { stop: OK, meta };
  const { success } = await deps.rateLimit(`${form}:${ctx.ip}`);
  if (!success) return { stop: fail("rate_limited"), meta };
  return { stop: undefined, meta };
}

/* ------------------------------------------------------------------ */
/* Contact enquiry + quote request                                     */
/* ------------------------------------------------------------------ */

export async function handleContact(
  raw: unknown,
  ctx: FormContext,
  deps: FormDeps,
): Promise<FormResult> {
  const kind = obj(obj(raw).values).kind === "quote" ? "quote" : "enquiry";
  const { stop, meta } = await guard(raw, kind, ctx, deps);
  if (stop) return stop;

  const parsed = contactSchema.safeParse(obj(raw).values);
  if (!parsed.success) return fail("validation", fieldErrorsFrom(parsed.error));
  if (!(await deps.verifyTurnstile(meta.turnstileToken, ctx.ip))) return fail("captcha");

  const v = parsed.data;
  const attribution = attributionColumns(meta.attribution);
  let id: string;
  try {
    const base = { name: v.name, email: v.email, phone: blank(v.phone), service: v.service };
    id =
      v.kind === "quote"
        ? (
            await deps.repo.createQuote({
              ...base,
              ...attribution,
              company: v.company,
              product: v.product,
              quantity: blank(v.scope),
              timeline: v.timeline,
              budgetRange: v.budget,
              message: v.message,
            })
          ).id
        : (
            await deps.repo.createLead({
              ...base,
              ...attribution,
              company: blank(v.company),
              message: v.message,
            })
          ).id;
  } catch (err) {
    deps.log?.("[forms] could not save contact submission", err);
    return fail("server");
  }

  await Promise.all([
    sendAll(deps, contactEmails(v, id, meta.attribution, deps)),
    pushToCrm(deps, crmLead(v, id, meta.attribution)),
  ]);
  return OK;
}

/** CRM failures are logged; the submission is already saved and emailed. */
async function pushToCrm(deps: FormDeps, lead: CrmLead) {
  if (!deps.crm) return;
  try {
    await deps.crm.pushLead(lead);
  } catch (err) {
    deps.log?.(`[forms] could not push lead to ${deps.crm.name}`, err);
  }
}

function crmLead(v: ContactValues, id: string, attribution: Attribution | undefined): CrmLead {
  const c = contactFormContent;
  const t = emailCopy.team.labels;
  return {
    kind: v.kind,
    name: v.name,
    email: v.email,
    phone: blank(v.phone),
    company: blank(v.company),
    service: label(c.serviceOptions, v.service),
    message: v.message,
    details:
      v.kind === "quote"
        ? [
            { label: t.product, value: v.product },
            ...(v.scope ? [{ label: t.quantity, value: v.scope }] : []),
            { label: t.budget, value: label(c.budgetOptions, v.budget) },
            { label: t.timeline, value: label(c.timelineOptions, v.timeline) },
          ]
        : undefined,
    reference: id,
    sourcePage: attribution?.sourcePage ?? null,
  };
}

function contactEmails(
  v: ContactValues,
  id: string,
  attribution: Attribution | undefined,
  deps: FormDeps,
): EmailMessage[] {
  const t = emailCopy.team;
  const a = emailCopy.autoReply;
  const c = contactFormContent;
  const isQuote = v.kind === "quote";
  const service = label(c.serviceOptions, v.service);
  const summary = [
    { label: t.labels.service, value: service },
    ...(isQuote
      ? [
          { label: t.labels.product, value: v.product },
          { label: t.labels.quantity, value: v.scope },
          { label: t.labels.budget, value: label(c.budgetOptions, v.budget) },
          { label: t.labels.timeline, value: label(c.timelineOptions, v.timeline) },
        ]
      : []),
  ];
  const type = isQuote ? "quotes" : "leads";
  return [
    {
      to: deps.teamEmail,
      replyTo: v.email,
      subject: isQuote ? t.quote.subject(v.name, v.company) : t.lead.subject(v.name, service),
      react: createElement(TeamNotificationEmail, {
        heading: isQuote ? t.quote.heading : t.lead.heading,
        rows: [
          { label: t.labels.name, value: v.name },
          { label: t.labels.email, value: v.email },
          { label: t.labels.phone, value: v.phone || t.empty },
          { label: t.labels.company, value: v.company || t.empty },
          ...summary,
          { label: t.labels.sourcePage, value: attribution?.sourcePage },
          { label: t.labels.campaign, value: campaign(attribution) },
          { label: t.labels.reference, value: id },
        ],
        messageLabel: t.messageLabel,
        message: v.message,
        actions: [
          {
            label: t.openAdmin,
            href: `${deps.siteUrl}/admin/leads?type=${type}&q=${encodeURIComponent(v.email)}`,
          },
        ],
      }),
    },
    {
      to: v.email,
      subject: isQuote ? a.quote.subject : a.lead.subject,
      react: createElement(CustomerEmail, {
        preview: isQuote ? a.quote.preview : a.lead.preview,
        greeting: a.greeting(v.name),
        body: isQuote ? a.quote.body : a.lead.body,
        summary: [...summary, { label: t.messageLabel, value: v.message }],
        footnote: a.addMore,
      }),
    },
  ];
}

/* ------------------------------------------------------------------ */
/* Job application                                                     */
/* ------------------------------------------------------------------ */

/**
 * Step 1 of a direct upload: validates the file's metadata and returns a
 * presigned PUT URL, or `mode: "inline"` when the file should be sent with
 * the form instead (local storage).
 */
export async function handleCvUploadRequest(
  raw: unknown,
  ctx: FormContext,
  deps: FormDeps,
): Promise<CvUploadResult> {
  const { success } = await deps.rateLimit(`cv-upload:${ctx.ip}`);
  if (!success) return fail("rate_limited");
  const e = applicationFormContent.errors;
  const parsed = cvUploadRequestSchema.safeParse(raw);
  const ext = parsed.success ? cvExtension(parsed.data.fileName) : undefined;
  if (!parsed.success || !ext) return fail("validation", { cv: e.cvType });
  if (parsed.data.size > 5 * 1024 * 1024) return fail("validation", { cv: e.cvSize });
  if (!cvMetaOk({ size: parsed.data.size, contentType: parsed.data.contentType, ext })) {
    return fail("validation", { cv: e.cvType });
  }
  try {
    const key = newCvKey(ext);
    const upload = await deps.storage().createUpload(key, CV_MIME_BY_EXT[ext]);
    return upload
      ? { ok: true, mode: "presigned", key, url: upload.url }
      : { ok: true, mode: "inline" };
  } catch (err) {
    deps.log?.("[forms] could not prepare CV upload", err);
    return fail("upload");
  }
}

type CvRef = { key: string; fileName: string; contentType: string; size: number };

/** Validates the CV (inline file or already-uploaded key) by size, type and content. */
async function resolveCv(
  input: Record<string, unknown>,
  deps: FormDeps,
): Promise<{ cv: CvRef; bytes?: Uint8Array<ArrayBuffer> } | { error: FormResult }> {
  const e = applicationFormContent.errors;
  const cvError = (msg: string) => ({ error: fail("validation", { cv: msg }) });

  if (typeof input.cvKey === "string" && input.cvKey) {
    const key = input.cvKey;
    const fileName = typeof input.cvFileName === "string" ? input.cvFileName.slice(0, 255) : "";
    const ext = cvExtension(fileName);
    if (!isCvKey(key) || !ext || !key.endsWith(`.${ext}`)) return cvError(e.cvType);
    const storage = deps.storage();
    const stored = await storage.inspect(key).catch((err) => {
      deps.log?.("[forms] could not inspect uploaded CV", err);
      return undefined;
    });
    if (stored === undefined) return { error: fail("upload") };
    if (!stored) return cvError(e.cvRequired);
    const okMeta = cvMetaOk({ size: stored.size, contentType: stored.contentType, ext });
    if (!okMeta || !sniffCv(stored.head, ext)) {
      await storage.delete(key).catch(() => undefined);
      return cvError(stored.size > 5 * 1024 * 1024 ? e.cvSize : e.cvType);
    }
    return { cv: { key, fileName, contentType: stored.contentType, size: stored.size } };
  }

  const parsed = cvSchema.safeParse(input.cv);
  if (!parsed.success) return cvError(parsed.error.issues[0]?.message ?? e.cvType);
  const file = parsed.data;
  const ext = cvExtension(file.name);
  if (!ext) return cvError(e.cvType);
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!sniffCv(bytes.subarray(0, 16), ext)) return cvError(e.cvType);
  return {
    cv: {
      key: newCvKey(ext),
      fileName: file.name,
      contentType: CV_MIME_BY_EXT[ext],
      size: bytes.byteLength,
    },
    bytes,
  };
}

export async function handleApplication(
  raw: unknown,
  ctx: FormContext,
  deps: FormDeps,
): Promise<FormResult> {
  const { stop, meta } = await guard(raw, "application", ctx, deps);
  if (stop) return stop;

  const input = obj(raw);
  const fields = applicationFieldsSchema.safeParse(input.fields);
  const fieldErrors = fields.success ? {} : fieldErrorsFrom(fields.error);
  const jobSlug = fields.success ? fields.data.jobSlug : "";
  const jobTitle =
    jobSlug === GENERAL_APPLICATION
      ? careersPage.generalRole
      : jobSlug
        ? await deps.findJobTitle(jobSlug)
        : undefined;
  if (fields.success && !jobTitle) fieldErrors.jobSlug = applicationFormContent.errors.role;

  // Validate the CV in the same pass so every error shows at once.
  const cvResult = await resolveCv(input, deps);
  if ("error" in cvResult) {
    const err = cvResult.error;
    if (err.ok || err.code !== "validation") return err;
    Object.assign(fieldErrors, err.fieldErrors);
  }
  if (Object.keys(fieldErrors).length || !fields.success || "error" in cvResult) {
    return fail("validation", fieldErrors);
  }
  if (!(await deps.verifyTurnstile(meta.turnstileToken, ctx.ip))) return fail("captcha");

  const v = fields.data;
  const { cv, bytes } = cvResult;
  let id: string;
  try {
    if (bytes) await deps.storage().put(cv.key, bytes, cv.contentType);
  } catch (err) {
    deps.log?.("[forms] could not store CV", err);
    return fail("upload");
  }
  try {
    id = (
      await deps.repo.createApplication({
        jobSlug: v.jobSlug,
        jobTitle: jobTitle!,
        name: v.name,
        email: v.email,
        phone: v.phone,
        linkedin: blank(v.linkedin),
        coverNote: blank(v.message),
        cvUrl: cv.key,
        cvFileName: cv.fileName,
        cvMimeType: cv.contentType,
        cvSize: cv.size,
        ...attributionColumns(meta.attribution),
      })
    ).id;
  } catch (err) {
    deps.log?.("[forms] could not save application", err);
    return fail("server");
  }

  const t = emailCopy.team;
  const a = emailCopy.autoReply;
  const cvUrl = `${deps.siteUrl}/admin/cv/${id}`;
  await sendAll(deps, [
    {
      to: deps.teamEmail,
      replyTo: v.email,
      subject: t.application.subject(v.name, jobTitle!),
      react: createElement(TeamNotificationEmail, {
        heading: t.application.heading,
        rows: [
          { label: t.labels.job, value: jobTitle },
          { label: t.labels.name, value: v.name },
          { label: t.labels.email, value: v.email },
          { label: t.labels.phone, value: v.phone },
          { label: t.labels.linkedin, value: v.linkedin || t.empty },
          {
            label: t.labels.cv,
            value: `${cv.fileName} (${Math.ceil(cv.size / 1024)} KB): ${cvUrl}`,
          },
          { label: t.labels.sourcePage, value: meta.attribution?.sourcePage },
          { label: t.labels.campaign, value: campaign(meta.attribution) },
          { label: t.labels.reference, value: id },
        ],
        messageLabel: t.coverNoteLabel,
        message: v.message,
        actions: [
          { label: t.downloadCv, href: cvUrl },
          {
            label: t.openAdmin,
            href: `${deps.siteUrl}/admin/leads?type=applications&q=${encodeURIComponent(v.email)}`,
          },
        ],
      }),
    },
    {
      to: v.email,
      subject: a.application.subject(jobTitle!),
      react: createElement(CustomerEmail, {
        preview: a.application.preview,
        greeting: a.greeting(v.name),
        body: a.application.body,
        summary: [
          { label: t.labels.job, value: jobTitle },
          { label: t.labels.cv, value: cv.fileName },
        ],
        footnote: a.addMore,
      }),
    },
  ]);
  return OK;
}

/* ------------------------------------------------------------------ */
/* Newsletter (double opt-in)                                          */
/* ------------------------------------------------------------------ */

export async function handleNewsletter(
  raw: unknown,
  ctx: FormContext,
  deps: FormDeps,
): Promise<FormResult> {
  const { stop, meta } = await guard(raw, "newsletter", ctx, deps);
  if (stop) return stop;
  const parsed = newsletterSchema.safeParse({ email: obj(raw).email });
  if (!parsed.success) return fail("validation", fieldErrorsFrom(parsed.error));

  const { email } = parsed.data;
  const confirmToken = `${crypto.randomUUID()}${crypto.randomUUID()}`.replace(/-/g, "");
  let confirmed: boolean;
  try {
    ({ confirmed } = await deps.repo.upsertSubscriber({
      email,
      confirmToken,
      sourcePage: blank(meta.attribution?.sourcePage),
    }));
  } catch (err) {
    deps.log?.("[forms] could not save subscriber", err);
    return fail("server");
  }
  // Same response either way, so the form can't be used to test which emails are subscribed.
  if (confirmed) return OK;

  const n = emailCopy.newsletter;
  const sent = await sendAll(deps, [
    {
      to: email,
      subject: n.subject,
      react: createElement(CustomerEmail, {
        preview: n.preview,
        heading: n.heading,
        body: n.body,
        action: {
          label: n.action,
          href: `${deps.siteUrl}/newsletter/confirm?token=${confirmToken}`,
        },
        footnote: n.ignore,
        signOff: false,
      }),
    },
  ]);
  // The confirmation link is the whole point of double opt-in: don't pretend it went out.
  // The address stays saved (unconfirmed), so trying again re-sends the link.
  return sent ? OK : fail("email");
}
