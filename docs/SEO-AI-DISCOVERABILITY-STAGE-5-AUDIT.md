# SEO Stage 5 — Off-site Entity Consistency & Search Discoverability Audit

**Date:** 2026-12-23 · **Type:** audit-only. No code, account, GBP,
directory, DNS, GSC or Bing changes. No commits.
**Updated:** 2026-12-23 with latest client confirmations (§0) — earlier
assumptions superseded are marked **[superseded]**.

**Production state verified live:** Stage 4 is deployed — `llms.txt`
returns 200 `text/plain`, sitemap emits `lastmod` + `x-default`, new
section titles are live, JSON-LD `LocalBusiness`+`Person` present on
all pages (no `sameAs` — correctly, pending client confirmation).

---

## 0. Client confirmations (2026-12-23) — supersede earlier assumptions

The client has confirmed the following. Where they conflict with
statements below, **this section wins**.

1. **The correct Darbhanga postal PIN code is 846003, not 846001.**
   *(Earlier documents recorded 846001 as approved — superseded.)*
2. **The studio operates only in Darbhanga, Bihar.** There is no
   Kalakaar Design Studios office or firm in Patna, and none in New
   Delhi.
3. **The New Delhi (Hauz Khas) Google Business Profile** was not
   recognised by the client, has been discarded, and was marked
   temporarily closed; it is also shown as suspended. **No
   reinstatement or further changes** unless the client requests it.
4. **The genuine Darbhanga Google Business Profile is client-controlled
   and verified.** GBP Manager displays PIN 846003; the public listing
   previously displayed 846001. The client previously reported that
   changing the PIN through the manager caused Google Maps to lose the
   correct business location — **do not force an address edit; preserve
   the working Maps pin.** Public GBP data may take time to reflect the
   correct postal PIN.
5. **The Patna listing** is publicly visible and links to
   `kalakaardesignstudios.com/home` (redirects to `/en/home` → 404). It
   has no matching phone or email publicly listed. The only observed
   connection to the Darbhanga studio is the shared name and domain —
   **insufficient to establish ownership**. The client explicitly
   confirms no Patna firm exists. **Do not claim, merge, remove, or
   report the listing automatically.**

**Confirmed postal address:** 382, Ar. Anurag Aman, Benta - Ayachi
Nagar Rd, Darbhanga, Bihar **846003**, India.
**Currently displayed public GBP address:** same street address with
PIN **846001** (public display lag — see §3). These are deliberately
distinguished: the postal fact is 846003; the live GBP pin/display is a
working configuration the client has chosen to preserve.

---

## 1. Executive summary

The on-site entity work (Stages 1–4) is complete and live. The
remaining risk is entirely off-site: search results carry **three
"KALAKAAR DESIGN STUDIOS" Google Business Profile listings** —
Darbhanga (client-verified; the only real location), New Delhi Hauz
Khas (unrecognised, discarded, suspended — leave untouched), and
Patna/Rukanpur (publicly visible; client confirms **no Patna firm
exists** — relationship to the studio unproven, no action taken).

NAP divergences are now narrowed: **846003 is the confirmed canonical
PIN**, so directory PINs of 846003 are *correct*, not mismatches. The
remaining citation problem is **Houzz's house number "362"** (vs
confirmed 382) — a client-approved correction target. The website's
own published address still says 846001 — flagged in §7 as a pending
application-data correction (out of scope for this docs-only stage).

A Facebook page was verified as genuine ("Studio Kalakaar | Darbhanga",
vanity `facebook.com/voidsandvolume`) — the first confirmed `sameAs`
candidate, still awaiting client sign-off.

---

## 2. Patna listing investigation

**Source:** exa.ai place mirror of the Google listing
(`exa.ai/library/place/8k6c3c0b5wr`), audited 2026-12-23.

| Field | Patna listing | Darbhanga GBP (exa mirror) |
|---|---|---|
| Name | KALAKAAR DESIGN STUDIOS | KALAKAAR DESIGN STUDIOS |
| Address | Pillar No. 7, SBI Officer's Colony, Manorma, H.No. 2/32, Bailey Rd, opp. Jagdeo Path, Jyotipuram Colony, Rukanpura, **Patna 800014** | H.NO. 382, AR. ANURAG AMAN, Benta - Ayachi Nagar Rd, Benta, Laheriasarai, Darbhanga **846001** *(public display; confirmed postal PIN is 846003 — see §0)* |
| Coordinates | 25.60778, 85.073757 | 26.12842, 85.910122 (~200 km apart) |
| Rating | 5.0 / 22 reviews | 5.0 / 96 reviews |
| Phone/Email | **none listed** | +91 82391 46691 / architecture@… |
| Website | `kalakaardesignstudios.com/home` | `kalakaardesignstudios.com` |

### Evidence assessment

**Confirmed facts:**
- The listing is publicly visible in search results (exa.ai mirror,
  2026-12-23).
- Its only connections to the Darbhanga studio are the identical business
  name and the same domain.
- Its website link points to `/home` — a **dead path**: live check shows
  `/home` → 307 → `/en/home` → **404**. The link format is a
  WordPress-era path, suggesting the listing predates the current site.
- **Client confirmation (2026-12-23): no Kalakaar Design Studios firm
  exists in Patna.** The listing therefore does not represent a real
  second office of the business.

**Cannot be confirmed:**
- No shared phone, email, owner name, photo set, or review overlap is
  visible in public data — nothing ties it to Ar. Anurag Aman or the
  Darbhanga studio beyond name + domain.
- Possible explanations (all speculative): an old/duplicate GBP created
  for the business at some earlier point, an unrelated business that
  coincidentally shares the name and registered the same domain, or a
  suspended/abandoned profile still syndicated.

### Recommended next step (no action taken)

Because the client confirms no Patna firm exists **and** the listing's
ownership is unproven, the safest path is client-side only:

- Client checks **Google Business Profile Manager** for a second
  "KALAKAAR DESIGN STUDIOS" profile at the Patna address:
  - If it appears there → it is client-owned: mark permanently closed
    or request merge via GBP support.
  - If it does **not** appear → it is an unclaimed third-party listing;
    a Google Business Profile redressal/report may be appropriate —
    still a client decision, not an agent action.
- **Do not** report, claim, merge or remove it from this side, and do
  not treat it as definitively owned by the client.

---

## 3. Public citation audit

All URLs checked live 2026-12-23 (HTTP status via curl; content via
search-index excerpts). PIN column now judged against the **confirmed
canonical PIN 846003**.

| Source | URL status | Business info visible | Issues |
|---|---|---|---|
| Website | 200, canonical apex | Approved street NAP; **PIN still 846001 in `siteConfig`** | Site data superseded by 846003 — pending app fix (§7) |
| Google Business Profile (Darbhanga) | n/a (dashboard) | 5.0/96 reviews, Mon–Sat 9–6, phone/email/website match | Manager shows PIN **846003** (correct); public listing displayed **846001** — public data may lag; client preserves working Maps pin, no forced edits |
| Facebook | 200 → `facebook.com/voidsandvolume` | og:title "**Studio Kalakaar \| Darbhanga**" — **verified genuine** | Vanity handle is unrelated-looking (`voidsandvolume`); canonical URL for `sameAs` should be confirmed by client |
| LinkedIn | 200 | Ar. Anurag Aman, "Principal Architect – Kalakaar Design Studios", Darbhanga; name variant "Kalakaar Design **Studio**" (singular) | Personal profile, not a company page; naming variant to note |
| Houzz | 200 | 5.0/29 reviews | **Stale NAP:** "H.NO. **362** … 846003" — house number wrong (confirmed 382); PIN now correct |
| BidandBuild provider | 200 | "Principal Architect", 5.0/14 reviews, serves Darbhanga | — |
| BidandBuild article | 200 | Byline "Ar. Anurag Aman **Shah**, B.Arch MNIT Jaipur, **COA Registered**"; "Gateway House" project | **Name variant + COA claim + project not on website** — see §6 |
| artsofarchitecture.com | fetch failed (000) — search index confirms page | #1 in Darbhanga architects list; address "H.No. 382 … Bihar **846003**" | **Consistent** with confirmed NAP — no correction needed |
| plyinsight.com | 200 | Address "Darbhanga **846003**" | **Consistent** — no correction needed |
| interiola.com | 200 | "H.NO. 382, Ayachi Nagar, Benta, Darbhanga **846003**" | **Consistent** — no correction needed |

### NAP divergence summary (reassessed 2026-12-23)

- **PIN code:** confirmed canonical = **846003**. Houzz,
  artsofarchitecture, plyinsight and interiola all show 846003 —
  **already correct**. The outliers are: the website's own
  `siteConfig` (846001 — app fix pending) and the GBP *public display*
  (846001 — client preserves the working Maps pin; public data may
  catch up on its own).
  **[superseded]** Earlier revision treated 846001 as canonical and
  846003 as the mismatch — reversed by client confirmation.
- **Street number:** Houzz says **362**; everywhere else (including all
  confirmed-correct directories) says **382**. This is now the only
  remaining citation inconsistency — client should correct Houzz.
- **Name variants:** "Kalakaar Design Studios" (official) vs LinkedIn/
  BidandBuild "Kalakaar Design Studio(s)" — cosmetic; sameAs will help
  engines reconcile.

### sameAs readiness

| Profile | Verification status | sameAs-ready? |
|---|---|---|
| Facebook `facebook.com/voidsandvolume` (ID 1558046637824965) | Page title verified "Studio Kalakaar \| Darbhanga" | Yes — pending client confirmation of canonical URL |
| LinkedIn `linkedin.com/in/ar-anurag-aman-b85a05137` | 200, correct person | Personal profile — include only if client approves representing the founder |
| Houzz / BidandBuild / plyinsight / interiola | 200, business listings | Directory profiles — weaker sameAs value; optional |
| Instagram | Not found | Still pending per CLIENT-DATA.md |

---

## 4. Search-engine discoverability

### Publicly verified now

- `robots.txt` allow-all with correct sitemap URL; `sitemap.xml` has 9
  URLs with `lastmod` + `x-default` (Stage 4 live).
- Canonicals, titles, OG, JSON-LD all on apex origin — verified live.
- `/hi*` legacy redirects return 308 (Stage 2 live).
- `llms.txt` live at `/llms.txt` (200, text/plain).
- Bingbot and all AI crawlers receive HTTP 200 (Stage 3 probes;
  unchanged since).

### Requires client account access (cannot verify)

**Google Search Console:**
1. Coverage → look for old WordPress URLs (`/hello-world/`, `/home`,
   `/?p=1`, `/category/*`) — path-based ones now 404; `?p=` consolidates
   via canonical to `/en`. Decide whether 404s need redirect rules or
   simply age out. (The Patna listing's dead `/home` link is a related
   instance of this.)
2. Sitemaps report — confirm `sitemap.xml` "Success", 9 discovered.
3. URL Inspection on `/en` — confirm canonical + JSON-LD detected;
   request indexing if the page was last crawled before Stage 1.
4. Performance baseline for brand + "architect darbhanga" queries.

**Bing Webmaster Tools:**
1. Verify site (import from GSC once verified).
2. Submit sitemap; run URL Inspection on `/en`.
3. Review crawl stats for robots.txt interpretation (Bingbot already
   gets 200 publicly).

Publicly checkable Bing facts: `bing.com` search for the brand shows
whether the domain is already indexed — worth a manual look; no
verification tag exists on the site (Bing offers meta-tag verification
as an option if DNS/GSC import isn't used).

---

## 5. AI discoverability

### Current state (verified live)

- JSON-LD: one `LocalBusiness` (`#organization`) + `Person`
  (`#founder`) per page; `founder`/`worksFor` linked; NAP from
  `siteConfig`. **No `sameAs`** — correct until client confirms URLs.
- `llms.txt` live with verified facts only.
- Content is factual and extractable; render-vs-photo labelling is
  honest (helps citation trust).

### Evidence-backed recommendations (future stage, no action now)

1. **Add `sameAs`** once client confirms canonical URLs — Facebook is
   verified genuine; LinkedIn optional (personal profile).
   Expected benefit: entity reconciliation across knowledge panels and
   answer engines. Complexity: trivial (one array in
   `structured-data.ts`).
2. **Resolve the Patna listing's status** — an unclaimed third-party
   listing with a dead website link is the top remaining source of
   entity confusion for both search engines and AI answers. Client-side
   GBP Manager check first (§2); no automatic action.
3. **Correct Houzz NAP** — house number 362 → 382. All other audited
   citations already match the confirmed 846003 PIN.
4. **Correct the site's published PIN** — `siteConfig` still emits
   846001; client-confirmed postal PIN is 846003. This is an
   application-data change for a future stage (§7).
5. **Optional `geo` in JSON-LD** — only if client confirms the GBP pin
   coordinates (exa mirror shows 26.12842, 85.910122 — unverified,
   do not add yet).
6. **Do NOT add**: ratings, hours, COA credentials, awards — the
   BidandBuild "COA Registered" byline is a third-party claim, not
   website-approved data; the site correctly omits COA pending client
   confirmation (`siteConfig.architect.coaRegistration = null`).

---

## 6. Notable new finding — BidandBuild author byline

`bidandbuild.in/articles/gateway-house-…` is authored "Ar. Anurag Aman
**Shah**, B.Arch MNIT Jaipur, **COA Registered**" and describes a
"Gateway House" conceptual project **not present on the website**.

- Name variant: site uses "Ar. Anurag Aman"; byline adds "Shah".
- "COA Registered" is asserted publicly but unverified on-site.
- "Gateway House" is client-approved content on a third-party platform
  but absent from the site's project data.

**Client questions:** Is "Anurag Aman Shah" the full legal name? Is the
COA registration real and publishable? Should Gateway House be added to
the portfolio (it would need the same media_kind/alt/provenance
standards)? Until answered, no change — but this is a genuine
third-party citation worth claiming/curating.

---

## 7. Prioritised actions

### Client account actions (no code)

| # | Action | Priority |
|---|---|---|
| 1 | Check GBP Manager for the Patna listing; decide merge/close/report per §2 — client confirms no Patna firm exists | P0 |
| 2 | Fix Houzz house number (362→382); PIN already correct at 846003. plyinsight/interiola/artsofarchitecture need no changes | P1 |
| 3 | Confirm canonical social URLs for `sameAs` (Facebook vanity URL, LinkedIn, others) | P1 |
| 4 | GSC: coverage review (WP URLs incl. dead `/home`), sitemap status, URL inspection, indexing requests | P1 |
| 5 | Bing WMT: verify + submit sitemap | P1 |
| 6 | Confirm legal name ("Anurag Aman" vs "Anurag Aman Shah") and COA status | P2 |
| 7 | Decide whether Gateway House belongs on the site | P2 |
| 8 | Instagram handle (still pending) | P2 |

### Proposed future code stage (Stage 6 candidates)

- **Update published PIN 846001 → 846003** in `web/src/config/site.ts`
  (and any message-file address strings) — client-confirmed 2026-12-23;
  affects contact page, JSON-LD NAP, footer maps link. Requires the
  standard web lint/typecheck/build validation.
- `sameAs` array in `structured-data.ts` (blocked on #3).
- Optional `geo` coordinates (blocked on client pin confirmation).
- Project attribution line (blocked on approved wording).
- Optional: 301 rules for known legacy WordPress paths if GSC shows
  meaningful equity in them (e.g. `/home` → `/en/studio`?) — only with
  GSC data.

---

## 8. Evidence limitations

- exa.ai place records are mirrors of Google Business Profile data —
  treated as indicative, not authoritative; GBP Manager is the source
  of truth (client-only).
- Facebook/LinkedIn/Houzz were verified by HTTP 200 + page titles/
  search-index excerpts, not authenticated sessions.
- artsofarchitecture.com could not be fetched directly (connection
  failure); its content is cited from search-index excerpts.
- No GSC, Bing WMT, GBP Manager, or analytics access was available —
  all dashboard findings are documented as required manual checks.
- The Patna listing's relationship to the studio is **unproven**; the
  client confirms no Patna firm exists, but the listing's ownership is
  unknown — all linkage statements remain explicitly marked as such.
- Client confirmations in §0 are recorded as authoritative for business
  facts; they do not constitute verification of any listing's ownership.
