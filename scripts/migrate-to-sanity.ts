/**
 * One-off import of the local content into Sanity.
 *
 *   npm run sanity:migrate -- --dry-run   # build everything, upload nothing
 *   npm run sanity:migrate                # upload images + write documents
 *   npm run sanity:migrate -- --force     # overwrite a dataset that already has content
 *
 * Needs NEXT_PUBLIC_SANITY_PROJECT_ID, NEXT_PUBLIC_SANITY_DATASET and
 * SANITY_API_WRITE_TOKEN (an Editor token; keep it out of the browser and
 * delete it after the import). Reads .env / .env.local like Next does.
 *
 * What it imports: every collection in src/content (validated first), the
 * partners in src/config/partners.ts with their wordmark logos, the site
 * settings from src/config/site.ts, and one Image slot document per slot in
 * src/config/images.ts with its current placeholder photo (desktop and mobile
 * crops) and focal point as the hotspot. Datasheet and case-study PDF paths
 * are kept as placeholder paths; editors upload the real PDFs in Studio.
 */
import { readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { loadEnvConfig } from "@next/env";
import { createClient } from "@sanity/client";
import { images, placeholderPath, slotDefinitions } from "@/config/images";
import { defaultSiteSettings } from "@/config/site";
import { loadContent } from "@/content/load";
import {
  buildContentDocs,
  buildImageSlotDocs,
  buildSettingsDoc,
  type AssetIds,
  type SanityDoc,
} from "@/sanity/migrate";

loadEnvConfig(process.cwd());

const args = new Set(process.argv.slice(2));
const dryRun = args.has("--dry-run");
const force = args.has("--force");

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET;
const token = process.env.SANITY_API_WRITE_TOKEN;

function fail(message: string): never {
  console.error(`✗ ${message}`);
  process.exit(1);
}

async function readSource(src: string): Promise<{ bytes: Buffer; filename: string }> {
  if (/^https?:\/\//.test(src)) {
    const res = await fetch(src);
    if (!res.ok) throw new Error(`${res.status} for ${src}`);
    const name = new URL(src).pathname.split("/").pop() || "image";
    return { bytes: Buffer.from(await res.arrayBuffer()), filename: `${name}.jpg` };
  }
  return { bytes: readFileSync(join(process.cwd(), "public", src)), filename: basename(src) };
}

async function main() {
  const content = loadContent(); // throws with a full list if local content is invalid

  // Every image source to upload: both crops of each slot, plus partner logos.
  const slotSources = Object.values(images).flatMap((s) => [
    { src: s.desktop.src, fallback: placeholderPath(s.id, "desktop"), label: `${s.id} (desktop)` },
    { src: s.mobile.src, fallback: placeholderPath(s.id, "mobile"), label: `${s.id} (mobile)` },
  ]);
  const logoSources = content.partners.map((p) => ({
    src: p.logo,
    fallback: p.logo,
    label: `${p.name} logo`,
  }));
  const sources = [...slotSources, ...logoSources];

  const assets: AssetIds = {};
  if (dryRun) {
    // Fake IDs so the documents are complete for inspection.
    sources.forEach((s, i) => (assets[s.src] = `image-dryrun${i}-1x1-jpg`));
  } else {
    if (!projectId || !dataset)
      fail("Set NEXT_PUBLIC_SANITY_PROJECT_ID and NEXT_PUBLIC_SANITY_DATASET.");
    if (!token) fail("Set SANITY_API_WRITE_TOKEN (an Editor token) to import.");
  }

  const client = dryRun
    ? null
    : createClient({ projectId, dataset, token, apiVersion: "2025-06-01", useCdn: false });

  if (client) {
    const existing = await client.fetch<number>(
      `count(*[_type in ["service","product","post","imageSlot","siteSettings"]])`,
    );
    if (existing > 0 && !force) {
      fail(
        `Dataset "${dataset}" already has ${existing} content document(s). Re-run with --force to replace the imported documents (same IDs; edits made in Studio to them are overwritten).`,
      );
    }

    console.log(`Uploading ${sources.length} images (Sanity de-duplicates identical files)…`);
    for (const s of sources) {
      if (assets[s.src]) continue;
      let file;
      try {
        file = await readSource(s.src);
      } catch (err) {
        console.warn(`  ! ${s.label}: ${(err as Error).message}; using the local placeholder`);
        file = await readSource(s.fallback);
      }
      const asset = await client.assets.upload("image", file.bytes, { filename: file.filename });
      assets[s.src] = asset._id;
      process.stdout.write(".");
    }
    process.stdout.write("\n");
  }

  const subjects = Object.fromEntries(
    Object.entries(slotDefinitions).map(([k, v]) => [k, (v as { subject: string }).subject]),
  );
  const docs: SanityDoc[] = [
    buildSettingsDoc(defaultSiteSettings),
    ...buildImageSlotDocs(images, subjects, assets),
    ...buildContentDocs(content, assets),
  ];

  const counts = docs.reduce<Record<string, number>>((acc, d) => {
    acc[d._type] = (acc[d._type] ?? 0) + 1;
    return acc;
  }, {});
  console.log("Documents:", counts);

  if (!client) {
    console.log("Dry run: nothing uploaded or written. Example document:");
    console.log(
      JSON.stringify(
        docs.find((d) => d._type === "service"),
        null,
        2,
      ).slice(0, 1500),
    );
    return;
  }

  // Write in batches; createOrReplace keeps the script re-runnable.
  for (let i = 0; i < docs.length; i += 50) {
    const tx = client.transaction();
    docs.slice(i, i + 50).forEach((d) => tx.createOrReplace(d));
    await tx.commit({ visibility: "async" });
  }
  console.log(`✓ Imported ${docs.length} documents into ${projectId}/${dataset}.`);
}

main().catch((err) => fail(err instanceof Error ? err.message : String(err)));
