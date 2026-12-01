import { Quote } from "lucide-react";
import { cn } from "@/lib/utils";

type TestimonialCardProps = {
  quote: string;
  name: string;
  role: string;
  company?: string;
  className?: string;
};

export function TestimonialCard({ quote, name, role, company, className }: TestimonialCardProps) {
  return (
    <figure
      data-tone="light"
      className={cn(
        "flex h-full flex-col gap-6 rounded-card border bg-white p-6 shadow-card sm:p-8",
        className,
      )}
    >
      <Quote aria-hidden className="size-8 text-brand-600" strokeWidth={1.5} />
      <blockquote className="flex-1 text-lead text-navy-700">
        <p>{quote}</p>
      </blockquote>
      <figcaption className="border-t pt-4">
        <p className="font-semibold text-navy-700">{name}</p>
        <p className="text-sm text-slate-600">
          {role}
          {company && `, ${company}`}
        </p>
      </figcaption>
    </figure>
  );
}
