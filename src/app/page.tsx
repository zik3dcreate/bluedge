import { CaseStudiesSection } from "@/components/sections/home/case-studies-section";
import { ContactSection } from "@/components/sections/home/contact-section";
import { CtaPanel } from "@/components/sections/home/cta-panel";
import { Hero } from "@/components/sections/home/hero";
import { IndustriesSection } from "@/components/sections/home/industries-section";
import { PartnerMarquee } from "@/components/sections/home/partner-marquee";
import { ProcessSection } from "@/components/sections/home/process-section";
import { ServicesSection } from "@/components/sections/home/services-section";
import { StatsBand } from "@/components/sections/home/stats-band";
import { TechStackSection } from "@/components/sections/home/tech-stack-section";
import { TestimonialsSection } from "@/components/sections/home/testimonials-section";
import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { JsonLd } from "@/components/ui/json-ld";
import { getSiteSettings } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { organizationJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = pageMetadata({
  title: siteConfig.name,
  absoluteTitle: `${siteConfig.name} | ${siteConfig.brandLine}`,
  description: siteConfig.description,
  path: "/",
});

/**
 * Homepage. Backgrounds alternate: hero (white) · marquee (white, bordered) ·
 * services (white) · stats (navy) · process (ice) · tech (white) ·
 * industries (navy) · case studies (white) · testimonials (ice) ·
 * CTA (white with navy panel) · contact (ice) · footer (navy).
 */
export default async function HomePage() {
  const settings = await getSiteSettings();
  return (
    <>
      {/* Organization + LocalBusiness + WebSite (other pages reference the org by @id). */}
      <JsonLd data={organizationJsonLd(settings)} />
      <Hero />
      {/* Below the hero: rendered only as they approach the viewport (globals.css: defer-render). */}
      <div className="defer-render">
        <PartnerMarquee />
      </div>
      <div className="defer-render">
        <ServicesSection />
      </div>
      <div className="defer-render">
        <StatsBand />
      </div>
      <div className="defer-render">
        <ProcessSection />
      </div>
      <div className="defer-render">
        <TechStackSection />
      </div>
      <div className="defer-render">
        <IndustriesSection />
      </div>
      <div className="defer-render">
        <CaseStudiesSection />
      </div>
      <div className="defer-render">
        <TestimonialsSection />
      </div>
      <div className="defer-render">
        <CtaPanel />
      </div>
      <div className="defer-render">
        <ContactSection />
      </div>
    </>
  );
}
