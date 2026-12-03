import Link from "next/link";
import type { ReactNode } from "react";
import { CircuitPattern } from "@/components/ui/circuit-pattern";
import { EmbedShowButton, EmbedSwitch } from "@/components/ui/embed-switch";
import { embedContent } from "@/content/embeds";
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
 *
 * Server component: the placeholder (pattern, icon, notice) is plain HTML;
 * only <EmbedSwitch>/<EmbedShowButton> ship JavaScript.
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
  const frame = cn(
    "relative isolate overflow-hidden rounded-card border bg-white",
    frameClassName,
    className,
  );
  return (
    <EmbedSwitch title={title} src={src} frameClassName={frame} allow={allow}>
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
          <EmbedShowButton label={buttonLabel} />
          <p className="text-xs text-slate-600">
            {notice}{" "}
            <Link href="/privacy-policy#cookies" className="font-semibold text-brand-600 underline">
              {embedContent.privacyLink}
            </Link>
          </p>
        </div>
      </div>
    </EmbedSwitch>
  );
}
