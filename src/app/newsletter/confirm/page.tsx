import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { Section } from "@/components/ui/section";
import { SectionHeading, TwoTone } from "@/components/ui/section-heading";
import { newsletterConfirmContent as c } from "@/content/insights-page";
import { getPrisma } from "@/lib/db/client";
import { prismaSubmissionRepo } from "@/lib/db/submissions";
import { confirmNewsletter } from "@/lib/newsletter/confirm";
import { getNewsletterProvider } from "@/lib/newsletter/provider";
import { INSIGHTS_PATH } from "@/lib/insights";

export const metadata: Metadata = {
  title: c.meta.title,
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

async function confirm(token: string | undefined): Promise<boolean> {
  try {
    return await confirmNewsletter(token, {
      repo: prismaSubmissionRepo(getPrisma()),
      provider: getNewsletterProvider(),
      log: (message, err) => console.error(message, err),
    });
  } catch (err) {
    console.error("[newsletter] confirmation failed", err);
    return false;
  }
}

/** Double opt-in landing page: the confirmation email links here. */
export default async function NewsletterConfirmPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const state = (await confirm(token)) ? c.confirmed : c.invalid;
  return (
    <Section variant="ice" className="min-h-[60vh]">
      <SectionHeading
        as="h1"
        eyebrow={c.eyebrow}
        title={<TwoTone before={state.titleBefore} highlight={state.titleHighlight} />}
        lead={state.lead}
      />
      <Button href={INSIGHTS_PATH} arrow className="mt-8">
        {c.cta}
      </Button>
    </Section>
  );
}
