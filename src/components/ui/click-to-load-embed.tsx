"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { CircuitPattern } from "@/components/ui/circuit-pattern";
import { embedContent } from "@/content/consent";
import { useConsent } from "@/lib/use-consent";
import { cn } from "@/lib/utils";

type ClickToLoadEmbedProps = {
  /** iframe title (also names the placeholder region). */
  title: string;
  src: string;
  icon: ReactNode;
  buttonLabel: string;
  /** Who the embed shares data with, e.g. "Loads Google Maps, which may set cookies." */
  notice: string;
  /** Sizing for the frame, e.g. "aspect-video" or "h-[44rem]". */
  frameClassName: string;
  className?: string;
  allow?: string;
};

/**
 * Third-party iframe that loads only when the visitor asks for it, or
 * automatically (still lazily) once they've allowed embedded content in the
 * cookie preferences. Until then a branded placeholder costs no requests to
 * the third party and sets none of its cookies.
 */
export function ClickToLoadEmbed({
  title,
  src,
  icon,
  buttonLabel,
  notice,
  frameClassName,
  className,
  allow,
}: ClickToLoadEmbedProps) {
  const consent = useConsent();
  const [clicked, setClicked] = useState(false);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const show = clicked || Boolean(consent?.embeds);
  const frame = cn(
    "relative isolate overflow-hidden rounded-card border bg-white",
    frameClassName,
    className,
  );

  if (show) {
    return (
      <div className={frame}>
        <iframe
          ref={frameRef}
          src={src}
          title={title}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allow={allow}
          allowFullScreen
          // Move focus into the embed after an explicit click, so keyboard users land on it.
          onLoad={() => clicked && frameRef.current?.focus()}
          className="absolute inset-0 size-full border-0"
        />
      </div>
    );
  }

  return (
    <div
      role="region"
      aria-label={title}
      className={cn(frame, "flex items-center justify-center p-6 text-center")}
    >
      <CircuitPattern className="absolute inset-0 -z-10 size-full text-brand-500/15" />
      <div className="flex max-w-xs flex-col items-center gap-3">
        <span aria-hidden className="text-brand-600">
          {icon}
        </span>
        <Button size="sm" variant="secondary" onClick={() => setClicked(true)}>
          {buttonLabel}
        </Button>
        <p className="text-xs text-slate-600">
          {notice}{" "}
          <Link href="/privacy-policy#cookies" className="font-semibold text-brand-600 underline">
            {embedContent.privacyLink}
          </Link>
        </p>
      </div>
    </div>
  );
}
