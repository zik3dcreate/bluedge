"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { ArrowRight, ExternalLink, Send, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { Turnstile, type TurnstileHandle } from "@/components/forms/turnstile";
import { chatCopy } from "@/content/chat";
import { CHAT_LIMITS, type ChatLink } from "@/lib/chatbot/protocol";
import { ChatText } from "./chat-text";
import { useChat } from "./use-chat";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  returnFocusTo: RefObject<HTMLButtonElement | null>;
};

export function ChatPanel({ open, onOpenChange, returnFocusTo }: Props) {
  const turnstile = useRef<TurnstileHandle>(null);
  const { turns, busy, announcement, verified, send } = useChat(turnstile);
  const [draft, setDraft] = useState("");
  const input = useRef<HTMLTextAreaElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const close = () => onOpenChange(false);

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [turns, open]);

  const submit = (text: string) => {
    if (busy || !text.trim()) return;
    setDraft("");
    void send(text);
    input.current?.focus();
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 md:bg-navy-900/20" />
        <Dialog.Content
          data-track-location="chat"
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            input.current?.focus();
          }}
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            returnFocusTo.current?.focus();
          }}
          className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-white text-navy-700 md:inset-auto md:right-6 md:bottom-6 md:h-[35rem] md:max-h-[calc(100dvh-3rem)] md:w-[23.75rem] md:rounded-card md:border md:shadow-card"
        >
          <div
            data-tone="dark"
            className="flex items-center justify-between gap-3 bg-navy-band py-2 pr-2 pl-5 text-white"
          >
            <Dialog.Title className="font-heading text-base font-bold text-white">
              {chatCopy.title}
            </Dialog.Title>
            <Dialog.Close
              aria-label={chatCopy.close}
              className="flex size-11 cursor-pointer items-center justify-center rounded-button hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white"
            >
              <X aria-hidden className="size-5" />
            </Dialog.Close>
          </div>
          <Dialog.Description className="sr-only">{chatCopy.description}</Dialog.Description>

          <div
            ref={log}
            role="group"
            aria-label={chatCopy.logLabel}
            tabIndex={0}
            className="flex flex-1 flex-col gap-3 overflow-y-auto overscroll-contain p-4 text-sm"
          >
            <Bubble role="assistant">
              <p>{chatCopy.welcome}</p>
            </Bubble>
            {turns.length === 0 && (
              <ul aria-label={chatCopy.startersLabel} className="flex flex-col items-start gap-2">
                {chatCopy.starters.map((starter) => (
                  <li key={starter}>
                    <button
                      type="button"
                      onClick={() => submit(starter)}
                      className={`min-h-11 cursor-pointer rounded-button border px-4 text-left font-medium text-brand-600 hover:bg-ice-50 ${focusRing}`}
                    >
                      {starter}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {turns.map((turn, i) =>
              turn.role === "user" ? (
                <Bubble key={i} role="user">
                  <span className="sr-only">{chatCopy.you}: </span>
                  <p className="break-words whitespace-pre-wrap">{turn.content}</p>
                </Bubble>
              ) : (
                <Bubble key={i} role="assistant">
                  <span className="sr-only">{chatCopy.title}: </span>
                  {turn.content && <ChatText text={turn.content} onNavigate={close} />}
                  {busy && i === turns.length - 1 && !turn.content && <Typing />}
                  {turn.links?.map((link) => (
                    <ButtonLink key={link.href} link={link} onNavigate={close} />
                  ))}
                </Bubble>
              ),
            )}
          </div>
          <p aria-live="polite" className="sr-only">
            {announcement}
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit(draft);
            }}
            className="flex flex-col gap-2 border-t p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
          >
            {!verified && <Turnstile ref={turnstile} action="chat" />}
            <div className="flex items-end gap-2">
              <textarea
                ref={input}
                rows={1}
                value={draft}
                maxLength={CHAT_LIMITS.messageChars}
                aria-label={chatCopy.inputLabel}
                placeholder={chatCopy.placeholder}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
                  e.preventDefault();
                  submit(draft);
                }}
                className={`field-sizing-content max-h-28 min-h-11 flex-1 resize-none rounded-input border bg-white px-3 py-2.5 text-base ${focusRing}`}
              />
              <button
                type="submit"
                aria-label={chatCopy.send}
                disabled={busy || !draft.trim()}
                className={`flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-button bg-accent-400 text-navy-900 disabled:cursor-default disabled:opacity-50 ${focusRing}`}
              >
                <Send aria-hidden className="size-5" />
              </button>
            </div>
            <p className="text-xs text-slate-600">
              {chatCopy.disclaimer}{" "}
              <Link href="/privacy-policy" onClick={close} className="text-brand-600 underline">
                {chatCopy.privacy}
              </Link>
            </p>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Bubble({ role, children }: { role: "user" | "assistant"; children: ReactNode }) {
  return (
    <div
      className={
        role === "user"
          ? "max-w-[85%] self-end rounded-input bg-navy-700 px-4 py-2.5 text-white"
          : "flex max-w-[90%] flex-col items-start gap-2 self-start rounded-input bg-ice-50 px-4 py-2.5"
      }
    >
      {children}
    </div>
  );
}

function Typing() {
  return (
    <span aria-hidden className="flex h-5 items-center gap-1">
      {[0, 150, 300].map((delay) => (
        <span
          key={delay}
          style={{ animationDelay: `${delay}ms` }}
          className="size-2 animate-bounce rounded-full bg-brand-600 motion-reduce:animate-none"
        />
      ))}
    </span>
  );
}

function ButtonLink({ link, onNavigate }: { link: ChatLink; onNavigate: () => void }) {
  const className = `inline-flex min-h-11 items-center gap-2 rounded-button bg-accent-400 px-4 font-semibold text-navy-900 hover:bg-brand-500 ${focusRing}`;
  return link.external ? (
    <a href={link.href} target="_blank" rel="noopener noreferrer" className={className}>
      {link.label}
      <ExternalLink aria-hidden className="size-4" />
      <span className="sr-only">{chatCopy.newTab}</span>
    </a>
  ) : (
    <Link href={link.href} onClick={onNavigate} className={className}>
      {link.label}
      <ArrowRight aria-hidden className="size-4" />
    </Link>
  );
}
