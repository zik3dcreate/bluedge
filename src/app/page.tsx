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

/**
 * Homepage. Backgrounds alternate: hero (white) · marquee (white, bordered) ·
 * services (white) · stats (navy) · process (ice) · tech (white) ·
 * industries (navy) · case studies (white) · testimonials (ice) ·
 * CTA (white with navy panel) · contact (ice) · footer (navy).
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <PartnerMarquee />
      <ServicesSection />
      <StatsBand />
      <ProcessSection />
      <TechStackSection />
      <IndustriesSection />
      <CaseStudiesSection />
      <TestimonialsSection />
      <CtaPanel />
      <ContactSection />
    </>
  );
}
