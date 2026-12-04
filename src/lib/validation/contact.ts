import { z } from "./zod";
import { contactFormContent } from "@/content/contact-form";

const e = contactFormContent.errors;

const values = (options: { value: string }[]) => options.map((o) => o.value);
const SERVICES = values(contactFormContent.serviceOptions);
const BUDGETS = values(contactFormContent.budgetOptions);
const TIMELINES = values(contactFormContent.timelineOptions);
/** "" passes here so optional selects stay optional; required ones add min(1). */
const oneOf = (allowed: string[]) => (v: string) => v === "" || allowed.includes(v);

const base = {
  name: z.string().trim().min(2, e.name).max(100, e.name),
  email: z.string().trim().email(e.email).max(200, e.email),
  phone: z
    .string()
    .trim()
    .max(30, e.phone)
    .refine((v) => v === "" || /^[+()\d\s-]{7,}$/.test(v), e.phone),
  company: z.string().trim().max(150),
  service: z.string().min(1, e.service).refine(oneOf(SERVICES), e.service),
  message: z.string().trim().min(20, e.message).max(5000, e.message),
  product: z.string().trim().max(300),
  scope: z.string().trim().max(300),
  budget: z.string().refine(oneOf(BUDGETS), e.budget),
  timeline: z.string().refine(oneOf(TIMELINES), e.timeline),
  consent: z.literal(true, { error: e.consent }),
};

const enquirySchema = z.object({ ...base, kind: z.literal("enquiry") });

/**
 * Quote: company, product, budget and timeline are required at field level,
 * so all errors show in one pass (an object-level refine would only run
 * after every other field was valid).
 */
const quoteSchema = z.object({
  ...base,
  kind: z.literal("quote"),
  company: z.string().trim().min(1, e.company).max(150),
  product: z.string().trim().min(1, e.product).max(300),
  budget: z.string().min(1, e.budget).refine(oneOf(BUDGETS), e.budget),
  timeline: z.string().min(1, e.timeline).refine(oneOf(TIMELINES), e.timeline),
});

/** Contact + quote form schema: shared by the client form and the server handler. */
export const contactSchema = z.discriminatedUnion("kind", [enquirySchema, quoteSchema]);

export type ContactInput = z.input<typeof contactSchema>;
export type ContactValues = z.output<typeof contactSchema>;
export type ContactKind = ContactValues["kind"];
