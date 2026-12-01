/**
 * Image manifest: the ONLY place image paths are defined.
 *
 * Components import from here; they never reference /images/... directly.
 * Each slot has a desktop crop and a mobile crop. To swap in real photos,
 * replace the files and keep the same aspect ratios.
 *
 * The full slot list (29 photo slots + headshots + partner logos) is filled
 * in by build prompt 3 (image system).
 */

export type ImageSlot = {
  /** Desktop crop, served from /public. */
  src: string;
  /** Mobile crop; falls back to `src` when omitted. */
  mobileSrc?: string;
  alt: string;
  width: number;
  height: number;
};

export const images = {} satisfies Record<string, ImageSlot>;

export type ImageKey = keyof typeof images;
