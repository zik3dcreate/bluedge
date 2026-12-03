import { CalendarDays } from "lucide-react";
import { ClickToLoadEmbed } from "@/components/ui/click-to-load-embed";
import { Section } from "@/components/ui/section";
import { SectionHeading, TwoTone } from "@/components/ui/section-heading";
import { integrations } from "@/config/integrations";
import { bookCallContent as c, embedContent } from "@/content/consent";

/**
 * "Book a 30-minute call with an engineer" (Calendly inline embed, click-to-load).
 * Renders nothing unless NEXT_PUBLIC_CALENDLY_URL is set.
 */
export function BookCallSection() {
  const { enabled, url } = integrations.calendly;
  if (!enabled) return null;
  const src = `${url}?hide_gdpr_banner=1&embed_type=Inline`;
  return (
    <Section variant="ice" id="book-a-call" aria-labelledby="book-call-title">
      <div className="grid gap-10 lg:grid-cols-[2fr_3fr] lg:items-start lg:gap-16">
        <SectionHeading
          id="book-call-title"
          eyebrow={c.eyebrow}
          title={<TwoTone before={c.titleBefore} highlight={c.titleHighlight} />}
          lead={c.lead}
        />
        <ClickToLoadEmbed
          title={c.frameTitle}
          src={src}
          icon={<CalendarDays className="size-8" />}
          buttonLabel={embedContent.calendlyButton}
          notice={embedContent.calendlyNotice}
          frameClassName="h-[44rem]"
        />
      </div>
    </Section>
  );
}
