import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_REALM, adminConfigured, isAdminAuthorized } from "@/lib/admin/auth";

/** Protects /admin (pages, server actions, CSV export and CV downloads) with Basic auth. */
export function middleware(request: NextRequest) {
  if (!adminConfigured()) {
    return new NextResponse("Not found", { status: 404 });
  }
  if (!isAdminAuthorized(request.headers.get("authorization"))) {
    return new NextResponse("Authentication required", {
      status: 401,
      headers: { "WWW-Authenticate": ADMIN_REALM, "Cache-Control": "no-store" },
    });
  }
  const response = NextResponse.next();
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export const config = { matcher: ["/admin", "/admin/:path*"] };
