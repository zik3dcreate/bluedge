import { CaseStudyCard } from "@/components/cards/case-study-card";
import { HeaderClient } from "@/components/layout/header-client";
import { integrations } from "@/config/integrations";
import { contactLinksFor } from "@/config/site";
import { megaMenuFeature as f } from "@/content/navigation";
import { getSiteSettings } from "@/lib/content";

/**
 * Site header. Server wrapper: renders the mega menu's featured case study
 * on the server and hands it to the interactive client header.
 */
export async function SiteHeader() {
  const { contact } = await getSiteSettings();
  const links = contactLinksFor(contact);
  return (
    <HeaderClient
      quickContact={{
        tel: links.tel,
        whatsapp: integrations.whatsapp.enabled ? contact.whatsapp : null,
        phoneDisplay: contact.phoneDisplay,
      }}
      megaMenuFeature={
        <div className="flex h-full flex-col gap-3">
          <p className="eyebrow text-brand-600">{f.eyebrow}</p>
          <CaseStudyCard
            image={f.image}
            stat={f.stat}
            tag={f.tag}
            title={f.title}
            excerpt={f.excerpt}
            href={f.href}
            headingLevel="h3"
            className="shadow-none"
          />
        </div>
      }
    />
  );
}
