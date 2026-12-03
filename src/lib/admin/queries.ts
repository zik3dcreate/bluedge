import "server-only";
import type {
  ApplicationStatus,
  JobApplication,
  Lead,
  LeadStatus,
  Prisma,
  QuoteRequest,
} from "@/generated/prisma/client";
import { getPrisma } from "@/lib/db/client";
import {
  PAGE_SIZE,
  statusesFor,
  whereFor,
  type AdminFilters,
  type SubmissionType,
} from "./filters";

export type AdminRows =
  | { type: "leads"; rows: Lead[] }
  | { type: "quotes"; rows: QuoteRequest[] }
  | { type: "applications"; rows: JobApplication[] };

const orderBy = { createdAt: "desc" } as const;

/** One page of submissions plus the total matching the filters. `all` skips paging (CSV). */
export async function listSubmissions(
  f: AdminFilters,
  { all = false }: { all?: boolean } = {},
): Promise<AdminRows & { total: number }> {
  const prisma = getPrisma();
  const page: { skip?: number; take?: number } = all
    ? {}
    : { skip: (f.page - 1) * PAGE_SIZE, take: PAGE_SIZE };
  const where = whereFor(f);
  switch (f.type) {
    case "quotes": {
      const w = where as Prisma.QuoteRequestWhereInput;
      const [rows, total] = await Promise.all([
        prisma.quoteRequest.findMany({ where: w, orderBy, ...page }),
        prisma.quoteRequest.count({ where: w }),
      ]);
      return { type: "quotes", rows, total };
    }
    case "applications": {
      const w = where as Prisma.JobApplicationWhereInput;
      const [rows, total] = await Promise.all([
        prisma.jobApplication.findMany({ where: w, orderBy, ...page }),
        prisma.jobApplication.count({ where: w }),
      ]);
      return { type: "applications", rows, total };
    }
    default: {
      const w = where as Prisma.LeadWhereInput;
      const [rows, total] = await Promise.all([
        prisma.lead.findMany({ where: w, orderBy, ...page }),
        prisma.lead.count({ where: w }),
      ]);
      return { type: "leads", rows, total };
    }
  }
}

/** Sets a submission's status. Returns false for an unknown status or id. */
export async function setSubmissionStatus(
  type: SubmissionType,
  id: string,
  status: string,
): Promise<boolean> {
  if (!statusesFor(type).includes(status)) return false;
  const prisma = getPrisma();
  const where = { id };
  const result =
    type === "applications"
      ? await prisma.jobApplication.updateMany({
          where,
          data: { status: status as ApplicationStatus },
        })
      : type === "quotes"
        ? await prisma.quoteRequest.updateMany({ where, data: { status: status as LeadStatus } })
        : await prisma.lead.updateMany({ where, data: { status: status as LeadStatus } });
  return result.count > 0;
}

export async function getApplicationCv(id: string) {
  return getPrisma().jobApplication.findUnique({
    where: { id },
    select: { cvUrl: true, cvFileName: true, cvMimeType: true },
  });
}
