"use server";

/**
 * Server actions for every site form. Thin wrappers: they collect the client
 * IP and hand the input to the handlers in ./handlers.ts with the real services.
 */
import { headers } from "next/headers";
import { siteConfig } from "@/config/site";
import { getCrm } from "@/lib/crm/hubspot";
import { getPrisma } from "@/lib/db/client";
import { prismaSubmissionRepo, type SubmissionRepo } from "@/lib/db/submissions";
import { getMailer } from "@/lib/email/mailer";
import { getJobBySlug } from "@/lib/content";
import {
  handleApplication,
  handleContact,
  handleCvUploadRequest,
  handleNewsletter,
  type FormDeps,
} from "@/lib/forms/handlers";
import { getRateLimiter } from "@/lib/forms/rate-limit";
import type { CvUploadResult, FormResult } from "@/lib/forms/result";
import { getCvStorage } from "@/lib/forms/storage";
import { verifyTurnstile } from "@/lib/forms/turnstile";

/** The repo connects lazily, so a missing DATABASE_URL surfaces as a "server" result, not a crash. */
const lazyRepo: SubmissionRepo = {
  createLead: (d) => prismaSubmissionRepo(getPrisma()).createLead(d),
  createQuote: (d) => prismaSubmissionRepo(getPrisma()).createQuote(d),
  createApplication: (d) => prismaSubmissionRepo(getPrisma()).createApplication(d),
  upsertSubscriber: (d) => prismaSubmissionRepo(getPrisma()).upsertSubscriber(d),
  confirmSubscriber: (t) => prismaSubmissionRepo(getPrisma()).confirmSubscriber(t),
};

function deps(): FormDeps {
  return {
    repo: lazyRepo,
    mailer: getMailer(),
    storage: getCvStorage,
    verifyTurnstile,
    rateLimit: getRateLimiter(),
    findJobTitle: async (slug) => (await getJobBySlug(slug))?.title,
    teamEmail: siteConfig.notifications.teamEmail,
    siteUrl: siteConfig.url.replace(/\/$/, ""),
    log: (message, err) => console.error(message, err),
    crm: getCrm(),
  };
}

/** First address in x-forwarded-for (set by Vercel and most proxies), else x-real-ip. */
async function clientIp(): Promise<string> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || h.get("x-real-ip")?.trim() || "unknown";
}

/** Contact enquiry or quote request: `{ values: ContactInput, meta: FormMeta }`. */
export async function submitContact(input: unknown): Promise<FormResult> {
  return handleContact(input, { ip: await clientIp() }, deps());
}

/** Asks where to upload a CV: a presigned URL (S3) or inline with the form (local). */
export async function requestCvUpload(input: unknown): Promise<CvUploadResult> {
  return handleCvUploadRequest(input, { ip: await clientIp() }, deps());
}

/**
 * Job application as FormData: `fields` (JSON), `meta` (JSON), and either
 * `cv` (the file) or `cvKey` + `cvFileName` (already uploaded).
 */
export async function submitApplication(formData: FormData): Promise<FormResult> {
  const json = (key: string) => {
    try {
      return JSON.parse(String(formData.get(key) ?? "{}")) as unknown;
    } catch {
      return {};
    }
  };
  const input = {
    fields: json("fields"),
    meta: json("meta"),
    cv: formData.get("cv") ?? undefined,
    cvKey: formData.get("cvKey") ?? undefined,
    cvFileName: formData.get("cvFileName") ?? undefined,
  };
  return handleApplication(input, { ip: await clientIp() }, deps());
}

/** Newsletter sign-up: `{ email, meta }`. */
export async function subscribeNewsletter(input: unknown): Promise<FormResult> {
  return handleNewsletter(input, { ip: await clientIp() }, deps());
}
