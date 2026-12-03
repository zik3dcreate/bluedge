import type { Metadata } from "next";
import { NextStudio } from "next-sanity/studio";
import { metadata as studioMetadata } from "next-sanity/studio";
import config from "../../../../sanity.config";
import { studioContent as c } from "@/content/studio";
import { sanityConfigured } from "@/sanity/env";

export const metadata: Metadata = {
  ...studioMetadata,
  title: c.title,
  robots: { index: false, follow: false },
};
export { viewport } from "next-sanity/studio";
export const dynamic = "force-static";

/**
 * Embedded Sanity Studio. Editors sign in with their Sanity account (only
 * project members get in); src/middleware.ts also puts /studio behind the
 * admin Basic auth when ADMIN_USER/ADMIN_PASSWORD are set. It covers the
 * site header and footer with a full-screen layer.
 */
export default function StudioPage() {
  return (
    <div className="fixed inset-0 z-[100] bg-white">
      {sanityConfigured ? (
        <NextStudio config={config} />
      ) : (
        <div className="container-site flex h-full flex-col justify-center gap-4">
          <h1 className="text-h2">{c.notConfiguredTitle}</h1>
          <p className="max-w-2xl text-lead text-slate-600">{c.notConfiguredText}</p>
        </div>
      )}
    </div>
  );
}
