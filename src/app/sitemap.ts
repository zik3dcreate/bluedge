import type { MetadataRoute } from "next";
import { indexableRoutes } from "@/lib/routes";
import { absoluteUrl } from "@/lib/seo";

/** /sitemap.xml: every indexable static and content route (src/lib/routes.ts). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return (await indexableRoutes()).map((r) => ({
    url: absoluteUrl(r.path),
    ...(r.lastModified ? { lastModified: r.lastModified } : {}),
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));
}
