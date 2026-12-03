"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ExternalLink, X } from "lucide-react";
import { Popover } from "radix-ui";

export type PartnerTileData = {
  slug: string;
  name: string;
  logo: string;
  website: string;
  /** Display label, e.g. "Gold Partner" or "Level to be confirmed". */
  level: string;
  levelConfirmed: boolean;
  capabilities: string[];
  /** Labels of the partner's other domains (shown as "Also in …"). */
  otherDomains: string[];
  services: { href: string; title: string }[];
};

type PartnerTileProps = {
  partner: PartnerTileData;
  copy: {
    levelLabel: string;
    capabilitiesLabel: string;
    alsoIn: string;
    panelTitle: string;
    panelEmpty: string;
    websiteLabel: string;
    close: string;
  };
};

/**
 * Partner tile: logo, level badge and certified capabilities. Clicking the
 * tile opens a small panel (Radix Popover: focus management, Escape,
 * outside click) listing the related Bluedge services.
 */
export function PartnerTile({ partner: p, copy }: PartnerTileProps) {
  return (
    <Popover.Root>
      <Popover.Trigger
        data-tone="light"
        className="group/tile flex h-full w-full flex-col items-start gap-3 rounded-card border bg-white p-4 text-left shadow-card transition-[translate,border-color] hover:-translate-y-0.5 hover:border-brand-500/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 data-[state=open]:border-brand-500 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-5"
      >
        <span className="flex h-10 w-full items-center">
          <Image
            src={p.logo}
            alt={p.name}
            width={160}
            height={40}
            unoptimized
            className="h-8 w-auto max-w-full object-contain grayscale transition-[filter] group-hover/tile:grayscale-0 group-data-[state=open]/tile:grayscale-0 md:h-10"
          />
        </span>
        <span
          className={
            p.levelConfirmed
              ? "rounded-button bg-navy-700 px-2.5 py-0.5 text-xs font-semibold text-white"
              : "rounded-button border border-dashed border-navy-700/40 px-2.5 py-0.5 text-xs font-semibold text-navy-700"
          }
        >
          <span className="sr-only">{copy.levelLabel}: </span>
          {p.level}
        </span>
        <span className="flex flex-col gap-1">
          <span className="sr-only">{copy.capabilitiesLabel}: </span>
          {p.capabilities.map((c) => (
            <span key={c} className="text-xs leading-snug text-slate-600">
              {c}
            </span>
          ))}
        </span>
        {p.otherDomains.length > 0 && (
          <span className="mt-auto text-xs text-slate-600">
            {copy.alsoIn}: {p.otherDomains.join(", ")}
          </span>
        )}
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          data-tone="light"
          side="bottom"
          align="start"
          sideOffset={8}
          collisionPadding={16}
          className="z-40 w-[min(20rem,calc(100vw-2rem))] rounded-card border bg-white p-5 shadow-card data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none"
        >
          <div className="mb-3 flex items-start justify-between gap-3">
            <p className="font-heading text-body font-bold text-navy-700">{copy.panelTitle}</p>
            <Popover.Close
              aria-label={copy.close}
              className="-mt-1 -mr-1 inline-flex size-8 shrink-0 items-center justify-center rounded-button text-navy-700 hover:bg-ice-50 focus-visible:outline-2 focus-visible:outline-brand-500"
            >
              <X aria-hidden className="size-4" />
            </Popover.Close>
          </div>
          {p.services.length ? (
            <ul className="flex flex-col gap-1">
              {p.services.map((s) => (
                <li key={s.href}>
                  <Link
                    href={s.href}
                    className="flex items-center justify-between gap-3 rounded-input px-2 py-2 text-sm font-semibold text-navy-700 hover:bg-ice-50 focus-visible:outline-2 focus-visible:outline-brand-500"
                  >
                    {s.title}
                    <ArrowRight aria-hidden className="size-4 shrink-0 text-brand-600" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-600">{copy.panelEmpty}</p>
          )}
          <a
            href={p.website}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-1.5 border-t pt-3 text-xs font-semibold text-brand-600 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            {copy.websiteLabel}
            <ExternalLink aria-hidden className="size-3.5" />
          </a>
          <Popover.Arrow className="fill-white" width={14} height={7} />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
