import { ImageResponse } from "next/og";
import { siteConfig } from "@/config/site";
import { colors } from "@/config/tokens";
import { ogEntries } from "@/lib/og";
import { OG_IMAGE_SIZE } from "@/lib/seo";

/**
 * Branded Open Graph / Twitter images, one static 1200×630 PNG per page:
 * /og (home), /og/services/cybersecurity, … Generated at build time from
 * ogEntries(); unknown paths 404, so the route can't render arbitrary text.
 */
export const dynamic = "force-static";
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await ogEntries()).map((e) => ({
    path: e.path === "/" ? [] : e.path.split("/").filter(Boolean),
  }));
}

/** Heading font (Plus Jakarta Sans 800), fetched once at build; falls back to the default font. */
let fontPromise: Promise<ArrayBuffer | null> | undefined;
function headingFont(): Promise<ArrayBuffer | null> {
  fontPromise ??= (async () => {
    try {
      const css = await (
        await fetch("https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@800")
      ).text();
      const url = css.match(/src:\s*url\((https:[^)]+)\)\s*format\('(?:truetype|opentype)'\)/)?.[1];
      if (!url) return null;
      return await (await fetch(url)).arrayBuffer();
    } catch {
      return null;
    }
  })();
  return fontPromise;
}

/** The chip mark from the logo, as plain paths (no fonts needed). */
function ChipMark() {
  return (
    <svg width="64" height="64" viewBox="0 0 48 48" fill="none">
      <g stroke={colors["accent-400"]} strokeWidth="2.5" strokeLinecap="round">
        <rect x="10" y="10" width="28" height="28" rx="5" />
        <rect x="17" y="17" width="14" height="14" rx="2" fill={colors["accent-400"]} />
        <path d="M17 10V4M24 10V4M31 10V4M17 38v6M24 38v6M31 38v6M10 17H4M10 24H4M10 31H4M38 17h6M38 24h6M38 31h6" />
      </g>
    </svg>
  );
}

export async function GET(_req: Request, { params }: { params: Promise<{ path?: string[] }> }) {
  const { path } = await params;
  const route = `/${(path ?? []).join("/")}`;
  const entry = (await ogEntries()).find((e) => e.path === route);
  if (!entry) return new Response("Not found", { status: 404 });

  const font = await headingFont();
  const fontFamily = font ? "Jakarta" : "sans-serif";
  const words = `${entry.before} ${entry.highlight ?? ""} ${entry.after ?? ""}`.trim();
  const titleSize = words.length > 70 ? 56 : words.length > 45 ? 66 : 78;
  const host = siteConfig.url.replace(/^https?:\/\//, "").replace(/\/$/, "");

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "64px 72px",
        backgroundColor: colors["navy-900"],
        backgroundImage: `linear-gradient(135deg, ${colors["navy-900"]} 0%, ${colors["navy-700"]} 100%)`,
        color: colors.white,
        fontFamily,
      }}
    >
      {/* Faint circuit grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          backgroundImage: `linear-gradient(${colors["accent-400"]}14 1px, transparent 1px), linear-gradient(90deg, ${colors["accent-400"]}14 1px, transparent 1px)`,
          backgroundSize: "48px 48px",
        }}
      />
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <ChipMark />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontSize: 34, fontWeight: 800, letterSpacing: 1 }}>BLUEDGE</span>
          <span
            style={{
              fontSize: 16,
              fontWeight: 800,
              letterSpacing: 9,
              color: colors["accent-400"],
            }}
          >
            SYSTEMS
          </span>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        <span
          style={{
            fontSize: 22,
            letterSpacing: 4,
            textTransform: "uppercase",
            color: colors["accent-400"],
          }}
        >
          {entry.eyebrow}
        </span>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            fontSize: titleSize,
            fontWeight: 800,
            lineHeight: 1.08,
            letterSpacing: -1.5,
            maxWidth: 1000,
          }}
        >
          {/* One span per word so wrapping works; the highlight is accent blue. */}
          {[
            ...entry.before.split(" ").map((w) => ({ w, hl: false })),
            ...(entry.highlight ?? "")
              .split(" ")
              .filter(Boolean)
              .map((w) => ({ w, hl: true })),
            ...(entry.after ?? "")
              .split(" ")
              .filter(Boolean)
              .map((w) => ({ w, hl: false })),
          ].map(({ w, hl }, i) => (
            <span
              key={i}
              style={{ marginRight: 18, color: hl ? colors["accent-400"] : colors.white }}
            >
              {w}
            </span>
          ))}
        </div>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 22,
          color: colors["ice-50"],
        }}
      >
        <span>{siteConfig.brandLine}</span>
        <span>{host}</span>
      </div>
    </div>,
    {
      ...OG_IMAGE_SIZE,
      fonts: font ? [{ name: "Jakarta", data: font, weight: 800, style: "normal" }] : undefined,
    },
  );
}
