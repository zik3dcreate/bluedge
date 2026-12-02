import { ChevronDown } from "lucide-react";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Shared input look: 48px tall, 12px radius, visible focus, error state via aria-invalid. */
export const inputClass =
  "block w-full rounded-input border border-input bg-white px-4 text-body text-navy-700 placeholder:text-slate-600/70 transition-colors hover:border-navy-700/40 focus-visible:border-brand-500 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-brand-500 aria-invalid:border-destructive aria-invalid:outline-destructive";

type FieldProps = {
  id: string;
  label: string;
  error?: string;
  optionalLabel?: string;
  children: ReactNode;
  className?: string;
};

/** Label + control + error message, wired with ids for aria-describedby. */
export function Field({ id, label, error, optionalLabel, children, className }: FieldProps) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={id} className="text-sm font-semibold text-navy-700">
        {label}
        {optionalLabel && (
          <span className="ml-1 font-normal text-slate-600">({optionalLabel})</span>
        )}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

export function fieldAria(id: string, error?: string) {
  return {
    id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : undefined,
  } as const;
}

export function TextInput(props: ComponentPropsWithoutRef<"input">) {
  return <input {...props} className={cn(inputClass, "h-12", props.className)} />;
}

export function TextArea(props: ComponentPropsWithoutRef<"textarea">) {
  return <textarea {...props} className={cn(inputClass, "min-h-32 py-3", props.className)} />;
}

export function SelectInput(props: ComponentPropsWithoutRef<"select">) {
  return (
    <div className="relative">
      <select
        {...props}
        className={cn(inputClass, "h-12 appearance-none pr-12", props.className)}
      />
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2 text-navy-700"
      />
    </div>
  );
}
