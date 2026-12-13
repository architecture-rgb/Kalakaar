import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "hi", "hi-Deva"],
  defaultLocale: "en",
  localePrefix: "always",
  // Page metadata publishes the script-specific `hi-Latn` alternate.
  alternateLinks: false,
});

export type Locale = (typeof routing.locales)[number];

export function localeToLanguageTag(locale: Locale): string {
  return locale === "hi" ? "hi-Latn" : locale;
}
