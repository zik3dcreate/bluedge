import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_REALM, adminConfigured, isAdminAuthorized } from "@/lib/admin/auth";

/**
 * Basic auth for /admin (pages, server actions, CSV export, CV downloads) and
 * /studio. /admin is 404 until ADMIN_USER/ADMIN_PASSWORD are set; /studio
 * still requires a Sanity login either way, so it stays open to project
 * members when admin auth isn't configured (e.g. local development).
 */
export function middleware(request: NextRequest) {
  const isStudio = request.nextUrl.pathname.startsWith("/studio");
  if (!adminConfigured()) {
    return isStudio ? noindex(NextResponse.next()) : new NextResponse("Not found", { status: 404 });
  }
  if (!isAdminAuthorized(request.headers.get("authorization"))) {
    return new NextResponse("Authentication required", {
      status: 401,
      headers: { "WWW-Authenticate": ADMIN_REALM, "Cache-Control": "no-store" },
    });
  }
  const response = noindex(NextResponse.next());
  if (!isStudio) response.headers.set("Cache-Control", "no-store");
  return response;
}

function noindex(response: NextResponse) {
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export const config = { matcher: ["/admin", "/admin/:path*", "/studio", "/studio/:path*"] };
