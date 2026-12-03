"use client";

import { X } from "lucide-react";
import { Dialog } from "radix-ui";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { consentContent as c } from "@/content/consent";
import { uiCopy } from "@/content/ui";
import {
  ALL_DENIED,
  ALL_GRANTED,
  closeConsentSettings,
  saveConsent,
  type Consent,
  type ConsentChoice,
} from "@/lib/consent";

function Category({
  title,
  text,
  checked,
  onChange,
  locked,
  lockedLabel,
}: {
  title: string;
  text: string;
  checked: boolean;
  onChange?: (v: boolean) => void;
  locked?: boolean;
  lockedLabel?: string;
}) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-4 border-t py-4 first:border-t-0">
      <div>
        <label htmlFor={id} className="font-semibold text-navy-700">
          {title}
        </label>
        <p id={`${id}-text`} className="mt-1 text-sm text-slate-600">
          {text}
        </p>
      </div>
      {locked ? (
        <span className="shrink-0 rounded-button bg-ice-50 px-3 py-1 text-xs font-semibold text-navy-700">
          {lockedLabel}
        </span>
      ) : null}
      <input
        id={id}
        type="checkbox"
        role="switch"
        checked={checked}
        disabled={locked}
        aria-describedby={`${id}-text`}
        onChange={(e) => onChange?.(e.target.checked)}
        className={
          locked
            ? "sr-only"
            : "relative mt-1 h-6 w-11 shrink-0 cursor-pointer appearance-none rounded-button bg-slate-600/40 transition-colors before:absolute before:top-0.5 before:left-0.5 before:size-5 before:rounded-full before:bg-white before:shadow-card before:transition-transform checked:bg-navy-700 checked:before:translate-x-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 motion-reduce:transition-none motion-reduce:before:transition-none"
        }
      />
    </div>
  );
}

/** Per-category choices. Bottom sheet on mobile, centred dialog on desktop. */
export function ConsentPreferences({ current }: { current: Consent | null }) {
  const [choice, setChoice] = useState<ConsentChoice>({
    analytics: current?.analytics ?? false,
    embeds: current?.embeds ?? false,
  });
  const cat = c.categories;

  return (
    <Dialog.Root open onOpenChange={(open) => !open && closeConsentSettings()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-navy-900/60 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none" />
        <Dialog.Content
          data-tone="light"
          className="fixed inset-x-0 bottom-0 z-[61] max-h-[90dvh] overflow-y-auto rounded-t-card bg-white p-6 shadow-card focus-visible:outline-none data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom motion-reduce:animate-none md:inset-x-auto md:top-1/2 md:bottom-auto md:left-1/2 md:w-full md:max-w-lg md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-card md:p-8 md:data-[state=open]:slide-in-from-bottom-0 md:data-[state=open]:zoom-in-95"
        >
          <div className="flex items-start justify-between gap-4">
            <Dialog.Title className="text-h3">{c.dialogTitle}</Dialog.Title>
            <Dialog.Close
              aria-label={uiCopy.close}
              className="-mt-1 -mr-2 flex size-10 shrink-0 items-center justify-center rounded-button text-navy-700 hover:bg-ice-50 focus-visible:outline-2 focus-visible:outline-brand-500"
            >
              <X aria-hidden className="size-5" />
            </Dialog.Close>
          </div>
          <Dialog.Description className="mt-2 text-sm text-slate-600">
            {c.dialogText}
          </Dialog.Description>

          <div className="mt-4">
            <Category
              title={cat.necessary.title}
              text={cat.necessary.text}
              checked
              locked
              lockedLabel={c.alwaysOn}
            />
            <Category
              title={cat.analytics.title}
              text={cat.analytics.text}
              checked={choice.analytics}
              onChange={(analytics) => setChoice((x) => ({ ...x, analytics }))}
            />
            <Category
              title={cat.embeds.title}
              text={cat.embeds.text}
              checked={choice.embeds}
              onChange={(embeds) => setChoice((x) => ({ ...x, embeds }))}
            />
          </div>

          <div className="mt-6 grid gap-2 sm:grid-cols-3">
            <Button size="sm" variant="secondary" onClick={() => saveConsent(ALL_DENIED)}>
              {c.rejectAll}
            </Button>
            <Button size="sm" variant="secondary" onClick={() => saveConsent(ALL_GRANTED)}>
              {c.acceptAll}
            </Button>
            <Button size="sm" onClick={() => saveConsent(choice)}>
              {c.save}
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
