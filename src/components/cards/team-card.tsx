import { LinkedInIcon } from "@/components/ui/brand-icons";
import { ResponsiveImage } from "@/components/ui/responsive-image";
import type { ImageSlotId } from "@/config/images";
import { uiCopy } from "@/content/ui";
import { cn } from "@/lib/utils";
import { cardSurface } from "./card-styles";

type TeamCardProps = {
  name: string;
  role: string;
  /** Headshot slot; defaults to the placeholder silhouette. */
  image?: ImageSlotId;
  linkedin?: string;
  /** Short bio (1-3 sentences). */
  bio?: string;
  headingLevel?: "h2" | "h3";
  className?: string;
};

export function TeamCard({
  name,
  role,
  image = "team-placeholder",
  linkedin,
  bio,
  headingLevel: Heading = "h3",
  className,
}: TeamCardProps) {
  return (
    <article data-tone="light" className={cn(cardSurface, className)}>
      <ResponsiveImage slot={image} usage="card" alt={`${name}, ${role}`} />
      <div className="flex items-start justify-between gap-3 p-5">
        <div>
          <Heading className="text-h3">{name}</Heading>
          <p className="mt-1 text-sm font-semibold text-brand-600">{role}</p>
          {bio && <p className="mt-3 text-sm text-slate-600">{bio}</p>}
        </div>
        {linkedin && (
          <a
            href={linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={uiCopy.linkedinProfile(name)}
            className="flex size-10 shrink-0 items-center justify-center rounded-button bg-ice-50 text-brand-600 transition-colors hover:bg-navy-700 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            <LinkedInIcon className="size-4" />
          </a>
        )}
      </div>
    </article>
  );
}
