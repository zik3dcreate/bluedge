import type { Metadata } from "next";
import Image from "next/image";
import { ShieldCheck } from "lucide-react";
import { ServiceCard } from "@/components/cards/service-card";
import { ComponentsShowcase } from "./_sections/components-showcase";
import { styleguideContent as c } from "@/content/styleguide";
import { breakpoints, colors } from "@/config/tokens";
import type { ImageCrop } from "@/config/images";
import { getImageSlots } from "@/lib/content";
import { partners } from "@/config/partners";
import { ResponsiveImage } from "@/components/ui/responsive-image";
import { contrastRatio, wcagLevel } from "@/lib/contrast";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: c.title,
  robots: { index: false, follow: false },
};

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="mb-6 border-b pb-3 text-h3 font-bold text-navy-700 sm:mb-8">{children}</h2>;
}

function CurrentBreakpoint() {
  const base = "rounded-button bg-navy-700 px-3 py-1 text-xs font-semibold text-white";
  return (
    <p className="text-sm text-slate-600">
      Current breakpoint: <span className={cn(base, "sm:hidden")}>base &lt;{breakpoints.sm}</span>
      <span className={cn(base, "hidden sm:inline md:hidden")}>sm ≥{breakpoints.sm}</span>
      <span className={cn(base, "hidden md:inline lg:hidden")}>md ≥{breakpoints.md}</span>
      <span className={cn(base, "hidden lg:inline xl:hidden")}>lg ≥{breakpoints.lg}</span>
      <span className={cn(base, "hidden xl:inline 2xl:hidden")}>xl ≥{breakpoints.xl}</span>
      <span className={cn(base, "hidden 2xl:inline")}>2xl ≥{breakpoints["2xl"]}</span>
    </p>
  );
}

function CropPreview({ crop, alt, label }: { crop: ImageCrop; alt: string; label: string }) {
  return (
    <figure className="min-w-0 space-y-1.5">
      <div
        className="relative overflow-hidden rounded-xl bg-ice-50"
        style={{ aspectRatio: `${crop.width} / ${crop.height}` }}
      >
        <Image
          src={crop.src}
          alt={alt}
          fill
          sizes="(min-width: 1024px) 300px, 50vw"
          unoptimized={crop.src.endsWith(".svg")}
          className="object-cover"
          style={{ objectPosition: crop.focal }}
        />
      </div>
      <figcaption className="font-mono text-xs text-slate-600">
        {label} · {crop.width}×{crop.height}
      </figcaption>
    </figure>
  );
}

export default async function StyleguidePage() {
  const images = await getImageSlots();
  return (
    <div>
      {/* Header */}
      <header className="bg-ice-50 section-y">
        <div className="container-site space-y-4">
          <p className="eyebrow text-brand-600">Bluedge Systems</p>
          <h1 className="text-display">{c.title}</h1>
          <p className="max-w-2xl text-lead text-slate-600">{c.intro}</p>
          <CurrentBreakpoint />
        </div>
      </header>

      {/* Colours */}
      <section className="section-y">
        <div className="container-site">
          <SectionTitle>Colours</SectionTitle>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {c.swatches.map(({ token, role }) => (
              <li key={token} className="overflow-hidden rounded-card border bg-white shadow-card">
                <div className="h-24 border-b" style={{ backgroundColor: colors[token] }} />
                <div className="space-y-1 p-4">
                  <p className="font-heading font-bold">{token}</p>
                  <p className="font-mono text-sm text-slate-600">{colors[token]}</p>
                  <p className="text-sm text-slate-600">{role}</p>
                </div>
              </li>
            ))}
          </ul>

          <h3 className="mt-12 mb-4 text-h3">Gradients</h3>
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {c.gradients.map((g) => (
              <li
                key={g.name}
                className={cn(
                  g.className,
                  "flex min-h-36 flex-col justify-end rounded-card p-5 text-white",
                  g.className === "bg-image-overlay" && "bg-brand-500",
                )}
              >
                <p className="font-heading font-bold">{g.name}</p>
                <p className="font-mono text-sm text-ice-50">.{g.className}</p>
                <p className="text-sm text-ice-50">{g.value}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Contrast */}
      <section className="bg-ice-50 section-y">
        <div className="container-site">
          <SectionTitle>Contrast (WCAG AA)</SectionTitle>
          <p className="mb-6 max-w-3xl text-slate-600">
            AA needs 4.5:1 for normal text and 3:1 for large text (24px+, or 18.66px+ bold) and for
            icons/UI. Pairs marked ✗ must not be used for text.
          </p>
          <div className="overflow-x-auto rounded-card border bg-white shadow-card">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-white text-navy-700">
                <tr className="border-b">
                  <th className="p-3 font-semibold">Sample</th>
                  <th className="p-3 font-semibold">Text / background</th>
                  <th className="p-3 font-semibold">Ratio</th>
                  <th className="p-3 font-semibold">Result</th>
                  <th className="p-3 font-semibold">Use</th>
                </tr>
              </thead>
              <tbody>
                {c.contrastPairs.map(({ fg, bg, use }) => {
                  const ratio = contrastRatio(colors[fg], colors[bg]);
                  const level = wcagLevel(ratio);
                  return (
                    <tr key={`${fg}-${bg}`} className="border-b last:border-0">
                      <td className="p-3">
                        <span
                          className="inline-block rounded-md px-3 py-1 font-semibold"
                          style={{ color: colors[fg], backgroundColor: colors[bg] }}
                        >
                          Aa
                        </span>
                      </td>
                      <td className="p-3 font-mono whitespace-nowrap">
                        {fg} / {bg}
                      </td>
                      <td className="p-3 font-mono">{ratio.toFixed(2)}:1</td>
                      <td className="p-3 whitespace-nowrap">
                        <span
                          className={cn(
                            "rounded-button px-2.5 py-0.5 text-xs font-semibold",
                            level === "Fail" && "bg-destructive text-white",
                            level === "AA large / UI" &&
                              "bg-ice-50 text-navy-700 ring-1 ring-input",
                            (level === "AA" || level === "AAA") && "bg-navy-700 text-white",
                          )}
                        >
                          {level}
                        </span>
                      </td>
                      <td className="p-3 text-slate-600">{use}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Typography */}
      <section className="section-y">
        <div className="container-site">
          <SectionTitle>Typography</SectionTitle>
          <dl className="space-y-10">
            <div className="space-y-2">
              <dt className="font-mono text-xs text-slate-600">
                .eyebrow · 12→13px · uppercase · 0.15em · brand-600 (light) / accent-400 (dark)
              </dt>
              <dd className="eyebrow text-brand-600">{c.type.eyebrow}</dd>
            </div>
            <div className="space-y-2">
              <dt className="font-mono text-xs text-slate-600">
                text-display · Plus Jakarta Sans 800 · 44→96px · lh 1.05 · −0.02em
              </dt>
              <dd className="font-heading text-display text-navy-700">{c.type.display}</dd>
            </div>
            <div className="space-y-2">
              <dt className="font-mono text-xs text-slate-600">
                text-h2 · 800 · 32→48px · two-tone highlight in brand-600 on light
              </dt>
              <dd className="font-heading text-h2 text-navy-700">
                {c.type.h2Before} <span className="text-brand-600">{c.type.h2Highlight}</span>{" "}
                {c.type.h2After}?
              </dd>
            </div>
            <div className="space-y-2">
              <dt className="font-mono text-xs text-slate-600">text-h3 · 700 · 20→24px</dt>
              <dd className="font-heading text-h3 text-navy-700">{c.type.h3}</dd>
            </div>
            <div className="space-y-2">
              <dt className="font-mono text-xs text-slate-600">text-lead · Inter 18px / 1.6</dt>
              <dd className="max-w-2xl text-lead text-slate-600">{c.type.lead}</dd>
            </div>
            <div className="space-y-2">
              <dt className="font-mono text-xs text-slate-600">
                text-body · Inter 400/500/600 · 16px / 1.6
              </dt>
              <dd className="max-w-2xl text-body">
                {c.type.body} <span className="font-medium">Medium 500.</span>{" "}
                <span className="font-semibold">Semibold 600.</span>{" "}
                <a href="#" className="text-brand-600 underline">
                  Link in brand-600
                </a>
                .
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Card, form, radii, shadow */}
      <section className="section-y">
        <div className="container-site">
          <SectionTitle>Card, input and layout tokens</SectionTitle>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            <ServiceCard
              icon={ShieldCheck}
              title={c.card.title}
              text={c.card.text}
              href="/services/cybersecurity"
            />

            <div className="space-y-2">
              <label htmlFor="sg-email" className="text-sm font-semibold">
                {c.form.label}
              </label>
              <input
                id="sg-email"
                type="email"
                placeholder={c.form.placeholder}
                className="block h-12 w-full rounded-input border border-input bg-white px-4 text-body placeholder:text-slate-600/70 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-500"
              />
            </div>

            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <dt className="text-slate-600">Container</dt>
              <dd className="font-mono">1280px max</dd>
              <dt className="text-slate-600">Gutter</dt>
              <dd className="font-mono">20 / 32 / 48px</dd>
              <dt className="text-slate-600">Section padding</dt>
              <dd className="font-mono">64 / 96px</dd>
              <dt className="text-slate-600">Radius card</dt>
              <dd className="font-mono">20px</dd>
              <dt className="text-slate-600">Radius button</dt>
              <dd className="font-mono">pill</dd>
              <dt className="text-slate-600">Radius input</dt>
              <dd className="font-mono">12px</dd>
              <dt className="text-slate-600">Shadow</dt>
              <dd className="font-mono">shadow-card</dd>
            </dl>
          </div>
        </div>
      </section>

      <ComponentsShowcase />

      {/* ResponsiveImage demo */}
      <section className="bg-ice-50 section-y">
        <div className="container-site">
          <SectionTitle>{c.images.demoTitle}</SectionTitle>
          <p className="mb-6 max-w-3xl text-slate-600">{c.images.demoText}</p>
          <div className="grid gap-6 lg:grid-cols-2">
            <ResponsiveImage slot="hero-main" usage="half" className="rounded-card" />
            {/* Text over photo only on desktop (image plan rule); stacked on mobile. */}
            <div className="overflow-hidden rounded-card bg-navy-band">
              <div className="relative md:h-full md:min-h-80">
                <ResponsiveImage
                  slot="cta-background"
                  usage="half"
                  overlay
                  alt=""
                  className="md:absolute md:inset-0 md:aspect-auto"
                />
                <div className="relative space-y-3 p-6 md:p-8">
                  <p className="eyebrow text-accent-400">{c.type.eyebrow}</p>
                  <p className="font-heading text-h3 text-white">{c.images.demoHeading}</p>
                  <p className="font-mono text-xs text-ice-50">{`overlay="gradient"`}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Image slots */}
      <section className="section-y">
        <div className="container-site">
          <SectionTitle>{c.images.slotsTitle}</SectionTitle>
          <p className="mb-8 max-w-3xl text-slate-600">{c.images.slotsIntro}</p>
          <ul className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {Object.values(images).map((img) => (
              <li
                key={img.id}
                className="space-y-4 rounded-card border bg-white p-4 shadow-card sm:p-5"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-mono text-sm font-semibold text-navy-700">{img.id}</p>
                  <span className="rounded-button bg-ice-50 px-2.5 py-0.5 text-xs font-semibold text-navy-700">
                    {img.source}
                  </span>
                </div>
                <div className="grid grid-cols-[3fr_2fr] items-start gap-3">
                  <CropPreview crop={img.desktop} alt={img.alt} label={c.images.desktopLabel} />
                  <CropPreview crop={img.mobile} alt={img.alt} label={c.images.mobileLabel} />
                </div>
                <p className="text-sm text-slate-600">
                  <span className="font-semibold text-navy-700">{c.images.subjectLabel}:</span>{" "}
                  {img.subject}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Partner logos */}
      <section className="bg-ice-50 section-y">
        <div className="container-site">
          <SectionTitle>{c.images.partnersTitle}</SectionTitle>
          <p className="mb-8 max-w-3xl text-slate-600">{c.images.partnersIntro}</p>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {partners.map((p) => (
              <li
                key={p.slug}
                className="flex flex-col items-center gap-3 rounded-card border bg-white p-5 text-center shadow-card"
              >
                <Image
                  src={p.logo}
                  alt={`${p.name} logo`}
                  width={160}
                  height={40}
                  unoptimized
                  className="h-8 w-auto md:h-10"
                />
                <p className="text-xs text-slate-600">
                  {p.domain.join(" · ")} · level: {p.level}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Dark band sample */}
      <section className="bg-navy-band section-y text-white">
        <div className="container-site space-y-4">
          <p className="eyebrow text-accent-400">{c.type.eyebrow}</p>
          <h2 className="text-h2 text-white">
            {c.type.h2Before} <span className="text-accent-400">{c.type.h2Highlight}</span>{" "}
            {c.type.h2After}?
          </h2>
          <p className="max-w-2xl text-lead text-ice-50">{c.type.lead}</p>
        </div>
      </section>
    </div>
  );
}
