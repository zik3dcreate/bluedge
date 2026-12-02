import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge must know our custom theme tokens, otherwise it treats
 * e.g. `text-h2` (a font size) as a text colour and drops it when a
 * `text-navy-700` follows. Keep in sync with @theme in globals.css.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [{ text: ["display", "h1", "h2", "h3", "eyebrow", "lead", "body"] }],
      shadow: [{ shadow: ["card"] }],
      rounded: [{ rounded: ["card", "button", "input"] }],
    },
  },
});

/** Merge Tailwind class names, resolving conflicts (shadcn/ui convention). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
