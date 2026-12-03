/** Admin list filters, parsed from the URL. Pure, so unit-testable. */

export const SUBMISSION_TYPES = ["leads", "quotes", "applications"] as const;
export type SubmissionType = (typeof SUBMISSION_TYPES)[number];

export const LEAD_STATUSES = ["NEW", "CONTACTED", "QUALIFIED", "WON", "LOST", "SPAM"] as const;
export const APPLICATION_STATUSES = [
  "NEW",
  "REVIEWING",
  "SHORTLISTED",
  "REJECTED",
  "HIRED",
] as const;

export const statusesFor = (type: SubmissionType): readonly string[] =>
  type === "applications" ? APPLICATION_STATUSES : LEAD_STATUSES;

export const PAGE_SIZE = 50;

export type AdminFilters = {
  type: SubmissionType;
  status?: string;
  q?: string;
  /** Inclusive day range, YYYY-MM-DD. */
  from?: string;
  to?: string;
  page: number;
};

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const one = (v: string | string[] | undefined) =>
  (Array.isArray(v) ? v[0] : v)?.trim() || undefined;

export function parseAdminFilters(
  params: Record<string, string | string[] | undefined>,
): AdminFilters {
  const rawType = one(params.type);
  const type = (SUBMISSION_TYPES as readonly string[]).includes(rawType ?? "")
    ? (rawType as SubmissionType)
    : "leads";
  const status = one(params.status);
  const from = one(params.from);
  const to = one(params.to);
  const page = Number.parseInt(one(params.page) ?? "1", 10);
  return {
    type,
    status: status && statusesFor(type).includes(status) ? status : undefined,
    q: one(params.q)?.slice(0, 200),
    from: from && DAY.test(from) ? from : undefined,
    to: to && DAY.test(to) ? to : undefined,
    page: Number.isFinite(page) && page > 0 ? page : 1,
  };
}

/** Query string for a filter set (empty values dropped), e.g. for links and the CSV export. */
export function filtersToQuery(f: Partial<AdminFilters>): string {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(f)) {
    if (v === undefined || v === "" || (k === "page" && v === 1)) continue;
    params.set(k, String(v));
  }
  const s = params.toString();
  return s ? `?${s}` : "";
}

/** Prisma `where` for the filters (same shape works for all three models). */
export function whereFor(f: AdminFilters) {
  const createdAt: { gte?: Date; lt?: Date } = {};
  if (f.from) createdAt.gte = new Date(`${f.from}T00:00:00Z`);
  if (f.to) createdAt.lt = new Date(new Date(`${f.to}T00:00:00Z`).getTime() + 86_400_000);
  const contains = f.q ? { contains: f.q, mode: "insensitive" as const } : undefined;
  return {
    ...(f.status ? { status: f.status } : {}),
    ...(f.from || f.to ? { createdAt } : {}),
    ...(contains
      ? {
          OR: [
            { name: contains },
            { email: contains },
            f.type === "applications" ? { jobTitle: contains } : { company: contains },
          ],
        }
      : {}),
  };
}
