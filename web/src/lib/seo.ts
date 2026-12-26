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
 * The default locale is served without a URL prefix (localePrefix
 * "as-needed"), so its canonical and language entries carry no locale
 * segment; non-default locales would get a /<locale> prefix. Single-
 * locale today: en and x-default both resolve to the clean canonical.
 */
export function localeAlternates(
  locale: string,
  path: string,
): Metadata["alternates"] {
  const routeLocale: Locale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const urlFor = (l: string) =>
    l === routing.defaultLocale ? `${base}${path}` : `${base}/${l}${path}`;
  return {
    canonical: urlFor(routeLocale),
    languages: {
      ...Object.fromEntries(routing.locales.map((l) => [l, urlFor(l)])),
      "x-default": urlFor(routing.defaultLocale),
    },
  };
}
