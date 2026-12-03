import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { LazyConsentManager } from "@/components/consent/lazy-consent-manager";
import { DraftModeBanner } from "@/components/layout/draft-mode-banner";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { UtmCapture } from "@/components/layout/utm-capture";
import { WhatsAppButton } from "@/components/layout/whatsapp-button";
import { colors } from "@/config/tokens";
import { integrations } from "@/config/integrations";
import { siteConfig } from "@/config/site";
import { uiCopy } from "@/content/ui";
import { getSiteSettings } from "@/lib/content";
import { OG_IMAGE_SIZE, ogImagePath } from "@/lib/seo";
import "./globals.css";

// Body / UI font → --font-inter → Tailwind `font-sans`
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

// Headings font → --font-jakarta → Tailwind `font-heading`
const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["700", "800"],
  display: "swap",
});

/** Default metadata; pages override title/description (SEO pass in prompt 18). */
export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} | ${siteConfig.brandLine}`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  authors: [{ name: siteConfig.name, url: siteConfig.url }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  formatDetection: { telephone: false, email: false, address: false },
  // Defaults for pages without their own (noindex utility pages). Indexable
  // pages set all of this via pageMetadata() in src/lib/seo.ts, because Next
  // replaces rather than merges these objects.
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title: `${siteConfig.name} | ${siteConfig.brandLine}`,
    description: siteConfig.description,
    url: "/",
    locale: "en_GB",
    images: [{ url: ogImagePath("/"), ...OG_IMAGE_SIZE, alt: siteConfig.name }],
  },
  twitter: { card: "summary_large_image", images: [ogImagePath("/")] },
  robots: { index: true, follow: true },
  alternates: { types: { "application/rss+xml": "/insights/rss.xml" } },
};

export const viewport: Viewport = {
  themeColor: colors["navy-700"],
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { contact } = await getSiteSettings();
  // The banner is only needed when something on the site actually needs consent.
  const consentNeeded =
    integrations.analytics.enabled ||
    integrations.calendly.enabled ||
    (integrations.maps.enabled && Boolean(contact.address.mapEmbedUrl));
  return (
    <html lang="en-GB" className={`${inter.variable} ${jakarta.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-button focus:bg-navy-700 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:outline-2 focus:outline-offset-2 focus:outline-accent-400"
        >
          {uiCopy.skipToContent}
        </a>
        <SiteHeader />
        <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </main>
        <SiteFooter />
        {integrations.whatsapp.enabled && <WhatsAppButton number={contact.whatsapp} />}
        <UtmCapture />
        <LazyConsentManager
          enabled={integrations.consent.enabled}
          needed={consentNeeded}
          gaId={integrations.analytics.enabled ? integrations.analytics.gaId : undefined}
        />
        <DraftModeBanner />
      </body>
    </html>
  );
}
