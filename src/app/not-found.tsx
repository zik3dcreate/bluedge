import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CircuitPattern } from "@/components/ui/circuit-pattern";
import { Section } from "@/components/ui/section";
import { SectionHeading, TwoTone } from "@/components/ui/section-heading";
import { siteConfig } from "@/config/site";
import { notFoundContent as c } from "@/content/not-found";

// Explicit noindex: otherwise the root layout's "index, follow" is inherited
// and contradicts the "noindex" Next adds to 404 responses.
export const metadata: Metadata = {
  title: c.meta.title,
  robots: { index: false, follow: true },
};

/**
 * Branded 404. Replaces Next's default page, which switches to a black
 * background in dark mode (our navy headings were unreadable on it).
 */
export default function NotFound() {
  return (
    <Section variant="ice" className="relative overflow-hidden py-20 lg:py-28">
      <CircuitPattern className="absolute inset-0 -z-10 size-full text-brand-500/10" />
      <div className="grid gap-12 lg:grid-cols-[3fr_2fr] lg:items-center lg:gap-16">
        <div className="flex flex-col gap-8">
          <SectionHeading
            as="h1"
            eyebrow={c.eyebrow}
            title={<TwoTone before={c.titleBefore} highlight={c.titleHighlight} />}
            lead={c.lead}
          />
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button href="/" size="lg" arrow className="w-full sm:w-auto">
              {c.homeCta}
            </Button>
            <Button
              href={siteConfig.primaryCta.href}
              size="lg"
              variant="secondary"
              className="w-full sm:w-auto"
            >
              {c.contactCta}
            </Button>
          </div>
        </div>

        <nav aria-labelledby="not-found-links" data-tone="light">
          <h2 id="not-found-links" className="mb-4 eyebrow text-brand-600">
            {c.linksTitle}
          </h2>
          <ul className="flex flex-col gap-3">
            {c.links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="group/link flex items-center justify-between gap-4 rounded-card border bg-white p-5 shadow-card transition-colors hover:border-brand-500/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
                >
                  <span>
                    <span className="block font-semibold text-navy-700">{l.label}</span>
                    <span className="block text-sm text-slate-600">{l.text}</span>
                  </span>
                  <ArrowRight
                    aria-hidden
                    className="size-5 shrink-0 text-brand-600 transition-transform group-hover/link:translate-x-1 motion-reduce:transition-none"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </Section>
  );
}
