import { CaseStudyCard } from "@/components/cards/case-study-card";
import { HeaderClient } from "@/components/layout/header-client";
import { megaMenuFeature as f } from "@/content/navigation";

/**
 * Site header. Server wrapper: renders the mega menu's featured case study
 * on the server and hands it to the interactive client header.
 */
export function SiteHeader() {
  return (
    <HeaderClient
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
