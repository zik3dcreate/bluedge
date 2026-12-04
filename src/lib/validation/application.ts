import { z } from "./zod";
import { applicationFormContent } from "@/content/careers-page";

const e = applicationFormContent.errors;

export const CV_MAX_BYTES = 5 * 1024 * 1024;
export const CV_EXTENSIONS = [".pdf", ".docx"] as const;
export const CV_MIME_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
] as const;

/** Accepts a File or a FileList (what an <input type="file"> gives react-hook-form). */
const firstFile = (v: unknown): File | undefined => {
  if (typeof FileList !== "undefined" && v instanceof FileList) return v[0];
  if (typeof File !== "undefined" && v instanceof File) return v;
  return undefined;
};

/** CV must be PDF or DOCX (checked by extension AND type) and at most 5 MB. */
export const cvSchema = z
  .unknown()
  .transform(firstFile)
  .refine((f): f is File => f !== undefined, e.cvRequired)
  .refine((f) => !f || CV_EXTENSIONS.some((x) => f.name.toLowerCase().endsWith(x)), e.cvType)
  .refine(
    (f) => !f || f.type === "" || (CV_MIME_TYPES as readonly string[]).includes(f.type),
    e.cvType,
  )
  .refine((f) => !f || f.size <= CV_MAX_BYTES, e.cvSize);

/** Slug used for applications that are not for a listed role. */
export const GENERAL_APPLICATION = "general";

/** Text fields of an application (the server validates the CV separately, from bytes). */
export const applicationFieldsSchema = z.object({
  /** A job slug from src/content/data/people.ts, or "general". The server derives the title. */
  jobSlug: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .regex(/^[a-z0-9-]+$/),
  name: z.string().trim().min(2, e.name).max(100, e.name),
  email: z.string().trim().email(e.email).max(200, e.email),
  phone: z
    .string()
    .trim()
    .min(7, e.phone)
    .max(30, e.phone)
    .refine((v) => /^[+()\d\s-]{7,}$/.test(v), e.phone),
  linkedin: z
    .string()
    .trim()
    .refine((v) => v === "" || /^https:\/\/(www\.)?linkedin\.com\//i.test(v), e.linkedin),
  message: z.string().trim().max(3000),
  consent: z.literal(true, { error: e.consent }),
});

/** Job application schema used by the client form (fields + the selected CV file). */
export const applicationSchema = applicationFieldsSchema.extend({ cv: cvSchema });

/** File metadata sent before a direct-to-storage upload. */
export const cvUploadRequestSchema = z.object({
  fileName: z.string().trim().min(1).max(255),
  size: z.number().int().positive(),
  contentType: z.string().max(200),
});

export type ApplicationInput = z.input<typeof applicationSchema>;
export type ApplicationValues = z.output<typeof applicationSchema>;
