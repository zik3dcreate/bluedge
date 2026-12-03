/**
 * Persistence port for form submissions. The form handlers depend on this
 * interface, not on Prisma, so tests can pass an in-memory fake.
 */
import type { Prisma } from "@/generated/prisma/client";

export type LeadData = Omit<Prisma.LeadCreateInput, "id" | "createdAt" | "updatedAt" | "status">;
export type QuoteData = Omit<
  Prisma.QuoteRequestCreateInput,
  "id" | "createdAt" | "updatedAt" | "status"
>;
export type ApplicationData = Omit<
  Prisma.JobApplicationCreateInput,
  "id" | "createdAt" | "updatedAt" | "status"
>;

export interface SubmissionRepo {
  createLead(data: LeadData): Promise<{ id: string }>;
  createQuote(data: QuoteData): Promise<{ id: string }>;
  createApplication(data: ApplicationData): Promise<{ id: string }>;
  /**
   * Adds or refreshes an unconfirmed subscriber with a new confirmation token.
   * Returns `confirmed: true` (and changes nothing) if the email is already confirmed.
   */
  upsertSubscriber(data: {
    email: string;
    confirmToken: string;
    sourcePage?: string | null;
  }): Promise<{ confirmed: boolean }>;
  /** Confirms the subscriber that owns `token`. False if the token is unknown. */
  confirmSubscriber(token: string): Promise<boolean>;
}

/** Prisma-backed repo (production). */
export function prismaSubmissionRepo(prisma: {
  lead: Pick<Prisma.LeadDelegate, "create">;
  quoteRequest: Pick<Prisma.QuoteRequestDelegate, "create">;
  jobApplication: Pick<Prisma.JobApplicationDelegate, "create">;
  newsletterSubscriber: Pick<
    Prisma.NewsletterSubscriberDelegate,
    "findUnique" | "upsert" | "updateMany"
  >;
}): SubmissionRepo {
  const id = { select: { id: true } } as const;
  return {
    createLead: (data) => prisma.lead.create({ data, ...id }),
    createQuote: (data) => prisma.quoteRequest.create({ data, ...id }),
    createApplication: (data) => prisma.jobApplication.create({ data, ...id }),
    async upsertSubscriber({ email, confirmToken, sourcePage }) {
      const existing = await prisma.newsletterSubscriber.findUnique({ where: { email } });
      if (existing?.confirmed) return { confirmed: true };
      await prisma.newsletterSubscriber.upsert({
        where: { email },
        create: { email, confirmToken, sourcePage },
        update: { confirmToken },
      });
      return { confirmed: false };
    },
    async confirmSubscriber(token) {
      const { count } = await prisma.newsletterSubscriber.updateMany({
        where: { confirmToken: token },
        data: { confirmed: true, confirmedAt: new Date(), confirmToken: null },
      });
      return count > 0;
    },
  };
}
