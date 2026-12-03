import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";

/** Paths crawlers should skip. These pages are also noindex (and /admin needs a login). */
export const DISALLOWED_PATHS = [
  "/admin",
  "/studio",
  "/styleguide",
  "/api/",
  "/newsletter/confirm",
];

/** /robots.txt */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: DISALLOWED_PATHS }],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
