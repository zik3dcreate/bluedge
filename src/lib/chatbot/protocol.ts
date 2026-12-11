/** Shared by the chat widget and the API route (no server-only imports). */
export const CHAT_LIMITS = {
  /** Longest message a visitor can send. */
  messageChars: 1000,
  /** Earlier assistant replies are trimmed to this before being sent back to the model. */
  replyChars: 4000,
  /** Messages of history sent to the API. */
  history: 10,
} as const;

export type ChatMessageInput = { role: "user" | "assistant"; content: string };

export type ChatLink = { href: string; label: string; external: boolean };

/** One line of the streamed response (newline-delimited JSON). */
export type ChatEvent =
  | { type: "session"; token: string }
  | { type: "text"; text: string }
  | { type: "link"; link: ChatLink }
  | { type: "error" }
  | { type: "done" };

export type ChatErrorCode =
  "invalid" | "too_long" | "rate_limited" | "verification" | "unavailable";
