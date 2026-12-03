import type { SubmissionRepo } from "@/lib/db/submissions";
import type { NewsletterProvider } from "./provider";

const TOKEN = /^[a-f0-9]{64}$/;

/**
 * Second step of double opt-in: confirms the subscriber in our database, then
 * adds them to the newsletter provider. A provider failure is logged but the
 * confirmation stands (the subscriber is safely stored and can be re-synced).
 */
export async function confirmNewsletter(
  token: string | undefined,
  deps: {
    repo: Pick<SubmissionRepo, "confirmSubscriber">;
    provider: NewsletterProvider | null;
    log?: (message: string, err?: unknown) => void;
  },
): Promise<boolean> {
  if (!token || !TOKEN.test(token)) return false;
  const confirmed = await deps.repo.confirmSubscriber(token);
  if (!confirmed) return false;
  if (deps.provider) {
    try {
      await deps.provider.addConfirmedSubscriber(confirmed.email);
    } catch (err) {
      deps.log?.(`[newsletter] could not add subscriber to ${deps.provider.name}`, err);
    }
  }
  return true;
}
