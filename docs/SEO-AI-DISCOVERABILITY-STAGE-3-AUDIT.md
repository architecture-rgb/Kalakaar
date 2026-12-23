# SEO + AI Discoverability Audit — Stage 3

**Date:** 2026-12-23 · **Type:** audit-only. No code, config, account or
deployment changes. No commits.

**Important context:** Stage 1 (JSON-LD, metadata) and Stage 2 (legacy
redirects) were committed as `4e0f76a` and are **live in production** —
verified during this audit. This report therefore audits the *current*
production state, which already includes both stages.

---

## 1. Executive summary

The technical foundation is now genuinely strong: valid JSON-LD
(`LocalBusiness` + founder `Person`) on every page, correct canonicals
on the apex origin, per-project Open Graph, working 308s for all legacy
`/hi*`/`/hi-Deva*` URLs, a clean 9-URL sitemap, and unrestricted access
for every tested search and AI crawler.

The remaining discoverability risks are **off-site, not on-site**:

1. **Entity confusion — a second "KALAKAAR DESIGN STUDIOS" listing
   exists** in Rukanpur, Patna (Pillar No. 7, SBI Officer's Colony,
   800014) carrying the same website URL. Whether it is a duplicate
   Google Business Profile, an old location, or a genuinely different
   firm must be confirmed by the client — it directly undermines the
   "distinct business entity" goal.
2. **NAP inconsistency across citations:** Houazz/directory listings
   show "H.NO. 362 … 846003" while the site and GBP mirror show
   "382 … 846001". NAP consistency is the cheapest local-SEO win
   available.
3. **Legacy WordPress index residue:** Google still indexes the old
   WordPress "Hello world!" post on this domain. Query-string URLs
   consolidate correctly via canonical, but path-based WP URLs now 404
   — GSC Coverage review needed.
4. **GSC/Bing account access was unavailable** — all dashboard findings
   below are documented as required manual checks, not verified facts.

---

## 2. Google Search Console findings

**Access:** not available — no Search Console credentials in this
environment. Nothing below is verified GSC data; it is the checklist of
what must be inspected.

### Manual checks required (priority order)

| Check | Why it matters now |
|---|---|
| **Coverage → Page indexing** | Look for: (a) legacy `/hi*` URLs previously 404ing — should now show as "Page with redirect" (308) and drop out; (b) old WordPress URLs (`/hello-world/`, `/home`, `/?p=1`, `/category/*`, `/wp-content/*`) — expect 404s or canonical consolidation; (c) any `/en/*` soft-404s |
| **Sitemaps report** | Confirm `sitemap.xml` submitted, "Success", 9 discovered URLs, last-read date recent |
| **Enhancements → Breadcrumbs/Product** | N/A — no such markup; check "Profile page"/structured-data enhancement if LocalBusiness surfaces |
| **Core Web Vitals / HTTPS / Mobile Usability** | HTTPS already enforced (HSTS live); mobile is responsive by design — verify field data once traffic exists |
| **Performance → Queries** | Establish baseline for brand queries ("kalakaar design studios", "कलाकार डिज़ाइन") and local queries ("architect darbhanga", "interior designer darbhanga") |
| **URL Inspection on `/en` and one project page** | Confirm Google sees the canonical, title, and JSON-LD; request indexing if pages predate the Stage 1 deploy |
| **Removals/legacy** | If old WP URLs are heavily indexed, a temporary removal request may speed cleanup — only after confirming they 404 correctly |

**Expected-normal findings (do not treat as errors):**
- "Duplicate, Google chose different canonical" for `?p=1`-style URLs —
  verified the canonical correctly points to `/en`.
- Redirected `/hi*` entries — correct and desired.

---

## 3. Bing Webmaster Tools findings

**Access:** not available — Bing WMT verification status unknown.

### Manual steps

1. Verify the site at `bing.com/webmasters` — fastest path is **import
   from Google Search Console** once GSC is verified.
2. Submit `https://kalakaardesignstudios.com/sitemap.xml`.
3. Check **Site Explorer / Index explorer** for coverage and the
   **URL Inspection** tool on `/en` and one project page.
4. Review **Crawl information** for robots.txt interpretation —
   Bingbot received HTTP 200 in UA probes, so no blocking is evident.
5. Check **Search Performance** for query data after a few weeks.

Bing matters beyond Bing itself: its index feeds Copilot and is widely
used by other answer engines. There is no evidence of a Bing presence
today — treat verification as a P1 task.

---

## 4. Technical crawlability audit (live, verified 2026-12-23)

### robots.txt — verified

```
User-Agent: *
Allow: /
Sitemap: https://kalakaardesignstudios.com/sitemap.xml
```

Allow-all, correct apex sitemap URL. No AI-crawler groups — see §6.

### sitemap.xml — verified

9 URLs, all on `https://kalakaardesignstudios.com/en…`, matching the
complete public surface. No `lastmod`, no `x-default` alternate
(cosmetic; canonical tags do emit `x-default`).

### Redirect & status matrix — verified

| Request | Result | Assessment |
|---|---|---|
| `/` | 307 → `/en` | OK (locale prefix) |
| `/hi`, `/hi/projects`, `/hi-Deva`, `/hi-Deva/*` | **308** → `/en` equivalent | **Fixed in prod — Stage 2 verified live** |
| `www.` / `http://` | 301 → apex https | Correct |
| `/en/`, `/en/projects/` | 308 → no-trailing-slash | Correct |
| `/EN` | 307 → `/en` | Case-normalised by intl layer — fine |
| `/en/does-not-exist`, `/en/hi` | real 404 | Correct |
| `/llms.txt`, `/manifest.webmanifest` | 404 | Expected (not implemented) |
| `/home`, `/hello-world`, `/blog`, `/wp-content/` | 307 → `/en/*` → 404 | Old WordPress paths — see §5 |
| `/?p=1` | 307 → `/en?p=1` → 200, canonical `/en` | Consolidates correctly |

### Per-page verification (all 9 routes, curl)

- **Titles/descriptions:** unique per page; homepage now
  `Kalakaar Design Studios — Architecture & Interior Design in
  Darbhanga, Bihar` + descriptive meta. ✔
- **Canonicals/hreflang:** apex origin, `en` + `x-default`. ✔
- **JSON-LD:** exactly **one** `application/ld+json` block per page;
  parses cleanly; `LocalBusiness` (`#organization`) + `Person`
  (`#founder`) with `founder`/`worksFor` links; NAP matches
  `siteConfig`. ✔ (Stage 1 verified live)
- **Open Graph:** per-project `og:url`, hero image, `og:image:alt`;
  `site_name`/`type`/`locale` preserved; `twitter:card` +
  `twitter:image` follow. ✔
- **SSR content:** project pages serve full narrative HTML (concept,
  features, materials, location/status) — verified text extraction.
- **Images:** 30 `<img>` on a project page, **0 missing alt**; served
  `image/jpeg` 200; `next/image` optimisation active.
- **Internal linking:** header/footer link all 6 sections; project index
  and cards link all 3 projects; **no orphan pages** detected.
- **Crawler UAs:** Googlebot, Googlebot-Image, OAI-SearchBot, GPTBot,
  ClaudeBot, Claude-SearchBot, Claude-User, ChatGPT-User,
  meta-externalagent, meta-webindexer, meta-externalfetcher, Bingbot,
  Applebot-Extended, Google-Extended → **all HTTP 200** on `/en`.
- **Headers:** HSTS present, `x-content-type-options: nosniff`,
  `x-powered-by: Next.js` (informational), no `X-Robots-Tag`, no CSP.
- **Mobile:** responsive verified in prior audits (no overflow at
  360–1440px); field CWV data unavailable (no RUM).

### Broken links / orphans

None found in served HTML. The only 404 surfaces are intentional
(catch-all, `/en/hi*`, retired WP paths).

---

## 5. Local SEO and business entity audit

### NAP consistency — the biggest verified issue

| Source | Address shown | Match? |
|---|---|---|
| Website (all pages, `siteConfig`) | 382, Ar. Anurag Aman, Benta - Ayachi Nagar Rd, Darbhanga, Bihar **846001** | reference |
| Google Business Profile (via exa.ai mirror) | H.NO. 382, AR. ANURAG AMAN, Benta - Ayachi Nagar Rd, Benta, Laheriasarai, **846001** | ~match |
| Houzz profile | H.NO. **362**, AYACHI NAGAR, BENTA, P.O DMC CAMPUS, DARBHANGA, Bihar **846003** | **MISMATCH** (362 vs 382; 846003 vs 846001) |
| artsofarchitecture.com mention | H.No. 382 … Bihar **846003** | partial mismatch (PIN) |
| plyinsight.com | Darbhanga **846003** | partial mismatch (PIN) |
| interiola.com | H.NO. 382, Ayachi Nagar, Benta, Darbhanga **846003** | partial mismatch (PIN) |

Phone `+91 82391 46691` and email match across website and GBP mirror.
GBP lists `http://www.kalakaardesignstudios.com/` — resolves correctly
via 301.

**Action:** client should standardise on the approved address
("382, Ar. Anurag Aman, Benta - Ayachi Nagar Rd, Darbhanga, Bihar
846001, India") and correct Houzz/other citations. Note "Ar. Anurag
Aman" embedded in the street line is unusual — confirm it is the
intended registered address format before propagating it everywhere.

### Entity confusion — second same-name listing (HIGH)

A **second** "KALAKAAR DESIGN STUDIOS" architecture-firm listing exists
in **Rukanpur, Patna** (Pillar No. 7, SBI Officer's Colony, Manorma,
H.No. 2/32, Bailey Rd, 800014) — different address, different
coordinates, 5.0/22 reviews, and it cites
`kalakaardesignstudios.com/home` as its website. Possibilities:
(a) a duplicate/old GBP for the same business, (b) a different business
sharing the name, (c) a relocated studio. **Client must check GBP
manager — this is the single most important entity task.**

### Existing genuine profiles/citations (verified via search results)

- **Google Business Profile** — exists, category "Architecture Firm",
  5.0★/96 reviews (per exa.ai mirror), Mon–Sat 9–6, Sunday closed,
  phone/email/website populated, Facebook linked.
- **Facebook** — `facebook.com/1558046637824965` ("Studio Kalakaar",
  ARCHITECTURE | INTERIOR | LANDSCAPE | ART) — **verified genuine
  candidate for `sameAs`** pending client confirmation.
- **LinkedIn** — `linkedin.com/in/ar-anurag-aman-b85a05137`
  (Ar. Anurag Aman, Principal Architect; uses singular "Kalakaar
  Design Studio" — naming variant to reconcile).
- **Houzz** — professional profile, 5.0★/29 reviews, but stale
  address (362/846003).
- **BidandBuild** — architect provider listing, 5.0★/14 reviews.
- **artsofarchitecture.com** — blog mention (Sep 2024), #1 in their
  Darbhanga architects list — a genuine editorial citation.
- **plyinsight.com, interiola.com** — directory listings (846003 PIN).
- **No verified Instagram** found; `docs/CLIENT-DATA.md` still lists
  the handle as pending.

### GBP manual checks (do not change without client)

- Resolve/merge the duplicate Rukanpur listing.
- Confirm primary category ("Architect" vs "Architecture firm") and
  whether secondary categories (Interior designer, Interior designer,
  Construction company) are justified.
- Confirm service-area vs storefront settings, hours accuracy,
  photo freshness, and that the website link uses the canonical
  `https://` apex (currently `http://www.` — works, but canonical is
  better).
- Add the project photos (already rights-cleared client assets) to GBP.

---

## 6. AI search discoverability audit

### What AI systems can extract today (verified live)

- Identity: name, "architecture and interior design studio", founder
  name/role, full address, phone, email — all in SSR HTML **and**
  JSON-LD `@id`-linked entities.
- Services: six services on `/services`; project facts on detail pages.
- The Devanagari brand line (`कलाकार डिज़ाइन स्टूडियोज़`) appears in the
  footer — a genuine disambiguation signal for Hindi queries.

### Crawler access — verified, recommendation

All search **and** training crawlers currently receive HTTP 200
(probed live): OAI-SearchBot, GPTBot, ClaudeBot, Claude-SearchBot,
Claude-User, ChatGPT-User, meta-webindexer, meta-externalagent,
meta-externalfetcher, Bingbot, Applebot-Extended, Google-Extended.

**Recommendation:** keep the current allow-all posture for now. Rationale:
(a) this is a portfolio site whose imagery and project write-ups are
the product — blocking training crawlers would reduce the studio's
presence in model knowledge without improving search rankings;
(b) search/answer crawlers must stay allowed regardless; (c) the
decision is the client's — document it, revisit only if the client
objects to training use. If a policy is later desired, the Phase 0
audit's verified crawler taxonomy applies: allow
OAI-SearchBot/Claude-SearchBot/meta-webindexer/Googlebot/Bingbot,
optionally disallow GPTBot/ClaudeBot/Google-Extended/
meta-externalagent/Applebot-Extended — noting user-triggered fetchers
(ChatGPT-User, Claude-User, meta-externalfetcher) may bypass robots.txt
anyway.

### Gaps

- **`llms.txt` — 404.** Cheap supplementary file; not a ranking
  mechanism. Optional P2.
- **No `sameAs` in JSON-LD** — Facebook/LinkedIn/Houzz profiles now
  verified to exist; adding `sameAs` is a legitimate next step *once the
  client confirms the canonical profile URLs* (Facebook ID and LinkedIn
  slug are known; Houzz/BidandBuild URLs retrievable).
- **Entity ambiguity:** the duplicate Rukanpur listing and the
  "Kalakaar Design Studio" (singular) LinkedIn variant give AI systems
  conflicting signals — resolving NAP/name consistency off-site matters
  more than any further on-site markup.
- **No `geo` coordinates in schema** — correctly omitted (unverified);
  GBP mirror shows 26.12842, 85.910122 — only add if client confirms
  the pin matches the address.
- **No FAQ/QA content** — not required; the site already answers the
  core entity questions plainly.

---

## 7. Competitor and brand differentiation

### Verified competitors in Darbhanga/Bihar (from live search results)

| Business | Location | Notes |
|---|---|---|
| Yogeeta Interior Pvt. Ltd. | Said Nagar, Laheriasarai, Darbhanga | Est. 1984/1988, 255+ projects, strong local presence |
| OmNi Architects | Rambagh, Darbhanga | Sustainable-design positioning |
| Design Plus Studio | Patna/Darbhanga | Architect + interiors, location pages |
| Shiv Sarth Associates | Koilasthan, Darbhanga | Vastu + AutoCAD + 3D walkthroughs |
| Ar Yuvraj Abhishek | Bishanpur Benta, Darbhanga | Interiors + architecture |

Kalakaar already ranks #1 in at least one curated Darbhanga architect
list (artsofarchitecture.com) — a genuine authority signal most local
competitors lack.

### Name-conflict assessment

- The **Rukanpur "KALAKAAR DESIGN STUDIOS"** listing is the only direct
  same-name conflict found in Bihar. Nationally, "Kalakaar" is a common
  Hindi word (कलाकार = artist) — generic-name weakness; the saving
  grace is the unique domain, Devanagari name, and Darbhanga address.
- Differentiation assets already live: named architect (Ar. Anurag
  Aman), real named projects with locations, drawing-to-visualisation
  honesty labels, and the only studio in the region (found) leading a
  curated national list.

### Opportunities (no copying)

- Project case studies are the strongest differentiator — deepen them
  only with client-approved facts.
- The Houzz/GBP review profiles are real social proof — keep NAP
  identical to the site.
- A genuine Instagram presence (pending client) would add a visual
  `sameAs` and local discovery channel.

---

## 8. Prioritized implementation roadmap

### P0 — Critical

| # | Problem | Evidence | Fix | Complexity | Approval? |
|---|---|---|---|---|---|
| P0-1 | Duplicate/conflicting "KALAKAAR DESIGN STUDIOS" GBP listing in Rukanpur | exa.ai place records | Client verifies in GBP Manager; merge/remove duplicate; confirm which entity is canonical | Manual | Client account |
| P0-2 | GSC coverage unknown — possible indexed WP URLs and historical `/hi` 404s | `site:` shows WP "Hello world!" indexed; `/home`,`/hello-world` now 404 | Inspect GSC Coverage; submit sitemap; request indexing on key pages; monitor redirect consolidation | Manual | Client account |
| P0-3 | NAP mismatch (362/846003 vs 382/846001) on Houzz & directories | search results | Correct citations to approved address; prioritise Houzz (has reviews) | Manual | Client approval for each listing |

### P1 — High impact

| # | Problem | Evidence | Fix | Complexity | Approval? |
|---|---|---|---|---|---|
| P1-1 | No Bing WMT verification | no evidence of presence | Import from GSC, submit sitemap | Manual | Client account |
| P1-2 | `sameAs` absent despite real profiles | FB/LinkedIn/Houzz verified | Add `sameAs` to JSON-LD after client confirms canonical URLs | Code (small) | Client confirms URLs |
| P1-3 | GBP website link is `http://www.` | exa.ai mirror | Update to `https://kalakaardesignstudios.com` | Manual | Client account |
| P1-4 | Section titles single-word; projects-index title truncates | Phase A audit F-A-04/05 | Message-file edits | Low | No |
| P1-5 | Project "Designed by" attribution missing | Phase A audit F-AI-02 | Add approved wording line | Low | **Client wording required** |
| P1-6 | Sitemap `lastmod` + `x-default` parity | live sitemap | `sitemap.ts` small change | Low | No |

### P2 — Longer-term

| # | Problem | Evidence | Fix | Complexity | Approval? |
|---|---|---|---|---|---|
| P2-1 | No `llms.txt` | 404 | Static file in `web/public` | Low | No |
| P2-2 | Manifest/apple-touch-icon/SVG icon missing | 404s | Assets + `layout.tsx` metadata | Low | Needs icon assets |
| P2-3 | Alt text repetitive across sibling images | Phase A audit | Enrich `home.media` alt strings | Low | No |
| P2-4 | No Instagram/verified social ecosystem | CLIENT-DATA pending | Client creates/verifies profiles → `sameAs` | Manual | Client |
| P2-5 | AI-crawler policy undocumented decision | robots allow-all | Client decision; optional explicit groups | Low | Client decision |
| P2-6 | WP legacy URL cleanup | indexed "Hello world!" | GSC-driven; optional redirects for known old URLs | Manual/low | Client |
| P2-7 | Per-image descriptive alt + possible `CreativeWork` markup per project | audit | Content/code, later phase | Medium | No |

---

## 9. Sources and references

- Live site: `curl` verification of all routes, robots.txt,
  sitemap.xml, headers, meta, JSON-LD, crawler UA probes (this audit).
- `docs/SEO-AI-DISCOVERABILITY-PHASE-A.md` (Phase A baseline),
  `docs/SEO-RELEASE-READINESS-REPORT.md` (release path),
  `docs/PROGRESS.md`, `web/src/**` (Stage 1+2 implementation).
- Web research (search results, 2026-12-23):
  - exa.ai place records for both "KALAKAAR DESIGN STUDIOS" listings
  - linkedin.com/in/ar-anurag-aman-b85a05137
  - houzz.in Darbhanga architects listing
  - artsofarchitecture.com Darbhanga architects blog
  - plyinsight.com, interiola.com, bidandbuild.in listings
  - yogeetainterior.com, architectsomni.com, designplusstudio.in,
    shivsarthassociates.com, kreatecube.com (competitors)
  - `site:kalakaardesignstudios.com` → indexed WordPress residue

---

## 10. Information/access still needed from the client

1. **Google Search Console** — property access or exported Coverage/
   Performance/Sitemaps reports.
2. **Bing Webmaster Tools** — verification (can import from GSC).
3. **Google Business Profile** — access to resolve the duplicate
   Rukanpur listing, confirm category/hours/photos, fix website URL.
4. **NAP confirmation** — is "382, Ar. Anurag Aman … 846001" the
   canonical citation format everywhere? (Houzz says 362/846003.)
5. **Canonical social URLs** — Facebook page ID `1558046637824965`
   (verified as "Studio Kalakaar"), LinkedIn slug, Houzz/BidandBuild
   profile URLs, Instagram handle (still pending per CLIENT-DATA.md).
6. **Project attribution wording** — approve or reject the proposed
   "Designed by" line.
7. **AI training-crawler policy** — allow (current) or restrict.
8. **Registered business name** — confirm "Kalakaar Design Studios"
   vs any proprietorship/other legal name for citation consistency.
