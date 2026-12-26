import { NextResponse, type NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

const handleIntl = createMiddleware(routing);

// Legacy WordPress query URLs indexed by Google (?author=, ?cat=,
// ?page_id=, ?p=). On the canonical homepage (with or without the
// retired /en prefix) they 308 to the clean homepage with the entire
// query string removed — including when combined with other params.
// Scoped to those paths only; arbitrary params elsewhere (e.g. UTM on
// /studio) are untouched.
const LEGACY_WP_QUERY_PARAMS = ["author", "cat", "page_id", "p"] as const;

function isLegacyWpHomepage(url: URL) {
  const path = url.pathname.replace(/\/+$/, "") || "/";
  if (path !== "/" && path !== "/en") return false;
  return LEGACY_WP_QUERY_PARAMS.some((param) =>
    url.searchParams.has(param),
  );
}

// Retired locale prefixes: /hi and /hi-Deva URLs map to their clean
// unprefixed equivalents. These must run before the next-intl
// middleware — it would otherwise treat the legacy segment as a path.
// Under the Netlify/OpenNext runtime the proxy runs before
// next.config redirects, so this is the single mechanism.
const LEGACY_LOCALE_REDIRECTS = [
  { prefix: "/hi-Deva" },
  { prefix: "/hi" },
] as const;

export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (isLegacyWpHomepage(request.nextUrl)) {
    // Canonical www HTTPS origin when configured; falls back to the
    // request origin (e.g. localhost dev) otherwise.
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
    const url = siteUrl
      ? new URL("/", siteUrl)
      : request.nextUrl.clone();
    if (!siteUrl) {
      url.pathname = "/";
      url.search = "";
    }
    return NextResponse.redirect(url, 308);
  }

  // Retired /en prefix: every /en/... URL 308s to its clean equivalent.
  // next-intl's own as-needed prefix redirect is only 307, so the
  // permanent redirect lives here. Runs before the legacy-locale rules
  // so /en paths never reach handleIntl with a prefix.
  if (pathname === "/en" || pathname.startsWith("/en/")) {
    const rest = pathname.slice(3).replace(/\/+$/, "");
    const url = request.nextUrl.clone();
    url.pathname = rest === "" ? "/" : rest;
    // 308 (permanent) — clone() preserves the query string, so
    // /en/studio?utm_source=x lands on /studio?utm_source=x.
    return NextResponse.redirect(url, 308);
  }

  for (const { prefix } of LEGACY_LOCALE_REDIRECTS) {
    if (pathname === prefix || pathname.startsWith(`${prefix}/`)) {
      // Keep the remaining path segments; drop trailing slashes so
      // /hi/projects/ lands on /projects, not /projects/.
      const rest = pathname.slice(prefix.length).replace(/\/+$/, "");
      const url = request.nextUrl.clone();
      url.pathname = rest === "" ? "/" : rest;
      // 308 (permanent) — clone() preserves the query string.
      return NextResponse.redirect(url, 308);
    }
  }

  return handleIntl(request);
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
