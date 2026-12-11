"use client";

import { useRef, useState, type RefObject } from "react";
import type { TurnstileHandle } from "@/components/forms/turnstile";
import { chatCopy } from "@/content/chat";
import {
  CHAT_LIMITS,
  type ChatErrorCode,
  type ChatEvent,
  type ChatLink,
  type ChatMessageInput,
} from "@/lib/chatbot/protocol";

export type Turn = ChatMessageInput & { links?: ChatLink[]; failed?: boolean };

const ERRORS: Partial<Record<ChatErrorCode, string>> = {
  rate_limited: chatCopy.rateLimited,
  too_long: chatCopy.tooLong,
  verification: chatCopy.verification,
};

const CONTACT: ChatLink = { href: "/contact", label: chatCopy.contactLabel, external: false };

/** Conversation state for this visit only (React state, nothing stored). */
export function useChat(turnstile: RefObject<TurnstileHandle | null>) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [busy, setBusy] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const [verified, setVerified] = useState(false);
  const session = useRef<string | undefined>(undefined);

  async function send(message: string) {
    const content = message.trim();
    if (!content || busy || content.length > CHAT_LIMITS.messageChars) return;

    const question: Turn = { role: "user", content };
    const history = [...turns.filter((t) => !t.failed && t.content), question]
      .slice(-CHAT_LIMITS.history)
      .map((t) => ({ role: t.role, content: t.content.slice(0, CHAT_LIMITS.replyChars) }));
    const reply: Turn = { role: "assistant", content: "" };
    setTurns((all) => [...all, question, { ...reply }]);
    setBusy(true);
    setAnnouncement(chatCopy.typing);

    const update = () => {
      const snapshot = { ...reply, links: [...(reply.links ?? [])] };
      setTurns((all) => [...all.slice(0, -1), snapshot]);
    };
    const failWith = (text: string) => {
      reply.content = reply.content ? `${reply.content}\n\n${text}` : text;
      reply.links = [CONTACT];
      reply.failed = true;
    };

    try {
      const turnstileToken = session.current ? null : await turnstile.current?.getToken();
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history,
          session: session.current,
          turnstileToken: turnstileToken ?? undefined,
        }),
      });

      if (!response.ok || !response.body) {
        const { error } = (await response.json().catch(() => ({}))) as { error?: ChatErrorCode };
        if (error === "verification") {
          session.current = undefined;
          setVerified(false);
        }
        // Turnstile tokens are single-use.
        turnstile.current?.reset();
        failWith((error && ERRORS[error]) || chatCopy.error);
      } else {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let finished = false;
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            if (!line) continue;
            const event = JSON.parse(line) as ChatEvent;
            if (event.type === "session") {
              session.current = event.token;
              setVerified(true);
            } else if (event.type === "text") reply.content += event.text;
            else if (event.type === "link") (reply.links ??= []).push(event.link);
            else if (event.type === "error") failWith(chatCopy.error);
            if (event.type === "done" || event.type === "error") finished = true;
          }
          update();
        }
        if (!finished) failWith(chatCopy.error);
      }
    } catch {
      failWith(chatCopy.error);
    }
    update();
    setAnnouncement([reply.content, ...(reply.links ?? []).map((l) => l.label)].join(" "));
    setBusy(false);
  }

  return { turns, busy, announcement, verified, send };
}
