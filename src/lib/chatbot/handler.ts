import "server-only";
import type Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { chatCopy } from "@/content/chat";
import { createUrlFilter } from "./links";
import {
  CHAT_LIMITS,
  type ChatErrorCode,
  type ChatEvent,
  type ChatLink,
  type ChatMessageInput,
} from "./protocol";
import { issueSession, verifySession } from "./session";

export const CHAT_MODEL = "claude-haiku-5-5";
const MAX_TOKENS = 600;

const requestSchema = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(20_000) }))
    .min(1)
    .max(50),
  session: z.string().max(200).optional(),
  turnstileToken: z.string().max(4096).optional(),
});

export const CHAT_TOOLS: Anthropic.Tool[] = [
  {
    name: "external_link",
    description:
      "Use when the visitor asks about something outside Bluedge Systems that the website content cannot answer. Shows a 'Search this on Google' button. Never write a web address yourself.",
    input_schema: {
      type: "object",
      properties: {
        search_query: { type: "string", description: "A concise Google search query." },
        reason: { type: "string", description: "Why the website content can't answer this." },
      },
      required: ["search_query", "reason"],
    },
  },
  {
    name: "contact_handoff",
    description:
      "Use when the visitor wants a quote, a call, a meeting or to talk to a person. Shows a button linking to the contact form.",
    input_schema: {
      type: "object",
      properties: { intent: { type: "string", enum: ["quote", "call", "person"] } },
      required: ["intent"],
    },
  },
];

/** Builds the button for a tool call. URLs are always built here, never by the model. */
export function toolLink(name: string, input: unknown): ChatLink | null {
  const data = (input ?? {}) as { search_query?: unknown; intent?: unknown };
  if (name === "external_link") {
    const query = typeof data.search_query === "string" ? data.search_query.trim() : "";
    if (!query) return null;
    return {
      href: `https://www.google.com/search?q=${encodeURIComponent(query.slice(0, 200))}`,
      label: chatCopy.searchLabel,
      external: true,
    };
  }
  if (name === "contact_handoff") {
    return data.intent === "quote"
      ? { href: "/contact?tab=quote", label: chatCopy.quoteLabel, external: false }
      : { href: "/contact", label: chatCopy.contactLabel, external: false };
  }
  return null;
}

/** The last few messages, starting with a visitor message. */
export function trimHistory(messages: ChatMessageInput[]): ChatMessageInput[] {
  const recent = messages.filter((m) => m.content.trim()).slice(-CHAT_LIMITS.history);
  while (recent[0]?.role === "assistant") recent.shift();
  return recent.map((m) => ({
    role: m.role,
    content: m.content.slice(
      0,
      m.role === "user" ? CHAT_LIMITS.messageChars : CHAT_LIMITS.replyChars,
    ),
  }));
}

export type ChatDeps = {
  rateLimit: (key: string) => Promise<{ success: boolean }>;
  verifyTurnstile: (token: string, ip?: string) => Promise<boolean>;
  sessionSecret: string | undefined;
  /** Null when ANTHROPIC_API_KEY isn't set. */
  client: Pick<Anthropic, "messages"> | null;
  /** System prompt followed by the website content (cached). */
  loadSystem: () => Promise<Anthropic.TextBlockParam[]>;
  siteUrl: string;
  log: (message: string, err?: unknown) => void;
};

const fail = (code: ChatErrorCode, status: number) => Response.json({ error: code }, { status });

export async function handleChat(request: Request, ip: string, deps: ChatDeps): Promise<Response> {
  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail("invalid", 400);
  const { messages, session, turnstileToken } = parsed.data;

  const latest = messages.at(-1)!;
  if (latest.role !== "user" || !latest.content.trim()) return fail("invalid", 400);
  if (latest.content.length > CHAT_LIMITS.messageChars) return fail("too_long", 413);

  try {
    if (!(await deps.rateLimit(`chat:${ip}`)).success) return fail("rate_limited", 429);
  } catch (err) {
    deps.log("[chat] rate limiter failed", err);
    return fail("unavailable", 503);
  }

  const secret = deps.sessionSecret;
  if (!secret) return fail("unavailable", 503);
  let newSession: string | undefined;
  if (!session || !verifySession(session, ip, secret)) {
    if (!turnstileToken || !(await deps.verifyTurnstile(turnstileToken, ip)))
      return fail("verification", 403);
    newSession = issueSession(ip, secret);
  }

  const { client } = deps;
  if (!client) {
    deps.log("[chat] ANTHROPIC_API_KEY is not set");
    return fail("unavailable", 503);
  }

  const encoder = new TextEncoder();
  const abort = new AbortController();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: ChatEvent) => {
        if (!abort.signal.aborted) controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
      };
      try {
        if (newSession) send({ type: "session", token: newSession });
        await converse(client, deps, trimHistory(messages), send, abort.signal);
        send({ type: "done" });
      } catch (err) {
        if (!abort.signal.aborted) deps.log("[chat] request failed", err);
        send({ type: "error" });
      }
      if (!abort.signal.aborted) controller.close();
    },
    cancel() {
      abort.abort();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

/**
 * Streams one reply. If the model calls a tool, the button is sent and the model
 * gets one more turn to finish its answer.
 */
async function converse(
  client: Pick<Anthropic, "messages">,
  deps: ChatDeps,
  history: ChatMessageInput[],
  send: (event: ChatEvent) => void,
  signal: AbortSignal,
) {
  const system = await deps.loadSystem();
  const messages: Anthropic.MessageParam[] = [...history];
  const filter = createUrlFilter(deps.siteUrl);
  const text = (value: string) => value && send({ type: "text", text: value });
  let wroteText = false;

  for (let turn = 0; turn < 2; turn++) {
    const reply = client.messages.stream(
      {
        model: CHAT_MODEL,
        max_tokens: MAX_TOKENS,
        // Short factual answers: thinking would use up the 600-token budget.
        thinking: { type: "disabled" },
        output_config: { effort: "low" },
        system,
        tools: CHAT_TOOLS,
        tool_choice: { type: turn === 0 ? "auto" : "none" },
        messages,
      },
      { signal },
    );
    let startOfTurn = true;
    for await (const event of reply) {
      if (event.type !== "content_block_delta" || event.delta.type !== "text_delta") continue;
      if (startOfTurn && wroteText) text("\n\n");
      startOfTurn = false;
      wroteText = true;
      text(filter.push(event.delta.text));
    }
    text(filter.flush());

    const message = await reply.finalMessage();
    if (message.stop_reason === "refusal") throw new Error("The model declined the request");
    const calls = message.content.filter((b) => b.type === "tool_use");
    if (message.stop_reason !== "tool_use" || calls.length === 0) return;

    for (const call of calls) {
      const link = toolLink(call.name, call.input);
      if (link) send({ type: "link", link });
    }
    messages.push(
      { role: "assistant", content: message.content },
      {
        role: "user",
        content: calls.map((call) => ({
          type: "tool_result" as const,
          tool_use_id: call.id,
          content: "The button is now shown to the visitor below your reply.",
        })),
      },
    );
  }
}
