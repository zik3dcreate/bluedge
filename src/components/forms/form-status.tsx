import { CircleAlert, CircleCheck } from "lucide-react";
import type { ReactNode, Ref } from "react";
import { formStatusCopy, type FormStatusCode } from "@/content/forms";
import { cn } from "@/lib/utils";

/**
 * Hidden honeypot input. People never see or reach it (off-screen, no tab
 * stop, hidden from assistive tech); bots that fill every field give themselves away.
 */
export function Honeypot({ ref, id }: { ref: Ref<HTMLInputElement>; id: string }) {
  return (
    <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label htmlFor={id}>{formStatusCopy.honeypotLabel}</label>
      <input ref={ref} id={id} name="website" type="text" tabIndex={-1} autoComplete="off" />
    </div>
  );
}

/** Error banner (role="alert" so screen readers announce it straight away). */
export function FormError({ code, className }: { code: FormStatusCode; className?: string }) {
  return (
    <div
      role="alert"
      className={cn(
        "mt-5 flex gap-3 rounded-input border border-destructive/40 bg-white p-4 text-sm text-navy-700",
        className,
      )}
    >
      <CircleAlert aria-hidden className="mt-0.5 size-5 shrink-0 text-destructive" />
      <p>
        <strong className="font-semibold">{formStatusCopy.errorTitle}: </strong>
        {formStatusCopy.errors[code]}
      </p>
    </div>
  );
}

/** Success panel shown in place of the form. Focus moves to its heading. */
export function FormSuccess({
  id,
  title,
  children,
  action,
}: {
  id: string;
  title: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div role="status" className="flex flex-col items-start gap-4 rounded-input bg-ice-50 p-6">
      <CircleCheck aria-hidden className="size-8 text-brand-600" />
      <h4
        id={id}
        tabIndex={-1}
        ref={(el) => el?.focus()}
        className="text-h3 outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-500"
      >
        {title}
      </h4>
      <div className="text-slate-600">{children}</div>
      {action}
    </div>
  );
}
