import "server-only";
import type { ReactElement } from "react";
import { Resend } from "resend";
import { siteConfig } from "@/config/site";

export type EmailMessage = {
  to: string;
  subject: string;
  react: ReactElement;
  replyTo?: string;
};

/** Mail port used by the form handlers (tests pass a fake). */
export interface Mailer {
  send(message: EmailMessage): Promise<void>;
}

/** Sends through Resend; React Email templates are rendered by the SDK. */
export function resendMailer(apiKey: string, from = siteConfig.notifications.from): Mailer {
  const resend = new Resend(apiKey);
  return {
    async send({ to, subject, react, replyTo }) {
      const { error } = await resend.emails.send({ from, to, subject, react, replyTo });
      if (error) throw new Error(`Resend: ${error.name}: ${error.message} (from: ${from})`);
    },
  };
}

/** Development fallback when RESEND_API_KEY is unset: logs instead of sending. */
export const consoleMailer: Mailer = {
  async send({ to, subject, replyTo }) {
    console.info(
      `[email:dev] to=${to} subject="${subject}"${replyTo ? ` replyTo=${replyTo}` : ""}`,
    );
  },
};

export function getMailer(): Mailer {
  const key = process.env.RESEND_API_KEY;
  if (key) {
    if (
      process.env.NODE_ENV === "production" &&
      /@[^>]*.example>?s*$/i.test(siteConfig.notifications.from)
    ) {
      console.error(
        `[email] The sender address "${siteConfig.notifications.from}" is a placeholder: set EMAIL_FROM to an address on a domain verified in Resend, or every email is rejected.`,
      );
    }
    return resendMailer(key);
  }
  if (process.env.NODE_ENV === "production") {
    console.error("[email] RESEND_API_KEY is not set; emails are only logged.");
  }
  return consoleMailer;
}
