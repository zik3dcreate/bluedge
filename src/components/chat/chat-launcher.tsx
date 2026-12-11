"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { MessageCircle } from "lucide-react";
import { chatCopy } from "@/content/chat";
import { uiCopy } from "@/content/ui";
import { useMobileNavOpen } from "@/lib/ui-state";
import { cn } from "@/lib/utils";

/** The panel (and its code) is only downloaded when someone opens the chat. */
const ChatPanel = dynamic(() => import("./chat-panel").then((m) => m.ChatPanel), { ssr: false });

/** Floating chat button (bottom-right). Hidden while the mobile drawer is open. */
export function ChatLauncher() {
  const drawerOpen = useMobileNavOpen();
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  return (
    <aside aria-label={uiCopy.quickContact}>
      <button
        ref={button}
        type="button"
        onClick={() => {
          setLoaded(true);
          setOpen(true);
        }}
        aria-label={chatCopy.launcher}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-hidden={drawerOpen || undefined}
        tabIndex={drawerOpen ? -1 : undefined}
        className={cn(
          "fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex size-14 cursor-pointer items-center justify-center rounded-button bg-accent-400 text-navy-900 shadow-card ring-4 ring-white/70",
          "transition-[transform,opacity,background-color] duration-200 hover:scale-105 hover:bg-brand-500 motion-reduce:transition-none motion-reduce:hover:scale-100",
          "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-500",
          "md:right-6 md:bottom-6",
          drawerOpen && "pointer-events-none scale-90 opacity-0",
        )}
      >
        <MessageCircle aria-hidden className="size-7" />
      </button>
      {/* Stays mounted once loaded, so the conversation survives closing the panel. */}
      {loaded && <ChatPanel open={open} onOpenChange={setOpen} returnFocusTo={button} />}
    </aside>
  );
}
