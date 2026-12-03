import { NextResponse, type NextRequest } from "next/server";
import { isAdminAuthorized } from "@/lib/admin/auth";
import { toCsv } from "@/lib/admin/csv";
import { parseAdminFilters } from "@/lib/admin/filters";
import { listSubmissions } from "@/lib/admin/queries";
import { siteConfig } from "@/config/site";

export const dynamic = "force-dynamic";

const utm = [
  { key: "sourcePage", label: "Source page" },
  { key: "utmSource", label: "UTM source" },
  { key: "utmMedium", label: "UTM medium" },
  { key: "utmCampaign", label: "UTM campaign" },
  { key: "utmTerm", label: "UTM term" },
  { key: "utmContent", label: "UTM content" },
] as const;

const contact = [
  { key: "id", label: "ID" },
  { key: "createdAt", label: "Received" },
  { key: "status", label: "Status" },
  { key: "name", label: "Name" },
  { key: "email", label: "Email" },
  { key: "phone", label: "Phone" },
] as const;

/** CSV of every submission matching the current filters (no paging). */
export async function GET(request: NextRequest) {
  if (!isAdminAuthorized(request.headers.get("authorization"))) {
    return new NextResponse("Unauthorised", { status: 401 });
  }
  const filters = parseAdminFilters(Object.fromEntries(request.nextUrl.searchParams));
  const data = await listSubmissions(filters, { all: true });
  const base = siteConfig.url.replace(/\/$/, "");

  let csv: string;
  if (data.type === "applications") {
    csv = toCsv(
      [
        ...contact,
        { key: "jobTitle", label: "Role" },
        { key: "jobSlug", label: "Role slug" },
        { key: "linkedin", label: "LinkedIn" },
        { key: "coverNote", label: "Cover note" },
        { key: "cvFileName", label: "CV file" },
        { key: "cvLink", label: "CV link (admin)" },
        ...utm,
      ],
      data.rows.map((r) => ({ ...r, cvLink: `${base}/admin/cv/${r.id}` })),
    );
  } else if (data.type === "quotes") {
    csv = toCsv(
      [
        ...contact,
        { key: "company", label: "Company" },
        { key: "service", label: "Service" },
        { key: "product", label: "Product" },
        { key: "quantity", label: "Quantity or scope" },
        { key: "budgetRange", label: "Budget range" },
        { key: "timeline", label: "Timeline" },
        { key: "message", label: "Requirements" },
        ...utm,
      ],
      data.rows,
    );
  } else {
    csv = toCsv(
      [
        ...contact,
        { key: "company", label: "Company" },
        { key: "service", label: "Service" },
        { key: "message", label: "Message" },
        ...utm,
      ],
      data.rows,
    );
  }

  const day = new Date().toISOString().slice(0, 10);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="bluedge-${data.type}-${day}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
