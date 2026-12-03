import Link from "next/link";
import { ArrowRight, Briefcase, CalendarDays, Clock, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/insights";
import { cn } from "@/lib/utils";
import { cardInteractive, cardSurface, moreArrow, moreLink, stretchedLink } from "./card-styles";

type JobCardProps = {
  title: string;
  href: string;
  department: string;
  location: string;
  type: string;
  experience: string;
  postedAt: string;
  labels: { posted: string; view: string };
  className?: string;
};

/** Open role card: department, location, type, experience and posted date. */
export function JobCard({
  title,
  href,
  department,
  location,
  type,
  experience,
  postedAt,
  labels,
  className,
}: JobCardProps) {
  const meta = "flex items-center gap-2 text-sm text-slate-600";
  return (
    <article
      data-tone="light"
      className={cn(cardSurface, cardInteractive, "gap-4 p-6 sm:p-7", className)}
    >
      <Badge>{department}</Badge>
      <h3 className="text-h3">
        <Link href={href} data-stretched className={cn(stretchedLink, "hover:text-brand-600")}>
          {title}
        </Link>
      </h3>
      <ul className="grid gap-2 sm:grid-cols-2">
        <li className={meta}>
          <MapPin aria-hidden className="size-4 shrink-0 text-brand-600" />
          {location}
        </li>
        <li className={meta}>
          <Briefcase aria-hidden className="size-4 shrink-0 text-brand-600" />
          {type}
        </li>
        <li className={meta}>
          <Clock aria-hidden className="size-4 shrink-0 text-brand-600" />
          {experience}
        </li>
        <li className={meta}>
          <CalendarDays aria-hidden className="size-4 shrink-0 text-brand-600" />
          {labels.posted} <time dateTime={postedAt}>{formatDate(postedAt)}</time>
        </li>
      </ul>
      <span aria-hidden className={moreLink}>
        {labels.view} <ArrowRight className={moreArrow} />
      </span>
    </article>
  );
}
