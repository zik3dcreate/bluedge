import { VisualEditing } from "next-sanity/visual-editing";
import { draftMode } from "next/headers";
import { draftModeContent as c } from "@/content/studio";

/**
 * Shown only in Draft Mode: a banner with an exit link, plus Sanity's
 * VisualEditing bridge so the Presentation tool refreshes the preview as
 * editors type. Renders nothing (and loads no JS) for normal visitors.
 */
export async function DraftModeBanner() {
  if (!(await draftMode()).isEnabled) return null;
  return (
    <>
      <div
        role="status"
        className="fixed bottom-4 left-4 z-[60] flex flex-wrap items-center gap-3 rounded-button bg-navy-900 px-4 py-2 text-sm text-white shadow-card"
      >
        <span className="font-semibold text-accent-400">{c.label}</span>
        <span className="text-ice-50">{c.text}</span>
        {/* Plain link: a route handler, not a page. */}
        <a
          href="/api/draft-mode/disable"
          className="font-semibold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400"
        >
          {c.exit}
        </a>
      </div>
      <VisualEditing />
    </>
  );
}
