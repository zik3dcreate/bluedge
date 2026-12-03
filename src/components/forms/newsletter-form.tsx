"use client";

import { CircleCheck } from "lucide-react";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { inputClass } from "@/components/forms/field";
import { cn } from "@/lib/utils";

type NewsletterFormProps = {
  copy: {
    label: string;
    placeholder: string;
    submit: string;
    error: string;
    previewNotice: string;
  };
  className?: string;
};

/** Lightweight email check (avoids shipping zod on content pages). The server re-validates in prompt 17. */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Newsletter sign-up UI. Validates the email client-side.
 * ⚠ Preview: nothing is sent until the provider is connected (prompt 17).
 */
export function NewsletterForm({ copy, className }: NewsletterFormProps) {
  const id = useId();
  const [error, setError] = useState<string>();
  const [done, setDone] = useState(false);

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const email = new FormData(e.currentTarget).get("email");
        const ok = EMAIL.test(String(email ?? "").trim());
        setError(ok ? undefined : copy.error);
        setDone(ok);
        // TODO (prompt 17): send to the newsletter provider.
      }}
      className={cn("flex flex-col gap-3", className)}
    >
      <div className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor={id} className="sr-only">
          {copy.label}
        </label>
        <input
          id={id}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder={copy.placeholder}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cn(inputClass, "h-12 flex-1")}
        />
        <Button type="submit" size="md" className="h-12 shrink-0">
          {copy.submit}
        </Button>
      </div>
      {error && (
        <p id={`${id}-error`} className="text-sm font-medium text-white">
          {error}
        </p>
      )}
      <div role="status" aria-live="polite">
        {done && (
          <p className="flex items-start gap-2 text-sm text-ice-50">
            <CircleCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-accent-400" />
            {copy.previewNotice}
          </p>
        )}
      </div>
    </form>
  );
}
