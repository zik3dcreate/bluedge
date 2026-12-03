import { z } from "zod";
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

/** Job application schema: shared by the client form and (prompt 15) the server handler. */
export const applicationSchema = z.object({
  role: z.string().min(1),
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
  cv: cvSchema,
  consent: z.literal(true, { error: e.consent }),
});

export type ApplicationInput = z.input<typeof applicationSchema>;
export type ApplicationValues = z.output<typeof applicationSchema>;
