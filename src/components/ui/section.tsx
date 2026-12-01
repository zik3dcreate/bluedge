import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { ResponsiveImage } from "@/components/ui/responsive-image";
import type { ImageSlotId } from "@/config/images";
import { cn } from "@/lib/utils";

type SectionBaseProps = Omit<ComponentPropsWithoutRef<"section">, "children"> & {
  children: ReactNode;
  /** Wrap children in the site container (default true). */
  contained?: boolean;
  /** Remove the vertical section padding (e.g. for flush hero layouts). */
  flush?: boolean;
};

type SectionProps =
  | (SectionBaseProps & { variant?: "white" | "ice" | "navy"; image?: never })
  | (SectionBaseProps & { variant: "image"; image: ImageSlotId });

const VARIANT_CLASSES = {
  white: "bg-white",
  ice: "bg-ice-50",
  navy: "bg-navy-band text-white",
  // Navy gradient on mobile (no text over photos on mobile); photo + overlay from md up.
  image: "bg-navy-band text-white",
} as const;

/**
 * Page section with a background variant and consistent padding
 * (section-y: 64px mobile / 96px desktop). Dark variants set
 * data-tone="dark" so tone-aware children (headings, eyebrows,
 * highlights, buttons) switch colours automatically.
 */
export function Section(props: SectionProps) {
  const {
    variant = "white",
    image,
    contained = true,
    flush = false,
    className,
    children,
    ...rest
  } = props;
  const dark = variant === "navy" || variant === "image";

  return (
    <section
      data-tone={dark ? "dark" : "light"}
      className={cn("relative isolate", VARIANT_CLASSES[variant], !flush && "section-y", className)}
      {...rest}
    >
      {variant === "image" && image && (
        <div aria-hidden className="absolute inset-0 -z-10 hidden md:block">
          <ResponsiveImage slot={image} usage="full" fill overlay alt="" />
        </div>
      )}
      {contained ? <div className="container-site">{children}</div> : children}
    </section>
  );
}
