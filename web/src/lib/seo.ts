import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { routing, type Locale } from "@/i18n/routing";

// Shared social card. Next.js merges segment metadata shallowly — a page
// that sets `openGraph` replaces the layout's whole object — so both the
// layout and the homepage build their OG block from these helpers.
const SOCIAL_CARD_IMAGE = {
  url: "/images/og/kalakaar-social-card.png",
  width: 1200,
  height: 630,
} as const;

export function siteOpenGraph(
  name: string,
  imageAlt: string,
  url?: string,
): Metadata["openGraph"] {
  return {
    siteName: name,
    type: "website",
    locale: "en_IN",
    url,
    images: [{ ...SOCIAL_CARD_IMAGE, alt: imageAlt }],
  };
}

export function siteTwitter(imageAlt: string): Metadata["twitter"] {
  return {
    card: "summary_large_image",
    images: [{ url: SOCIAL_CARD_IMAGE.url, alt: imageAlt }],
  };
}

/**
 * Canonical URL + hreflang alternates for a locale route.
 * `path` is the locale-less route (e.g. "/services", "/projects/x").
 * English-only site: every alternate resolves to the /en URL.
 */
export function localeAlternates(
  locale: string,
  path: string,
): Metadata["alternates"] {
  const routeLocale: Locale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const languages = Object.fromEntries(
    routing.locales.map((l) => [l, `${base}/${l}${path}`]),
  );
  return {
    canonical: `${base}/${routeLocale}${path}`,
    languages: { ...languages, "x-default": `${base}/en${path}` },
  };
}
