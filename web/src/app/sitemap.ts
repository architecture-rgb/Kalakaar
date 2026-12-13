import type { MetadataRoute } from "next";
import { localeToLanguageTag, routing } from "@/i18n/routing";
import { projects } from "@/content/projects";

const PATHS = [
  "",
  "/projects",
  "/studio",
  "/services",
  "/consultation",
  "/contact",
  ...projects.map((p) => `/projects/${p.slug}`),
];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return routing.locales.flatMap((locale) =>
    PATHS.map((path) => ({
      url: `${base}/${locale}${path}`,
      alternates: {
        languages: Object.fromEntries(
          routing.locales.map((l) => [
            localeToLanguageTag(l),
            `${base}/${l}${path}`,
          ]),
        ),
      },
    })),
  );
}
