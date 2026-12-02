import { Button } from "@/components/ui/button";
import { CircuitPattern } from "@/components/ui/circuit-pattern";
import { FadeIn } from "@/components/ui/fade-in";
import { TwoTone } from "@/components/ui/section-heading";
import { siteConfig } from "@/config/site";
import { homeCta as c } from "@/content/home";

/** 8. Inset, rounded navy CTA panel on a white section. */
export function CtaPanel() {
  return (
    <section aria-labelledby="cta-title" data-tone="light" className="bg-white py-16 lg:py-24">
      <div className="container-site">
        <FadeIn>
          <div
            data-tone="dark"
            className="relative isolate overflow-hidden rounded-card bg-navy-band px-6 py-12 text-center sm:px-10 lg:px-16 lg:py-20"
          >
            <CircuitPattern className="absolute inset-0 -z-10 size-full text-accent-400/15" />
            <h2 id="cta-title" className="mx-auto max-w-3xl text-h2 text-white">
              <TwoTone before={c.titleBefore} highlight={c.titleHighlight} />
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-lead text-ice-50">{c.lead}</p>
            <Button
              href={siteConfig.primaryCta.href}
              size="lg"
              arrow
              className="mt-8 w-full sm:w-auto"
            >
              {siteConfig.primaryCta.label}
            </Button>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
