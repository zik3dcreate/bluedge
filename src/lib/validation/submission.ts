import { z } from "./zod";

const text = (max: number) => z.string().trim().max(max).optional();

/**
 * Where the visitor came from: the page the form was sent from, plus the UTM
 * tags of the visit (first touch, kept in sessionStorage). Bad values are
 * dropped instead of failing the submission.
 */
export const attributionSchema = z
  .object({
    sourcePage: text(300),
    utmSource: text(200),
    utmMedium: text(200),
    utmCampaign: text(200),
    utmTerm: text(200),
    utmContent: text(200),
  })
  .catch({});

export type Attribution = z.output<typeof attributionSchema>;

/** Spam controls and attribution sent with every form. */
export const formMetaSchema = z.object({
  turnstileToken: z.string().max(4096).catch(""),
  /** Honeypot: hidden from people, so any value means a bot. */
  website: z.string().max(500).catch(""),
  attribution: attributionSchema.optional(),
});

export type FormMeta = z.input<typeof formMetaSchema>;

/** Newsletter sign-up (the client form uses a tiny regex to stay light; this is the real check). */
export const newsletterSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(200),
});
