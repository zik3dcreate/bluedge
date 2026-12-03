import { Download, FileText } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Field, SelectInput, TextInput } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { adminCopy as c } from "@/content/admin";
import { contactFormContent as f } from "@/content/contact-form";
import { updateSubmissionStatus } from "@/lib/admin/actions";
import {
  filtersToQuery,
  PAGE_SIZE,
  statusesFor,
  SUBMISSION_TYPES,
  type AdminFilters,
} from "@/lib/admin/filters";
import type { AdminRows } from "@/lib/admin/queries";
import { cn } from "@/lib/utils";

const label = (options: { value: string; label: string }[], v: string | null) =>
  v ? (options.find((o) => o.value === v)?.label ?? v) : null;

const when = (d: Date) =>
  d.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Karachi" });

const linkClass =
  "rounded-sm font-medium text-brand-600 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500";

export function AdminTabs({ filters }: { filters: AdminFilters }) {
  return (
    <nav aria-label={c.title} className="flex flex-wrap gap-2">
      {SUBMISSION_TYPES.map((t) => (
        <Link
          key={t}
          href={`/admin/leads${filtersToQuery({ type: t })}`}
          aria-current={filters.type === t ? "page" : undefined}
          className={cn(
            "rounded-button border px-4 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500",
            filters.type === t
              ? "border-navy-700 bg-navy-700 text-white"
              : "border-input bg-white text-navy-700 hover:border-navy-700/40",
          )}
        >
          {c.tabs[t]}
        </Link>
      ))}
    </nav>
  );
}

/** Plain GET form: filters live in the URL, so views can be bookmarked and shared. */
export function AdminFiltersForm({ filters }: { filters: AdminFilters }) {
  return (
    <form method="get" className="rounded-card border bg-white p-5 shadow-card">
      <fieldset className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_2fr_1fr_1fr_auto]">
        <legend className="sr-only">{c.filters.legend}</legend>
        <input type="hidden" name="type" value={filters.type} />
        <Field id="f-status" label={c.filters.status}>
          <SelectInput id="f-status" name="status" defaultValue={filters.status ?? ""}>
            <option value="">{c.filters.anyStatus}</option>
            {statusesFor(filters.type).map((s) => (
              <option key={s} value={s}>
                {c.statusLabels[s]}
              </option>
            ))}
          </SelectInput>
        </Field>
        <Field id="f-q" label={c.filters.search}>
          <TextInput
            id="f-q"
            name="q"
            type="search"
            defaultValue={filters.q}
            placeholder={c.filters.searchPlaceholder}
          />
        </Field>
        <Field id="f-from" label={c.filters.from}>
          <TextInput id="f-from" name="from" type="date" defaultValue={filters.from} />
        </Field>
        <Field id="f-to" label={c.filters.to}>
          <TextInput id="f-to" name="to" type="date" defaultValue={filters.to} />
        </Field>
        <div className="flex items-end gap-3 sm:col-span-2 lg:col-span-1">
          <Button type="submit" size="md" className="h-12">
            {c.filters.apply}
          </Button>
          <Link
            href={`/admin/leads${filtersToQuery({ type: filters.type })}`}
            className={linkClass}
          >
            {c.filters.clear}
          </Link>
        </div>
      </fieldset>
    </form>
  );
}

function StatusForm({
  type,
  id,
  name,
  status,
}: {
  type: AdminFilters["type"];
  id: string;
  name: string;
  status: string;
}) {
  return (
    <form action={updateSubmissionStatus} className="flex items-center gap-2">
      <input type="hidden" name="type" value={type} />
      <input type="hidden" name="id" value={id} />
      <select
        name="status"
        defaultValue={status}
        aria-label={c.statusFor(name)}
        className="h-10 rounded-input border border-input bg-white px-3 text-sm text-navy-700 focus-visible:outline-2 focus-visible:outline-brand-500"
      >
        {statusesFor(type).map((s) => (
          <option key={s} value={s}>
            {c.statusLabels[s]}
          </option>
        ))}
      </select>
      <button
        type="submit"
        aria-label={c.saveStatusFor(name)}
        className="h-10 rounded-button border border-navy-700/30 px-3 text-sm font-semibold text-navy-700 hover:bg-ice-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
      >
        {c.save}
      </button>
    </form>
  );
}

const Detail = ({ k, v }: { k: string; v: ReactNode }) =>
  v ? (
    <div>
      <dt className="inline font-semibold text-navy-700">{k}: </dt>
      <dd className="inline">{v}</dd>
    </div>
  ) : null;

export function SubmissionsTable({
  data,
  filters,
}: {
  data: AdminRows & { total: number };
  filters: AdminFilters;
}) {
  const l = f.fields;
  const pages = Math.max(1, Math.ceil(data.total / PAGE_SIZE));
  const rows = data.rows.map((r) => {
    const contact = (
      <div className="flex flex-col gap-0.5">
        <span className="font-semibold text-navy-700">{r.name}</span>
        <a href={`mailto:${r.email}`} className={linkClass}>
          {r.email}
        </a>
        {r.phone && <span>{r.phone}</span>}
      </div>
    );
    let details: ReactNode;
    let message: string | null;
    if (data.type === "applications") {
      const a = r as (typeof data.rows)[number];
      details = (
        <dl className="flex flex-col gap-1">
          <Detail k={c.tabs.applications} v={a.jobTitle} />
          <Detail
            k={c.linkedin}
            v={
              a.linkedin && (
                <a
                  href={a.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  {a.linkedin.replace(/^https:\/\/(www\.)?/, "")}
                </a>
              )
            }
          />
          <a href={`/admin/cv/${a.id}`} className={cn(linkClass, "inline-flex items-center gap-1")}>
            <FileText aria-hidden className="size-4" />
            {c.downloadCv} ({a.cvFileName})
          </a>
        </dl>
      );
      message = a.coverNote;
    } else if (data.type === "quotes") {
      const q = r as (typeof data.rows)[number];
      details = (
        <dl className="flex flex-col gap-1">
          <Detail k={l.company.label} v={q.company} />
          <Detail k={l.service.label} v={label(f.serviceOptions, q.service)} />
          <Detail k={l.product.label} v={q.product} />
          <Detail k={l.scope.label} v={q.quantity} />
          <Detail k={l.budget.label} v={label(f.budgetOptions, q.budgetRange)} />
          <Detail k={l.timeline.label} v={label(f.timelineOptions, q.timeline)} />
        </dl>
      );
      message = q.message;
    } else {
      const d = r as (typeof data.rows)[number];
      details = (
        <dl className="flex flex-col gap-1">
          <Detail k={l.company.label} v={d.company} />
          <Detail k={l.service.label} v={label(f.serviceOptions, d.service)} />
        </dl>
      );
      message = d.message;
    }
    const source = [
      r.sourcePage,
      r.utmSource && `utm: ${r.utmSource}/${r.utmMedium ?? "-"}/${r.utmCampaign ?? "-"}`,
    ]
      .filter(Boolean)
      .join(" · ");
    return { r, contact, details, message, source };
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm text-slate-600">
          {c.results(data.rows.length, data.total)}
        </p>
        <Button
          href={`/admin/leads/export${filtersToQuery({ ...filters, page: 1 })}`}
          variant="secondary"
          size="sm"
        >
          <Download aria-hidden className="size-4" />
          {c.exportCsv}
        </Button>
      </div>

      {rows.length === 0 ? (
        <p className="rounded-card border border-dashed border-navy-700/30 bg-white p-8 text-center text-slate-600">
          {c.empty}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-card border bg-white shadow-card">
          <table className="w-full min-w-[60rem] text-left text-sm text-slate-600">
            <thead className="bg-ice-50 text-xs font-semibold tracking-wide text-navy-700 uppercase">
              <tr>
                <th scope="col" className="px-4 py-3">
                  {c.columns.received}
                </th>
                <th scope="col" className="px-4 py-3">
                  {c.columns.contact}
                </th>
                <th scope="col" className="px-4 py-3">
                  {c.columns.details}
                </th>
                <th scope="col" className="px-4 py-3">
                  {c.columns.message}
                </th>
                <th scope="col" className="px-4 py-3">
                  {c.columns.status}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.map(({ r, contact, details, message, source }) => (
                <tr key={r.id} className="align-top">
                  <td className="px-4 py-4 whitespace-nowrap">
                    <time dateTime={r.createdAt.toISOString()}>{when(r.createdAt)}</time>
                    {source && <p className="mt-1 max-w-40 text-xs break-words">{source}</p>}
                  </td>
                  <td className="px-4 py-4">{contact}</td>
                  <td className="px-4 py-4">{details}</td>
                  <td className="max-w-80 px-4 py-4">
                    <p className="line-clamp-4 whitespace-pre-line" title={message ?? undefined}>
                      {message}
                    </p>
                  </td>
                  <td className="px-4 py-4">
                    <StatusForm type={filters.type} id={r.id} name={r.name} status={r.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pages > 1 && (
        <nav
          aria-label={c.pageOf(filters.page, pages)}
          className="flex items-center justify-between gap-4"
        >
          {filters.page > 1 ? (
            <Link
              href={`/admin/leads${filtersToQuery({ ...filters, page: filters.page - 1 })}`}
              className={linkClass}
            >
              {c.previous}
            </Link>
          ) : (
            <span />
          )}
          <span className="text-sm text-slate-600">{c.pageOf(filters.page, pages)}</span>
          {filters.page < pages ? (
            <Link
              href={`/admin/leads${filtersToQuery({ ...filters, page: filters.page + 1 })}`}
              className={linkClass}
            >
              {c.next}
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </div>
  );
}
