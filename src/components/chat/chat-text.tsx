import Link from "next/link";
import { parseReply } from "@/lib/chatbot/links";

const linkClass =
  "rounded-sm font-medium text-brand-600 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500";

/** Renders a reply: internal links open in the same tab and close the panel. */
export function ChatText({ text, onNavigate }: { text: string; onNavigate: () => void }) {
  return (
    <p className="break-words whitespace-pre-wrap">
      {parseReply(text).map((segment, i) => {
        if (!segment.href) return segment.text;
        return segment.href.startsWith("/") ? (
          <Link key={i} href={segment.href} onClick={onNavigate} className={linkClass}>
            {segment.text}
          </Link>
        ) : (
          <a key={i} href={segment.href} className={linkClass}>
            {segment.text}
          </a>
        );
      })}
    </p>
  );
}
