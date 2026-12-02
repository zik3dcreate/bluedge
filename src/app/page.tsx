import { Hero } from "@/components/sections/home/hero";
import { PartnerMarquee } from "@/components/sections/home/partner-marquee";

// Homepage. Sections 1–2 (prompt 7); the remaining sections arrive in prompt 8.
export default function HomePage() {
  return (
    <>
      <Hero />
      <PartnerMarquee />
    </>
  );
}
