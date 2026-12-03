"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheck, FileText, Send, Upload } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Field, TextArea, TextInput, fieldAria } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { applicationFormContent as c } from "@/content/careers-page";
import {
  applicationSchema,
  CV_EXTENSIONS,
  CV_MIME_TYPES,
  type ApplicationInput,
  type ApplicationValues,
} from "@/lib/validation/application";
import { cn } from "@/lib/utils";

type ApplicationFormProps = {
  /** Role title (hidden field), e.g. "Network Engineer" or "General application". */
  role: string;
  title: string;
  lead?: string;
  idPrefix?: string;
  className?: string;
};

const formatSize = (bytes: number) =>
  bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.ceil(bytes / 1024)} KB`;

/**
 * Job application form with CV upload (PDF/DOCX, max 5 MB), validated in the
 * browser by the shared zod schema.
 * ⚠ Preview: nothing is sent or uploaded until prompt 15.
 */
export function ApplicationForm({
  role,
  title,
  lead,
  idPrefix = "apply",
  className,
}: ApplicationFormProps) {
  const [previewSubmitted, setPreviewSubmitted] = useState(false);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ApplicationInput, unknown, ApplicationValues>({
    resolver: zodResolver(applicationSchema),
    defaultValues: { role, name: "", email: "", phone: "", linkedin: "", message: "" },
    mode: "onTouched",
  });

  const id = (name: string) => `${idPrefix}-${name}`;
  const f = c.fields;
  const cvList = watch("cv") as FileList | undefined;
  const cvFile = cvList && cvList.length ? cvList[0] : undefined;

  const onSubmit = async () => {
    // TODO (prompt 15): upload the CV and send the application to the server action.
    setPreviewSubmitted(true);
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      aria-labelledby={id("title")}
      data-tone="light"
      className={cn("rounded-card border bg-white p-6 shadow-card sm:p-8", className)}
    >
      <h3 id={id("title")} className="text-h3">
        {title}
      </h3>
      {lead && <p className="mt-2 text-slate-600">{lead}</p>}
      <input type="hidden" {...register("role")} />

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <Field id={id("name")} label={f.name.label} error={errors.name?.message}>
          <TextInput
            {...register("name")}
            {...fieldAria(id("name"), errors.name?.message)}
            autoComplete={f.name.autoComplete}
          />
        </Field>
        <Field id={id("email")} label={f.email.label} error={errors.email?.message}>
          <TextInput
            type="email"
            inputMode="email"
            {...register("email")}
            {...fieldAria(id("email"), errors.email?.message)}
            autoComplete={f.email.autoComplete}
          />
        </Field>
        <Field id={id("phone")} label={f.phone.label} error={errors.phone?.message}>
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
          id={id("linkedin")}
          label={f.linkedin.label}
          optionalLabel={c.optional}
          error={errors.linkedin?.message}
        >
          <TextInput
            type="url"
            inputMode="url"
            {...register("linkedin")}
            {...fieldAria(id("linkedin"), errors.linkedin?.message)}
            placeholder={f.linkedin.placeholder}
          />
        </Field>

        {/* CV upload */}
        <div className="flex flex-col gap-2 sm:col-span-2">
          <span id={id("cv-label")} className="text-sm font-semibold text-navy-700">
            {f.cv.label}
          </span>
          <label
            htmlFor={id("cv")}
            className={cn(
              "flex cursor-pointer flex-col items-center gap-2 rounded-input border-2 border-dashed px-4 py-6 text-center transition-colors hover:border-brand-500 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-500",
              errors.cv ? "border-destructive" : "border-input",
            )}
          >
            {cvFile ? (
              <FileText aria-hidden className="size-6 text-brand-600" />
            ) : (
              <Upload aria-hidden className="size-6 text-brand-600" />
            )}
            <span className="text-sm font-semibold text-navy-700">
              {cvFile ? `${c.selected} ${cvFile.name} (${formatSize(cvFile.size)})` : f.cv.label}
            </span>
            <span id={id("cv-hint")} className="text-xs text-slate-600">
              {f.cv.hint}
            </span>
            <input
              id={id("cv")}
              type="file"
              accept={[...CV_EXTENSIONS, ...CV_MIME_TYPES].join(",")}
              {...register("cv")}
              aria-labelledby={id("cv-label")}
              aria-describedby={errors.cv ? `${id("cv")}-error ${id("cv-hint")}` : id("cv-hint")}
              aria-invalid={errors.cv ? true : undefined}
              className="sr-only"
            />
          </label>
          {errors.cv?.message && (
            <p id={`${id("cv")}-error`} className="text-sm font-medium text-destructive">
              {String(errors.cv.message)}
            </p>
          )}
        </div>

        <Field
          id={id("message")}
          label={f.message.label}
          optionalLabel={c.optional}
          className="sm:col-span-2"
        >
          <TextArea
            rows={4}
            {...register("message")}
            {...fieldAria(id("message"))}
            placeholder={f.message.placeholder}
          />
        </Field>

        <div className="flex flex-col gap-2 sm:col-span-2">
          <label htmlFor={id("consent")} className="flex items-start gap-3 text-sm text-slate-600">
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

      <Button type="submit" size="lg" disabled={isSubmitting} className="mt-6 w-full sm:w-auto">
        <Send aria-hidden className="size-4" />
        {isSubmitting ? c.submitting : c.submit}
      </Button>

      <div role="status" aria-live="polite">
        {previewSubmitted && (
          <p className="mt-5 flex gap-3 rounded-input bg-ice-50 p-4 text-sm text-navy-700">
            <CircleCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-brand-600" />
            {c.previewNotice}
          </p>
        )}
      </div>
    </form>
  );
}
