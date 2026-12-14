import "@mantine/core/styles.css";
import "@mantine/notifications/styles.css";
import "@xyflow/react/dist/style.css";
import React from "react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Barlow_Semi_Condensed } from "next/font/google";

import { ColorSchemeScript, mantineHtmlProps } from "@mantine/core";
import { ModalsProvider } from "@mantine/modals";
import { Notifications } from "@mantine/notifications";
import { ViewTransitions } from "next-view-transitions";
import SafeViewTransitions from "@/components/ui/SafeViewTransitions";
import { CookieNotice } from "@/edition/chrome";
import { AppMantineProvider } from "@/components/ui/layout/AppMantineProvider";
import { BRAND_SCHEME_SCRIPT } from "@/components/ui/layout/brandSurface";
import { ThemeProvider } from "@/contexts/ThemeContext";
import generateRootCss from '@/lib/theme/generateRootCss';
import { accentScript } from '@tauto/ui/theme';
import { config } from "@/config/app.config";
import { getApiConfig } from "@/lib/api/root-config";
import { isCommunity } from "@/lib/edition";
import { siteCopy, siteJsonLd } from "@/lib/site-copy";
import "@/styles/tailwind.css";
import "@mantine/charts/styles.css";
import "@mantine/dates/styles.css";

const FAVICON_LIGHT = "/assets/images/tauto-mark-light.svg";
const FAVICON_DARK = "/assets/images/tauto-mark-dark.svg";
const SOCIAL_IMAGE = "/assets/images/tauto-lockup-light.svg";

const barlowSemiCondensed = Barlow_Semi_Condensed({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-display-loaded",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const { title: SITE_TITLE, description: SITE_DESCRIPTION } = siteCopy(isCommunity(await getApiConfig()));
  return {
    metadataBase: new URL(config.app.url),
    title: {
      default: SITE_TITLE,
      template: "%s · Tauto",
    },
    description: SITE_DESCRIPTION,
    icons: {
      icon: [
        { url: FAVICON_LIGHT, media: "(prefers-color-scheme: light)" },
        { url: FAVICON_DARK, media: "(prefers-color-scheme: dark)" },
      ],
    },
    openGraph: {
      title: SITE_TITLE,
      description: SITE_DESCRIPTION,
      url: "/",
      siteName: "Tauto",
      type: "website",
      images: [SOCIAL_IMAGE],
    },
    twitter: {
      card: "summary",
      title: SITE_TITLE,
      description: SITE_DESCRIPTION,
      images: [SOCIAL_IMAGE],
    },
  };
}

export default async function RootLayout({
  children,
  modal
}: {
  children: React.ReactNode;
  modal: React.ReactNode;
}) {
  // Set by proxy.ts with the CSP: inline scripts run only with this nonce.
  const nonce = (await headers()).get('x-nonce') ?? undefined;
  const community = isCommunity(await getApiConfig());
  const jsonLd = siteJsonLd(community, config.app.url, SOCIAL_IMAGE);
  return (
    <ViewTransitions>
      <html lang="en" data-scroll-behavior="smooth" {...mantineHtmlProps} className={`${GeistSans.variable} ${GeistMono.variable} ${barlowSemiCondensed.variable}`}>
        <head>
          <ColorSchemeScript nonce={nonce} defaultColorScheme="light" />
          <style id="tauto-colors" nonce={nonce} dangerouslySetInnerHTML={{ __html: generateRootCss() }} />
          {/* The user's accent theme (cookie) as data-accent, before first paint */}
          <script nonce={nonce} dangerouslySetInnerHTML={{ __html: accentScript() }} />
          {/* Brand pages (landing, sign-in): dark + default triplet, before first paint */}
          <script nonce={nonce} dangerouslySetInnerHTML={{ __html: BRAND_SCHEME_SCRIPT }} />
          <meta
            name="viewport"
            content="minimum-scale=1, initial-scale=1, width=device-width"
          />
          {jsonLd && (
            <script
              type="application/ld+json"
              nonce={nonce}
              dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
            />
          )}
        </head>
        <body style={{ backgroundColor: 'var(--bg-page)', color: 'var(--text-primary)' }}>
          {/* Skip to main content link */}
          <a
            href="#main-content"
            className="absolute left-0 top-0 -translate-y-full bg-black text-white px-4 py-2 text-sm font-semibold focus:translate-y-0 focus:z-50"
          >
            Skip to main content
          </a>
          <SafeViewTransitions />
          <AppMantineProvider>
            <ThemeProvider defaultColorScheme="light">
              <Notifications position="bottom-right" autoClose={4000} zIndex={1000} pauseResetOnHover="notification" />
              <ModalsProvider>
                <div id="main-content">
                  {children}
                  {modal}
                </div>
                {!community && <CookieNotice />}
              </ModalsProvider>
            </ThemeProvider>
          </AppMantineProvider>
        </body>
      </html>
    </ViewTransitions>
  );
}
