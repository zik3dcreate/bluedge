"use client";

import { CircleCheck } from "lucide-react";
import { useId, useRef, useState } from "react";
import { Honeypot } from "@/components/forms/form-status";
import { Button } from "@/components/ui/button";
import { inputClass } from "@/components/forms/field";
import { track } from "@/lib/analytics";
import { getAttribution } from "@/lib/attribution";
import { subscribeNewsletter } from "@/lib/forms/actions";
import { cn } from "@/lib/utils";

type NewsletterFormProps = {
  copy: {
    label: string;
    placeholder: string;
    submit: string;
    submitting: string;
    error: string;
    success: string;
    rateLimited: string;
    serverError: string;
    emailError: string;
  };
  className?: string;
};

/** Lightweight email check (avoids shipping zod on content pages). The server re-validates with zod. */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Newsletter sign-up (double opt-in): the subscribeNewsletter action saves an
 * unconfirmed subscriber and emails a confirmation link. Honeypot + rate limit;
 * no Turnstile, since nothing is sent to anyone but the address's owner.
 */
export function NewsletterForm({ copy, className }: NewsletterFormProps) {
  const id = useId();
  const honeypot = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string>();
  const [done, setDone] = useState(false);
  const [pending, setPending] = useState(false);

  return (
    <form
      noValidate
      method="post"
      onSubmit={async (e) => {
        e.preventDefault();
        const email = String(new FormData(e.currentTarget).get("email") ?? "").trim();
        if (!EMAIL.test(email)) {
          setError(copy.error);
          setDone(false);
          return;
        }
        setError(undefined);
        setPending(true);
        try {
          const result = await subscribeNewsletter({
            email,
            meta: { website: honeypot.current?.value ?? "", attribution: getAttribution() },
          });
          if (result.ok) {
            setDone(true);
            track("form_submit", { form_type: "newsletter" });
          } else
            setError(
              result.code === "validation"
                ? copy.error
                : result.code === "rate_limited"
                  ? copy.rateLimited
                  : result.code === "email"
                    ? copy.emailError
                    : copy.serverError,
            );
        } catch {
          setError(copy.serverError);
        } finally {
          setPending(false);
        }
      }}
      className={cn("relative flex flex-col gap-3", className)}
    >
      <Honeypot ref={honeypot} id={`${id}-website`} />
      {done ? null : (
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
            className={cn(inputClass, "h-12 sm:flex-1")}
          />
          <Button type="submit" size="md" disabled={pending} className="h-12 shrink-0">
            {pending ? copy.submitting : copy.submit}
          </Button>
        </div>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-sm font-medium text-white">
          {error}
        </p>
      )}
      <div role="status" aria-live="polite">
        {done && (
          <p className="flex items-start gap-2 text-ice-50">
            <CircleCheck aria-hidden className="mt-1 size-4 shrink-0 text-accent-400" />
            {copy.success}
          </p>
        )}
      </div>
    </form>
  );
}
