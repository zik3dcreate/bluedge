"use client";

import { Check, Link2 } from "lucide-react";
import { useState } from "react";
import { FacebookIcon, LinkedInIcon, WhatsAppIcon, XIcon } from "@/components/ui/brand-icons";

type ShareButtonsProps = {
  url: string;
  title: string;
  copy: {
    title: string;
    shareOn: Record<"linkedin" | "x" | "facebook" | "whatsapp", string>;
    copyLink: string;
    copied: string;
  };
};

const btn =
  "inline-flex size-11 items-center justify-center rounded-button border border-input bg-white text-navy-700 transition-colors hover:border-navy-700 hover:bg-navy-700 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500";

/** Share links (no third-party scripts) + copy-link button. */
export function ShareButtons({ url, title, copy }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const links = [
    {
      key: "linkedin",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`,
      Icon: LinkedInIcon,
    },
    { key: "x", href: `https://x.com/intent/post?url=${u}&text=${t}`, Icon: XIcon },
    {
      key: "facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
      Icon: FacebookIcon,
    },
    { key: "whatsapp", href: `https://wa.me/?text=${t}%20${u}`, Icon: WhatsAppIcon },
  ] as const;

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm font-semibold text-navy-700">{copy.title}</p>
      <ul className="flex flex-wrap gap-2">
        {links.map(({ key, href, Icon }) => (
          <li key={key}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={copy.shareOn[key]}
              className={btn}
            >
              <Icon className="size-4" />
            </a>
          </li>
        ))}
        <li>
          <button
            type="button"
            className={btn}
            aria-label={copied ? copy.copied : copy.copyLink}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(url);
                setCopied(true);
                setTimeout(() => setCopied(false), 2500);
              } catch {
                /* clipboard unavailable: ignore */
              }
            }}
          >
            {copied ? (
              <Check aria-hidden className="size-4" />
            ) : (
              <Link2 aria-hidden className="size-4" />
            )}
          </button>
        </li>
      </ul>
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? copy.copied : ""}
      </span>
    </div>
  );
}
