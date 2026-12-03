/**
 * Newsletter list provider. Double opt-in runs on our side (branded email via
 * Resend, /newsletter/confirm); only confirmed subscribers are sent to the
 * provider. NEWSLETTER_PROVIDER=brevo turns it on; unset keeps them in our
 * database only (NewsletterSubscriber), ready to export.
 */

export interface NewsletterProvider {
  name: string;
  /** Adds (or re-subscribes) a confirmed email to the list. */
  addConfirmedSubscriber(email: string): Promise<void>;
}

type Fetch = typeof fetch;

/** Brevo (Sendinblue) Contacts API v3. */
export function brevoProvider(
  apiKey: string,
  listId: number,
  fetchFn: Fetch = fetch,
): NewsletterProvider {
  return {
    name: "brevo",
    async addConfirmedSubscriber(email) {
      const res = await fetchFn("https://api.brevo.com/v3/contacts", {
        method: "POST",
        headers: {
          "api-key": apiKey,
          "content-type": "application/json",
          accept: "application/json",
        },
        // updateEnabled: an existing contact is updated (and added to the list) instead of failing.
        body: JSON.stringify({ email, listIds: [listId], updateEnabled: true }),
      });
      // 201 created, 204 updated.
      if (!res.ok) throw new Error(`Brevo ${res.status}: ${await res.text().catch(() => "")}`);
    },
  };
}

export function getNewsletterProvider(
  env: Record<string, string | undefined> = process.env,
): NewsletterProvider | null {
  if (env.NEWSLETTER_PROVIDER !== "brevo") return null;
  const listId = Number(env.BREVO_LIST_ID);
  if (!env.BREVO_API_KEY || !Number.isInteger(listId) || listId <= 0) {
    console.error("[newsletter] NEWSLETTER_PROVIDER=brevo needs BREVO_API_KEY and BREVO_LIST_ID.");
    return null;
  }
  return brevoProvider(env.BREVO_API_KEY, listId);
}
