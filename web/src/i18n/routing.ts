import { defineRouting } from "next-intl/routing";

// English-only site. The default locale is served without a URL prefix
// (localePrefix "as-needed"); retired /en, /hi and /hi-Deva URLs
// redirect in src/proxy.ts. Adding a second locale later gives it a
// /<locale> prefix automatically.
export const routing = defineRouting({
  locales: ["en"],
  defaultLocale: "en",
  localePrefix: "as-needed",
  alternateLinks: false,
});

export type Locale = (typeof routing.locales)[number];
