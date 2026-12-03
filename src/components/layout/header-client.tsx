"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, ArrowRight } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/layout/logo";
import { MobileNav, type QuickContact } from "@/components/layout/mobile-nav";
import { siteConfig } from "@/config/site";
import { mainNav, navServices, serviceHref, servicesNav } from "@/content/navigation";
import { uiCopy } from "@/content/ui";
import { setMobileNavOpen } from "@/lib/ui-state";
import { cn } from "@/lib/utils";

/**
 * Routes where the header starts transparent over the first section, with
 * the tone of that section ("light" = navy text, "dark" = white text).
 * The page's first section must pad itself by --header-h.
 */
const OVERLAY_ROUTES: Record<string, "light" | "dark"> = { "/": "light" };
const SCROLL_THRESHOLD = 40;
const HOVER_CLOSE_DELAY = 150;
/** A click this soon after hover opened the menu keeps it open instead of toggling. */
const HOVER_CLICK_GRACE = 600;

type HeaderClientProps = {
  /** Featured card for the Services mega menu (rendered on the server). */
  megaMenuFeature: ReactNode;
  /** Phone/WhatsApp links for the mobile drawer (from Site settings). */
  quickContact: QuickContact;
};

const isActive = (pathname: string, href: string) =>
  pathname === href || pathname.startsWith(`${href}/`);

export function HeaderClient({ megaMenuFeature, quickContact }: HeaderClientProps) {
  const pathname = usePathname();
  const overlayTone = OVERLAY_ROUTES[pathname];
  const overlay = overlayTone !== undefined;

  const [scrolled, setScrolled] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const triggerItemRef = useRef<HTMLLIElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** When hover last opened the menu, so the click that usually follows doesn't close it. */
  const hoverOpenedAt = useRef(0);
  /**
   * Open state readable synchronously in event handlers. A mouse move and the
   * click can arrive before React re-renders, when `servicesOpen` in the
   * handler's closure is still stale.
   */
  const openRef = useRef(false);
  const panelId = useId();

  /* Scroll state (solid header after 40px) */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > SCROLL_THRESHOLD);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Close everything on route change */
  useEffect(() => {
    setServicesOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  /* Share drawer state (e.g. the floating WhatsApp button hides while open) */
  useEffect(() => {
    setMobileNavOpen(mobileOpen);
  }, [mobileOpen]);

  const closeServices = useCallback((returnFocus = false) => {
    setServicesOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  }, []);

  /* Escape + outside click while the mega menu is open */
  useEffect(() => {
    if (!servicesOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeServices(true);
    };
    const onPointer = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!triggerItemRef.current?.contains(t) && !panelRef.current?.contains(t)) closeServices();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [servicesOpen, closeServices]);

  /* Keep openRef in step with every way the menu closes (Escape, outside click, route change…) */
  useEffect(() => {
    openRef.current = servicesOpen;
  }, [servicesOpen]);

  /* Hover (mouse only; touch uses click) */
  const hoverOpen = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(closeTimer.current);
    if (!openRef.current) hoverOpenedAt.current = Date.now();
    openRef.current = true;
    setServicesOpen(true);
  };

  /*
   * Mouse users hover, then click: that click must not close the menu hover
   * just opened. A deliberate later click still closes it; keyboard and
   * touch (no hover) toggle as usual.
   */
  const onTriggerClick = () => {
    const justHovered = Date.now() - hoverOpenedAt.current < HOVER_CLICK_GRACE;
    const next = openRef.current && justHovered ? true : !openRef.current;
    openRef.current = next;
    setServicesOpen(next);
  };
  const hoverClose = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setServicesOpen(false), HOVER_CLOSE_DELAY);
  };

  /* Close when keyboard focus leaves both the trigger and the panel */
  const onBlurWithin = (e: React.FocusEvent) => {
    const next = e.relatedTarget as Node | null;
    if (next && (triggerItemRef.current?.contains(next) || panelRef.current?.contains(next)))
      return;
    setServicesOpen(false);
  };

  const focusFirstPanelLink = () =>
    requestAnimationFrame(() => panelRef.current?.querySelector<HTMLAnchorElement>("a")?.focus());

  const onTriggerKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setServicesOpen(true);
      focusFirstPanelLink();
    }
  };

  const solid = !overlay || scrolled || servicesOpen || mobileOpen;
  const servicesActive = isActive(pathname, servicesNav.href);

  const navLink = (active: boolean) =>
    cn(
      "relative inline-flex h-10 items-center gap-1 rounded-button px-3 text-sm font-semibold transition-colors xl:px-4",
      "text-navy-700 hover:text-brand-600 on-dark:text-white on-dark:hover:text-accent-400",
      "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 on-dark:focus-visible:outline-white",
      "after:absolute after:inset-x-3 after:-bottom-1 after:h-0.5 after:rounded-button after:bg-brand-500 after:transition-opacity xl:after:inset-x-4 on-dark:after:bg-accent-400",
      active ? "after:opacity-100" : "after:opacity-0",
    );

  return (
    <>
      <header
        data-tone={solid ? "light" : overlayTone}
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow] duration-300 motion-reduce:transition-none",
          solid ? "bg-white shadow-card" : "bg-transparent",
        )}
      >
        <div className="container-site flex h-(--header-h) items-center justify-between gap-4">
          <Logo />

          {/* Desktop navigation */}
          <nav aria-label={uiCopy.mainNav} className="hidden lg:block">
            <ul className="flex items-center gap-0.5 xl:gap-1">
              <li
                ref={triggerItemRef}
                onPointerEnter={hoverOpen}
                onPointerLeave={hoverClose}
                onBlur={onBlurWithin}
              >
                <button
                  ref={triggerRef}
                  type="button"
                  aria-expanded={servicesOpen}
                  aria-controls={panelId}
                  onClick={onTriggerClick}
                  onKeyDown={onTriggerKeyDown}
                  className={navLink(servicesActive)}
                >
                  {servicesNav.label}
                  <ChevronDown
                    aria-hidden
                    className={cn(
                      "size-4 transition-transform motion-reduce:transition-none",
                      servicesOpen && "rotate-180",
                    )}
                  />
                </button>
              </li>
              {mainNav.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={pathname === item.href ? "page" : undefined}
                      className={navLink(active)}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <Button
              href={siteConfig.primaryCta.href}
              size="sm"
              arrow
              className="hidden lg:inline-flex"
            >
              {siteConfig.primaryCta.label}
            </Button>
            <MobileNav
              open={mobileOpen}
              onOpenChange={setMobileOpen}
              pathname={pathname}
              quickContact={quickContact}
            />
          </div>
        </div>

        {/* Services mega menu (desktop) */}
        <div
          ref={panelRef}
          id={panelId}
          hidden={!servicesOpen}
          onPointerEnter={hoverOpen}
          onPointerLeave={hoverClose}
          onBlur={onBlurWithin}
          className="absolute inset-x-0 top-full hidden lg:block"
        >
          <div className="container-site">
            <div
              data-tone="light"
              className="grid grid-cols-[1fr_20rem] gap-8 rounded-b-card border border-t-0 bg-white p-8 shadow-card xl:grid-cols-[1fr_22rem]"
            >
              <div>
                <ul className="grid grid-cols-2 gap-x-6 gap-y-1">
                  {navServices.map(({ slug, name, description, icon: Icon }) => {
                    const href = serviceHref(slug);
                    return (
                      <li key={slug}>
                        <Link
                          href={href}
                          aria-current={pathname === href ? "page" : undefined}
                          className="group/item flex items-start gap-4 rounded-input p-3 transition-colors hover:bg-ice-50 focus-visible:bg-ice-50 focus-visible:outline-2 focus-visible:outline-brand-500 aria-[current=page]:bg-ice-50"
                        >
                          <span className="flex size-10 shrink-0 items-center justify-center rounded-input bg-ice-50 text-brand-600 transition-colors group-hover/item:bg-navy-700 group-hover/item:text-accent-400">
                            <Icon aria-hidden className="size-5" strokeWidth={1.75} />
                          </span>
                          <span>
                            <span className="block font-semibold text-navy-700">{name}</span>
                            <span className="block text-sm text-slate-600">{description}</span>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
                <Link
                  href={servicesNav.href}
                  className="mt-4 ml-3 inline-flex items-center gap-1.5 rounded-sm text-sm font-semibold text-brand-600 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
                >
                  {servicesNav.allLabel} <ArrowRight aria-hidden className="size-4" />
                </Link>
              </div>
              <div>{megaMenuFeature}</div>
            </div>
          </div>
        </div>
      </header>

      {/* Spacer so content starts below the fixed header (not on overlay routes). */}
      {!overlay && <div aria-hidden className="h-(--header-h)" />}
    </>
  );
}
