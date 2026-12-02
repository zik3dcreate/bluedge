import { Check, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { ResponsiveImage } from "@/components/ui/responsive-image";
import { siteConfig } from "@/config/site";
import { homeHero } from "@/content/home";
import { HeroLayout } from "./hero-layout";
import { HeroThemes } from "./hero-themes";

type HeroProps = {
  /** Rotate through the 4 themes every 6s (eyebrow, sub-copy, image). */
  rotate?: boolean;
  /** "h1" on the homepage; "h2" when demoed elsewhere (e.g. /styleguide). */
  headingLevel?: "h1" | "h2";
};

/** "Intelligence. Innovation. Impact." with one word per line from lg up. */
function BrandLine({ as: Tag }: { as: "h1" | "h2" }) {
  const words = siteConfig.brandLine.split(" ");
  return (
    <Tag className="text-display font-extrabold text-navy-700">
      {words.map((w, i) => (
        <span key={w} className="lg:block">
          {w}
          {i < words.length - 1 && " "}
        </span>
      ))}
    </Tag>
  );
}

function Actions() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <Button href={siteConfig.primaryCta.href} size="lg" arrow className="w-full sm:w-auto">
          {siteConfig.primaryCta.label}
        </Button>
        <Button
          href={siteConfig.secondaryCta.href}
          size="lg"
          variant="secondary"
          className="w-full sm:w-auto"
        >
          {siteConfig.secondaryCta.label}
        </Button>
      </div>
      <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-slate-600">
        {homeHero.trust.map((t) => (
          <li key={t} className="flex items-center gap-1.5">
            <span className="flex size-5 items-center justify-center rounded-button bg-ice-50 text-brand-600">
              <Check aria-hidden className="size-3.5" strokeWidth={3} />
            </span>
            {t}
          </li>
        ))}
      </ul>
    </div>
  );
}

function StatCard() {
  const { stat } = homeHero;
  return (
    <div className="flex items-center gap-4 rounded-card border bg-white p-4 shadow-card sm:p-5 lg:max-w-xs">
      <span className="flex size-12 shrink-0 items-center justify-center rounded-input bg-navy-700 text-accent-400">
        <ShieldCheck aria-hidden className="size-6" strokeWidth={1.75} />
      </span>
      <div>
        <p className="font-heading text-h3 font-extrabold text-navy-700">{stat.value}</p>
        <p className="text-sm font-semibold text-navy-700">{stat.label}</p>
        <p className="text-xs text-slate-600">{stat.detail}</p>
      </div>
    </div>
  );
}

const subcopyClass = "text-lead text-slate-600";

/** Homepage hero: brand line, sub-copy, CTAs, trust ticks and framed visual. */
export function Hero({ rotate = false, headingLevel = "h1" }: HeroProps) {
  const heading = <BrandLine as={headingLevel} />;

  if (rotate) {
    const { themes } = homeHero;
    return (
      <HeroThemes
        themes={themes.map(({ id, label, eyebrow, subcopy }) => ({
          id,
          eyebrow,
          subcopy,
          dotLabel: homeHero.themeControls.show(label),
        }))}
        images={themes.map((t, i) =>
          i === 0 ? (
            <ResponsiveImage
              key={t.id}
              slot={t.image}
              usage={headingLevel === "h1" ? "hero" : "half"}
            />
          ) : (
            <ResponsiveImage key={t.id} slot={t.image} usage="half" fill />
          ),
        )}
        heading={heading}
        actions={<Actions />}
        statCard={<StatCard />}
        subcopyClassName={subcopyClass}
        controls={{
          label: homeHero.themeControls.label,
          pause: homeHero.themeControls.pause,
          play: homeHero.themeControls.play,
        }}
      />
    );
  }

  return (
    <HeroLayout
      eyebrow={<Eyebrow variant="pill">{homeHero.eyebrow}</Eyebrow>}
      heading={heading}
      subcopy={<p className={subcopyClass}>{homeHero.subcopy}</p>}
      actions={<Actions />}
      visual={
        <ResponsiveImage slot={homeHero.image} usage={headingLevel === "h1" ? "hero" : "half"} />
      }
      statCard={<StatCard />}
    />
  );
}
