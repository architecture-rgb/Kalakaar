# SEO Stage 4 — Technical Discoverability Improvements

**Date:** 2026-12-23 · Implements the low-risk items from
`docs/SEO-AI-DISCOVERABILITY-STAGE-3-AUDIT.md` (P1-4 partial, P1-6,
P2-1, P2-3 partial). Audit-verified against a local production build.
No commits, pushes, or deploys.

---

## 1. Files changed

| File | Change |
|---|---|
| `web/src/app/sitemap.ts` | Added per-route `lastModified` + `x-default` hreflang alternate |
| `web/public/llms.txt` *(new)* | Concise factual overview + links for AI crawlers |
| `web/src/messages/en.json` | Improved 4 section meta titles; added `projects.index.metaTitle` |
| `web/src/app/[locale]/projects/page.tsx` | Metadata title now uses `metaTitle` (H1 untouched) |
| `docs/PROGRESS.md` | Stage 4 entry appended |

## 2. Sitemap implementation

- **9 URLs preserved** — same routes, same apex base
  (`NEXT_PUBLIC_SITE_URL ?? http://localhost:3000`, production emits
  `https://kalakaardesignstudios.com`).
- **`lastModified`** added to every entry. Dates are **not** build
  dates — they are the last substantive content/structure change per
  route, derived from git history of the files that render each page:

  | Route(s) | lastmod | Basis |
  |---|---|---|
  | `/en` | 2026-12-21 | homepage restructure `b9934c4` |
  | `/en/projects`, `/en/projects/*` | 2026-12-20 | project index + case-study content `d2116dd` |
  | `/en/studio`, `/en/consultation`, `/en/contact` | 2026-12-21 | Phase 1 address/location content updates |
  | `/en/services` | 2026-12-18 | services content `0297a96` |

  Metadata-only commits (e.g. today's `4e0f76a`) were deliberately
  excluded — `lastmod` reflects visible content, not SEO plumbing.
  Maintain by updating the `LAST_MODIFIED`/`PROJECTS_LAST_MODIFIED`
  constants when a route's content genuinely changes.
- **`x-default`** alternate added per entry, matching
  `localeAlternates()` in `lib/seo.ts` (which already emitted
  `x-default` in HTML canonicals). Verified: 9 `x-default` entries.

## 3. `llms.txt`

`web/public/llms.txt` — served as `text/plain`, HTTP 200. Contents:
name, positioning sentence, founder, location, service list, all six
public page URLs, three project URLs with location/status, and a
short notes section clarifying that "architectural visualisation"
labels denote proposed designs. No awards, credentials, clients,
reviews, ratings, social profiles, or invented claims. It is a
supplementary discovery aid — **not** a ranking mechanism and no AI-
indexing guarantee is claimed or implied.

## 4. Metadata changes (visible content untouched)

| Route | Before `<title>` | After `<title>` |
|---|---|---|
| `/en/studio` | `Studio — Kalakaar Design Studios` | `The studio & its architect — Kalakaar Design Studios` |
| `/en/services` | `Services — Kalakaar Design Studios` | `Architecture, interiors & turnkey services — Kalakaar Design Studios` |
| `/en/consultation` | `Consultation — Kalakaar Design Studios` | `Start a project consultation — Kalakaar Design Studios` |
| `/en/contact` | `Contact — Kalakaar Design Studios` | `Contact the studio — Kalakaar Design Studios` |
| `/en/projects` | `Homes designed for their location and the people who live in them. — Kalakaar Design Studios` (~100 chars, truncated) | `Residential architecture projects — Kalakaar Design Studios` (~62 chars) |

- The projects-index H1/visible heading is **unchanged** — the new
  `projects.index.metaTitle` key is used only by `generateMetadata`;
  the existing `title` key still renders the on-page heading.
- All titles stay within ~65 rendered characters; descriptions were
  already adequate and were not changed. No keyword stuffing; every
  phrase reflects content actually on the page.

## 5. Validation results

| Check | Result |
|---|---|
| `eslint` (touched files) | clean |
| `tsc --noEmit` | clean for touched files; 8 pre-existing errors in gitignored, unimported `src/lib/motion/desktop.ts` (missing `gsap`) — unrelated, not deployed |
| `node --test tests/*.test.mjs` | 23/23 pass |
| `next build` | clean, all routes ◐ PPR (motion dir temporarily moved aside for the build type-check, then restored) |
| `next start` :4173 sitemap | exactly 9 `<url>` entries, apex origin, 9 `lastmod`, 9 `x-default`, no duplicates/malformed entries |
| `llms.txt` | HTTP 200, `Content-Type: text/plain`; all 9 linked URLs are real public routes |
| Served `<head>` spot-check | JSON-LD still exactly 1 block/page; canonicals, hreflang, OG, Twitter metadata intact; new titles render correctly; projects H1 unchanged |

## 6. Remaining client-dependent tasks (unchanged from Stage 3)

- `sameAs` in JSON-LD — **blocked on client-confirmed canonical social
  URLs** (Facebook `1558046637824965`, LinkedIn slug, Houzz/BidandBuild,
  Instagram pending).
- Google Business Profile duplicate resolution + NAP standardisation.
- Bing Webmaster Tools verification; GSC baseline review.
- "Designed by" project attribution — awaiting approved wording.
- AI training-crawler policy decision.
- Geo coordinates — only if client confirms the GBP pin.

## 7. Git status at completion

```
 M docs/PROGRESS.md
 M web/src/app/[locale]/projects/page.tsx
 M web/src/app/sitemap.ts
 M web/src/messages/en.json
?? docs/SEO-AI-DISCOVERABILITY-PHASE-A.md
?? docs/SEO-AI-DISCOVERABILITY-STAGE-3-AUDIT.md
?? docs/SEO-AI-DISCOVERABILITY-STAGE-4-REPORT.md
?? docs/SEO-RELEASE-READINESS-REPORT.md
?? web/public/llms.txt
```

No staging, commits, pushes, merges, or deploys performed.
