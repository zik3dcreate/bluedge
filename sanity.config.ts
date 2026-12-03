"use client";

/**
 * Sanity Studio, embedded at /studio (src/app/studio/[[...tool]]/page.tsx).
 * "use client" lets the server page pass this config to <NextStudio>.
 */
import { visionTool } from "@sanity/vision";
import { defineConfig } from "sanity";
import { presentationTool } from "sanity/presentation";
import { structureTool } from "sanity/structure";
import { apiVersion, dataset, projectId, studioPath } from "@/sanity/env";
import { SINGLETONS, schemaTypes } from "@/sanity/schemaTypes";
import { structure } from "@/sanity/structure";

export default defineConfig({
  name: "bluedge",
  title: "Bluedge Systems",
  basePath: studioPath,
  // Placeholders keep the module loadable when Sanity isn't configured; the page shows setup help instead.
  projectId: projectId || "unconfigured",
  dataset: dataset || "production",
  schema: {
    types: schemaTypes,
    templates: (templates) => templates.filter((t) => !SINGLETONS.includes(t.schemaType)),
  },
  document: {
    actions: (actions, { schemaType }) =>
      SINGLETONS.includes(schemaType)
        ? actions.filter(
            (a) => a.action && ["publish", "discardChanges", "restore"].includes(a.action),
          )
        : actions,
  },
  plugins: [
    structureTool({ structure }),
    // Live preview of drafts on the real site, through Next.js Draft Mode.
    presentationTool({
      previewUrl: {
        previewMode: { enable: "/api/draft-mode/enable", disable: "/api/draft-mode/disable" },
      },
    }),
    visionTool({ defaultApiVersion: apiVersion }),
  ],
});
