# SEO + AI Discoverability Audit — Phase 0

**Date:** 2026-12-21
**Scope:** Audit only. No files modified, no dependencies installed, no commits.
**Site:** https://kalakaardesignstudios.com (Next.js 16.5.3 App Router, React 19, TS strict, Tailwind 4, Netlify + OpenNext, Django API on Render, Cloudflare DNS)
**Method:** Static inspection of the committed repo plus live checks against production with `curl` (headers, HTML head, redirects, robots.txt, sitemap.xml, crawler user-agent probes).

---

## 1. Executive summary

The site is technically in good shape for crawling: every public route is server-rendered with meaningful HTML, titles and descriptions exist on all pages, canonical + hreflang tags are emitted, `next/image` is used throughout with alt text, and no WAF/challenge blocked any tested crawler user-agent (all returned HTTP 200).

**However, production is currently emitting `http://localhost:3000` as the site origin everywhere it matters** — canonical URLs, Open Graph image URLs, `robots.txt` sitemap reference, and every URL in `sitemap.xml`. `NEXT_PUBLIC_SITE_URL` is documented as "confirmed — set" in `docs/NETLIFY-DEPLOYMENT.md:96` and `docs/PRODUCTION-ENVIRONMENT-INVENTORY.md:16`, but the live site proves it is not in effect (unset at build time, or the deploy predates it). This was already flagged as F-SEO-01 in `docs/PRODUCTION-READINESS-AUDIT.md:158` and remains unfixed — it is the single most important fix in this programme.

Second confirmed defect: the legacy `/hi*` → `/en*` permanent redirects defined in `web/next.config.ts:9-19` **do not work in production**. `/hi` returns a 307 to `/en/hi`, which then 404s. All retired Hindi URLs currently dead-end instead of redirecting. The earlier audit's claim that they return 308 is no longer true under the Netlify/OpenNext deployment.

There is **no JSON-LD structured data anywhere**, no `llms.txt`, no web app manifest, no per-page social images, and `robots.txt` has a single allow-all group with no explicit AI-crawler policy. Local SEO content (Darbhanga/Bihar, project locations) is present and honest, but there is no Google Business Profile or external citation work evident in the repo (manual tasks).

---

## 2. Verified facts vs. recommendations

Everything under "Confirmed findings" was verified against the live site or the committed source. Everything under "Recommendations" is advisory and changes nothing by itself.

---

## 3. Crawling and indexing

### 3.1 robots.txt — `web/src/app/robots.ts:3-9`

Served body (verified live):

```
User-Agent: *
Allow: /

Sitemap: http://localhost:3000/sitemap.xml
```

- `Allow: /` for all agents — nothing is disallowed. **No page is accidentally excluded from crawling.**
- **Critical:** the `Sitemap:` line points to `http://localhost:3000/sitemap.xml` because `NEXT_PUBLIC_SITE_URL` is unset at build time (`robots.ts:4` falls back to `http://localhost:3000`). Search engines are being told the sitemap lives on localhost.
- No per-agent groups; see §6 for the recommended AI-crawler policy.

### 3.2 sitemap.xml — `web/src/app/sitemap.ts:5-27`

Served body verified live. Contains exactly 9 URLs (6 section routes + 3 project pages, single `en` locale):

`/en`, `/en/projects`, `/en/studio`, `/en/services`, `/en/consultation`, `/en/contact`, `/en/projects/aranya-courtyard-house`, `/en/projects/meera-mansion`, `/en/projects/mithila-torana`

- **Critical:** every `<loc>` and every `xhtml:link` alternate is `http://localhost:3000/...` for the same env-var reason (`sitemap.ts:16`). Sitemap URLs must be absolute, canonical, 200-status URLs on the real origin — these are not.
- No obsolete `/hi` URLs in the sitemap — correct.
- No `lastmod`, `changefreq`, or `priority` — optional, but `lastmod` (from project/content update dates) would help crawl prioritisation. Low.
- `alternates.languages` emits only `en` (`sitemap.ts:21-23`); `x-default` is present in HTML canonicals (`lib/seo.ts:23`) but missing here — cosmetic inconsistency, already noted as F-SEO-03.
- Route list is complete and matches the actual public surface (verified against `src/app/[locale]/**`).

### 3.3 Canonical URLs — `web/src/lib/seo.ts:10-25`

- Every page calls `localeAlternates(locale, path)` which emits `rel=canonical` → `{base}/{locale}{path}` plus `hreflang` for `en` and `x-default`. Verified live on `/en` and `/en/projects/meera-mansion`.
- **Critical (same root cause):** live canonical is `http://localhost:3000/en/...`.
- `metadataBase` is set in `src/app/[locale]/layout.tsx:40` from the same env var — this is why OG/Twitter image URLs are also localhost.
- Root `/` has no page of its own; `src/proxy.ts` (Next 16 middleware convention) redirects `/` → `/en` with **307 Temporary** (verified). Acceptable for a locale-prefix redirect, but a permanent redirect would be marginally cleaner for equity consolidation. Low.

### 3.4 www → apex — `netlify.toml:22-26`

- Verified: `https://www.kalakaardesignstudios.com/en` → **301** → `https://kalakaardesignstudios.com/en`. Correct, force=true, single host rule as documented.

### 3.5 noindex / nofollow

- None present anywhere — verified by grep across `web/src` and by inspecting served `<head>`. Correct for a site that wants indexing.

### 3.6 Legacy /hi redirects — `web/next.config.ts:9-19`

Rules defined:

```
/hi → /en (permanent)
/hi/:path* → /en/:path* (permanent)
/hi-Deva → /en (permanent)
/hi-Deva/:path* → /en/:path* (permanent)
```

**High — confirmed broken in production:**

| Request | Observed |
|---|---|
| `/hi` | 307 → `/en/hi` |
| `/hi/projects` | 307 → `/en/hi/projects` |
| `/hi-Deva` | 307 → `/en/hi-Deva` |
| `/en/hi` | **404** |
| `/en/hi/projects` | **404** |

The next-intl middleware (`src/proxy.ts`, matcher covers these paths) is prefixing `/en` before the `next.config.ts` redirects take effect under the OpenNext/Netlify adapter, so retired Hindi URLs land on non-existent `/en/hi*` paths and 404. Any legacy Hindi URL equity (external links, old index entries) is currently being lost. Recommended fix: move these four redirects into `proxy.ts` ahead of `createMiddleware(routing)`, or implement them as Netlify `_redirects`/edge rules that run before the function. (Next.js docs state `redirects` should run before proxy — `node_modules/next/dist/docs/app/api-reference/file-conventions/proxy.md:238-245` — so this looks like an adapter ordering issue; verify locally with `next build && next start` before choosing the fix location.)

### 3.7 Accidentally excluded pages

- None found. All six section routes and three project detail routes are reachable, linked from header/footer, and in the sitemap.
- `src/app/[locale]/[...rest]/page.tsx` renders `notFound()` → genuine 404 status (verified `/en/does-not-exist` → 404). Correct.
- `src/proxy.ts:7` matcher excludes only `api`, `_next`, `_vercel`, and paths containing a dot — standard.

### 3.8 Production generation of robots/sitemap

- Both routes return correct content types (`text/plain`, `application/xml`) and HTTP 200 — the generators run at build/request time correctly; only the base URL is wrong.

---

## 4. Metadata

`generateMetadata` coverage: layout (`[locale]/layout.tsx:33-67`), home (`page.tsx:17-22`), projects index, project detail, studio, services, consultation, contact — **every public route has title + description + canonical**. Verified in served HTML.

| Route | Served `<title>` | Description | Assessment |
|---|---|---|---|
| `/en` | `Kalakaar Design Studios` | `Spaces, imagined differently.` | **Medium** — title is brand-only (no descriptor/keyword); description is a 27-char tagline, too generic and too short to earn a snippet |
| `/en/projects` | `Homes designed for their location and the people who live in them. — Kalakaar Design Studios` | project index description | **Low** — rendered title ≈ 100 chars, will truncate; consider shorter `projects.index.title` for `<title>` use |
| `/en/projects/{slug}` | `{Project Name} — Kalakaar Design Studios` | per-project description | Good |
| `/en/studio` | `Studio — Kalakaar Design Studios` | studio description incl. Darbhanga | **Low** — "Studio" is a thin title word; description is good |
| `/en/services` | `Services — Kalakaar Design Studios` | services description | **Low** — same |
| `/en/consultation` | `Consultation — Kalakaar Design Studios` | consultation description | **Low** — same |
| `/en/contact` | `Contact — Kalakaar Design Studios` | contact description | **Low** — same |

No duplicate titles, none missing, none over ~120 chars except the projects index noted above.

### Open Graph / Twitter

- Layout sets `openGraph.siteName`, `type: website`, `locale: en_IN`, and one image (`layout.tsx:60-65`); Twitter card fields are emitted automatically (`summary_large_image` verified live).
- **Medium:** every page inherits the same OG image (`/images/projects/aranya-courtyard/exterior-02.jpg`) — project pages don't use their own hero image, and there are no `og:url`, `og:image:width/height/alt` properties. Per-page `openGraph.images` on project routes would materially improve share/citation appearance in AI answers and social cards.
- **Critical (shared root cause):** the OG image URL resolves to `http://localhost:3000/...` because `metadataBase` reads the unset env var.

### Canonical metadata & favicons

- Canonical + `x-default` hreflang verified on all checked pages (`lib/seo.ts:21-24`). Broken only by the localhost base.
- Icons: only two PNGs with `prefers-color-scheme` media (`layout.tsx:46-59`). **Low:** no `icon.svg`, no `apple-touch-icon`, no `manifest.webmanifest` (both verified 404). A manifest also helps brand/entity signals.

### Image alt text & discoverability

- All `<Image>` usages carry `alt` (31 `alt=` sites verified; decorative scroll-background and video-poster use `alt=""` correctly).
- Alt strings come from `home.media` in `src/messages/en.json` — all 67 `altKey`s used in `src/content/media.ts` resolve (verified programmatically).
- **Low:** alt text is highly repetitive — e.g. all five Aranya exteriors share "Exterior photograph of Aranya Courtyard House." Google Images and AI image understanding benefit from distinguishing details (courtyard, facade material, room type). Not a blocker.
- Images are real files under `web/public/images/`, served via `next/image` with `sizes` — good for image search and crawlability. No image sitemap (optional enhancement).

---

## 5. Structured data

- **No JSON-LD or schema.org markup exists anywhere** — grep for `application/ld+json|schema.org|JsonLd` across the repo returns only a mention in `docs/HOMEPAGE-CONTACT-LOCATION-AUDIT.md:175`.
- This is the largest *content-level* gap for both local SEO and AI answer engines, which lean heavily on structured entity data.

### Recommended schema (all fields supportable by verified facts only)

| Type | Suitability | Verified properties available |
|---|---|---|
| `ProfessionalService` (or `LocalBusiness`) | **Recommended primary** | `name` "Kalakaar Design Studios", `address` (full approved address, `siteConfig.studio.addressLines`), `telephone` +91 82391 46691, `email` architecture@kalakaardesignstudios.com, `url`, `image`, `areaServed` ("India" — supported by client-approved copy "works on residential projects across India", `en.json` contact.location.body), `knowsAbout`/`makesOffer` for architecture, interior design, renovation, 3D visualisation, turnkey |
| `Organization` | Optional companion | Same NAP; add only if it adds information not in ProfessionalService |
| `WebSite` | Optional | `name`, `url` — marginal value on a single-purpose site |
| `Person` (Ar. Anurag Aman) | **Conditional** | Name is verified; `jobTitle`/"Founder & Principal Architect" appears in client copy (`contact.hero.imageCaption`). **Do not** add `award`, `alumniOf`, COA credential, or `sameAs` profiles unless client-confirmed — `coaRegistration` is `null` pending client data (`siteConfig.architect.coaRegistration`) |
| `CreativeWork`/`Article` per project | Optional later | Project pages already carry verified facts (category, location, status, area, concept, materials) — could be expressed as `CreativeWork` with `locationCreated`; only if it adds value, not required |

**Do not emit:** `aggregateRating`, `review`, `openingHours`, `geo` coordinates, `priceRange`, COA/award credentials — none are verified. `docs/maps.ts:5-11` explicitly notes coordinates were never hard-coded; Street View returned ZERO_RESULTS for the address.

---

## 6. AI crawler access

### Current state

`robots.txt` is a single `User-Agent: * / Allow: /` group — **every crawler, search or training, is currently allowed**. Verified by UA probes: Googlebot, OAI-SearchBot, GPTBot, ClaudeBot, Claude-SearchBot, meta-externalagent, xAI, and curl all received HTTP 200 on `/en`.

### Crawler taxonomy (per official vendor docs, checked 2026-12-21)

**Search / answer-engine crawlers (allow — these drive ChatGPT Search, Claude search, Gemini grounding, Meta AI citations):**

| Token | Operator | Purpose |
|---|---|---|
| `Googlebot` | Google | Search index incl. AI Overviews/AI Mode grounding |
| `Google-Extended` | Google | Controls Gemini training/grounding (token, not a separate crawler UA) |
| `OAI-SearchBot` | OpenAI | ChatGPT search visibility |
| `Claude-SearchBot` | Anthropic | Claude search indexing |
| `Claude-User` | Anthropic | User-triggered fetches (may bypass robots.txt per Anthropic docs) |
| `ChatGPT-User` | OpenAI | User-triggered fetches (OpenAI: robots.txt "may not apply") |
| `meta-webindexer` | Meta | AI search result quality |
| `meta-externalfetcher` | Meta | User-requested fetches (may bypass robots.txt) |
| `Bingbot` | Microsoft | Bing index (powers Copilot and feeds other indexes) |
| Brave | Brave | No differentiated UA — "if a domain is not crawlable by Googlebot, Brave will not crawl it either" (Brave's own docs) |
| xAI/Grok | xAI | **No official crawler documentation exists** — xAI publishes no user-agent list, robots guidance, or IP ranges; third-party UA strings are unverified |

**Model-training crawlers (business decision whether to allow):**

| Token | Operator | Note |
|---|---|---|
| `GPTBot` | OpenAI | Training opt-out is independent of `OAI-SearchBot` |
| `ClaudeBot` | Anthropic | Training opt-out independent of `Claude-SearchBot` |
| `Google-Extended` | Google | Gemini training/grounding control |
| `meta-externalagent` | Meta | Training/indexing for Meta AI |
| `Applebot-Extended` | Apple | Siri/Apple Intelligence training (not requested but relevant) |

### Recommended explicit policy (do NOT apply yet — Phase 1 decision needed)

Given the programme objective is *discoverability*, the defensible default is:

```
User-agent: OAI-SearchBot      → Allow: /
User-agent: ChatGPT-User       → Allow: /
User-agent: Claude-SearchBot   → Allow: /
User-agent: Claude-User        → Allow: /
User-agent: meta-webindexer    → Allow: /
User-agent: meta-externalfetcher → Allow: /
User-agent: Googlebot          → Allow: /
User-agent: Bingbot            → Allow: /
# Training crawlers — client decision:
#   Option A (maximise AI visibility): Allow all
#   Option B (protect content, keep search):
#     GPTBot, ClaudeBot, Google-Extended, meta-externalagent, Applebot-Extended → Disallow: /
User-agent: *                  → Allow: /
Sitemap: https://kalakaardesignstudios.com/sitemap.xml
```

Caveats to record: `ChatGPT-User`, `Claude-User`, and `meta-externalfetcher` may ignore robots.txt regardless (user-initiated fetches); blocking `GPTBot`/`ClaudeBot`/`Google-Extended` does **not** remove the site from ChatGPT/Claude/Gemini search; OpenAI states search indexing adjusts ~24h after a robots.txt change. For a portfolio site whose imagery and project write-ups are the product, most agencies allow training crawlers — but this is the client's call.

---

## 7. Technical accessibility

- **SSR verified:** fetched `/en/projects/meera-mansion` HTML contains the full narrative — project name, description, location/status/area facts, concept copy, features, materials, gallery headings — all present in the initial document (2,632 chars of visible text extracted). PPR/Cache Components (`x-nextjs-postponed: 1`, `x-nextjs-prerender: 1`) do not harm crawlability here; content is in the prerendered shell.
- **Heading structure:** one `<h1>` per page (verified home hero `home.hero.heading`, project heroes); sections use `aria-labelledby`. Clean.
- **Redirects/status codes:** `/` → 307 `/en`; bare `/projects` → 307 `/en/projects`; unknown paths → real 404; www → 301 apex. All verified.
- **Images:** `next/image` with `fill`+`sizes`, lazy by default, `preload` only on LCP heroes (`media-figure.tsx:46,101-107`). Good.
- **Internal links/orphans:** header + footer link all six section routes; project index and cards link all three projects; project pages link back via nav/footer. No orphan pages detected.
- **Error pages:** `not-found.tsx` exists and is localized, but there is **no `error.tsx`/`global-error.tsx`** anywhere in `src/app` — runtime errors fall back to Next's default. Low (reliability, not SEO).
- **Cloudflare/Netlify blocking:** UA probes with Googlebot, OAI-SearchBot, GPTBot, ClaudeBot, Claude-SearchBot, meta-externalagent, xAI all returned 200 — no edge blocking observed *for `/en`*. **Could not verify:** Cloudflare dashboard settings (Bot Fight Mode, AI-bot blocking toggles, WAF custom rules, rate limiting) — these require account access; a JS-challenge or managed-challenge rule would not show in a curl probe. Manual check required (§9).
- **`cache-control: private,no-cache,no-store` + `set-cookie: NEXT_LOCALE`** on HTML responses — normal for next-intl/PPR; not a crawler problem.

---

## 8. Local SEO

**Verified content signals already present:**

- NAP is consistent and single-sourced: `siteConfig.studio.addressLines` / `address` (`web/src/config/site.ts:29-36`) rendered on `/contact`, `/consultation`, homepage visit strip, `/studio`, and footer. Phone `+91 82391 46691` and email `architecture@kalakaardesignstudios.com` likewise single-sourced.
- Location copy: "Based in Darbhanga. Working across India." (`en.json` contact.location), project locations "Darbhanga, Bihar" (Meera, Mithila) and "Jhanjharpur, Madhubani, Bihar" (Aranya) — real, client-supplied facts.
- Google Maps place/directions/embed URLs built from the approved address (`src/lib/maps.ts`).

**Gaps / opportunities:**

- **No Google Business Profile work is visible in the repo** — creating/optimising a GBP (correct category "Architect", service areas, photos, posts) is the highest-leverage local SEO action and is a manual task.
- **Service + location landing pages:** the services page covers architecture/interiors/renovation/turnkey/visualisation/consultancy in one URL. Dedicated pages (e.g. `/en/services/residential-architecture`, `/en/services/interior-design`) are justified *only if* each carries genuinely distinct content — the current services page already has per-service sections that could anchor such pages. **Do not** create `/architect-in-darbhanga`, `/interior-designer-patna`-style doorway pages; there is no evidence the studio serves specific cities beyond "across India" claims already published. Any location page needs client-confirmed service-area facts first.
- Project pages are the strongest local asset (real Bihar projects with locations) — they should get per-page OG images and, later, `CreativeWork` markup.
- **NAP consistency risk to confirm with client:** the business name renders as "Kalakaar Design Studios" everywhere; the address line 1 is "382, Ar. Anurag Aman" — confirm this matches exactly what will be entered on GBP, Justdial, IndiaMART, etc. Also confirm whether a registered business name differs (e.g. proprietorship vs. studio name).
- No `geo` coordinates in schema — correct per current data; only add if the client confirms a verified pin.

---

## 9. AI discoverability

**Project page content quality — good.** Each case study contains, in server-rendered HTML: project type (category), location, status ("Design phase"/"Ongoing"), built-up area, a full design-intent paragraph, key features, materials, and gallery/drawing sections with classification labels distinguishing photos from renders (`media_kind` enforced via `visualClass` badges and notes like `vizGalleryNote`). This is exactly the factual density answer engines need.

**Gaps:**

- **Studio attribution inside project copy is thin.** The narrative sections describe the project but don't state "designed by Kalakaar Design Studios / Ar. Anurag Aman" in body text — attribution appears only in header/footer chrome. An explicit "Designed by …" line per project page would strengthen entity association for AI systems. (Content decision — needs client-approved wording.)
- **No JSON-LD** (§5) — the single biggest machine-readability gap.
- **No `llms.txt`** — verified 404. A static `llms.txt` listing the studio, key pages, and project URLs is a reasonable supplementary resource for AI crawlers; it is **not** a ranking factor and support across engines is uneven. Low priority, cheap to add as a static file in `web/public/`.
- **No external citations/authoritative references** — no `sameAs` profiles, no press, no directories. Off-site entity building (GBP, Instagram/LinkedIn/Pinterest business profiles, architecture directories) is manual and out of repo scope.
- Alt text repetition (§4) slightly weakens image-level understanding; project images would benefit from per-image descriptive alts.

---

## 10. Findings summary

| # | Severity | Finding | Evidence |
|---|---|---|---|
| F1 | **Critical** | `NEXT_PUBLIC_SITE_URL` ineffective in production — canonical, OG image, robots sitemap URL and all 9 sitemap URLs emit `http://localhost:3000` | live `/robots.txt`, `/sitemap.xml`, `<head>`; `robots.ts:4`, `sitemap.ts:16`, `seo.ts:17`, `layout.tsx:38-40` |
| F2 | **High** | `/hi*` → `/en*` permanent redirects broken in production; legacy URLs 307 to `/en/hi*` then 404 | live probes; `next.config.ts:9-19` vs `proxy.ts` |
| F3 | **Medium** | No JSON-LD structured data (Organization/LocalBusiness/ProfessionalService/Person) | repo-wide grep; only doc mention `HOMEPAGE-CONTACT-LOCATION-AUDIT.md:175` |
| F4 | **Medium** | Home `<title>` is brand-only; meta description is the 27-char tagline — weak snippet potential | `layout.tsx:41-45`, `page.tsx:17-22` (no override), `en.json:6` |
| F5 | **Medium** | Single shared OG image for all pages; no per-project OG images, no `og:url`/image dimensions | `layout.tsx:60-65`; project pages set no `openGraph` |
| F6 | **Low** | Section-page titles are single generic words ("Studio", "Services", "Contact", "Consultation") | `en.json` `*.meta.title` keys |
| F7 | **Low** | `/en/projects` rendered title ≈100 chars — will truncate | `en.json:786` + template `layout.tsx:43` |
| F8 | **Low** | Alt text duplicated across sibling images (e.g. 5× "Exterior photograph of Aranya Courtyard House.") | `en.json` `home.media.*` |
| F9 | **Low** | No `llms.txt`, no web app manifest, no `apple-touch-icon`/SVG icon | live 404s; `layout.tsx:46-59` |
| F10 | **Low** | Sitemap lacks `lastmod`/`x-default`; robots.txt has no AI-crawler groups | `sitemap.ts:15-27`, `robots.ts:3-9` |
| F11 | **Low** | No `error.tsx`/`global-error.tsx` | `find src/app -name "error*"` → none |
| F12 | **Info** | SSR HTML verified rich; all crawler UAs get 200; www→apex 301 works; NAP consistent | §7 probes |
| F13 | **Info** | Cloudflare bot/WAF settings unverifiable from outside — manual check needed | §7 |

---

## 11. Recommended phased implementation

**Phase 1 — Fix what's broken (days, no new features):**
1. Set `NEXT_PUBLIC_SITE_URL=https://kalakaardesignstudios.com` in the Netlify production env and redeploy; re-verify canonical/sitemap/OG emit the apex origin. (F1)
2. Repair `/hi*` redirects — move into `proxy.ts` before `createMiddleware` or Netlify edge redirects; verify `/hi` → 308 `/en` in production. (F2)
3. Improve home title/description; shorten projects-index title. (F4, F6, F7)

**Phase 2 — Entity & structured data:**
4. Add JSON-LD (`ProfessionalService` + `Person` + optionally `WebSite`) built from `siteConfig` — no invented properties. (F3)
5. Per-page OG images (project hero per project page) + `og:url`, image dimensions/alt. (F5)
6. Manifest + SVG/apple-touch icons. (F9)

**Phase 3 — AI & local depth:**
7. Explicit robots.txt crawler groups per §6 after client decision on training crawlers; add `lastmod` to sitemap. (F10)
8. Optional `llms.txt`. (F9)
9. Client-approved "Designed by Kalakaar Design Studios" attribution line on project pages; richer per-image alt text. (AI discoverability)
10. Manual: Google Business Profile, Search Console + Bing Webmaster Tools verification + sitemap submission, external citations/directories. (§8, §9)

**Explicitly out of scope / do not do:** doorway location pages without client-confirmed service areas; invented ratings/hours/coords/credentials; keyword-stuffed copy.

---

## 12. Manual tasks requiring account access

| Task | Account needed |
|---|---|
| Confirm/set `NEXT_PUBLIC_SITE_URL` and trigger rebuild | Netlify |
| Check Cloudflare Bot Fight Mode, "Block AI bots", WAF/rate-limit rules | Cloudflare |
| Verify domain property, submit sitemap, request indexing, monitor coverage | Google Search Console |
| Verify site, import from GSC, submit sitemap | Bing Webmaster Tools |
| Create/optimize Google Business Profile | Google Business |
| Confirm NAP wording, COA number, service-area claims, social profiles for `sameAs` | Client |

---

## 13. Commands and checks performed

```bash
# Repo inspection
find web/src web/public -type f | sort
cat web/package.json && grep '"version"' web/node_modules/next/package.json
read: web/src/app/robots.ts, sitemap.ts, lib/seo.ts, config/site.ts,
      next.config.ts, ../netlify.toml, [locale]/layout.tsx, all [locale] page.tsx,
      i18n/routing.ts, i18n/navigation.ts, proxy.ts, site-header/footer.tsx,
      project-narrative/hero.tsx, media-figure.tsx, lib/maps.ts, content/projects.ts,
      content/media.ts (partial), messages/en.json (parsed via python3)
grep -rn "application/ld+json|schema.org|JsonLd" .        # → docs mention only
grep -rn "noindex|nofollow|seo|llms" web/src docs/*.md
find src/app -name "icon*" -o -name "manifest*" -o -name "opengraph*" -o -name "error*"
python3 json-parse of en.json → meta keys, alt-key coverage check (67/67 present)

# Live production checks (curl)
curl -sS https://kalakaardesignstudios.com/robots.txt          # body inspected
curl -sS https://kalakaardesignstudios.com/sitemap.xml         # all 9 URLs inspected
curl -sS -D- https://kalakaardesignstudios.com/en              # headers + <head> meta
curl -sS https://kalakaardesignstudios.com/en/projects/meera-mansion  # SSR text extracted
for u in / /hi /hi/projects /hi-Deva /en/does-not-exist /projects ...  # redirect/status matrix
curl -sS -o /dev/null -w "%{http_code}" -A "<UA>" .../en        # 8 crawler UAs → all 200
curl -sS -o /dev/null -w "%{http_code}" .../llms.txt .../manifest.webmanifest  # → 404

# Docs cross-reference
sed -n sections of docs/PRODUCTION-READINESS-AUDIT.md,
  docs/PRODUCTION-ENVIRONMENT-INVENTORY.md, docs/CLIENT-DATA.md, docs/PROGRESS.md
grep NEXT_PUBLIC_SITE_URL docs/*.md

# Next.js 16 docs (bundled)
grep proxy/redirect ordering in web/node_modules/next/dist/docs/app/api-reference/file-conventions/proxy.md

# Web verification of crawler policies
web_search: OpenAI crawler docs; Anthropic crawler docs; Meta crawler docs;
  Brave Search crawler docs; Google-Extended docs; xAI crawler availability
```

### Checks that could not be completed

- **Cloudflare zone settings** (Bot Fight Mode, AI crawler controls, WAF rules, cache rules) — no account access; curl UA probes show no blocking but cannot see JS challenges or dashboard toggles.
- **Netlify env var state** — cannot read the Netlify dashboard; production output proves `NEXT_PUBLIC_SITE_URL` is not in effect regardless of what the dashboard shows (stale build or unset var).
- **Local reproduction of the `/hi` redirect ordering** — would require `next build && next start`; production evidence was deemed sufficient and the fix location should be verified locally before implementation.
- **Google Search Console / Bing index coverage** — no account access; current index state unknown.
- **`web/.env` values** — intentionally not read (secrets); only key names were cross-referenced via docs.
- **Google Business Profile existence** — cannot be verified from the repo or anonymously with confidence.
