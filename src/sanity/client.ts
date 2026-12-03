import { createClient, type SanityClient } from "next-sanity";
import { apiVersion, dataset, projectId, sanityConfigured } from "./env";

/**
 * Published-content client (CDN, no token). Null when Sanity isn't configured.
 * Server code that needs drafts uses `previewClient()` instead.
 */
export const sanityClient: SanityClient | null = sanityConfigured
  ? createClient({ projectId, dataset, apiVersion, useCdn: true, perspective: "published" })
  : null;

/**
 * Draft-aware client for Draft Mode (server only: uses SANITY_API_READ_TOKEN,
 * a Viewer token). Throws if the token is missing so preview fails loudly.
 */
export function previewClient(): SanityClient {
  const token = process.env.SANITY_API_READ_TOKEN;
  if (!sanityClient || !token) {
    throw new Error("Draft Mode needs NEXT_PUBLIC_SANITY_* and SANITY_API_READ_TOKEN.");
  }
  return sanityClient.withConfig({ token, useCdn: false, perspective: "drafts", stega: false });
}
