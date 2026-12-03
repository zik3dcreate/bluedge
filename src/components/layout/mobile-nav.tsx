"use client";

import Link from "next/link";
import { ChevronDown, Menu, Phone, X } from "lucide-react";
import { Accordion as AccordionPrimitive, Dialog } from "radix-ui";
import { Logo } from "@/components/layout/logo";
import { WhatsAppIcon } from "@/components/ui/brand-icons";
import { Button } from "@/components/ui/button";
import { siteConfig, whatsappHref } from "@/config/site";
import { mainNav, navServices, serviceHref, servicesNav } from "@/content/navigation";
import { uiCopy } from "@/content/ui";
import { cn } from "@/lib/utils";

/** `whatsapp` is the number (digits) or null when WhatsApp is turned off. */
export type QuickContact = { tel: string; whatsapp: string | null; phoneDisplay: string };

type MobileNavProps = {
  quickContact: QuickContact;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pathname: string;
};

const isActive = (pathname: string, href: string) =>
  pathname === href || pathname.startsWith(`${href}/`);

const rowLink =
  "flex min-h-12 w-full items-center justify-between gap-3 rounded-input px-3 text-lead font-semibold text-navy-700 transition-colors hover:bg-ice-50 focus-visible:outline-2 focus-visible:outline-brand-500 data-[active=true]:text-brand-600";

const iconBtn =
  "inline-flex size-12 items-center justify-center rounded-button transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500";

const quickLink =
  "flex min-h-12 items-center justify-center gap-2 rounded-button border border-input px-3 text-sm font-semibold text-navy-700 hover:border-navy-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500";

/**
 * Mobile/tablet navigation (< 1024px): full-height slide-in drawer.
 * Radix Dialog provides focus trap, body scroll lock, Escape to close and
 * focus return. Closes on route change (parent) and on any link click.
 */
export function MobileNav({ open, onOpenChange, pathname, quickContact }: MobileNavProps) {
  const close = () => onOpenChange(false);
  const servicesActive = isActive(pathname, servicesNav.href);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Trigger
        aria-label={uiCopy.openMenu}
        className={cn(
          iconBtn,
          "text-navy-700 hover:bg-ice-50 lg:hidden on-dark:text-white on-dark:hover:bg-white/10 on-dark:focus-visible:outline-white",
        )}
      >
        <Menu aria-hidden className="size-6" />
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-900/60 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none lg:hidden" />
        <Dialog.Content
          data-tone="light"
          aria-describedby={undefined}
          className="fixed inset-y-0 right-0 z-50 flex h-dvh w-full max-w-md flex-col bg-white shadow-card duration-300 data-[state=closed]:animate-out data-[state=closed]:slide-out-to-right data-[state=open]:animate-in data-[state=open]:slide-in-from-right motion-reduce:animate-none lg:hidden"
        >
          <Dialog.Title className="sr-only">{uiCopy.mobileNav}</Dialog.Title>

          {/* Top bar */}
          <div className="flex h-(--header-h) shrink-0 items-center justify-between border-b px-(--gutter)">
            <Logo variant="color" onClick={close} />
            <Dialog.Close
              aria-label={uiCopy.closeMenu}
              className={cn(iconBtn, "text-navy-700 hover:bg-ice-50")}
            >
              <X aria-hidden className="size-6" />
            </Dialog.Close>
          </div>

          {/* Scrollable links */}
          <nav
            aria-label={uiCopy.mainNav}
            className="flex-1 overflow-y-auto overscroll-contain px-(--gutter) py-4"
          >
            <ul className="flex flex-col gap-1">
              <li>
                <AccordionPrimitive.Root
                  type="single"
                  collapsible
                  defaultValue={servicesActive ? "services" : undefined}
                >
                  <AccordionPrimitive.Item value="services">
                    <AccordionPrimitive.Header asChild>
                      <div>
                        <AccordionPrimitive.Trigger
                          data-active={servicesActive}
                          className={cn(rowLink, "group/acc")}
                        >
                          {servicesNav.label}
                          <ChevronDown
                            aria-hidden
                            className="size-5 transition-transform group-data-[state=open]/acc:rotate-180 motion-reduce:transition-none"
                          />
                        </AccordionPrimitive.Trigger>
                      </div>
                    </AccordionPrimitive.Header>
                    <AccordionPrimitive.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down motion-reduce:animate-none">
                      <ul className="mt-1 mb-2 ml-3 flex flex-col gap-0.5 border-l-2 border-ice-50 pl-2">
                        {navServices.map(({ slug, name, icon: Icon }) => {
                          const href = serviceHref(slug);
                          return (
                            <li key={slug}>
                              <Link
                                href={href}
                                onClick={close}
                                aria-current={pathname === href ? "page" : undefined}
                                className="flex min-h-12 items-center gap-3 rounded-input px-3 font-medium text-navy-700 hover:bg-ice-50 focus-visible:outline-2 focus-visible:outline-brand-500 aria-[current=page]:text-brand-600"
                              >
                                <Icon
                                  aria-hidden
                                  className="size-5 shrink-0 text-brand-600"
                                  strokeWidth={1.75}
                                />
                                {name}
                              </Link>
                            </li>
                          );
                        })}
                        <li>
                          <Link
                            href={servicesNav.href}
                            onClick={close}
                            className="flex min-h-12 items-center rounded-input px-3 font-semibold text-brand-600 hover:bg-ice-50 focus-visible:outline-2 focus-visible:outline-brand-500"
                          >
                            {servicesNav.allLabel}
                          </Link>
                        </li>
                      </ul>
                    </AccordionPrimitive.Content>
                  </AccordionPrimitive.Item>
                </AccordionPrimitive.Root>
              </li>
              {mainNav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={close}
                    data-active={isActive(pathname, item.href)}
                    aria-current={pathname === item.href ? "page" : undefined}
                    className={rowLink}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>

            {/* Quick contact links (from Site settings via SiteHeader) */}
            <div
              data-track-location="mobile_menu"
              className={cn(
                "mt-6 grid gap-3 border-t pt-6",
                quickContact.whatsapp ? "grid-cols-2" : "grid-cols-1",
              )}
            >
              <a href={quickContact.tel} className={quickLink}>
                <Phone aria-hidden className="size-4 text-brand-600" />
                {uiCopy.call}
                <span className="sr-only">: {quickContact.phoneDisplay}</span>
              </a>
              {quickContact.whatsapp && (
                <a
                  href={whatsappHref(
                    quickContact.whatsapp,
                    uiCopy.whatsappMessage(new URL(pathname || "/", siteConfig.url).toString()),
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={quickLink}
                >
                  <WhatsAppIcon className="size-4 text-brand-600" />
                  {uiCopy.whatsapp}
                </a>
              )}
            </div>
          </nav>

          {/* Pinned CTA */}
          <div className="shrink-0 border-t px-(--gutter) py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <Button href={siteConfig.primaryCta.href} size="lg" fullWidth arrow onClick={close}>
              {siteConfig.primaryCta.label}
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
