import { LogoTile } from "@/components/cards/logo-tile";
import { Marquee } from "@/components/ui/marquee";
import { homePartners } from "@/content/home";
import { getPartners } from "@/lib/content";

/**
 * Partner logo strip directly below the hero.
 * Each brand is listed once (the Marquee's loop copy is aria-hidden and
 * inert, and the strip is wider than any viewport, so no logo appears twice
 * on screen). Greyscale → colour on hover; alt = brand name.
 */
export async function PartnerMarquee() {
  const partners = await getPartners();
  return (
    <section
      aria-labelledby="partners-caption"
      data-tone="light"
      className="border-y bg-white py-10 lg:py-12"
    >
      <h2 id="partners-caption" className="container-site mb-6 text-center eyebrow text-slate-600">
        {homePartners.caption}
      </h2>
      <Marquee label={homePartners.caption} duration={50}>
        {partners.map((p) => (
          <LogoTile key={p.slug} partner={p} variant="bare" greyscale className="px-4 md:px-6" />
        ))}
      </Marquee>
    </section>
  );
}
