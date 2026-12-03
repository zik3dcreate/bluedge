/** CV file helpers shared by the upload flow and the handlers. Pure, so unit-testable. */
import { CV_MAX_BYTES, CV_MIME_TYPES } from "@/lib/validation/application";

export type CvExtension = "pdf" | "docx";

export const CV_MIME_BY_EXT: Record<CvExtension, (typeof CV_MIME_TYPES)[number]> = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

export function cvExtension(fileName: string): CvExtension | undefined {
  const ext = fileName.toLowerCase().split(".").pop();
  return ext === "pdf" || ext === "docx" ? ext : undefined;
}

/** Storage keys look like cv/2026/12/<uuid>.pdf. Anything else is rejected (no path tricks). */
const KEY_RE = /^cv\/\d{4}\/\d{2}\/[0-9a-f-]{36}\.(pdf|docx)$/;
export const isCvKey = (key: string) => KEY_RE.test(key);

export function newCvKey(ext: CvExtension, now = new Date()): string {
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  return `cv/${now.getUTCFullYear()}/${month}/${crypto.randomUUID()}.${ext}`;
}

const PDF_MAGIC = [0x25, 0x50, 0x44, 0x46, 0x2d]; // %PDF-
const ZIP_MAGIC = [0x50, 0x4b, 0x03, 0x04]; // PK\x03\x04 (DOCX is a zip)

const startsWith = (bytes: Uint8Array, magic: number[]) => magic.every((b, i) => bytes[i] === b);

/**
 * Checks the file's real content type from its first bytes, so a renamed
 * executable is rejected even when its extension and declared type look fine.
 */
export function sniffCv(head: Uint8Array, ext: CvExtension): boolean {
  return ext === "pdf" ? startsWith(head, PDF_MAGIC) : startsWith(head, ZIP_MAGIC);
}

/** Size and declared type rules (the zod schema checks the same on the client). */
export function cvMetaOk(meta: { size: number; contentType: string; ext: CvExtension }): boolean {
  if (meta.size <= 0 || meta.size > CV_MAX_BYTES) return false;
  return meta.contentType === CV_MIME_BY_EXT[meta.ext];
}
