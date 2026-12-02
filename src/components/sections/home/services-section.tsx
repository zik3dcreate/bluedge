import { ServiceCard } from "@/components/cards/service-card";
import { Button } from "@/components/ui/button";
import { Carousel } from "@/components/ui/carousel";
import { FadeIn } from "@/components/ui/fade-in";
import { Section } from "@/components/ui/section";
import { SectionHeading, TwoTone } from "@/components/ui/section-heading";
import { homeServices as c } from "@/content/home";
import { navServices, serviceHref, servicesNav } from "@/content/navigation";

/** 1. "What we're good at": 8 services. Swipe carousel on mobile, 2 cols tablet, 4 cols desktop. */
export function ServicesSection() {
  return (
    <Section variant="white" aria-labelledby="services-title">
      <FadeIn>
        <div className="mb-10 flex flex-col gap-6 lg:mb-12 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            id="services-title"
            eyebrow={c.eyebrow}
            title={
              <TwoTone before={c.titleBefore} highlight={c.titleHighlight} after={c.titleAfter} />
            }
            lead={c.lead}
          />
          <Button
            href={servicesNav.href}
            variant="secondary"
            arrow
            className="self-start lg:self-auto"
          >
            {c.allLabel}
          </Button>
        </div>
        <Carousel
          label={c.carouselLabel}
          staticFrom="md"
          slideClassName="basis-[85%] sm:basis-[60%] md:basis-[calc((100%-1.5rem)/2)] lg:basis-[calc((100%-4.5rem)/4)]"
        >
          {navServices.map((s) => (
            <ServiceCard
              key={s.slug}
              icon={s.icon}
              title={s.name}
              text={s.description}
              href={serviceHref(s.slug)}
            />
          ))}
        </Carousel>
      </FadeIn>
    </Section>
  );
}
