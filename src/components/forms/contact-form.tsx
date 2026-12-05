"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Send } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Field, SelectInput, TextArea, TextInput, fieldAria } from "@/components/forms/field";
import { FormError, FormSuccess, Honeypot } from "@/components/forms/form-status";
import { Turnstile, turnstileConfigured, type TurnstileHandle } from "@/components/forms/turnstile";
import { contactFormContent as c } from "@/content/contact-form";
import { formStatusCopy, type FormStatusCode } from "@/content/forms";
import { track } from "@/lib/analytics";
import { getAttribution } from "@/lib/attribution";
import { submitContact } from "@/lib/forms/actions";
import {
  contactSchema,
  type ContactInput,
  type ContactKind,
  type ContactValues,
} from "@/lib/validation/contact";
import { cn } from "@/lib/utils";

type ContactFormProps = {
  /** "enquiry" (default) or "quote" (adds product, scope, budget, timeline; company required). */
  kind?: ContactKind;
  /** Unique prefix so the form can appear twice on a page without id clashes. */
  idPrefix?: string;
  /** Pre-select a service (value from contactFormContent.serviceOptions, e.g. a service slug). */
  defaultService?: string;
  /** Pre-fill the message, e.g. "I'd like a quote for …". */
  defaultMessage?: string;
  /** Override the form heading (e.g. hide it when a tab already labels the form). */
  title?: string;
  /** Heading level of the form title: h3 inside a section (default), h2 when it follows the page H1. */
  headingLevel?: "h2" | "h3";
  className?: string;
};

/**
 * Contact / quote form. Validates in the browser with the shared zod schema,
 * then calls the submitContact server action (Turnstile, rate limit, honeypot,
 * database, emails). On error the typed values stay in place and server field
 * errors show inline; on success a confirmation replaces the form.
 */
export function ContactForm({
  kind = "enquiry",
  idPrefix = "contact",
  defaultService = "",
  defaultMessage = "",
  title,
  headingLevel: Heading = "h3",
  className,
}: ContactFormProps) {
  const isQuote = kind === "quote";
  const [status, setStatus] = useState<"idle" | "success" | FormStatusCode>("idle");
  const turnstile = useRef<TurnstileHandle>(null);
  const honeypot = useRef<HTMLInputElement>(null);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ContactInput, unknown, ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      kind,
      name: "",
      email: "",
      phone: "",
      company: "",
      service: c.serviceOptions.some((o) => o.value === defaultService) ? defaultService : "",
      message: defaultMessage,
      product: "",
      scope: "",
      budget: "",
      timeline: "",
    },
    mode: "onTouched",
  });

  const id = (name: string) => `${idPrefix}-${name}`;
  const f = c.fields;
  const message = isQuote ? f.quoteMessage : f.message;

  const onSubmit = async (values: ContactValues) => {
    setStatus("idle");
    if (!turnstileConfigured) {
      setStatus("captchaUnavailable");
      return;
    }
    const turnstileToken = await turnstile.current?.getToken();
    if (!turnstileToken) {
      setStatus("captchaPending");
      return;
    }
    try {
      const result = await submitContact({
        values,
        meta: {
          turnstileToken,
          website: honeypot.current?.value ?? "",
          attribution: getAttribution(),
        },
      });
      if (result.ok) {
        reset();
        setStatus("success");
        track("form_submit", { form_type: kind, location: idPrefix });
        return;
      }
      Object.entries(result.fieldErrors ?? {}).forEach(([name, message], i) =>
        setError(name as keyof ContactInput, { message }, { shouldFocus: i === 0 }),
      );
      setStatus(result.code);
    } catch {
      setStatus("network");
    } finally {
      turnstile.current?.reset();
    }
  };

  const success = isQuote ? c.quoteSuccess : c.success;

  return (
    <form
      noValidate
      // POST so a submit before hydration never puts personal data in the URL.
      method="post"
      onSubmit={handleSubmit(onSubmit)}
      aria-labelledby={id("title")}
      data-tone="light"
      className={cn("relative rounded-card border bg-white p-6 shadow-card sm:p-8", className)}
    >
      <Heading id={id("title")} className="mb-6 text-h3">
        {title ?? (isQuote ? c.quoteTitle : c.title)}
      </Heading>
      <input type="hidden" {...register("kind")} />
      <Honeypot ref={honeypot} id={id("website")} />

      {status === "success" ? (
        <FormSuccess
          id={id("success")}
          title={success.title}
          action={
            <Button type="button" variant="secondary" onClick={() => setStatus("idle")}>
              {formStatusCopy.sendAnother}
            </Button>
          }
        >
          <p>{success.body}</p>
        </FormSuccess>
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id={id("name")} label={f.name.label} error={errors.name?.message}>
              <TextInput
                {...register("name")}
                {...fieldAria(id("name"), errors.name?.message)}
                placeholder={f.name.placeholder}
                autoComplete={f.name.autoComplete}
              />
            </Field>
            <Field id={id("email")} label={f.email.label} error={errors.email?.message}>
              <TextInput
                type="email"
                inputMode="email"
                {...register("email")}
                {...fieldAria(id("email"), errors.email?.message)}
                placeholder={f.email.placeholder}
                autoComplete={f.email.autoComplete}
              />
            </Field>
            <Field
              id={id("phone")}
              label={f.phone.label}
              optionalLabel={c.optional}
              error={errors.phone?.message}
            >
              <TextInput
                type="tel"
                inputMode="tel"
                {...register("phone")}
                {...fieldAria(id("phone"), errors.phone?.message)}
                placeholder={f.phone.placeholder}
                autoComplete={f.phone.autoComplete}
              />
            </Field>
            <Field
              id={id("company")}
              label={f.company.label}
              optionalLabel={isQuote ? undefined : c.optional}
              error={errors.company?.message}
            >
              <TextInput
                {...register("company")}
                {...fieldAria(id("company"), errors.company?.message)}
                placeholder={f.company.placeholder}
                autoComplete={f.company.autoComplete}
              />
            </Field>
            <Field
              id={id("service")}
              label={f.service.label}
              error={errors.service?.message}
              className="sm:col-span-2"
            >
              <SelectInput
                {...register("service")}
                {...fieldAria(id("service"), errors.service?.message)}
              >
                <option value="">{f.service.placeholder}</option>
                {c.serviceOptions.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </SelectInput>
            </Field>

            {isQuote && (
              <>
                <Field
                  id={id("product")}
                  label={f.product.label}
                  error={errors.product?.message}
                  className="sm:col-span-2"
                >
                  <TextInput
                    {...register("product")}
                    {...fieldAria(id("product"), errors.product?.message)}
                    placeholder={f.product.placeholder}
                  />
                </Field>
                <Field
                  id={id("scope")}
                  label={f.scope.label}
                  optionalLabel={c.optional}
                  className="sm:col-span-2"
                >
                  <TextInput
                    {...register("scope")}
                    {...fieldAria(id("scope"))}
                    placeholder={f.scope.placeholder}
                  />
                </Field>
                <Field id={id("budget")} label={f.budget.label} error={errors.budget?.message}>
                  <SelectInput
                    {...register("budget")}
                    {...fieldAria(id("budget"), errors.budget?.message)}
                  >
                    <option value="">{f.budget.placeholder}</option>
                    {c.budgetOptions.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </SelectInput>
                </Field>
                <Field
                  id={id("timeline")}
                  label={f.timeline.label}
                  error={errors.timeline?.message}
                >
                  <SelectInput
                    {...register("timeline")}
                    {...fieldAria(id("timeline"), errors.timeline?.message)}
                  >
                    <option value="">{f.timeline.placeholder}</option>
                    {c.timelineOptions.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </SelectInput>
                </Field>
              </>
            )}

            <Field
              id={id("message")}
              label={message.label}
              error={errors.message?.message}
              className="sm:col-span-2"
            >
              <TextArea
                rows={5}
                {...register("message")}
                {...fieldAria(id("message"), errors.message?.message)}
                placeholder={message.placeholder}
              />
            </Field>

            <div className="flex flex-col gap-2 sm:col-span-2">
              <label
                htmlFor={id("consent")}
                className="flex min-h-11 items-start gap-3 py-1 text-sm text-slate-600"
              >
                <input
                  type="checkbox"
                  {...register("consent")}
                  {...fieldAria(id("consent"), errors.consent?.message)}
                  className="mt-0.5 size-5 shrink-0 rounded accent-navy-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
                />
                <span>
                  {f.consent.label}{" "}
                  <Link href="/privacy-policy" className="font-semibold text-brand-600 underline">
                    {f.consent.privacyLink}
                  </Link>
                  .
                </span>
              </label>
              {errors.consent?.message && (
                <p id={`${id("consent")}-error`} className="text-sm font-medium text-destructive">
                  {errors.consent.message}
                </p>
              )}
            </div>
          </div>

          <div className="mt-6">
            <Turnstile ref={turnstile} action={isQuote ? "quote" : "contact"} />
          </div>
          {status !== "idle" && <FormError code={status} />}

          <Button type="submit" size="lg" disabled={isSubmitting} className="mt-6 w-full sm:w-auto">
            <Send aria-hidden className="size-4" />
            {isSubmitting ? c.submitting : isQuote ? c.quoteSubmit : c.submit}
          </Button>
        </>
      )}
    </form>
  );
}
