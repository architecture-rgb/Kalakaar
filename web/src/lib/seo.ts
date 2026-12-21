import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { routing, type Locale } from "@/i18n/routing";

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
