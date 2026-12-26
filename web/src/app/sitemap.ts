import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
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

/**
 * Last substantive content/structure change per route, derived from git
 * history of the files that render each page (page + section components
 * + content/message files). Metadata-only commits are excluded. These
 * are real dates, not build dates — update when a route's content
 * genuinely changes. Routes sharing a path prefix share a date.
 */
const LAST_MODIFIED: Record<string, string> = {
  "": "2026-12-21", // homepage restructure (b9934c4)
  "/projects": "2026-12-20", // project index + case-study content (d2116dd)
  "/studio": "2026-12-21", // studio address/Phase 1 content updates
  "/services": "2026-12-18", // services content (0297a96)
  "/consultation": "2026-12-21", // studio block/address updates
  "/contact": "2026-12-21", // location section rebuild (Phase 1)
};
const PROJECTS_LAST_MODIFIED = "2026-12-20";

function lastModifiedFor(path: string): string {
  if (path.startsWith("/projects/")) return PROJECTS_LAST_MODIFIED;
  return LAST_MODIFIED[path] ?? PROJECTS_LAST_MODIFIED;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  // The default locale is served without a URL prefix (localePrefix
  // "as-needed"); only non-default locales get a /<locale> segment.
  const urlFor = (locale: string, path: string) =>
    locale === routing.defaultLocale
      ? `${base}${path}`
      : `${base}/${locale}${path}`;
  return routing.locales.flatMap((locale) =>
    PATHS.map((path) => ({
      url: urlFor(locale, path),
      lastModified: lastModifiedFor(path),
      alternates: {
        languages: {
          ...Object.fromEntries(
            routing.locales.map((l) => [l, urlFor(l, path)]),
          ),
          // Parity with localeAlternates(): every sitemap entry also
          // advertises the x-default URL.
          "x-default": urlFor(routing.defaultLocale, path),
        },
      },
    })),
  );
}
