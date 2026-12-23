# SEO + AI Discoverability Audit — Phase A (verification pass)

**Date:** 2026-12-23
**Scope:** Read-only re-audit of `docs/SEO-AI-DISCOVERABILITY-AUDIT.md` (Phase 0,
2026-12-21) against current code and live production.
**Method:** Source inspection of `web/src`, `netlify.toml`, `next.config.ts`,
`src/proxy.ts`, `docs/*`; live `curl` checks against
https://kalakaardesignstudios.com (headers, redirects, robots.txt,
sitemap.xml, served `<head>` and extracted body text, crawler user-agent
probes). No code, config, env, or deployment settings were modified. No
commits.

---

## 1. Executive summary

The Phase 0 audit's single most important defect — production emitting
`http://localhost:3000` for canonicals, OG images, robots.txt and
sitemap.xml — **is now fixed**. Live verification shows every URL on the
apex origin `https://kalakaardesignstudios.com`.

The second Phase 0 defect — broken `/hi*` → `/en*` redirects — **is still
broken and now confirmed end-to-end**: `/hi` returns 307 to
`/en/hi`, and `/en/hi` returns a real 404. Retired Hindi URLs still
dead-end.

Everything else from Phase 0 remains accurate: **no JSON-LD structured
data anywhere**, a brand-only homepage title with a 27-character tagline
description, single-word section titles, one shared OG image with no
`og:url`, no `llms.txt`/manifest/apple-touch-icon, an allow-all
robots.txt with no AI-crawler policy, and no `sameAs` profiles (none
exist — Instagram handle is still pending client data per
`docs/CLIENT-DATA.md:13`).

The site's *content* is genuinely strong for entity recognition: the
studio page, contact page and footer consistently state name, full
approved address, phone, email, service scope ("residential projects
across India"), the architect's name/role, and even a Devanagari brand
line. All of this is server-rendered and extractable. The gap is
machine-readability (no schema) and a handful of metadata weaknesses —
not content quality.

**Nothing in this audit required or received changes to application
code. The only file created is this report.**

---

## 2. Existing implementation inventory

### Verified current implementation

| Area | File(s) | State |
|---|---|---|
| Canonical + hreflang | `web/src/lib/seo.ts:10-25` | `localeAlternates()` emits canonical + `en`/`x-default` hreflang per route; all 7 page-level `generateMetadata` call it |
| metadataBase / OG / icons | `web/src/app/[locale]/layout.tsx:33-67` | `metadataBase` from `NEXT_PUBLIC_SITE_URL`; site-level OG (`siteName`, `en_IN`, one shared image `aranya-courtyard/exterior-02.jpg`); two PNG favicons with `prefers-color-scheme` |
| robots.txt | `web/src/app/robots.ts:3-9` | Single `User-Agent: * / Allow: /` group; sitemap URL from env |
| sitemap.xml | `web/src/app/sitemap.ts:5-27` | 9 URLs (6 sections + 3 projects), `en` locale only, `xhtml:link` alternates, **no `lastmod`** |
| Legacy redirects | `web/next.config.ts:9-19` + `web/src/proxy.ts` | Four `/hi*`/`/hi-Deva*` permanent rules defined in `next.config.ts`; **broken under Netlify/OpenNext** (see F-A-01) |
| Business identity | `web/src/config/site.ts:8-44` | Single source of truth: name, architect, phone, email, full approved address. `coaRegistration: null` |
| Business content | `en.json` `site`/`studio.meta`/`contact.meta`/`services.meta`/`consultation.meta`/`projects.index` | Descriptions verified live; consistent NAP in footer/contact/consultation/studio |
| JSON-LD | — | **None.** Repo-wide grep for `ld+json`/`schema.org`/`JsonLd` → no implementation |
| `llms.txt`, manifest, apple-touch-icon | — | All verified **404** live |
| `netlify.toml` | repo root | **Deleted in working tree (uncommitted)** — `git status` shows `deleted: netlify.toml`. The www→apex 301 rule lived there; www→apex still 301s live (dashboard config or cached deploy), but the repo no longer carries the rule. See F-A-12 |

### Page-level metadata coverage (verified live)

Every public route has title + description + canonical + OG/Twitter
inheritance. No missing or duplicate titles.

| Route | Served `<title>` | Length note |
|---|---|---|
| `/en` | `Kalakaar Design Studios` | Brand-only; description = "Spaces, imagined differently." (27 chars) |
| `/en/projects` | `Homes designed for their location and the people who live in them. — Kalakaar Design Studios` | ~100 chars — will truncate |
| `/en/projects/{slug}` | `{Name} — Kalakaar Design Studios` | Good |
| `/en/studio` | `Studio — Kalakaar Design Studios` | Single generic word |
| `/en/services` | `Services — Kalakaar Design Studios` | Single generic word |
| `/en/consultation` | `Consultation — Kalakaar Design Studios` | Single generic word |
| `/en/contact` | `Contact — Kalakaar Design Studios` | Single generic word |

OG/Twitter: `og:title`, `og:description`, `og:site_name`,
`og:locale=en_IN`, `og:type=website`, `og:image` (shared),
`twitter:card=summary_large_image`. **No `og:url`, no
`og:image:width/height/alt`.**

---

## 3. Technical SEO findings

### F-A-01 — Legacy `/hi*` redirects still broken — **High** (carried over, re-verified)

- `web/next.config.ts:9-19` defines permanent redirects
  `/hi → /en`, `/hi/:path* → /en/:path*`, `/hi-Deva → /en`,
  `/hi-Deva/:path* → /en/:path*`.
- Live behaviour (verified 2026-12-23):
  - `/hi` → **307** → `/en/hi` → **404**
  - `/hi/projects` → **307** → `/en/hi/projects` → **404**
  - `/hi-Deva` → **307** → `/en/hi-Deva` → **404**
  - `/en/hi`, `/en/hi/projects`, `/en/hi-Deva` → **404**
- Cause (unchanged from Phase 0): the next-intl middleware
  (`web/src/proxy.ts`, matcher covers these paths) prefixes `/en`
  before `next.config.ts` redirects run under the Netlify/OpenNext
  adapter. Any legacy Hindi URL equity (old index entries, external
  links) is still being lost.
- **Correction:** move the four rules into `proxy.ts` ahead of
  `createMiddleware(routing)`, or implement them as Netlify edge
  `_redirects` that run before the function. Verify a real **308**
  locally (`next build && next start`) before choosing the location —
  Phase 0 flagged this needs local reproduction.
- **Type:** code change. Severity rationale: real 404s on retired URLs
  is the only confirmed indexation defect remaining.

### F-A-02 — No JSON-LD structured data — **High** (carried over, re-verified)

- Grep + live HTML inspection of `/en`, `/en/studio`,
  `/en/projects/meera-mansion`: zero `application/ld+json` blocks.
- This is the largest machine-readability gap for both Google entity
  understanding and AI answer engines, which lean on structured NAP.
- **Correction:** see §4. Smallest accurate implementation recommended.
- **Type:** code change.

### F-A-03 — Homepage title/description weak — **Medium** (carried over)

- `/en` serves `<title>Kalakaar Design Studios</title>` and
  `description="Spaces, imagined differently."` — the layout defaults
  (`layout.tsx:41-45`, `page.tsx:17-22` sets only `alternates`).
- A 27-char tagline is too generic/short to earn a descriptive snippet
  for "architecture studio Darbhanga"-class queries.
- **Correction:** add `title`/`description` in `page.tsx`
  `generateMetadata` using already-approved facts (e.g. architecture &
  interior design studio in Darbhanga — wording must come from
  client-approved copy, not invented claims).
- **Type:** code + message-file change.

### F-A-04 — Section titles are single generic words — **Low** (carried over)

- `Studio`, `Services`, `Contact`, `Consultation` titles render as
  `{Word} — Kalakaar Design Studios`. Functional but thin; the
  descriptions (which are good and location-aware) do the heavy lifting.
- **Correction:** optionally lengthen `*.meta.title` strings where a
  natural, non-stuffed variant exists.
- **Type:** message-file change.

### F-A-05 — Projects index title ~100 chars — **Low** (carried over)

- `en.json` `projects.index.title` is a sentence, not a title; with the
  ` — Kalakaar Design Studios` template it will truncate in SERPs.
- **Correction:** use a shorter title for `<title>` (keep the sentence
  as on-page H1/description).
- **Type:** message-file change.

### F-A-06 — Single shared OG image; no `og:url` — **Medium** (carried over)

- Every page inherits `aranya-courtyard/exterior-02.jpg`; project pages
  don't use their own hero. No `og:url`, no image dimensions/alt.
- **Correction:** per-page `openGraph.images` on project routes (hero
  already exists in content data) + `openGraph.url` via
  `localeAlternates`-style canonical.
- **Type:** code change.

### F-A-07 — robots.txt: allow-all, no AI-crawler policy — **Low / decision pending** (carried over)

- Live robots.txt is exactly `User-Agent: * / Allow: /` + correct
  sitemap URL.
- All crawler UAs probed live returned **200** on `/en`: Googlebot,
  OAI-SearchBot, GPTBot, ClaudeBot, Claude-SearchBot,
  meta-externalagent, Bingbot. Nothing is blocked; no WAF challenge
  observed for plain GETs.
- **Important distinction (unchanged):** search/answer crawlers
  (OAI-SearchBot, Claude-SearchBot, meta-webindexer, Googlebot, Bingbot)
  should stay allowed — they drive ChatGPT/Claude/Gemini/Bing answers.
  Training crawlers (GPTBot, ClaudeBot, Google-Extended,
  meta-externalagent, Applebot-Extended) are a **client business
  decision**, not an SEO defect. Blocking them does not remove the site
  from AI search. Phase 0 §6 has the verified crawler taxonomy and a
  ready policy block.
- **Type:** decision + code change (`robots.ts`).

### F-A-08 — Sitemap lacks `lastmod`; `x-default` missing in alternates — **Low** (carried over)

- Verified live: 9 `<url>` entries, `xhtml:link` only for `en`, no
  `lastmod`. Canonical tags do emit `x-default` — cosmetic inconsistency.
- **Correction:** add `lastmod` from content dates (optional), add
  `x-default` alternate for parity.
- **Type:** code change.

### F-A-09 — No `llms.txt`, manifest, apple-touch-icon, SVG icon — **Low** (carried over)

- `/llms.txt` and `/manifest.webmanifest` verified **404** live; icons
  are two PNGs only (`layout.tsx:46-59`).
- `llms.txt` is a cheap supplementary resource, **not** a ranking
  mechanism — support is uneven across engines.
- **Type:** code/static-file change.

### F-A-10 — Redirects & status codes otherwise healthy — **Info** (verified)

- `/` → 307 `/en`; `/projects` → 307 `/en/projects`; unknown paths →
  real 404 (`/en/does-not-exist` → 404; catch-all `notFound()`); www →
  **301** apex; http → **301** https. No `noindex`/`nofollow` anywhere —
  correct for a site that wants indexing.
- HTML responses carry `cache-control: private,no-cache,no-store` (PPR)
  — normal; not a crawler problem.
- `X-Powered-By: Next.js` still disclosed (informational, carried from
  production-readiness F-SEC-04/F-SEC-03).

### F-A-11 — Image alt text repetitive — **Low** (carried over)

- Alts exist everywhere (verified: project pages have descriptive alts,
  decorative images correctly `alt=""`), but sibling images share
  identical strings (e.g. five Aranya exteriors). AI image understanding
  and Google Images benefit from distinguishing detail.
- **Type:** message-file change.

### F-A-12 — `netlify.toml` deleted in working tree — **Info / needs confirmation**

- `git status` shows `deleted: netlify.toml` (uncommitted). The file
  held `base`, build command and the domain-level www→apex 301. Live
  www→apex still 301s, so the deployed site is unaffected today — but
  if this deletion is committed and the Netlify site relies on
  config-as-code for the redirect, the rule could be lost on a future
  deploy. **Requires manual confirmation** of whether the deletion is
  intentional (e.g. config moved to dashboard) — flagged, not a defect.

### F-A-13 — Cloudflare bot/WAF settings unverifiable — **Info** (carried over)

- UA probes all returned 200 with no challenge, but Cloudflare
  dashboard toggles (Bot Fight Mode, AI-bot blocking, WAF rules) cannot
  be seen from outside. Manual check still required (§9).

---

## 4. Entity and structured-data findings

### Current state

- **No JSON-LD at all** (F-A-02). Schema.org entity signals exist only
  as visible text.
- The site does communicate **one identifiable organization**
  consistently: "Kalakaar Design Studios" appears in titles, header,
  footer (with Devanagari `कलाकार डिज़ाइन स्टूडियोज़`), and all copy.
  NAP is single-sourced from `siteConfig` (`site.ts:8-44`) and rendered
  identically on `/contact`, `/consultation`, `/studio`, homepage Visit
  strip and footer — verified live.
- No duplicate or contradictory organization entities found.
- `siteConfig.architect.coaRegistration` is `null` — correctly omitted.
- **No genuine `sameAs` candidates exist**: no social profiles are
  configured or linked anywhere; `docs/CLIENT-DATA.md:13` records the
  Instagram handle as "not provided — intentionally absent until
  verified". Do not fabricate `sameAs`.

### Recommended smallest accurate schema (all properties verified-true)

One `ProfessionalService` (LocalBusiness subtype appropriate for an
architecture/interior studio with a physical studio address) emitted
site-wide from `siteConfig` + approved copy:

| Property | Value source | Verified? |
|---|---|---|
| `@type` | `ProfessionalService` | Yes — architecture + interior design + turnkey |
| `name` | `Kalakaar Design Studios` | Yes |
| `url` | `https://kalakaardesignstudios.com` | Yes |
| `logo` | existing favicon/brand asset | Needs a square logo asset — check assets |
| `image` | existing project imagery | Yes |
| `telephone` | `+918239146691` | Yes (client-approved, published) |
| `email` | `architecture@kalakaardesignstudios.com` | Yes |
| `address` | full `studio.addressLines` as `PostalAddress` | Yes |
| `areaServed` | "India" (client-approved "works on residential projects across India") | Yes |
| `knowsAbout`/`makesOffer` | architecture, interior design, renovation, 3D visualisation, turnkey, consultancy | Yes — all on `/services` |
| `founder`/`employee` → `Person` | Ar. Anurag Aman, "Founder & Principal Architect" | Name/role verified in copy; **no** COA, awards, alumniOf, or `sameAs` |

**Do not emit:** `aggregateRating`, `review`, `openingHours`, `geo`
coordinates (never verified — `lib/maps.ts` deliberately has none),
`priceRange`, credentials. Google rich-result eligibility for
LocalBusiness is limited anyway; the value here is entity disambiguation
for search + AI, not rich snippets.

Optional later: `CreativeWork` per project (all facts already verified
on project pages) — only if it adds value.

---

## 5. Local SEO findings

### Verified signals already present

- NAP fully consistent and single-sourced (`site.ts:26-39`); rendered on
  every relevant page. Verified live on `/contact` (address block, phone,
  email, WhatsApp, "Based in Darbhanga. Working across India.").
- Real project locations give genuine local relevance: Jhanjharpur,
  Madhubani (Aranya); Darbhanga (Meera, Mithila) — client-supplied facts.
- Google Maps place/directions/embed URLs built from approved address
  (`src/lib/maps.ts`); "Open in Google Maps" link in footer.
- Service scope stated plainly: residential focus + "we would still like
  to hear about" renovations/commercial (`projects.index.scopeNote`).

### Gaps

- **No evidence of a Google Business Profile** — cannot be verified
  from repo or anonymously. This is the highest-leverage local action;
  manual (§9). Category suggestion to confirm with client: "Architect"
  (or "Interior designer" if GBP categories allow both).
- **NAP wording risk to confirm:** address line 1 is literally
  "382, Ar. Anurag Aman" — a person's name as the street address.
  Whatever is entered on GBP/directories must match this exactly or
  NAP consistency breaks. Also confirm whether a registered business
  name differs from the studio name.
- **Entity disambiguation:** "Kalakaar"/"Kalakar" romanisation varies;
  the Devanagari `कलाकार डिज़ाइन स्टूडियोज़` in the footer is a genuine
  disambiguation asset — keep it prominent and mirror it in GBP.
- No doorway/location pages — correct; none should be created without
  client-confirmed service-area facts.
- Distinguishing the studio from similarly named businesses currently
  rests on: unique domain, full street address, architect name, and
  project locations. JSON-LD (§4) plus GBP plus a couple of genuine
  citations would materially strengthen this.

---

## 6. AI search discoverability findings

### What AI systems can already extract (verified in served HTML)

| Question | Answerable today? | Evidence |
|---|---|---|
| Who is Kalakaar Design Studios? | **Yes** | "architecture and interior design studio based in Darbhanga, Bihar" (`/studio` body text, verbatim in HTML) |
| Where located? | **Yes** | Full address on `/contact`, `/studio`, `/consultation`, homepage Visit, footer |
| What services? | **Yes** | Six services enumerated on `/services` + homepage index |
| Which projects? | **Yes** | Three named projects with location/status/type on `/projects` and detail pages |
| Residential + commercial? | **Mostly** | Residential is explicit everywhere; commercial is hedged ("we would still like to hear about it") — honest, but an AI asked "does it serve commercial clients?" gets a qualified answer. Acceptable per content-integrity rules; only change if client confirms commercial work is genuinely offered |
| Who is the architect? | **Yes** | "Ar. Anurag Aman — Founder & Principal Architect", education "NIT Jaipur", on `/studio` |

### Gaps for AI/entity recognition

- **F-AI-01 (Medium):** No JSON-LD — machines must infer the entity from
  prose; schema would make name/role/NAP unambiguous (§4).
- **F-AI-02 (Medium):** No explicit "Designed by Kalakaar Design
  Studios" attribution inside project-page body copy (verified: the
  phrase does not appear on `/en/projects/meera-mansion`). Attribution
  exists only in header/footer chrome. An approved attribution line per
  project page would strengthen entity↔work association for AI systems.
  Needs client-approved wording.
- **F-AI-03 (Low):** Homepage `<title>`/description give AI systems a
  weak entity summary (F-A-03); the visible hero copy is good.
- **F-AI-04 (Low):** No `llms.txt` (F-A-09) — supplementary only.
- **F-AI-05 (Info):** Alt-text repetition (F-A-11) slightly weakens
  image-level entity understanding.
- Content integrity note: all copy already avoids unsupported claims —
  renders are labelled "Architectural Visualisation", project status
  says "Design phase"/"Ongoing", AI-concept labelling rules exist. This
  honesty is an asset for AI citation trust.

---

## 7. External reputation — verified vs. recommended

### Verified from the site

- Footer links to Google Maps place URL only. **No social profiles, no
  directories, no press links exist on the site.** `sameAs` is therefore
  impossible today.

### Manual work required (cannot be done from repo)

| Action | Status |
|---|---|
| Google Business Profile (create/claim, category, service area, photos, website link) | **Unknown — requires client account. Highest-leverage item.** |
| Google Search Console: verify domain, submit sitemap, request indexing | Requires account |
| Bing Webmaster Tools: verify (can import from GSC), submit sitemap | Requires account; matters for Bing/Copilot |
| Genuine social profiles (Instagram handle pending per CLIENT-DATA.md; LinkedIn/Pinterest business profiles if client wants them) | Requires client confirmation; then enables `sameAs` |
| Architecture/design directories (e.g. relevant Indian architecture platforms) | Recommendations only — each listing must be genuine and client-approved; no mass submissions |
| Local/national publications | Only if genuinely earned coverage exists — do not fabricate |

Rule: no fake reviews, no purchased links, no auto-generated directory
spam, no invented profiles — consistent with AGENTS.md content rules.

---

## 8. Prioritized remediation backlog

| # | Item | Severity | Type | Depends on |
|---|---|---|---|---|
| 1 | Fix `/hi*`/`/hi-Deva*` redirects (308, verified locally first) | High | Code (`proxy.ts` or Netlify redirects) | Local repro of adapter ordering |
| 2 | Add JSON-LD `ProfessionalService` + `Person` from `siteConfig` | High | Code | Logo asset check; client wording for `description` |
| 3 | Homepage title + description from approved facts | Medium | Code + messages | Client-approved phrasing |
| 4 | Per-page OG images + `og:url` on project routes | Medium | Code | None |
| 5 | AI-crawler policy decision, then explicit robots groups | Low | Decision + code | Client decision on training crawlers |
| 6 | Sitemap `lastmod` + `x-default` parity | Low | Code | None |
| 7 | Section titles, projects-index title, alt-text enrichment | Low | Messages | None |
| 8 | Manifest + apple-touch-icon (+ optional SVG icon) | Low | Code/assets | Icon assets |
| 9 | Optional `llms.txt` | Low | Static file | None |
| 10 | "Designed by" attribution on project pages | Medium (AI) | Content | Client-approved wording |
| 11 | GBP, GSC, Bing WMT, directories, social profiles | High impact, manual | External | Client accounts |

---

## 9. Manual checks requiring client/account access

- **Cloudflare:** Bot Fight Mode, AI-crawler blocking toggles, WAF/rate
  rules — invisible to curl; verify no JS challenge hits real crawlers.
- **Netlify:** confirm `NEXT_PUBLIC_SITE_URL` is set for production
  (live output proves it is now effective); confirm whether the deleted
  `netlify.toml` is intentional and where the www→apex rule now lives.
- **Google Search Console:** verify property, check Coverage/Pages
  reports for `/en/hi*` 404s, submit sitemap, inspect canonical
  selections.
- **Google Business Profile:** existence, name/address/phone match,
  category, service area, photos, website link.
- **Bing Webmaster Tools:** verify + sitemap.
- **Client confirmations:** registered business name vs. studio name;
  exact NAP wording for citations; whether commercial work is genuinely
  offered (affects copy accuracy); COA registration number (still
  pending); social profiles to link in `sameAs`; approved wording for
  project attribution and homepage meta description.

---

## 10. Work already completed — do not repeat

Verified as **done and live** (largely fixed since Phase 0):

1. `NEXT_PUBLIC_SITE_URL` now effective — canonicals, OG/Twitter image
   URLs, robots.txt sitemap line and all 9 sitemap URLs emit
   `https://kalakaardesignstudios.com`. **F1/F-SEO-01 resolved.**
2. www → apex **301** and http → https **301** verified live.
3. Every public route has unique title + description + canonical +
   hreflang (`en` + `x-default`).
4. SSR HTML is rich and extractable on all checked routes; single h1;
   complete alt text; real 404s; no `noindex`.
5. NAP single-sourced in `siteConfig` and consistent across all pages.
6. All crawler UAs tested return 200 — no edge blocking observed.
7. Sitemap covers the complete public surface (9 URLs, correct origin).

**Explicitly not done / unchanged:** JSON-LD, `/hi*` redirect repair,
homepage/section meta improvements, per-page OG, robots AI policy,
sitemap `lastmod`, `llms.txt`, manifest/icons, project attribution,
all external-profile work.

---

## Appendix — evidence commands run

```bash
# Live checks (all against https://kalakaardesignstudios.com)
curl -sS /robots.txt /sitemap.xml                      # origin now correct
curl -sS -o /dev/null -w '%{http_code} %{redirect_url}' / /hi /hi/projects /hi-Deva /en/hi /en/does-not-exist /llms.txt /manifest.webmanifest
curl -sS -D- /en                                        # headers + <head>
curl -sS /en/studio /en/contact /en/services /en/projects/meera-mansion  # body-text extraction
curl -sS -A '<UA>' /en                                  # Googlebot, OAI-SearchBot, GPTBot, ClaudeBot, Claude-SearchBot, meta-externalagent, Bingbot → all 200
curl -sS -o /dev/null -w ... https://www.../en http://.../en              # 301s verified

# Repo inspection
git log --oneline -15; git status --short               # netlify.toml deleted (uncommitted)
read: web/src/lib/seo.ts, app/robots.ts, app/sitemap.ts, app/[locale]/layout.tsx,
      config/site.ts, next.config.ts, src/proxy.ts, all [locale] page.tsx generateMetadata,
      docs/SEO-AI-DISCOVERABILITY-AUDIT.md, docs/PRODUCTION-READINESS-AUDIT.md,
      docs/PROGRESS.md, docs/CLIENT-DATA.md (grep), en.json meta keys
grep -rniE 'instagram|linkedin|facebook|pinterest|sameas|social' web/src docs/
grep -rniE 'ld\+json|schema.org|JsonLd' web/src          # → none
```

### Checks that could not be completed

- Cloudflare/Netlify/GSC/Bing/GBP dashboard state — no account access.
- Local reproduction of the `/hi` redirect ordering — requires
  `next build && next start`; production evidence deemed sufficient for
  the audit; fix location must be verified locally before implementing.
- Actual AI-engine query testing (ChatGPT/Gemini/Claude answers) —
  out of scope for read-only audit; recommendations are based on
  documented crawler behaviour, not measured AI responses.
