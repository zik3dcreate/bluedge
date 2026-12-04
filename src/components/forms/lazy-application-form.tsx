"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

function Skeleton() {
  return (
    <div
      aria-hidden
      className="min-h-[62.875rem] rounded-card border bg-white shadow-card sm:min-h-[50.625rem]"
    />
  );
}

// Separate chunk: react-hook-form + zod load only when the form nears the viewport.
const ApplicationForm = dynamic(
  () => import("@/components/forms/application-form").then((m) => m.ApplicationForm),
  { ssr: false, loading: () => <Skeleton /> },
);

type Props = { jobSlug: string; title: string; lead?: string; idPrefix?: string };

/** Loads the application form when it comes within ~600px of the viewport. */
export function LazyApplicationForm(props: Props) {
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
  return <div ref={ref}>{show ? <ApplicationForm {...props} /> : <Skeleton />}</div>;
}
