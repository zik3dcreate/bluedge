/**
 * Link rules for assistant replies. The model must never put an external URL in
 * front of a visitor: the server strips them from the stream, and the widget
 * only turns internal paths, mailto: and tel: into links. The one external link
 * (a Google search) is built by the server and sent as a separate button.
 */
export type Segment = { text: string; href?: string };

const isInternal = (href: string) => href.startsWith("/") && !href.startsWith("//");
const isAllowed = (href: string) => isInternal(href) || /^(mailto|tel):/.test(href);

const URL_PATTERN = /\b(?:https?:\/\/|www\.)[^\s<>()\[\]"']*[^\s<>()\[\]"'.,;:!?]/gi;

/** Our own absolute URLs become paths; every other web address is removed. */
export function stripExternalUrls(text: string, siteUrl: string): string {
  const own = new URL(siteUrl).host.replace(/^www\./, "");
  return text.replace(URL_PATTERN, (match) => {
    try {
      const url = new URL(match.startsWith("www.") ? `https://${match}` : match);
      if (url.host.replace(/^www\./, "") === own) return `${url.pathname}${url.search}${url.hash}`;
    } catch {
      return "";
    }
    return "";
  });
}

/**
 * Streaming version: holds back the last unfinished word, so a URL split across
 * two chunks is still seen whole.
 */
export function createUrlFilter(siteUrl: string) {
  let buffer = "";
  return {
    push(chunk: string): string {
      buffer += chunk;
      const cut = Math.max(buffer.lastIndexOf(" "), buffer.lastIndexOf("\n"));
      if (cut < 0) return "";
      const ready = buffer.slice(0, cut + 1);
      buffer = buffer.slice(cut + 1);
      return stripExternalUrls(ready, siteUrl);
    },
    flush(): string {
      const rest = buffer;
      buffer = "";
      return stripExternalUrls(rest, siteUrl);
    },
  };
}

/** Markdown links and bare internal paths → segments. Bold markers are dropped. */
export function parseReply(reply: string): Segment[] {
  const text = reply.replace(/\*\*/g, "");
  const pattern =
    /\[([^\]\n]+)\]\(([^)\s]*)\)|(?<=^|[\s(])(\/[a-z0-9-]+(?:\/[a-z0-9-]+)*(?:\?[a-z0-9=&-]+)?)/gm;
  const segments: Segment[] = [];
  let last = 0;
  for (const m of text.matchAll(pattern)) {
    if (m.index > last) segments.push({ text: text.slice(last, m.index) });
    const [whole, label, href, path] = m;
    if (path) segments.push({ text: path, href: path });
    else segments.push(isAllowed(href!) ? { text: label!, href: href! } : { text: label! });
    last = m.index + whole.length;
  }
  if (last < text.length) segments.push({ text: text.slice(last) });
  return segments;
}
