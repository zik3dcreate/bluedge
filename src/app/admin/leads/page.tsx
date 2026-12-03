import type { Metadata } from "next";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { adminCopy as c } from "@/content/admin";
import { parseAdminFilters } from "@/lib/admin/filters";
import { listSubmissions } from "@/lib/admin/queries";
import { AdminFiltersForm, AdminTabs, SubmissionsTable } from "./_sections/submissions-table";

export const metadata: Metadata = {
  title: c.meta.title,
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/** Internal submissions list. Protected by Basic auth in src/middleware.ts. */
export default async function AdminLeadsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filters = parseAdminFilters(await searchParams);
  const data = await listSubmissions(filters).catch((err) => {
    console.error("[admin] could not load submissions", err);
    return null;
  });

  return (
    <Section variant="ice" className="pt-10 lg:pt-14">
      <div className="flex flex-col gap-6">
        <SectionHeading as="h1" title={c.title} lead={c.lead} />
        <AdminTabs filters={filters} />
        <AdminFiltersForm filters={filters} />
        {data ? (
          <SubmissionsTable data={data} filters={filters} />
        ) : (
          <p
            role="alert"
            className="rounded-card border border-destructive/40 bg-white p-6 text-navy-700"
          >
            {c.dbError}
          </p>
        )}
      </div>
    </Section>
  );
}
