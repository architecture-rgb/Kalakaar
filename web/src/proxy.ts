import { NextResponse, type NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

const handleIntl = createMiddleware(routing);

// Retired locales: /hi and /hi-Deva URLs map to their /en equivalents.
// These must run before the next-intl middleware — it would otherwise
// treat the legacy segment as a path and prefix /en onto it
// (/hi → /en/hi → 404). Under the Netlify/OpenNext runtime the proxy
// runs before next.config redirects, so this is the single mechanism.
const LEGACY_LOCALE_REDIRECTS = [
  { prefix: "/hi-Deva", destination: "/en" },
  { prefix: "/hi", destination: "/en" },
] as const;

// Legacy WordPress query URLs indexed by Google (?author=, ?cat=,
// ?page_id=, ?p=). On the root or locale homepage they 308 to the clean
// /en homepage with the entire query string removed — including when
// combined with other params. Scoped to those paths only; arbitrary
// params elsewhere (e.g. UTM on /en/studio) are untouched.
const LEGACY_WP_QUERY_PARAMS = ["author", "cat", "page_id", "p"] as const;

function isLegacyWpHomepage(url: URL) {
  const path = url.pathname.replace(/\/+$/, "") || "/";
  if (path !== "/" && path !== "/en") return false;
  return LEGACY_WP_QUERY_PARAMS.some((param) =>
    url.searchParams.has(param),
  );
}

export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (isLegacyWpHomepage(request.nextUrl)) {
    // Canonical www HTTPS origin when configured; falls back to the
    // request origin (e.g. localhost dev) otherwise.
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
    const url = siteUrl
      ? new URL("/en", siteUrl)
      : request.nextUrl.clone();
    if (!siteUrl) {
      url.pathname = "/en";
      url.search = "";
    }
    return NextResponse.redirect(url, 308);
  }

  for (const { prefix, destination } of LEGACY_LOCALE_REDIRECTS) {
    if (pathname === prefix || pathname.startsWith(`${prefix}/`)) {
      // Keep the remaining path segments; drop trailing slashes so
      // /hi/projects/ lands on /en/projects, not /en/projects/.
      const rest = pathname.slice(prefix.length).replace(/\/+$/, "");
      const url = request.nextUrl.clone();
      url.pathname = `${destination}${rest}`;
      // 308 (permanent) — clone() preserves the query string.
      return NextResponse.redirect(url, 308);
    }
  }

  return handleIntl(request);
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
