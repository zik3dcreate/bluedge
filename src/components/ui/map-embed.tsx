import { MapPin } from "lucide-react";
import { ClickToLoadEmbed } from "@/components/ui/click-to-load-embed";
import { CircuitPattern } from "@/components/ui/circuit-pattern";
import { integrations } from "@/config/integrations";
import { embedContent } from "@/content/consent";
import { cn } from "@/lib/utils";

type MapEmbedProps = {
  /** Accessible title for the map / placeholder. */
  label: string;
  /** Text shown until a map embed URL is configured. */
  placeholder: string;
  /** From getSiteSettings().contact.address.mapEmbedUrl; placeholder until set. */
  embedUrl?: string;
  className?: string;
};

/**
 * Office map (Google Maps embed URL from Site settings). Click-to-load: a
 * branded placeholder first, the iframe only after a click or once embedded
 * content is allowed in the cookie preferences, for performance and privacy.
 * Without a URL (or with NEXT_PUBLIC_MAPS_ENABLED=false) it stays a static placeholder.
 */
export function MapEmbed({ label, placeholder, embedUrl, className }: MapEmbedProps) {
  if (embedUrl && integrations.maps.enabled) {
    return (
      <ClickToLoadEmbed
        title={label}
        src={embedUrl}
        icon={<MapPin className="size-8" />}
        buttonLabel={embedContent.mapButton}
        notice={embedContent.mapNotice}
        frameClassName="aspect-video"
        className={className}
      />
    );
  }
  return (
    <div
      role="img"
      aria-label={label}
      className={cn(
        "relative isolate flex aspect-video items-center justify-center overflow-hidden rounded-card border bg-white p-6 text-center",
        className,
      )}
    >
      <CircuitPattern className="absolute inset-0 -z-10 size-full text-brand-500/15" />
      <div className="flex flex-col items-center gap-2">
        <MapPin aria-hidden className="size-8 text-brand-600" />
        <p className="max-w-xs text-sm text-slate-600">{placeholder}</p>
      </div>
    </div>
  );
}
