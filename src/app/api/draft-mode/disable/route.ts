import { draftMode } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";

/** Leaves Draft Mode and returns to the page (same-origin paths only). */
export async function GET(request: NextRequest) {
  (await draftMode()).disable();
  const to = request.nextUrl.searchParams.get("redirect") ?? "/";
  const safe = to.startsWith("/") && !to.startsWith("//") ? to : "/";
  return NextResponse.redirect(new URL(safe, request.url));
}
