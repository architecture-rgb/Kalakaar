# Production-Readiness Audit — Kalakaar Design Studios

Date: 2026-12-21 · Scope: full-site audit (frontend Next.js 16.5.1 + Django 5.2.20 API).
Audit-only — no application code, configuration, dependencies, environment files,
assets, schemas or deployment settings were modified. No commits, pushes or deploys.

Evidence basis: source inspection, production build (`next build`, `.next`),
Playwright rendering at 360/390/768/1024/1440px in light and dark themes,
HTTP header checks, `manage.py check --deploy`, Django test suite (SQLite),
Node test suite, `npm audit`, and `pip list --outdated`. Lighthouse/Core Web
Vitals field data was **not** available (see §12).

---

## 1. Executive summary

The site is in **good shape for launch** — unusually disciplined for its size:
strict TypeScript, minimal dependency surface (4 runtime deps), semantic HTML,
complete alt text, working reduced-motion fallbacks, a hardened enquiry
endpoint (validation, honeypot, scoped throttling, idempotency, no PII echo),
and a backend whose production settings are genuinely deployable
(DEBUG-off boot guards, proxy-aware security flags, WhiteNoise, env-driven
CORS/secrets).

**No Critical defects were found.** The launch blockers are operational, not
code defects:

- **P0-01** — `NEXT_PUBLIC_SITE_URL` is not set in `web/.env`; canonical
  URLs, Open Graph URLs, `robots.txt` and `sitemap.xml` all emit
  `http://localhost:3000`. If the production host does not define this
  variable, every canonical/sitemap/OG URL is wrong.
- **P0-02** — Frontend hosting is undecided; only the Django API has a
  codified deploy (`render.yaml`). Frontend env vars
  (`NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_API_URL`,
  `NEXT_PUBLIC_WHATSAPP_NUMBER`, `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_API_KEY`)
  must be set on whatever host is chosen. `docs/RENDER-DEPLOYMENT.md` and
  `docs/BACKEND-PRODUCTION-READINESS-AUDIT.md` are referenced but **do not
  exist**.

Top quality risks: the ~2 MB hero MP4 and the site-wide scroll-scrubbed
background video are the dominant performance costs on slow 4G; no JSON-LD
structured data; no frontend error boundary; API content contract still
requires `hi` translations the English-only site no longer produces.

---

## 2. Actual architecture and route inventory

### Frontend (verified against source, not docs)

- Next.js 16.5.1 App Router, React 19.3.1, TypeScript strict, Tailwind 4.3.3,
  next-intl 4.17.2. `cacheComponents: true` + `partialPrefetching: true`;
  every route builds as Partial Prerender (◐).
- Runtime deps: `next`, `react`, `react-dom`, `next-intl` only. `npm audit
  --omit=dev`: **0 vulnerabilities**.
- Fonts actually loaded: **Space Grotesk + Manrope** via `next/font/google`
  (self-hosted woff2). ⚠ AGENTS.md and `docs/FREE-TIER-HOSTING-ASSESSMENT.md`
  still say Cormorant Garamond + Noto Sans Devanagari — documentation drift
  (F-ARCH-02).
- i18n: `locales: ["en"]`, `localePrefix: "always"`. `/hi*` and `/hi-Deva*`
  308-redirect to `/en*` equivalents (verified). Bare `/projects` → 307 →
  `/en/projects`. `alternateLinks: false`; canonicals/hreflang emitted
  manually via `localeAlternates()`.

**Public routes (10 page routes + sitemap/robots):**

| Route | Type | Notes |
|---|---|---|
| `/en` | static ◐ | Homepage (Phase 2 structure) |
| `/en/projects` | static ◐ | Index, 3 `DesignStudy` sliders |
| `/en/projects/[slug]` | static ◐ ×3 | `generateStaticParams`; `instant = false` |
| `/en/services` | static ◐ | |
| `/en/studio` | static ◐ | |
| `/en/consultation` | static ◐ | Only page with a client form |
| `/en/contact` | static ◐ | Google Maps Embed iframe |
| `/en/*` (catch-all) | — | `[...rest]` → `notFound()` |
| `/en/nonexistent` | — | `not-found.tsx` (verified 404) |
| `/robots.txt`, `/sitemap.xml` | static | Env-dependent base URL |

Project slugs: `aranya-courtyard-house`, `meera-mansion`, `mithila-torana`.

### Backend (verified)

- Django 5.2.20 + DRF 3.18.3, modular monolith: `apps.core` (health),
  `apps.content` (projects read API + consultations POST), `apps.whatsapp`
  (click analytics POST).
- Endpoints: `GET /api/v1/health/`; `GET /api/v1/projects/` (+ filters,
  `?slug=` lookup); `POST /api/v1/consultations/`; `POST
  /api/v1/whatsapp/clicks/`; `/admin/`.
- `render.yaml` Blueprint: Render Free web service, gunicorn 2 workers,
  migrations in `buildCommand`, health check `/api/v1/health/`, Neon Free
  Postgres via `DATABASE_URL`. `.env.example` is thorough and current.
- **Contract drift:** `ProjectSerializer`/`LocalizedTextField` still require
  `{en, hi}` translations and `web/src/types/api.ts` still declares
  `Locale = "en" | "hi"` — but the site is English-only and no `hi` content
  is produced (F-BE-01).
- The frontend **does not consume** `GET /projects/` or `fetchHealth()` —
  all content is static TS (`src/content/*`). The content API is currently
  unused by the site; only consultations + WhatsApp clicks are live
  integrations.

---

## 3. Visual and responsive findings

Method: Playwright at 360/390/768/1024/1440px, light + dark, full scroll
sweep of every route on the production build (:4173).

| Route | 390px height | overflowX | broken imgs |
|---|---|---|---|
| `/en` | 9,631px | none | 0 |
| `/en/projects` | 4,578px | none | 0 |
| `/en/projects/mithila-torana` | 10,649px | none | 0 |
| `/en/services` | 9,256px | none | 0 |
| `/en/studio` | 11,481px | none | 0 |
| `/en/consultation` | 6,065px | none | 0 |
| `/en/contact` | 5,837px | none | 0 |

- **No horizontal overflow at any tested breakpoint on any route.**
- **No broken images.** All `<img>` carry `alt` (0 without alt on every
  route checked).
- Exactly one `<h1>` per page.
- Dark theme verified on homepage (hero, approach, visit+map); tokens are
  palette-swapped via CSS variables — consistent by construction.
- Mobile nav: `role="dialog"`, `aria-modal`, `aria-expanded`,
  `aria-current="page"`, labelled close button — correct.
- Fixed `MobileThemeToggle` verified previously (Phase 1 follow-up):
  clears footer text and Visit CTA at 360/390px.
- Consultation form: all 9 fields have associated `<label for>`,
  `aria-invalid`/`aria-describedby` on errors, `role="alert"`/`role="status"`
  live regions, focus moves to first invalid field.
- **Observation (not a defect):** `/studio` (11.5k px) and project detail
  pages (~10.6k px) are very long on mobile — same class of issue the
  client raised for the homepage in Phase 2. Recorded as R-03.
- Touch targets, hover/focus states, slider keyboard control all verified
  working (design-study `role="slider"`: ArrowRight 50→54, drag →80).

**No confirmed visual/responsive defects.** Minor: `X-Powered-By: Next.js`
response header (F-SEC-04, informational).

---

## 4. SEO findings

Verified in served HTML:

- Titles: per-page titles + `%s — Kalakaar Design Studios` template. ✔
- Meta descriptions on every page. ✔
- Canonical + `x-default` hreflang via `localeAlternates()`. ✔
- OG + Twitter card metadata present (layout-level). ✔
- `robots.txt` allows all + sitemap URL; `sitemap.xml` lists all 9 routes. ✔
- `/hi*` redirects permanent (308). ✔
- Heading hierarchy clean (1×h1/page, section `aria-labelledby`). ✔
- Image alt text complete. ✔

**Findings:**

- **F-SEO-01 (High, confirmed):** `NEXT_PUBLIC_SITE_URL` unset → canonical,
  OG image URL, robots sitemap and sitemap.xml all emit
  `http://localhost:3000`. Must be set to the production origin at deploy.
- **F-SEO-02 (Medium, confirmed):** No JSON-LD structured data anywhere —
  no `ProfessionalService`/`LocalBusiness` markup for the studio name,
  address, phone, email and service area (Darbhanga). All data needed is
  already approved in `siteConfig`. Local-SEO opportunity, not a defect.
- **F-SEO-03 (Low):** Sitemap `hreflang` alternates list only `en` and omit
  `x-default` (canonical tags do include it). Cosmetic inconsistency.
- **F-SEO-04 (Info):** Studio name/address/email are consistent across
  footer, contact, consultation and config — single source of truth in
  `siteConfig` verified.

---

## 5. Performance findings

Measured on prod build, localhost (lab values — see §12 for CWV limits):

- JS: ~172 KB encoded across 11 scripts on homepage (679 KB uncompressed
  total in `.next/static`). Lean.
- Images: served via `next/image` (`/_next/image`, webp, `sizes`-aware),
  ~650 KB encoded on homepage load. `public/images` is 31 MB of sources —
  fine because optimization happens at request time; largest sources are
  drawing PNGs up to 3.7 MB (lightbox requests are resized by
  `next/image`, but each unique size is optimized on first hit).
- Fonts: `next/font` self-hosted woff2 with preload links. ✔
- HTML: `Cache-Control: private, no-cache, no-store` on prerendered pages
  (PPR/postponed). Every HTML request renders at origin — acceptable at
  launch traffic, worth revisiting if the host supports ISR/CDN caching.
- `DOMInteractive` ≈ 0.66 s on localhost; real-user CWV unavailable.

**Findings:**

- **F-PERF-01 (High, confirmed):** Hero MP4 (`mithila-hero.mp4`,
  1,970 KB) attaches its `src` as soon as the hero is 20% visible — i.e.
  immediately on page load — and downloads in full on slow connections.
  The poster `<Image>` is **not** `priority`/preloaded, so the likely LCP
  element is not hinted. Competes directly with LCP on 4G.
- **F-PERF-02 (Medium, confirmed):** `ScrollBackground` mounts site-wide
  (locale layout): a fixed full-viewport video (`sunlight_casting.mp4`
  256 KB desktop / `Vertical_video.mp4` 348 KB mobile) plus scroll-driven
  `currentTime` seeks on every scroll frame (rAF-throttled). Deliberate
  design ("scroll video stays visible through transparent sections"), but
  it is a battery/INP cost on low-end Android and an extra ~300 KB on
  every route. No `Save-Data`/`connection.saveData` or effective-type
  gating.
- **F-PERF-03 (Medium, confirmed):** Google Maps Embed iframe is
  `loading="lazy"` in a fixed-ratio frame — good; but it loads on the
  homepage Visit section and contact page regardless of viewport, and the
  embed pulls several hundred KB of third-party JS when scrolled into
  view. Acceptable; noted.
- **F-PERF-04 (Low):** `_next/image` cache is 4 h
  (`max-age=14400`) — reasonable; sources are immutable so a longer
  `minimumCacheTTL`/immutable policy is possible.
- **F-PERF-05 (Info):** No third-party analytics/tracking scripts —
  cleanest possible third-party posture.

---

## 6. Accessibility findings

- Semantic landmarks, one h1/page, `aria-labelledby` sections, `role="img"`
  + `aria-label` on decorative media, `aria-hidden` on decorative video. ✔
- `:focus-visible` global outline (2 px, offset) — never removed. ✔
- Design-study slider: `role="slider"`, aria-orientation/min/max/now,
  Arrow/Home/End keys, drag with pointer capture, reduced-motion → static
  50/50 split with slider unfocusable. Verified live. ✔
- Mobile nav dialog semantics verified. ✔
- Form labels/errors/live regions verified (§3). ✔
- Videos: hero is decorative (`aria-hidden`, no controls, poster +
  `role="img"` label) — appropriate. Scroll background is `aria-hidden`. ✔
- Colour contrast: palette comments document AA-darkened accents; small
  `text-charcoal/30–75` utilities are remapped to `--color-foreground-muted`
  in CSS — deliberate contrast guard. No automated contrast scan was run;
  manual spot-check of muted text on paper backgrounds looked compliant.
- **F-A11Y-01 (Low, requires manual verification):** No axe/Lighthouse
  accessibility run was possible in this environment; keyboard traversal of
  the full page (skip-link presence not verified) and screen-reader pass
  remain manual checks. There is **no skip-to-content link** observed in
  the header markup — verify and consider adding (P2).
- **F-A11Y-02 (Info):** `MobileThemeToggle` and DirectionsButton have
  accessible names; DirectionsButton announces state via text change —
  acceptable.

---

## 7. Frontend architecture findings

- Server components by default; only 14/68 components are `"use client"`
  (theme, nav, sliders, form, lightbox, scroll FX) — appropriate boundary.
- No `dangerouslySetInnerHTML`, no `eval`, no client data fetching for
  content (all static). `apiFetch` uses `next:{revalidate:60}` correctly.
- `submission.ts` is a model client: health-poll → idempotent POST with
  `client_request_id`, 60 s deadline, 429 `Retry-After` handling, field-level
  error mapping — well engineered, fully unit-tested (Node `node:test`).
- Hydration: theme boot script (`beforeInteractive`) + `useSyncExternalStore`
  — standard, no mismatch risk observed.
- **F-FE-01 (Medium, confirmed):** No `error.tsx`/`global-error.tsx` —
  a runtime error in any section falls back to the framework default.
  Add route-level error boundaries (P1).
- **F-FE-02 (Low, confirmed):** `fetchProjects()`/`fetchHealth()` in
  `lib/api.ts` are dead code — content API unused by the frontend.
  Harmless; remove or wire up deliberately.
- **F-FE-03 (Low):** `enquiry-validation.ts` duplicates server-side rules
  (necessary for UX) — drift risk is mitigated by server being authoritative.
- **F-FE-04 (Info):** `.env.example` documents all four public vars
  correctly; `.env` is gitignored (verified `git check-ignore`).

---

## 8. Backend findings

Ran: `manage.py check` (clean), `manage.py check --deploy` under
production-like env (3 warnings, all explained below), `manage.py test`
(48 tests, SQLite) — **all pass**, `makemigrations --check` — no changes.
Local Postgres cluster (port 5433) was down; tests ran against SQLite per
the settings' supported path.

Strengths (verified, not assumed):

- Production boot guards: refuses DEBUG=false with dev SECRET_KEY or
  wildcard/empty ALLOWED_HOSTS. `generateValue` secret in render.yaml.
- `SECURE_SSL_REDIRECT`/secure cookies default on when
  `DJANGO_TRUST_PROXY=true` + DEBUG=false; HSTS explicitly opt-in (no
  preload); `X_FRAME_OPTIONS=DENY`; nosniff; referrer policy.
- `NUM_PROXIES=1` with rightmost-XFF throttle identity — spoof-resistant.
- Scoped throttles: consultations 5/h, whatsapp clicks 30/h.
- Consultation endpoint: server-side validation, honeypot silently
  dropped, idempotent `client_request_id` (unique constraint + race-safe
  IntegrityError path), minimal `{status:"received"}` receipt — **no PII
  echoed**. Replays of persisted keys exempt from throttle (deliberate,
  documented).
- `WhatsAppClick` stores only page_path/locale/cta_type/project_slug/
  service_id — **no IP, no user-agent, no PII, no message content**.
  `page_path` validated as site-relative. Confirms BLUEPRINT §6.
- Public projects API exposes only `publication_status=published` via
  custom manager; serializer is read-only.
- WhiteNoise compressed-manifest static storage in prod; logging to
  stdout, no request-body logging (PII-safe).
- Mock WhatsApp provider honestly reports `delivered=False`.

**Findings:**

- **F-BE-01 (Medium, confirmed):** `LocalizedTextField`/`LocalizedText`
  contract still mandates `hi` strings; serializers reject content without
  them. English-only site produces no `hi` — contract drift that will
  force dummy `hi` values into CMS content or break validation.
- **F-BE-02 (Medium, potential):** No CAPTCHA/Turnstile on the
  consultation POST — honeypot + 5/h/IP throttle only. A distributed
  attacker can still fill the inbox; consider Turnstile or stricter
  throttle before launch if spam is a concern. Requires business decision.
- **F-BE-03 (Low):** `/admin/` is exposed at the default path — standard,
  but ensure a strong unique staff password and consider `ADMIN_URL`
  obscurity only as defence-in-depth (not a substitute).
- **F-BE-04 (Low):** `check --deploy` warns HSTS/SSL-redirect unset — both
  are env-gated and correct under render.yaml (`TRUST_PROXY=true`,
  `SECURE_SSL_REDIRECT` defaults on). HSTS remains off by design; revisit
  post-launch.
- **F-BE-05 (Info):** `pip list --outdated`: asgiref 3.13→3.14,
  whitenoise 6.11→6.12, gunicorn 26.2→27.0.1 patch/minor behind;
  Django 5.2.20 is the supported LTS line (6.1 exists but is not required).

---

## 9. Security findings

| ID | Severity | Finding | Status |
|---|---|---|---|
| F-SEC-01 | Medium | Consultation POST has no bot challenge beyond honeypot+throttle | Confirmed (design gap, not vuln) |
| F-SEC-02 | Low | No frontend security headers (CSP, Referrer-Policy, Permissions-Policy) — Next.js emits none by default; `X-Frame-Options` absent on HTML responses | Confirmed |
| F-SEC-03 | Low | `X-Powered-By: Next.js` disclosed | Confirmed |
| F-SEC-04 | Info | Google Maps Embed key is `NEXT_PUBLIC_` (public by design); appears in client bundle — acceptable **only if** HTTP-referrer restrictions are set in Google Cloud and only the Maps Embed API is enabled | Requires manual GCP verification |
| F-SEC-05 | Info | No secrets in source; `.env` files gitignored; `render.yaml` uses `generateValue`/`sync:false` correctly | Confirmed clean |
| — | — | No injection/XSS surface found: no raw HTML rendering, ORM/DRF serializers throughout, parameterized queries, no file uploads, no SSRF surface (server never fetches user-supplied URLs) | Confirmed |
| — | — | CSRF: admin/session surfaces use Django defaults; public POSTs are AllowAny+throttled and carry no ambient authority | Confirmed |

---

## 10. Deployment and operations findings

- **Frontend hosting: undecided.** Prior assessment
  (`docs/FREE-TIER-HOSTING-ASSESSMENT.md`) recommends Netlify Free over
  Cloudflare (Cache Components incompatibility) — still the standing
  recommendation; verify it still holds for Next 16.5.1 before launch.
- **Backend:** `render.yaml` is complete and internally consistent —
  but references `docs/BACKEND-PRODUCTION-READINESS-AUDIT.md` and
  `api/.env.example` references `docs/RENDER-DEPLOYMENT.md`; **neither
  file exists** (F-OPS-01).
- **Required launch env vars — frontend:** `NEXT_PUBLIC_SITE_URL`,
  `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_WHATSAPP_NUMBER`,
  `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_API_KEY`. — **backend:** all present in
  render.yaml (`DJANGO_SECRET_KEY` generated, `DATABASE_URL` +
  `CORS_ALLOWED_ORIGINS` prompted).
- **Cold starts:** Render Free spin-down (~15 min) + Neon resume make the
  consultation wake-up/retry flow **mandatory** — it exists and is tested.
  First enquiry after idle may take up to ~60 s; the form communicates
  phases to the user.
- **Health checks:** `/api/v1/health/` returns 200 even when DB is
  "degraded" (deliberate, documented) — deploys won't flap, but monitoring
  must alert on `database:"degraded"` separately if desired.
- **No monitoring/error tracking** on either tier (no Sentry etc.) —
  platform logs only. Recommendation, not blocker.
- **Backups:** Neon Free has 6-hour restore window; assessment already
  recommends scheduled `pg_dump` to object storage — not yet implemented
  (P1).
- **Static/media:** all site media in `web/public` (35 MB repo weight,
  served via host CDN); no user uploads; Django `staticfiles/` only for
  admin.
- **Domain:** not yet chosen; `CORS_ALLOWED_ORIGINS` and
  `NEXT_PUBLIC_SITE_URL`/`NEXT_PUBLIC_API_URL` all depend on it.

---

## 11. Test results (all executed this audit)

| Check | Result |
|---|---|
| `eslint src` | clean |
| `tsc --noEmit` | clean |
| `next build` | clean; all routes ◐ PPR |
| Node tests (`tests/*.test.mjs`) | 4/4 files pass (enquiry-validation, i18n, submission, theme) |
| `manage.py check` | 0 issues |
| `manage.py check --deploy` (prod env) | 3 warnings — HSTS off (by design), SSL redirect env-gated (on under render.yaml), short test SECRET_KEY (test artifact) |
| `manage.py test` | **48/48 pass** (SQLite; local Postgres 5433 was down — noted) |
| `makemigrations --check` | no changes |
| `npm audit --omit=dev` | 0 vulnerabilities |
| Route sweep 360–1440px, all 9 routes | no overflow, no broken images, 0 console errors |
| Redirect checks `/hi*`, bare paths | correct 308/307 behaviour |
| Consultation form a11y | labels, aria-invalid/describedby, live regions verified |
| Design-study slider | keyboard + drag + reduced-motion verified |
| Lighthouse/CWV | **not run** — no suitable tooling in environment (see §12) |
| End-to-end enquiry POST | **not run** — API not running locally (DB down); code path reviewed + unit-tested only |

---

## 12. Known limitations and unverified areas

- **Core Web Vitals:** no field data (no CrUX/analytics) and no Lighthouse
  run — lab proxies only (resource sizes, DCL timing). Treat F-PERF-01/02
  as measured download costs, not CWV scores. Recommend a Lighthouse CI
  pass post-deploy.
- **Maps key restrictions:** cannot verify GCP referrer restrictions or
  enabled APIs — manual check required (F-SEC-04).
- **End-to-end enquiry submission:** untested against a live API (local
  Postgres cluster down; tests used SQLite). The submission client is
  unit-tested with mocked fetch; backend endpoint is covered by Django
  tests.
- **Screen reader / full keyboard traversal:** manual verification
  pending; automated checks covered semantics, labels, focus styles.
- **axe-core scan:** not run (no tooling installed; installing was out of
  scope).
- **Render/Netlify deploy dry-run:** not performed (no credentials/provisioning
  in scope).

---

## 13. Prioritized remediation roadmap

### P0 — Must fix before public launch

1. **F-SEO-01** Set `NEXT_PUBLIC_SITE_URL` to the production origin in the
   frontend host env; verify rendered canonical/sitemap/OG after deploy.
   *Small.*
2. **F-OPS-01** Decide frontend host (Netlify Free per standing
   assessment) and write/repair deploy docs — `docs/RENDER-DEPLOYMENT.md`
   and `docs/BACKEND-PRODUCTION-READINESS-AUDIT.md` are referenced but
   missing. *Small (docs) / Medium (decision).*
3. **F-SEC-04** Verify Google Cloud: Maps Embed API only, HTTP-referrer
   restrictions include the production domain(s). *Small, manual.*
4. **F-BE/env** Confirm all four frontend `NEXT_PUBLIC_*` vars and backend
   `CORS_ALLOWED_ORIGINS`/`DATABASE_URL` are set per environment. *Small.*

### P1 — Important for launch quality

5. **F-PERF-01** Hero video: preload the poster (`priority`) and consider
   gating the MP4 attach behind `saveData`/effective-type or a smaller
   transcode (current 1.97 MB is the single largest asset on `/en`).
   *Medium.*
6. **F-SEO-02** Add JSON-LD (`ProfessionalService`/`LocalBusiness`) with
   approved NAP from `siteConfig`. *Small.*
7. **F-FE-01** Add `error.tsx` (and `global-error.tsx`) with an
   on-brand fallback + retry. *Small.*
8. **F-BE-01** Reconcile the `{en, hi}` content contract with the
   English-only site (drop `hi` requirement or mark deprecated).
   *Medium.*
9. **F-OPS backups** Scheduled `pg_dump` off Neon (assessment §8).
   *Medium.*
10. **F-SEC-02** Add frontend security headers (CSP tuned for the Maps
    iframe + self-hosted assets, `Referrer-Policy`, `Permissions-Policy`,
    frame options) via host config or middleware. *Medium.*

### P2 — Post-launch improvements

11. **F-PERF-02** Evaluate `ScrollBackground` gating (save-data, reduced
    data, or poster-only on mobile) — measure INP impact on a low-end
    device first. *Medium.*
12. **F-BE-02** Bot protection (Turnstile) on consultation POST if spam
    appears. *Medium.*
13. **F-A11Y-01** axe/Lighthouse a11y pass + skip-link evaluation.
    *Small.*
14. **R-03** Mobile length audit for `/studio` and project detail pages
    (same method as the homepage Phase 2 audit). *Medium.*
15. **F-FE-02** Remove or intentionally wire `fetchProjects`/`fetchHealth`.
    *Small.*
16. Doc-drift sweep: AGENTS.md fonts, FREE-TIER-HOSTING-ASSESSMENT
    locales/fonts, `types/api.ts` Locale union, sitemap `x-default`.
    *Small.*
17. Error monitoring (e.g. Sentry free tier) both tiers. *Medium.*

---

## Finding index

| ID | Sev | Category | Summary |
|---|---|---|---|
| F-SEO-01 | High | SEO/env | Canonical/sitemap/OG emit localhost without NEXT_PUBLIC_SITE_URL |
| F-PERF-01 | High | Perf | 1.97 MB hero MP4 auto-downloads on load; poster not preloaded |
| F-SEO-02 | Medium | SEO | No JSON-LD structured data |
| F-PERF-02 | Medium | Perf | Site-wide scroll-scrubbed video on every route |
| F-PERF-03 | Medium | Perf | Maps iframe loads eagerly when section scrolls into view (lazy OK) |
| F-FE-01 | Medium | FE arch | No error boundaries |
| F-BE-01 | Medium | BE | `{en,hi}` content contract vs English-only site |
| F-BE-02 | Medium | Security | No bot challenge on enquiry POST |
| F-SEC-01 | Medium | Security | (= F-BE-02) spam surface |
| F-SEC-02 | Low | Security | Missing frontend security headers |
| F-SEC-03 | Low | Security | X-Powered-By disclosure |
| F-SEC-04 | Info | Security | Maps key public-by-design; restrictions need GCP verification |
| F-SEO-03 | Low | SEO | Sitemap hreflang lacks x-default |
| F-SEO-04 | Info | SEO | NAP consistent site-wide |
| F-FE-02 | Low | FE arch | Dead `fetchProjects`/`fetchHealth` |
| F-BE-03 | Low | BE | Admin at default path |
| F-BE-04 | Low | BE | HSTS/SSL-redirect env-gated (correct under render.yaml) |
| F-BE-05 | Info | BE | Minor dependency drift (patch/minor) |
| F-OPS-01 | Medium | Ops | Referenced deploy docs missing; frontend host undecided |
| F-A11Y-01 | Low | A11y | No automated a11y scan; skip-link unverified |
| R-03 | Info | UX | /studio + project pages very long on mobile |

**Counts:** 0 Critical · 2 High · 8 Medium · 6 Low · 5 Informational.
