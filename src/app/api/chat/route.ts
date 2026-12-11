import { readFile } from "node:fs/promises";
import path from "node:path";
import Anthropic from "@anthropic-ai/sdk";
import { siteConfig } from "@/config/site";
import { handleChat } from "@/lib/chatbot/handler";
import { sessionSecret } from "@/lib/chatbot/session";
import { getChatRateLimiter } from "@/lib/forms/rate-limit";
import { verifyTurnstile } from "@/lib/forms/turnstile";

export const runtime = "nodejs";
export const maxDuration = 30;

let systemBlocks: Promise<Anthropic.TextBlockParam[]> | null = null;

/** Both files are bundled with this route (outputFileTracingIncludes in next.config.ts). */
function loadSystem() {
  const dir = path.join(process.cwd(), "src", "lib", "chatbot");
  systemBlocks ??= Promise.all([
    readFile(path.join(dir, "system-prompt.md"), "utf8"),
    readFile(path.join(dir, "knowledge.json"), "utf8"),
  ])
    .then(([prompt, knowledge]): Anthropic.TextBlockParam[] => [
      { type: "text", text: prompt },
      {
        type: "text",
        text: `<website_content>\n${knowledge}\n</website_content>`,
        cache_control: { type: "ephemeral" },
      },
    ])
    .catch((err) => {
      systemBlocks = null;
      throw err;
    });
  return systemBlocks;
}

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    "unknown";
  return handleChat(request, ip, {
    rateLimit: getChatRateLimiter(),
    verifyTurnstile,
    sessionSecret: sessionSecret(),
    client: process.env.ANTHROPIC_API_KEY ? new Anthropic() : null,
    loadSystem,
    siteUrl: siteConfig.url,
    log: (message, err) => console.error(message, err),
  });
}
