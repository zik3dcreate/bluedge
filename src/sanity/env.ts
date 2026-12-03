/**
 * Sanity connection settings. Safe on client and server (only public values).
 * When the project ID or dataset is missing (or malformed) the site uses the
 * local content files instead, so it always builds locally.
 */
const rawProjectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "";
const rawDataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? "";

export const projectId = /^[a-z0-9-]+$/.test(rawProjectId) ? rawProjectId : "";
export const dataset = /^[a-z0-9_-]+$/.test(rawDataset) ? rawDataset : "";
/** Pin the API date so behaviour doesn't change under us. */
export const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2025-06-01";

export const sanityConfigured = Boolean(projectId && dataset);

/** Where the embedded Studio lives. */
export const studioPath = "/studio";
