/** Typed results returned by the form server actions. Safe to import on the client. */

export type FormErrorCode =
  /** Field errors: see fieldErrors (messages come from the shared zod schemas). */
  | "validation"
  /** Turnstile token missing, expired or rejected. */
  | "captcha"
  /** More than 5 submissions from this IP in 10 minutes. */
  | "rate_limited"
  /** The CV could not be stored or failed the server-side file check. */
  | "upload"
  /** Saved, but the confirmation email could not be sent (newsletter double opt-in). */
  | "email"
  /** Anything else (database down, misconfiguration). */
  | "server";

export type FormResult =
  { ok: true } | { ok: false; code: FormErrorCode; fieldErrors?: Record<string, string> };

export type CvUploadResult =
  | { ok: true; mode: "inline" }
  | { ok: true; mode: "presigned"; key: string; url: string }
  | { ok: false; code: FormErrorCode; fieldErrors?: Record<string, string> };
