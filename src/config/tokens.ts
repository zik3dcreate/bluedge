/**
 * Design token values mirrored from src/app/globals.css (@theme), the source
 * of truth. Used only where JS needs raw values: /styleguide swatches and the
 * contrast table. If you change a colour in globals.css, change it here too.
 */

export const colors = {
  "navy-900": "#060640",
  "navy-700": "#0B0B8A",
  "brand-500": "#1E9BE9",
  "brand-600": "#1674AF",
  "accent-400": "#5AA8F2",
  "ice-50": "#F2F7FF",
  "slate-600": "#4A5568",
  white: "#FFFFFF",
} as const;

export type ColorToken = keyof typeof colors;

export const breakpoints = { sm: 640, md: 768, lg: 1024, xl: 1280, "2xl": 1440 } as const;
