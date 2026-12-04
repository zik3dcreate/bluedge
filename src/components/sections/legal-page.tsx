import type { Metadata } from "next";
import { TriangleAlert } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { contactLinksFor, formatAddress, siteConfig } from "@/config/site";
import { getSiteSettings } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { legalLabels, legalReviewNotice, type LegalDoc } from "@/content/legal";

/** Metadata for a legal page: noindex until the document is legally reviewed. */
export function legalMetadata(doc: LegalDoc): Metadata {
  return {
    ...pageMetadata({ title: doc.title, description: doc.description, path: `/${doc.slug}` }),
    robots: doc.reviewed ? undefined : { index: false, follow: true },
  };
}

export async function LegalPage({ doc }: { doc: LegalDoc }) {
  const { contact } = await getSiteSettings();
  const links = contactLinksFor(contact);
  return (
    <>
      <Section variant="ice" className="pb-12 lg:pb-16">
        <Breadcrumbs items={[{ label: doc.title }]} className="mb-8" />
        <SectionHeading as="h1" title={doc.title} lead={doc.intro} />
        <p className="mt-6 text-sm text-slate-600">
          {legalLabels.lastUpdated}: {doc.lastUpdated}
        </p>
      </Section>

      <Section variant="white" className="pt-12 lg:pt-16">
        {!doc.reviewed && (
          <div
            role="note"
            className="mb-12 flex max-w-3xl gap-4 rounded-card border-2 border-dashed border-navy-700 bg-ice-50 p-5 sm:p-6"
          >
            <TriangleAlert aria-hidden className="mt-0.5 size-6 shrink-0 text-navy-700" />
            <div>
              <p className="font-semibold text-navy-700">{legalReviewNotice.title}</p>
              <p className="mt-1 text-sm text-slate-600">{legalReviewNotice.text}</p>
            </div>
          </div>
        )}

        <div className="grid gap-12 lg:grid-cols-[14rem_1fr] lg:gap-16">
          {/* Table of contents */}
          <nav aria-label={legalLabels.onThisPage} className="hidden lg:block">
            <div className="sticky top-[calc(var(--header-h)+2rem)]">
              <p className="mb-4 eyebrow text-brand-600">{legalLabels.onThisPage}</p>
              <ol className="flex flex-col text-sm">
                {doc.sections.map((s) => (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      className="flex min-h-11 items-center rounded-sm text-slate-600 hover:text-brand-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
                    >
                      {s.heading}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </nav>

          <article className="max-w-3xl">
            {doc.sections.map((s) => (
              <section
                key={s.id}
                id={s.id}
                className="mb-10 scroll-mt-[calc(var(--header-h)+1.5rem)]"
              >
                <h2 className="mb-3 text-h3">{s.heading}</h2>
                {s.paragraphs.map((p, i) => (
                  <p key={i} className="mb-3 text-slate-600">
                    {p}
                  </p>
                ))}
              </section>
            ))}

            <section
              id="contact"
              className="scroll-mt-[calc(var(--header-h)+1.5rem)] border-t pt-10"
            >
              <h2 className="mb-3 text-h3">{legalLabels.contactHeading}</h2>
              <p className="mb-4 text-slate-600">{legalLabels.contactIntro}</p>
              <address className="flex flex-col gap-1 text-slate-600 not-italic">
                <span className="font-semibold text-navy-700">{siteConfig.name}</span>
                <span>{formatAddress(contact)}</span>
                <a
                  href={links.mailto}
                  className="inline-flex min-h-11 min-w-11 items-center text-brand-600 underline"
                >
                  {contact.email}
                </a>
                <a
                  href={links.tel}
                  className="inline-flex min-h-11 min-w-11 items-center text-brand-600 underline"
                >
                  {contact.phoneDisplay}
                </a>
              </address>
            </section>
          </article>
        </div>
      </Section>
    </>
  );
}
