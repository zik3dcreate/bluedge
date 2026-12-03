"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ComponentProps } from "react";
import type { NewsletterForm as NewsletterFormType } from "@/components/forms/newsletter-form";

type Props = ComponentProps<typeof NewsletterFormType>;

/** Same height as the input row, so nothing shifts when the form loads. */
function Skeleton() {
  return <div aria-hidden className="h-12 rounded-input bg-white/10" />;
}

const NewsletterForm = dynamic(
  () => import("@/components/forms/newsletter-form").then((m) => m.NewsletterForm),
  { ssr: false, loading: () => <Skeleton /> },
);

/**
 * Footer newsletter signup, loaded when the footer comes within ~600px of the
 * viewport, so it adds nothing to first-load JS on every page.
 */
export function LazyNewsletterForm(props: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          setShow(true);
          io.disconnect();
        }
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref}>{show ? <NewsletterForm {...props} /> : <Skeleton />}</div>;
}
