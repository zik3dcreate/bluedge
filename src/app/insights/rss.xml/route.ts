import { siteConfig } from "@/config/site";
import { insightsHub } from "@/content/insights-page";
import { getCaseStudies, getPosts } from "@/lib/content";
import { buildInsightItems } from "@/lib/insights";

/** Generated once at build time. */
export const dynamic = "force-static";

const xml = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

/** RSS 2.0 feed of every insight (blog, case studies, whitepapers, news), newest first. */
export async function GET() {
  const [posts, caseStudies] = await Promise.all([getPosts(), getCaseStudies()]);
  const items = buildInsightItems(posts, caseStudies);
  const abs = (path: string) => new URL(path, siteConfig.url).toString();
  const feedUrl = abs("/insights/rss.xml");
  const lastBuild = items[0] ? new Date(`${items[0].date}T00:00:00Z`) : new Date();

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xml(`${insightsHub.meta.title} | ${siteConfig.name}`)}</title>
    <link>${xml(abs("/insights"))}</link>
    <description>${xml(insightsHub.meta.description)}</description>
    <language>en-gb</language>
    <lastBuildDate>${lastBuild.toUTCString()}</lastBuildDate>
    <atom:link href="${xml(feedUrl)}" rel="self" type="application/rss+xml" />
${items
  .map(
    (i) => `    <item>
      <title>${xml(i.title)}</title>
      <link>${xml(abs(i.href))}</link>
      <guid isPermaLink="true">${xml(abs(i.href))}</guid>
      <description>${xml(i.excerpt)}</description>
      <category>${xml(i.categoryLabel)}</category>
      <pubDate>${new Date(`${i.date}T00:00:00Z`).toUTCString()}</pubDate>
    </item>`,
  )
  .join("\n")}
  </channel>
</rss>
`;

  return new Response(body, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
