"use client";

import { createContext, useContext, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { useConsent } from "@/lib/use-consent";

const ShowEmbed = createContext<() => void>(() => {});

type EmbedSwitchProps = {
  title: string;
  src: string;
  /** Classes for the frame (size, border, radius), shared with the placeholder. */
  frameClassName: string;
  allow?: string;
  /** The server-rendered placeholder, containing an <EmbedShowButton>. */
  children: ReactNode;
};

/**
 * The client half of ClickToLoadEmbed: shows the server-rendered placeholder
 * until the visitor clicks "Show…" (or has allowed embedded content), then
 * swaps in the iframe. Kept tiny on purpose: the placeholder graphics and
 * copy stay on the server.
 */
export function EmbedSwitch({ title, src, frameClassName, allow, children }: EmbedSwitchProps) {
  const consent = useConsent();
  const [clicked, setClicked] = useState(false);
  const frameRef = useRef<HTMLIFrameElement>(null);

  if (!clicked && !consent?.embeds) {
    return <ShowEmbed.Provider value={() => setClicked(true)}>{children}</ShowEmbed.Provider>;
  }
  return (
    <div className={frameClassName}>
      <iframe
        ref={frameRef}
        src={src}
        title={title}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allow={allow}
        allowFullScreen
        // After an explicit click, move focus into the embed so keyboard users land on it.
        onLoad={() => clicked && frameRef.current?.focus()}
        className="absolute inset-0 size-full border-0"
      />
    </div>
  );
}

/** The "Show map" / "Show booking calendar" button inside the placeholder. */
export function EmbedShowButton({ label }: { label: string }) {
  const show = useContext(ShowEmbed);
  return (
    <Button size="sm" variant="secondary" onClick={show}>
      {label}
    </Button>
  );
}
