# SEO Stage 6 — First-Party Business Identity Correction Report

**Date:** 2026-12-23 · **Type:** implementation (first-party address
correction + llms.txt). No GBP, external-directory, DNS, GSC, Bing or
account changes. No commits, pushes, merges or deploys.

**Authoritative client facts applied:** postal PIN **846003** (supersedes
846001); full address "382, Ar. Anurag Aman, Benta - Ayachi Nagar Rd,
Darbhanga, Bihar 846003, India"; Darbhanga is the only business
location; no Patna/New Delhi firm; GBP untouched (working Maps pin
preserved); no `sameAs` until client approves canonical social URLs.

---

## 1. Files changed

| File | Change |
|---|---|
| `web/src/config/site.ts` | `studio.addressLines[2]` and `studio.address`: PIN 846001 → **846003**. Street, house number, phone, email, name unchanged. |
| `web/public/llms.txt` | Added `Location:` line with the full confirmed address + "(the studio's only location)". No other content changed. |
| `docs/CLIENT-DATA.md` | Address row updated to published 846003; PDF-notes paragraph annotated that the site was corrected in Stage 6. |
| `docs/PROGRESS.md` | Stage 6 entry added; Stage 5 "future candidates" PIN item marked done; Stage 1/2/4 headers already marked deployed. |
| `docs/SEO-AI-DISCOVERABILITY-STAGE-6-REPORT.md` | This report (new). |

**No changes to:** `structured-data.ts`, `maps.ts`, message files,
sitemap, robots, routing, proxy, or any component. The address fix
propagates automatically because every surface reads the single source
`siteConfig.studio`.

## 2. First-party address-source audit (Task 1)

Searched `web/src`, `web/public`, and docs for `846001`, `846003`,
`382, Ar. Anurag Aman`, and address literals:

- **`846001` in source:** only `web/src/config/site.ts` (2 literals) —
  **fixed**.
- **`846003`:** none in source before this change; `hi.json` /
  `hi-Deva.json` **do not exist** (en.json is the only message file and
  contains no PIN literals — verified by key dump).
- **Consumers of `siteConfig.studio` (all inherit the fix):**
  `contact/page.tsx`, `components/home/visit.tsx`,
  `components/consultation/consultation-studio.tsx`,
  `components/studio/*`, `components/studio-map.tsx`,
  `components/site-footer.tsx`, `components/contact/*`,
  `lib/maps.ts`, `lib/structured-data.ts`, `app/sitemap.ts`.
- **`lib/maps.ts`:** builds place/directions/embed URLs from
  `siteConfig.studio.address` — no hard-coded coordinates or place ID;
  unchanged. The embed re-resolves the address query via Google, so the
  working Maps location behaviour is preserved (no coordinate or pin
  data was altered anywhere).
- **`llms.txt`:** previously contained no address at all; now carries
  the confirmed address (Task 4).

## 3. Structured data (Task 3)

`web/src/lib/structured-data.ts` derives `PostalAddress.postalCode` by
parsing `siteConfig.studio.addressLines` — **no code change required**;
the emitted value is now 846003. Verified in served HTML:

```json
"postalCode": "846003",
"streetAddress": "382, Ar. Anurag Aman, Benta - Ayachi Nagar Rd"
```

One `LocalBusiness` (`#organization`) + one `Person` (`#founder`) per
page; `founder`/`worksFor` `@id` links unchanged. **Not added** (per
constraints): `sameAs`, `geo`, `aggregateRating`/`review`, `openingHours`,
`priceRange`, COA/credentials, awards, memberships, Patna/New Delhi
locations.

## 4. llms.txt (Task 4)

New lines under the header block:

```
- Location: 382, Ar. Anurag Aman, Benta - Ayachi Nagar Rd,
  Darbhanga, Bihar 846003, India (the studio's only location)
```

Darbhanga remains the only location described; no Patna/New Delhi
mention; project URLs, statuses and the render-labelling note unchanged.
Served as `200 text/plain`.

## 5. SEO/metadata regression (Task 5) — verified on prod build

| Check | Result |
|---|---|
| `/en`, `/en/contact`, `/en/consultation`, `/en/studio` | render **846003**, zero occurrences of 846001 |
| JSON-LD per page | 1 block, valid, `postalCode: 846003` |
| `sitemap.xml` | 9 `<url>` entries, 9 `x-default` alternates, apex origin |
| Canonicals / hreflang / OG / Twitter | unchanged (no metadata code touched) |
| `/hi/projects` | **308** → `/en/projects` |
| `robots.txt` | unchanged |
| `llms.txt` | 200 `text/plain` |

## 6. Validation commands & results (Task 6)

| Command | Result |
|---|---|
| `npx eslint src/config/site.ts src/lib/structured-data.ts` | clean |
| `npx tsc --noEmit` | clean **except** 8 pre-existing errors in gitignored, unimported `src/lib/motion/desktop.ts` (missing `gsap` dep — unrelated, file preserved untouched) |
| `node --test tests/*.test.mjs` | **23/23 pass** |
| `npx next build` | clean — all routes ◐ PPR (desktop.ts temporarily moved aside for the build's type-check, then restored) |
| Served-HTML checks (`next start` :4173) | see §5 |
| Residual `846001` search | see §7 |

## 7. Remaining occurrences of 846001

- `docs/CLIENT-DATA.md` — verbatim record of `ANURAG AMAN_PERSONAL
  INFO.pdf` contents (historical source document) + PROGRESS history +
  Stage 3/5 audit snapshots — **intentionally preserved** as
  point-in-time records; all carry superseded markers.
- `web/.next/` build cache — stale output from previous builds;
  regenerated on next build (the verified :4173 build already serves
  846003).
- **No source, message, public-asset or config file retains 846001.**

## 8. Unresolved client-dependent items

1. **GBP Manager check for Patna listing** (P0) — client confirms no
   Patna firm; ownership unproven; no auto action.
2. **Houzz NAP** — house number 362 → 382 (PIN already correct).
3. **`sameAs`** — awaiting canonical social URLs (Facebook
   `facebook.com/voidsandvolume` verified candidate).
4. **GSC/Bing WMT** — manual verification, sitemap submission, WP-URL
   coverage review (incl. dead `/home`).
5. **Legal name** ("Anurag Aman" vs "Anurag Aman Shah"), **COA
   registration**, **Gateway House** project, **Instagram** handle.
6. Optional future: `geo` coordinates, project attribution wording,
   legacy WP-path redirects if GSC shows equity.

## 9. Confirmation

No Google Business Profile, external directory, DNS, Search Console,
Bing or any other account was modified. No backend code touched. No
coordinates, ratings, hours, credentials or unverified claims added.
Working tree contains only the files listed in §1 plus pre-existing
untracked audit docs; `src/lib/motion/desktop.ts` preserved.
