import { LogoTile } from "@/components/cards/logo-tile";
import { TestimonialCard } from "@/components/cards/testimonial-card";
import { Carousel } from "@/components/ui/carousel";
import { FadeIn } from "@/components/ui/fade-in";
import { Section } from "@/components/ui/section";
import { SectionHeading, TwoTone } from "@/components/ui/section-heading";
import { clients } from "@/config/clients";
import { homeTestimonials as c } from "@/content/home";
import { getTestimonials } from "@/lib/content";

/** 7. Testimonials carousel + client-logo row. ⚠ Placeholder quotes and logos. */
export async function TestimonialsSection() {
  const testimonials = await getTestimonials();
  return (
    <Section variant="ice" aria-labelledby="testimonials-title">
      <FadeIn>
        <SectionHeading
          id="testimonials-title"
          eyebrow={c.eyebrow}
          title={
            <TwoTone before={c.titleBefore} highlight={c.titleHighlight} after={c.titleAfter} />
          }
          className="mb-10 lg:mb-12"
        />
        <Carousel
          label={c.carouselLabel}
          slideClassName="basis-[88%] sm:basis-[70%] md:basis-[calc((100%-1.5rem)/2)]"
        >
          {testimonials.map((t) => (
            <TestimonialCard
              key={t.id}
              quote={t.quote}
              name={t.name}
              role={t.role}
              company={t.company}
            />
          ))}
        </Carousel>

        <div className="mt-14 border-t border-navy-700/10 pt-10">
          <h3 className="mb-6 text-center eyebrow text-slate-600">{c.clientsLabel}</h3>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 lg:gap-4">
            {clients.map((cl) => (
              <li key={cl.slug}>
                <LogoTile partner={cl} greyscale />
              </li>
            ))}
          </ul>
        </div>
      </FadeIn>
    </Section>
  );
}
