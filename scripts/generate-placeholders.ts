/**
 * Generates local, branded SVG placeholders:
 *  - public/images/placeholders/<slot>-desktop.svg and <slot>-mobile.svg
 *    navy gradient + subtle circuit-line pattern (after the chip in the
 *    Bluedge logo) + the slot name in small text. Used as fallbacks when a
 *    remote placeholder photo fails, and for local-only slots (team).
 *  - public/images/partners/<slug>.svg
 *    monochrome text wordmark PLACEHOLDERS (not official logos).
 *
 * Run: npm run images:placeholders
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { slotDefinitions } from "../src/config/images";
import { clients } from "../src/config/clients";
import { partners } from "../src/config/partners";
import { technologies } from "../src/config/technologies";

const ROOT = join(__dirname, "..");
const PLACEHOLDER_DIR = join(ROOT, "public/images/placeholders");
const PARTNER_DIR = join(ROOT, "public/images/partners");
const TECH_DIR = join(ROOT, "public/images/tech");
const CLIENT_DIR = join(ROOT, "public/images/clients");

const NAVY_900 = "#060640";
const NAVY_700 = "#0B0B8A";
const ACCENT_400 = "#5AA8F2";
const SLATE_600 = "#4A5568";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** One 160×160 tile of PCB-style traces with pads, plus a small chip outline. */
const circuitTile = `
  <g fill="none" stroke="${ACCENT_400}" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round">
    <path d="M0 24 H40 L56 40 H96"/>
    <path d="M0 120 H24 L40 104 V72 H64"/>
    <path d="M120 0 V32 L136 48 H160"/>
    <path d="M160 136 H128 L112 120 V96"/>
    <path d="M80 160 V136 L96 120"/>
    <rect x="64" y="56" width="32" height="32" rx="4"/>
    <path d="M70 56 V48 M80 56 V48 M90 56 V48 M70 88 V96 M80 88 V96 M90 88 V96"/>
  </g>
  <g fill="${ACCENT_400}">
    <circle cx="96" cy="40" r="3"/>
    <circle cx="64" cy="72" r="2.5"/>
    <circle cx="112" cy="96" r="3"/>
    <circle cx="96" cy="120" r="2.5"/>
    <circle cx="136" cy="48" r="2.5"/>
  </g>`;

function placeholderSvg(
  id: string,
  crop: string,
  w: number,
  h: number,
  silhouette = false,
): string {
  const font = Math.max(12, Math.round(Math.min(w, h) * 0.028));
  const pad = Math.round(font * 1.5);
  const label = `${id} · ${crop} · ${w}×${h}`;
  const person = silhouette
    ? `<g fill="${ACCENT_400}" fill-opacity="0.35">
         <circle cx="${w / 2}" cy="${h * 0.4}" r="${w * 0.16}"/>
         <path d="M${w * 0.2} ${h} C${w * 0.2} ${h * 0.7} ${w * 0.35} ${h * 0.6} ${w / 2} ${h * 0.6} C${w * 0.65} ${h * 0.6} ${w * 0.8} ${h * 0.7} ${w * 0.8} ${h} Z"/>
       </g>`
    : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${NAVY_900}"/>
      <stop offset="1" stop-color="${NAVY_700}"/>
    </linearGradient>
    <pattern id="c" width="160" height="160" patternUnits="userSpaceOnUse">${circuitTile}
    </pattern>
  </defs>
  <rect width="100%" height="100%" fill="url(#g)"/>
  <rect width="100%" height="100%" fill="url(#c)" opacity="0.14"/>
  ${person}
  <text x="${pad}" y="${h - pad}" fill="#F2F7FF" fill-opacity="0.75" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="${font}">${esc(label)}</text>
</svg>
`;
}

function wordmarkSvg(name: string): string {
  const fontSize = 22;
  const height = 40;
  // Rough width estimate for a bold sans wordmark.
  const width = Math.ceil(name.length * fontSize * 0.62) + 8;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(name)} (placeholder wordmark)">
  <!-- PLACEHOLDER: replace with the official ${esc(name)} logo file, used with permission. -->
  <text x="4" y="${height / 2}" dominant-baseline="central" fill="${SLATE_600}" font-family="Inter, Helvetica, Arial, sans-serif" font-size="${fontSize}" font-weight="700" letter-spacing="-0.3">${esc(name)}</text>
</svg>
`;
}

mkdirSync(PLACEHOLDER_DIR, { recursive: true });
mkdirSync(PARTNER_DIR, { recursive: true });
mkdirSync(TECH_DIR, { recursive: true });
mkdirSync(CLIENT_DIR, { recursive: true });

let count = 0;
for (const [id, def] of Object.entries(slotDefinitions)) {
  const silhouette = id.startsWith("team-");
  for (const crop of ["desktop", "mobile"] as const) {
    const [w, h] = def[crop];
    writeFileSync(
      join(PLACEHOLDER_DIR, `${id}-${crop}.svg`),
      placeholderSvg(id, crop, w, h, silhouette),
    );
    count++;
  }
}

// Official vendor logos are never overwritten.
for (const p of partners.filter((p) => !p.officialLogo)) {
  writeFileSync(join(PARTNER_DIR, `${p.slug}.svg`), wordmarkSvg(p.name));
}

for (const t of technologies) {
  writeFileSync(join(TECH_DIR, `${t.slug}.svg`), wordmarkSvg(t.name));
}

// Anonymous client placeholders: never show real client names without permission.
clients.forEach((c, i) => {
  writeFileSync(join(CLIENT_DIR, `${c.slug}.svg`), wordmarkSvg(`CLIENT LOGO ${i + 1}`));
});

console.log(
  `Wrote ${count} slot placeholders, ${partners.length} partner, ${technologies.length} tech and ${clients.length} client wordmarks.`,
);
