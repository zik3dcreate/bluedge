import { Button } from "@/components/ui/button";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { siteConfig } from "@/config/site";

// Temporary placeholder hero so the transparent header has a dark surface
// to sit on. The real homepage is built in prompts 7–8.
export default function HomePage() {
  return (
    <>
      <Section
        variant="image"
        image="hero-main"
        className="flex min-h-[80dvh] items-center pt-[calc(var(--header-h)+4rem)]"
      >
        <SectionHeading as="h1" title={siteConfig.brandLine} lead={siteConfig.description} />
        <div className="mt-8 flex flex-col gap-4 sm:flex-row">
          <Button href={siteConfig.primaryCta.href} size="lg" arrow>
            {siteConfig.primaryCta.label}
          </Button>
          <Button href={siteConfig.secondaryCta.href} variant="ghost-light" size="lg">
            {siteConfig.secondaryCta.label}
          </Button>
        </div>
      </Section>
      <Section variant="white" className="min-h-[60dvh]">
        <SectionHeading title={siteConfig.name} lead={siteConfig.description} />
      </Section>
    </>
  );
}
