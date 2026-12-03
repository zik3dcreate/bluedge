import { NextResponse, type NextRequest } from "next/server";
import { isAdminAuthorized } from "@/lib/admin/auth";
import { getApplicationCv } from "@/lib/admin/queries";
import { getCvStorage } from "@/lib/forms/storage";

export const dynamic = "force-dynamic";

/** Streams an applicant's CV from private storage. Admin only; always a download. */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isAdminAuthorized(request.headers.get("authorization"))) {
    return new NextResponse("Unauthorised", { status: 401 });
  }
  const { id } = await params;
  const application = await getApplicationCv(id);
  if (!application) return new NextResponse("Not found", { status: 404 });
  const file = await getCvStorage().get(application.cvUrl);
  if (!file) return new NextResponse("CV file not found in storage", { status: 404 });

  const safeName = application.cvFileName.replace(/[^\w.\- ]+/g, "_");
  return new NextResponse(file.body, {
    headers: {
      "Content-Type": application.cvMimeType,
      "Content-Length": String(file.size),
      "Content-Disposition": `attachment; filename="${safeName}"; filename*=UTF-8''${encodeURIComponent(application.cvFileName)}`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}
