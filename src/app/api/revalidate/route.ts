import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { parseBody } from "next-sanity/webhook";
import { SANITY_TAG } from "@/lib/content";

/**
 * Sanity webhook: called on publish/unpublish/delete. Verifies the signature
 * (SANITY_REVALIDATE_SECRET) and revalidates the "sanity" cache tag, so every
 * statically generated page that read content regenerates on its next visit.
 *
 * Sanity → API → Webhooks: URL https://<site>/api/revalidate, trigger on
 * create/update/delete, projection {_type, "slug": slug.current}, secret =
 * SANITY_REVALIDATE_SECRET.
 */
export async function POST(request: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) {
    return NextResponse.json({ message: "Revalidation is not configured" }, { status: 500 });
  }
  try {
    // `true`: wait briefly so the next read sees the published change (Content Lake is eventually consistent).
    const { isValidSignature, body } = await parseBody<{ _type?: string; slug?: string }>(
      request,
      secret,
      true,
    );
    if (!isValidSignature) {
      return NextResponse.json({ message: "Invalid signature" }, { status: 401 });
    }
    revalidateTag(SANITY_TAG);
    return NextResponse.json({ revalidated: true, tag: SANITY_TAG, type: body?._type ?? null });
  } catch (err) {
    console.error("[revalidate] failed", err);
    return NextResponse.json({ message: "Bad request" }, { status: 400 });
  }
}
