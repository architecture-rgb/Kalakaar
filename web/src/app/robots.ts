import type { MetadataRoute } from "next";

/**
 * Crawler policy: the site is fully public, so every group allows
 * crawling. Named search/discovery and AI crawlers are listed
 * explicitly to document that training and answer-engine crawlers are
 * welcome; anything not listed falls through to the `*` allow-all.
 * robots.txt only controls crawling — it is not an access-control or
 * rate-limiting mechanism.
 */
const ALLOWED_CRAWLERS = [
  // Search engines
  "Googlebot",
  "Bingbot",
  // Google AI training opt-out token (controls use, not crawling)
  "Google-Extended",
  // OpenAI search + training
  "OAI-SearchBot",
  "GPTBot",
  // Anthropic search + user-fetch + training
  "Claude-SearchBot",
  "Claude-User",
  "ClaudeBot",
  // Perplexity answer engine
  "PerplexityBot",
] as const;

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return {
    rules: [
      { userAgent: "*", allow: "/" },
      ...ALLOWED_CRAWLERS.map((userAgent) => ({ userAgent, allow: "/" })),
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
