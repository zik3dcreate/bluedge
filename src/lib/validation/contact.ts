import { z } from "zod";
import { contactFormContent } from "@/content/contact-form";

const e = contactFormContent.errors;

/** Contact form schema: shared by the client form and (prompt 15) the server handler. */
export const contactSchema = z.object({
  name: z.string().trim().min(2, e.name).max(100, e.name),
  email: z.string().trim().email(e.email).max(200, e.email),
  phone: z
    .string()
    .trim()
    .max(30, e.phone)
    .refine((v) => v === "" || /^[+()\d\s-]{7,}$/.test(v), e.phone),
  company: z.string().trim().max(150),
  service: z.string().min(1, e.service),
  message: z.string().trim().min(20, e.message).max(5000, e.message),
  consent: z.literal(true, { error: e.consent }),
});

export type ContactInput = z.input<typeof contactSchema>;
export type ContactValues = z.output<typeof contactSchema>;
