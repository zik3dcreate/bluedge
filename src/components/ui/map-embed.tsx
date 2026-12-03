import { MapPin } from "lucide-react";
import { CircuitPattern } from "@/components/ui/circuit-pattern";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

type MapEmbedProps = {
  /** Accessible title for the map / placeholder. */
  label: string;
  /** Text shown until a map embed URL is configured. */
  placeholder: string;
  /** Defaults to siteConfig.contact.address.mapEmbedUrl. */
  embedUrl?: string;
  className?: string;
};

/**
 * Office map. Renders a lazy-loaded iframe once a map embed URL is set in
 * src/config/site.ts; until then, a branded placeholder. (Third-party maps
 * set cookies: gate behind cookie consent when enabled, prompt 17.)
 */
export function MapEmbed({
  label,
  placeholder,
  embedUrl = siteConfig.contact.address.mapEmbedUrl,
  className,
}: MapEmbedProps) {
  const frame = "relative isolate aspect-video overflow-hidden rounded-card border bg-white";
  if (embedUrl) {
    return (
      <div className={cn(frame, className)}>
        <iframe
          src={embedUrl}
          title={label}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="absolute inset-0 size-full border-0"
          allowFullScreen
        />
      </div>
    );
  }
  return (
    <div
      role="img"
      aria-label={label}
      className={cn(frame, "flex items-center justify-center p-6 text-center", className)}
    >
      <CircuitPattern className="absolute inset-0 -z-10 size-full text-brand-500/15" />
      <div className="flex flex-col items-center gap-2">
        <MapPin aria-hidden className="size-8 text-brand-600" />
        <p className="max-w-xs text-sm text-slate-600">{placeholder}</p>
      </div>
    </div>
  );
}
