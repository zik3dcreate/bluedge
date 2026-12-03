"use client";

import { Cookie } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { consentContent as c } from "@/content/consent";
import { ALL_DENIED, ALL_GRANTED, openConsentSettings, saveConsent } from "@/lib/consent";

/**
 * First-visit banner: a bottom sheet on mobile, a compact bar on desktop.
 * Accept and reject are equally easy (one click each). It doesn't block the
 * page or steal focus.
 */
export function ConsentBanner() {
  return (
    <section
      aria-label={c.regionLabel}
      data-tone="light"
      data-track-location="cookie_banner"
      className="fixed inset-x-0 bottom-0 z-[55] rounded-t-card border-t bg-white p-5 shadow-card md:inset-x-4 md:bottom-4 md:mx-auto md:max-w-5xl md:rounded-card md:border md:p-4"
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:gap-6">
        <div className="flex gap-3 md:flex-1">
          <Cookie aria-hidden className="mt-0.5 size-5 shrink-0 text-brand-600" />
          <div>
            <h2 className="text-base font-bold text-navy-700 md:sr-only">{c.title}</h2>
            <p className="mt-1 text-sm text-slate-600 md:mt-0">
              {c.text}{" "}
              <Link
                href="/privacy-policy#cookies"
                className="font-semibold text-brand-600 underline"
              >
                {c.privacyLink}
              </Link>
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 md:flex md:shrink-0">
          <Button size="sm" onClick={() => saveConsent(ALL_GRANTED)}>
            {c.acceptAll}
          </Button>
          <Button size="sm" variant="secondary" onClick={() => saveConsent(ALL_DENIED)}>
            {c.rejectAll}
          </Button>
          <button
            type="button"
            onClick={openConsentSettings}
            className="col-span-2 h-10 rounded-button px-4 text-sm font-semibold text-brand-600 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 md:col-span-1"
          >
            {c.customise}
          </button>
        </div>
      </div>
    </section>
  );
}
