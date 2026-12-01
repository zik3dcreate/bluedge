/**
 * Shared card styles. Cards set data-tone="light" so they stay light
 * when placed on a navy band.
 */
export const cardSurface = [
  "group/card relative flex h-full w-full flex-col overflow-hidden rounded-card border bg-white text-navy-700 shadow-card",
  "transition-[translate,border-color] duration-200 motion-reduce:transition-none",
  // Focus ring on the whole card when its stretched link is focused.
  "has-[a[data-stretched]:focus-visible]:outline-2 has-[a[data-stretched]:focus-visible]:outline-offset-2 has-[a[data-stretched]:focus-visible]:outline-brand-500",
].join(" ");

/** Hover lift for cards that are links. */
export const cardInteractive =
  "hover:-translate-y-1 hover:border-brand-500/50 motion-reduce:hover:translate-y-0";

/** Link that covers the whole card (one tab stop, whole card clickable). */
export const stretchedLink =
  "outline-none after:absolute after:inset-0 after:z-10 after:content-['']";

/** Text-style "Learn more →" row. */
export const moreLink =
  "mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-brand-600";

export const moreArrow =
  "size-4 transition-transform duration-200 group-hover/card:translate-x-1 motion-reduce:transition-none";
