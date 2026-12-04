"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/** Card-shaped placeholder that reserves the form's space (no layout shift). */
function FormSkeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "min-h-[59.5rem] rounded-card border bg-white p-6 shadow-card sm:min-h-[47.25rem] sm:p-8",
        className,
      )}
    />
  );
}

// Separate chunk: react-hook-form, zod and the resolver load only with the form.
const ContactForm = dynamic(
  () => import("@/components/forms/contact-form").then((m) => m.ContactForm),
  { ssr: false, loading: () => <FormSkeleton /> },
);

type LazyContactFormProps = {
  idPrefix?: string;
  defaultService?: string;
  defaultMessage?: string;
  className?: string;
};

/**
 * Loads the contact form's code when it comes within ~600px of the viewport.
 * The form needs JavaScript to work anyway, so nothing is lost for no-JS users.
 */
export function LazyContactForm({
  idPrefix,
  defaultService,
  defaultMessage,
  className,
}: LazyContactFormProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setShow(true);
          io.disconnect();
        }
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="min-w-0">
      {show ? (
        <ContactForm
          idPrefix={idPrefix}
          defaultService={defaultService}
          defaultMessage={defaultMessage}
          className={className}
        />
      ) : (
        <FormSkeleton className={className} />
      )}
    </div>
  );
}
