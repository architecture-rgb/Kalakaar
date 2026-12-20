import { defineRouting } from "next-intl/routing";

// English-only site. `/en` stays the canonical prefix (localePrefix
// "always"); retired /hi and /hi-Deva URLs redirect in next.config.ts.
export const routing = defineRouting({
  locales: ["en"],
  defaultLocale: "en",
  localePrefix: "always",
  alternateLinks: false,
});

export type Locale = (typeof routing.locales)[number];
