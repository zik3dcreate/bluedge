/**
 * Requests every remote image URL in the manifest and reports failures.
 * Slots whose desktop or mobile URL fails are written to
 * src/config/image-fallbacks.json; images.ts then serves the local branded
 * SVG placeholders for those slots (see scripts/generate-placeholders.ts).
 *
 * Run: npm run images:check   (exit code 1 if any URL failed)
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { slotDefinitions, unsplashUrl, type ImageSlotId } from "../src/config/images";

const FALLBACKS_FILE = join(__dirname, "../src/config/image-fallbacks.json");
const TIMEOUT_MS = 15_000;

async function check(url: string): Promise<{ ok: boolean; detail: string }> {
  try {
    const res = await fetch(url, { method: "GET", signal: AbortSignal.timeout(TIMEOUT_MS) });
    const type = res.headers.get("content-type") ?? "";
    await res.body?.cancel();
    if (!res.ok) return { ok: false, detail: `HTTP ${res.status}` };
    if (!type.startsWith("image/")) return { ok: false, detail: `not an image (${type})` };
    return { ok: true, detail: `${res.status} ${type}` };
  } catch (err) {
    return { ok: false, detail: err instanceof Error ? err.message : String(err) };
  }
}

async function main() {
  const entries = Object.entries(slotDefinitions) as [
    ImageSlotId,
    (typeof slotDefinitions)[ImageSlotId],
  ][];

  const jobs = entries.flatMap(([id, def]) => {
    if (!("unsplashId" in def) || !def.unsplashId) return [];
    const photo = def.unsplashId;
    return (["desktop", "mobile"] as const).map(async (crop) => {
      const [w, h] = def[crop];
      const url = unsplashUrl(photo, w, h);
      return { id, crop, url, ...(await check(url)) };
    });
  });

  const results = await Promise.all(jobs);
  const failedSlots = [...new Set(results.filter((r) => !r.ok).map((r) => r.id))].sort();
  const localOnly = entries
    .filter(([, d]) => !("unsplashId" in d) || !d.unsplashId)
    .map(([id]) => id);

  for (const r of results) {
    console.log(`${r.ok ? "✓" : "✗"} ${r.id.padEnd(20)} ${r.crop.padEnd(8)} ${r.detail}`);
  }
  console.log(
    `\n${results.length} URLs checked: ${results.length - results.filter((r) => !r.ok).length} ok, ${results.filter((r) => !r.ok).length} failed.`,
  );
  if (localOnly.length) console.log(`Local-only slots (not checked): ${localOnly.join(", ")}`);

  writeFileSync(FALLBACKS_FILE, JSON.stringify({ failed: failedSlots }, null, 2) + "\n");
  if (failedSlots.length) {
    console.log(`\nFalling back to local SVG placeholders for: ${failedSlots.join(", ")}`);
    process.exitCode = 1;
  } else {
    console.log("No fallbacks needed.");
  }
}

void main();
