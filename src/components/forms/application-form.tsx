"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FileText, Send, Upload } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Field, TextArea, TextInput, fieldAria } from "@/components/forms/field";
import { FormError, FormSuccess, Honeypot } from "@/components/forms/form-status";
import { Turnstile, turnstileConfigured, type TurnstileHandle } from "@/components/forms/turnstile";
import { Button } from "@/components/ui/button";
import { applicationFormContent as c } from "@/content/careers-page";
import type { FormStatusCode } from "@/content/forms";
import { track } from "@/lib/analytics";
import { getAttribution } from "@/lib/attribution";
import { requestCvUpload, submitApplication } from "@/lib/forms/actions";
import { CV_MIME_BY_EXT, cvExtension } from "@/lib/forms/cv";
import type { FormResult } from "@/lib/forms/result";
import {
  applicationSchema,
  CV_EXTENSIONS,
  CV_MIME_TYPES,
  type ApplicationInput,
  type ApplicationValues,
} from "@/lib/validation/application";
import { cn } from "@/lib/utils";

type ApplicationFormProps = {
  /** Job slug, or "general" for a general application. The server looks up the title. */
  jobSlug: string;
  title: string;
  lead?: string;
  idPrefix?: string;
  className?: string;
};

const formatSize = (bytes: number) =>
  bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.ceil(bytes / 1024)} KB`;

/**
 * Job application form with CV upload (PDF/DOCX, max 5 MB), validated in the
 * browser by the shared zod schema and again on the server (including the
 * file's real content). With S3 storage the CV goes straight to the bucket
 * through a presigned URL; with local storage it is sent with the form.
 */
export function ApplicationForm({
  jobSlug,
  title,
  lead,
  idPrefix = "apply",
  className,
}: ApplicationFormProps) {
  const [status, setStatus] = useState<"idle" | "success" | FormStatusCode>("idle");
  const [uploading, setUploading] = useState(false);
  const turnstile = useRef<TurnstileHandle>(null);
  const honeypot = useRef<HTMLInputElement>(null);
  const {
    register,
    handleSubmit,
    watch,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ApplicationInput, unknown, ApplicationValues>({
    resolver: zodResolver(applicationSchema),
    defaultValues: { jobSlug, name: "", email: "", phone: "", linkedin: "", message: "" },
    mode: "onTouched",
  });

  const id = (name: string) => `${idPrefix}-${name}`;
  const f = c.fields;
  const cvList = watch("cv") as FileList | undefined;
  const cvFile = cvList && cvList.length ? cvList[0] : undefined;

  const showErrors = (result: Exclude<FormResult, { ok: true }>) => {
    Object.entries(result.fieldErrors ?? {}).forEach(([name, message], i) =>
      setError(name as keyof ApplicationInput, { message }, { shouldFocus: i === 0 }),
    );
    setStatus(result.code);
  };

  const onSubmit = async ({ cv, ...fields }: ApplicationValues) => {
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
      const ext = cvExtension(cv.name);
      const contentType = ext ? CV_MIME_BY_EXT[ext] : cv.type;
      const upload = await requestCvUpload({ fileName: cv.name, size: cv.size, contentType });
      if (!upload.ok) return showErrors(upload);

      const data = new FormData();
      data.set("fields", JSON.stringify(fields));
      data.set(
        "meta",
        JSON.stringify({
          turnstileToken,
          website: honeypot.current?.value ?? "",
          attribution: getAttribution(),
        }),
      );
      if (upload.mode === "presigned") {
        setUploading(true);
        const put = await fetch(upload.url, {
          method: "PUT",
          body: cv,
          headers: { "content-type": contentType },
        }).finally(() => setUploading(false));
        if (!put.ok) return setStatus("upload");
        data.set("cvKey", upload.key);
        data.set("cvFileName", cv.name);
      } else {
        data.set("cv", cv);
      }

      const result = await submitApplication(data);
      if (!result.ok) return showErrors(result);
      reset();
      setStatus("success");
      track("form_submit", { form_type: "application", job: fields.jobSlug });
    } catch {
      setStatus("network");
    } finally {
      turnstile.current?.reset();
    }
  };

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
      <h3 id={id("title")} className="text-h3">
        {title}
      </h3>
      {lead && <p className="mt-2 text-slate-600">{lead}</p>}
      <input type="hidden" {...register("jobSlug")} />
      <Honeypot ref={honeypot} id={id("website")} />

      {status === "success" ? (
        <div className="mt-6">
          <FormSuccess id={id("success")} title={c.success.title}>
            <p>{c.success.body}</p>
          </FormSuccess>
        </div>
      ) : (
        <>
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
                  {cvFile
                    ? `${c.selected} ${cvFile.name} (${formatSize(cvFile.size)})`
                    : f.cv.label}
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
                  aria-describedby={
                    errors.cv ? `${id("cv")}-error ${id("cv-hint")}` : id("cv-hint")
                  }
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
            <Turnstile ref={turnstile} action="application" />
          </div>
          {status !== "idle" && <FormError code={status} />}

          <Button type="submit" size="lg" disabled={isSubmitting} className="mt-6 w-full sm:w-auto">
            <Send aria-hidden className="size-4" />
            {uploading ? c.uploading : isSubmitting ? c.submitting : c.submit}
          </Button>
        </>
      )}
    </form>
  );
}
