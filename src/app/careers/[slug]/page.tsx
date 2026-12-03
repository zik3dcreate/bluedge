import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Briefcase, CalendarDays, CircleCheck, Clock, MapPin, Users } from "lucide-react";
import { ApplicationForm } from "@/components/forms/application-form";
import { Badge } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Button } from "@/components/ui/button";
import { JsonLd } from "@/components/ui/json-ld";
import { Section } from "@/components/ui/section";

import { careersPage, jobTemplate as t } from "@/content/careers-page";
import { jobHref, jobPostingJsonLd } from "@/lib/careers";
import { getJobBySlug, getJobs, getSiteSettings } from "@/lib/content";
import { formatDate } from "@/lib/insights";
import { describeJob, pageMetadata } from "@/lib/seo";

type Params = { slug: string };

export async function generateStaticParams(): Promise<Params[]> {
  return (await getJobs()).map((j) => ({ slug: j.slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const job = await getJobBySlug(slug);
  if (!job) return {};
  return pageMetadata({
    title: `${job.title} (${job.department})`,
    description: describeJob(job),
    path: jobHref(job.slug),
  });
}

function ListBlock({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="mt-10">
      <h2 className="mb-4 text-h3">{title}</h2>
      <ul className="flex flex-col gap-3">
        {items.map((item) => (
          <li key={item} className="flex gap-3 text-slate-600">
            <CircleCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-brand-600" />
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default async function JobPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const job = await getJobBySlug(slug);
  if (!job) notFound();
  const { contact } = await getSiteSettings();

  const facts = [
    { icon: Users, label: t.facts.department, value: job.department },
    { icon: MapPin, label: t.facts.location, value: job.location },
    { icon: Briefcase, label: t.facts.type, value: t.typeLabels[job.type] },
    { icon: Clock, label: t.facts.experience, value: job.experience },
    { icon: CalendarDays, label: t.facts.posted, value: formatDate(job.postedAt) },
  ];

  return (
    <>
      <JsonLd data={jobPostingJsonLd(job, careersPage.benefits, contact.address.city)} />

      <Section variant="ice" className="pt-10 lg:pt-14">
        <Breadcrumbs
          items={[{ label: t.breadcrumb, href: "/careers" }, { label: job.title }]}
          className="mb-8"
        />
        <Badge className="mb-4">{job.department}</Badge>
        <h1 className="text-h1">{job.title}</h1>
        <p className="mt-4 max-w-3xl text-lead text-slate-600">{job.summary}</p>
        <dl className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {facts.map(({ icon: Icon, label, value }) => (
            <div key={label} className="rounded-input border bg-white p-4">
              <dt className="flex items-center gap-2 text-xs font-semibold tracking-[0.12em] text-slate-600 uppercase">
                <Icon aria-hidden className="size-4 shrink-0 text-brand-600" />
                {label}
              </dt>
              <dd className="mt-1 font-semibold text-navy-700">{value}</dd>
            </div>
          ))}
        </dl>
        <Button href="#apply" size="lg" arrow className="mt-8 w-full sm:w-auto">
          {t.apply}
        </Button>
      </Section>

      <Section variant="white">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
          <div className="min-w-0">
            <h2 className="text-h3">{t.summary}</h2>
            <p className="mt-4 text-lead text-slate-600">{job.summary}</p>
            <ListBlock title={t.responsibilities} items={job.responsibilities} />
            <ListBlock title={t.requirements} items={job.requirements} />
            {job.niceToHave && <ListBlock title={t.niceToHave} items={job.niceToHave} />}
            <ListBlock title={t.benefits} items={careersPage.benefits} />
            <p className="mt-4 text-xs text-slate-600 italic">{careersPage.benefitsNote}</p>
          </div>
          <div id="apply" className="min-w-0">
            <ApplicationForm
              jobSlug={job.slug}
              title={t.formTitle(job.title)}
              lead={t.formLead}
              idPrefix={`apply-${job.slug}`}
            />
          </div>
        </div>
      </Section>
    </>
  );
}
