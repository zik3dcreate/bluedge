import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  [
    "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-button font-semibold whitespace-nowrap",
    "transition-colors duration-200 select-none",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 on-dark:focus-visible:outline-white",
    "disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
  ],
  {
    variants: {
      variant: {
        /* navy-900 on accent-400 = 7.51:1; on brand-500 hover = 6.25:1 */
        primary: "bg-accent-400 text-navy-900 hover:bg-brand-500 on-dark:hover:bg-white",
        secondary: "border-2 border-navy-700 text-navy-700 hover:bg-navy-700 hover:text-white",
        "ghost-light": "border-2 border-white text-white hover:bg-white hover:text-navy-700",
      },
      size: {
        sm: "h-10 px-4 text-sm",
        md: "h-12 px-6 text-sm",
        lg: "h-14 px-8 text-base",
      },
      fullWidth: { true: "w-full", false: "" },
    },
    defaultVariants: { variant: "primary", size: "md", fullWidth: false },
  },
);

type Variants = VariantProps<typeof buttonVariants>;

type BaseProps = Variants & {
  /** Trailing arrow that nudges right on hover. */
  arrow?: boolean;
  className?: string;
  children: ReactNode;
};

type ButtonAsLink = BaseProps &
  Omit<ComponentPropsWithoutRef<typeof Link>, keyof BaseProps | "href"> & { href: string };

type ButtonAsButton = BaseProps &
  Omit<ComponentPropsWithoutRef<"button">, keyof BaseProps> & { href?: undefined };

export type ButtonProps = ButtonAsLink | ButtonAsButton;

function Arrow() {
  return (
    <ArrowRight
      aria-hidden
      className="size-4 transition-transform duration-200 group-hover/button:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover/button:translate-x-0"
    />
  );
}

/** Renders a Next.js Link when given `href` (external URLs open as plain links), else a <button>. */
export function Button(props: ButtonProps) {
  const classes = cn(
    buttonVariants({ variant: props.variant, size: props.size, fullWidth: props.fullWidth }),
    props.className,
  );
  const content = (
    <>
      {props.children}
      {props.arrow && <Arrow />}
    </>
  );

  if (props.href !== undefined) {
    const { variant, size, fullWidth, arrow, className, children, href, ...rest } = props;
    const external = /^(https?:|mailto:|tel:)/.test(href);
    if (external) {
      return (
        <a href={href} className={classes} data-cta="" {...(rest as ComponentPropsWithoutRef<"a">)}>
          {content}
        </a>
      );
    }
    return (
      <Link href={href} className={classes} data-cta="" {...rest}>
        {content}
      </Link>
    );
  }

  const { variant, size, fullWidth, arrow, className, children, type, ...rest } = props;
  return (
    <button type={type ?? "button"} className={classes} {...rest}>
      {content}
    </button>
  );
}
