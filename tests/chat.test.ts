import { describe, expect, it, vi } from "vitest";
import { handleChat, toolLink, trimHistory, type ChatDeps } from "@/lib/chatbot/handler";
import { page } from "@/lib/chatbot/knowledge";
import { createUrlFilter, parseReply, stripExternalUrls } from "@/lib/chatbot/links";
import { issueSession, verifySession } from "@/lib/chatbot/session";

const SITE = "https://www.bluedgesys.com";

describe("links in replies", () => {
  it("removes external URLs and turns our own into paths", () => {
    expect(stripExternalUrls("See https://evil.example/x now", SITE)).toBe("See  now");
    expect(stripExternalUrls("See https://bluedgesys.com/services.", SITE)).toBe("See /services.");
  });

  it("catches a URL split across streamed chunks", () => {
    const filter = createUrlFilter(SITE);
    const out = ["Visit htt", "ps://evil.exa", "mple/page today"]
      .map((c) => filter.push(c))
      .join("");
    expect(out + filter.flush()).toBe("Visit  today");
  });

  it("only links internal paths, mailto and tel", () => {
    const segments = parseReply(
      "[Services](/services), [mail](mailto:a@b.com), [bad](//x.com), [js](javascript:alert) or /contact",
    );
    expect(segments.filter((s) => s.href).map((s) => s.href)).toEqual([
      "/services",
      "mailto:a@b.com",
      "/contact",
    ]);
  });
});

describe("tools", () => {
  it("builds the search link on the server", () => {
    expect(toolLink("external_link", { search_query: "what is a VLAN?", reason: "x" })).toEqual({
      href: "https://www.google.com/search?q=what%20is%20a%20VLAN%3F",
      label: "Search this on Google",
      external: true,
    });
  });

  it("hands leads to the contact page", () => {
    expect(toolLink("contact_handoff", { intent: "quote" })?.href).toBe("/contact?tab=quote");
    expect(toolLink("contact_handoff", { intent: "call" })?.href).toBe("/contact");
  });
});

describe("history, session and knowledge", () => {
  it("keeps the last 10 messages, starting with the visitor", () => {
    const messages = Array.from({ length: 13 }, (_, i) => ({
      role: i % 2 ? ("assistant" as const) : ("user" as const),
      content: `m${i}`,
    }));
    const kept = trimHistory(messages);
    expect(kept[0]).toEqual({ role: "user", content: "m4" });
    expect(kept.length).toBeLessThanOrEqual(10);
  });

  it("rejects expired, forged and borrowed passes", () => {
    const token = issueSession("1.2.3.4", "secret", 0);
    expect(verifySession(token, "1.2.3.4", "secret", 1000)).toBe(true);
    expect(verifySession(token, "5.6.7.8", "secret", 1000)).toBe(false);
    expect(verifySession(token, "1.2.3.4", "other", 1000)).toBe(false);
    expect(verifySession(token, "1.2.3.4", "secret", 2 * 60 * 60 * 1000)).toBe(false);
  });

  it("leaves placeholders out of the knowledge base", () => {
    const result = page("About", "/about", {
      title: "Who we are",
      founded: "20XX",
      phone: "TODO: phone",
      slug: "about",
      certifications: ["ISO 9001"],
    });
    expect(result.content).toBe("Who we are");
  });
});

describe("POST /api/chat", () => {
  const deps = (over: Partial<ChatDeps> = {}): ChatDeps => ({
    rateLimit: async () => ({ success: true }),
    verifyTurnstile: async (t) => t === "good",
    sessionSecret: "secret",
    client: null,
    loadSystem: async () => [],
    siteUrl: SITE,
    log: vi.fn(),
    ...over,
  });
  const post = (body: unknown, d = deps()) =>
    handleChat(
      new Request(`${SITE}/api/chat`, { method: "POST", body: JSON.stringify(body) }),
      "1.2.3.4",
      d,
    );
  const ask = (content: string) => ({ messages: [{ role: "user", content }] });

  it("rejects long messages, rate limits and missing checks", async () => {
    expect((await post(ask("x".repeat(1001)))).status).toBe(413);
    const limited = deps({ rateLimit: async () => ({ success: false }) });
    expect((await post(ask("hi"), limited)).status).toBe(429);
    expect((await post(ask("hi"))).status).toBe(403);
    expect((await post({ ...ask("hi"), turnstileToken: "bad" })).status).toBe(403);
  });

  it("streams the reply, sends the tool button and strips URLs", async () => {
    const turn = (text: string, content: unknown[], stop: string) => ({
      async *[Symbol.asyncIterator]() {
        yield { type: "content_block_delta", delta: { type: "text_delta", text } };
      },
      finalMessage: async () => ({ content, stop_reason: stop }),
    });
    const stream = vi
      .fn()
      .mockReturnValueOnce(
        turn(
          "Try https://evil.example now.",
          [{ type: "tool_use", id: "t1", name: "external_link", input: { search_query: "vlan" } }],
          "tool_use",
        ),
      )
      .mockReturnValueOnce(turn("Done.", [], "end_turn"));
    const client = { messages: { stream } } as unknown as ChatDeps["client"];
    const response = await post({ ...ask("hi"), turnstileToken: "good" }, deps({ client }));
    const events = (await response.text())
      .trim()
      .split("\n")
      .map((line) => JSON.parse(line));

    expect(events[0].type).toBe("session");
    expect(events.at(-1)).toEqual({ type: "done" });
    const text = events.map((e) => e.text ?? "").join("");
    expect(text).not.toContain("evil");
    expect(text).toContain("Done.");
    expect(events.find((e) => e.type === "link").link.href).toBe(
      "https://www.google.com/search?q=vlan",
    );
    expect(stream.mock.calls[0]![0]).toMatchObject({
      model: "claude-haiku-5-5",
      max_tokens: 600,
    });
  });

  it("reports an API failure as an error event", async () => {
    const stream = vi.fn(() => {
      throw new Error("boom");
    });
    const client = { messages: { stream } } as unknown as ChatDeps["client"];
    const response = await post({ ...ask("hi"), turnstileToken: "good" }, deps({ client }));
    expect(await response.text()).toContain('{"type":"error"}');
  });
});
