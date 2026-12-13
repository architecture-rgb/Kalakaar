# Progress

## Completed tasks

### Homepage redesign with original client projects (commit pending — see git log)

- Client supplied original project media under `assets/` for three
  projects: ARANYA COURTYARD HOUSE (Jhanjharpur, Madhubani — courtyard
  residence), MEERA MANSION, MITHILA TORANA. Per-project PDFs (project
  details, floor plans, elevations) extracted for facts but not
  published as web assets.
- All Wikimedia `web/public/images/tmp/` imagery removed. Optimised
  derivatives now live in `web/public/images/projects/{aranya-courtyard,
  meera-mansion,mithila-torana}/` (~1600–2048px JPG/PNG) plus
  `web/public/images/studio/anurag-aman.jpg` (client profile photo).
- `web/src/content/media.ts` rewritten as the central manifest: every
  entry carries `mediaKind` (photo/render/drawing), `altKey`, `source`,
  `credit`, `license` ("Client supplied — usage rights to confirm"),
  `aiGenerated`, and provenance. Temporary placeholders eliminated;
  classification chips ("Project Photograph", "Architectural
  Visualisation", "Interior Visualisation", "Site Photograph",
  "Drawing") render from `mediaKind`, not placeholder flags.
- Section redesign in `web/src/components/home/`:
  `hero` (Aranya exterior, full-bleed editorial), `selected-work`
  (three real projects, asymmetric varied grid, links to `/projects`),
  `interiors` (new — image-led interior vocabulary across the three
  projects), `design-execution` (new — charcoal section using genuine
  site photographs; explicitly does not claim renders were built as
  visualised), `philosophy` (now uses Aranya floor-plan drawing +
  Meera site photo), `architect` (real client portrait + NIT Jaipur
  only), `turnkey` (retained copy; site-photo treatment),
  `closing-cta` (unchanged behaviour).
- Verified render/photo/drawing classification: Mithila EXT/INT
  RENDERs labelled "Architectural/Interior Visualisation"; SITE PIC /
  SITE EXT / SITE INT labelled "Site Photograph"; PDF floor plans
  rasterised to PNG and labelled "Drawing". No render is presented as
  a built photograph.
- WhatsApp behaviour unchanged — still demo badge (no number configured).
- Verification: `npm run lint` clean, `npx tsc --noEmit` clean,
  `npm run build` OK (21 routes). Playwright at 360/375/768/1024/1440
  on `/en` + `/hi`: all client images load, 0 broken, 0 console errors,
  no horizontal overflow at any width, `lang="hi-Latn"` on `/hi`.
  Screenshots: `/tmp/kalaka-verify/v2-*.png`.
- `assets/` client originals (144 MB) left untracked — committing that
  volume of binaries is a client/repo-owner decision.

### Step 3 visual review fixes (commit `dc10438`)

- Visible disclosure: every `placeholder` media item now renders an
  overlay chip "TEMPORARY REFERENCE — NOT KALAKAAR WORK" (Hinglish on
  `/hi`) via `MediaFigure` and `ProcessReveal` — driven by the manifest
  flag, so real client media drops the chip automatically.
- Image reselection: hero replaced (IUCAA institutional photo → Mysore
  exposed-brick contemporary residence, closer to the client's design
  vocabulary); Selected Work rebuilt around residential imagery —
  removed museum courtyard, Adalaj stepwell monument and the Kandalama
  hotel (recognisable landmark/heritage). Retained: Kerala modern house,
  Kerala house project, Kerala village house, mountainside homes.
- `media.ts`: added `aiGenerated` flag to every entry (all `false`);
  manifest remains the single source for src/kind/source/licence/credit.
- Turnkey capability claims flagged for client confirmation in
  CLIENT-DATA.md (no stats or guarantees added).
- Verification: lint/tsc/build clean; Playwright at 360/375/768/1440 on
  `/en` + `/hi` — 10 disclosure chips with consistent wording per
  locale, 0 broken images, no horizontal overflow, no chip overflow at
  360px (10.4px), 0 console errors, locale-aware nav links intact, no
  wa.me links. Screenshots: `/tmp/kalaka-verify/fix-*.png`.

### Step 3 — Homepage implementation (commit `e625aa4`)

- All seven homepage sections built as server components under
  `web/src/components/home/`: `hero` (cinematic asymmetric opening, one
  dominant image, `preload` LCP image per Next 16), `selected-work`
  (4 clearly-badged SAMPLE entries, asymmetric varied-aspect grid),
  `philosophy` (idea→drawing→space annotations + plan/drawing figures),
  `services` (6 confirmed services as editorial index; Turnkey pulled
  out as charcoal feature panel), `architect` (sketch stands in for
  portrait; NIT Jaipur as supplied education only), `turnkey`
  (charcoal execution band, construction imagery, no invented stats),
  `closing-cta`.
- Central content layers: `src/content/media.ts` (every image's src,
  media_kind, licence, credit, provenance, placeholder flag — one-folder
  replacement) and `src/content/home.ts` (section ordering, service
  ids, `processRevealEnabled` flag).
- Imagery: 10 temporary files in `web/public/images/tmp/` sourced from
  Wikimedia Commons (CC BY / CC BY-SA / public domain) — full provenance
  in docs/CLIENT-DATA.md. None are Kalakaar work; visible "Sample" /
  "Temporary imagery" labels and alt text say so.
- Signature sketch→render→built: `ProcessReveal` component built
  (sticky scroll track + passive scroll driver, static fallback,
  reduced-motion safe) but DISABLED — no verified same-project triplet
  exists. Flip `processRevealEnabled` when client media arrives.
- i18n: all homepage strings in `messages/en.json` + `hi.json`
  (Hinglish, Roman script, `lang="hi-Latn"` preserved).
- `WhatsAppButton` gained optional `label` prop; still renders the
  aria-disabled demo badge while `NEXT_PUBLIC_WHATSAPP_NUMBER` is unset
  — no fake wa.me links.
- Motion: single orchestrated moment = hero entrance (CSS keyframes,
  `prefers-reduced-motion` disables it — verified animationName "none").
  No GSAP added (no scroll-driven need while ProcessReveal is off).
- Verification: `npm run lint` clean, `npx tsc --noEmit` clean,
  `npm run build` OK (21 routes). Playwright MCP on production build:
  `/en` + `/hi` 200; `lang` = en / hi-Latn; no horizontal overflow at
  360/375/768/1440; all 10 images load (0 broken after scroll); 0 console
  errors/warnings; 4 "Sample" badges render; mobile menu opens
  (aria-expanded + dialog); Tab focus shows 2px charcoal outline;
  reduced-motion emulation disables hero animation; no wa.me links.
  Screenshots: `/tmp/kalaka-verify/verify-{360,375,768,1440}-*.png`.

### Step 2 — Final interaction verification

Re-verified the shipped shell (no code changes required):

- `/en` and `/hi` render; `lang="en"` / `lang="hi-Latn"`.
- Language switching preserves route both directions via header switcher
  (`/en/services` → `/hi/services` → `/en/services`) and inside the mobile
  menu (`/en` → `/hi`, menu auto-closes on navigation).
- Mobile menu at 375px: opens as `aria-modal` dialog, `aria-expanded`
  toggles, focus moves into dialog, Escape closes and returns focus to the
  trigger, body scroll locked while open.
- All six nav links exercised from the mobile menu (Home, Projects,
  Studio, Services, Consultation, Contact) — every one navigates correctly.
- WhatsApp CTA is an `aria-disabled` demo badge ("Chat on WhatsApp ·
  Demo"); no `wa.me` link exists, so it cannot falsely imply a started
  conversation.
- Footer at 768px: 3-column grid (~250/179/179px), legible, no overflow —
  no layout change needed.
- No horizontal overflow at 360/768/1440; `:focus-visible` shows the
  2px charcoal outline; header compacts on scroll.
- Console: 0 errors, 0 warnings attributable to the app.
- `npm run lint`, `npx tsc --noEmit`, `npm run build` all pass.
- Screenshots: `/tmp/kalaka-verify/{mobile-menu-375,footer-768,footer-768-view}.png`.

### Step 2 — Design system and global shell (commit `b055042`)

- Tokens: brand palette + `accent-ink` (#8A4630, 5.6:1 on paper) added to
  `globals.css` `@theme`; terracotta/stone/olive documented as
  decorative-only for small text (WCAG). Focus-visible ring, selection
  colour, reduced-motion-safe smooth scroll (`data-scroll-behavior`).
- Typography: Cormorant Garamond (display) + Manrope (UI) + Noto Sans
  Devanagari via `next/font`; `font-display`/`font-sans` theme fonts.
- i18n: all nav/header/footer/button/WhatsApp/a11y strings moved to
  `messages/en.json` + `hi.json`; new keys for Services and Consultation;
  Hinglish stays Roman script, `lang="hi-Latn"` preserved.
- Header: client component, sticky, compacts 64→56px after 24px scroll
  (height transition, no layout shift); 6 nav items; active-link accent
  rule; locale switcher now visible at all widths; WhatsApp CTA hidden on
  mobile (present in overlay instead).
- MobileNav: full-screen dialog overlay at <1024px — Escape closes,
  focus moves to close button on open and back to trigger on close,
  body scroll locked, `aria-expanded`/`aria-controls`/`aria-modal`,
  numbered display links, locale switcher + WhatsApp CTA inside.
  Remounted per route (`key={pathname}`) so links close it.
- Footer: charcoal editorial band — wordmark, tagline, Explore nav,
  Visit block (Darbhanga, Bihar · serving across India), WhatsApp CTA,
  copyright with dynamic year via `io()`+Suspense, Devanagari name.
  No email, no Instagram (unverified), no invented address/services.
- New routes `/services`, `/consultation` (placeholder pages) for nav
  consistency.
- Components: `ui/container`, `ui/button` (+`button-classes`),
  `ui/section-heading`, `wordmark` (single replaceable wordmark),
  `whatsapp-button` (config-driven; demo badge state when
  `NEXT_PUBLIC_WHATSAPP_NUMBER` unset — no fake wa.me link).
- No new dependencies (GSAP deferred — CSS covers shell interactions).
- Verification: `tsc --noEmit` clean, `eslint` clean, `next build` OK
  (21 routes). Browser-verified at 360/768/1440 on `/en`+`/hi`: no
  horizontal overflow, locale switch preserves route, menu opens/closes
  with correct aria + focus return, scroll-compact header works,
  `:focus-visible` 2px charcoal outline confirmed, 0 console errors.

### PostgreSQL local configuration fix (commit `d94564d`)

- Diagnosed: system cluster (PG 18, :5432) online but inaccessible — peer
  auth for `sumit` fails (no such role), no `.pgpass`, sudo needs password.
- Created user-local PG 18.7 cluster at `~/pgdata-kalaka` (port 5433,
  socket in /tmp), role `kalakaar` + db `kalakaar`, `CREATEDB` granted for
  the test database. No existing database touched or dropped.
- `api/.env` created (gitignored, chmod 600) with real `DATABASE_URL`;
  `api/.env.example` updated with correct format/port notes.
- README gained reproducible setup for both system-cluster and user-local
  paths; PROGRESS updated with real verification output.
- Verified: `check`, `test` (6 OK), `migrate --check`, `showmigrations`,
  live `/api/v1/health/` → `"database": "ok"`, `/api/v1/projects/` 200.

### Step 1 — Foundation (commit `875a613`)

- Inspected repo: Next.js 16.5.1 + Tailwind 4 scaffold in `web/`, Django 5.2.20
  project in `api/` (SQLite default, DRF/cors/environ already in requirements).
- Frontend:
  - `next-intl@4.17.2` installed; locales `en` + `hi` (Hinglish, Roman script,
    `lang="hi-Latn"`), `localePrefix: "always"`, default `en`.
  - Next 16 renamed middleware → `proxy.ts`; locale middleware lives in
    `web/src/proxy.ts`.
  - Routes: `/[locale]`, `/[locale]/projects`, `/[locale]/studio`,
    `/[locale]/contact` — placeholder pages, no invented content.
  - App shell: `SiteHeader` (desktop nav + mobile menu + locale switcher),
    `SiteFooter`. Design tokens in `globals.css` (`@theme`).
  - Fonts via `next/font/google`: Cormorant Garamond, Manrope,
    Noto Sans Devanagari.
  - Central config `src/config/site.ts` (WhatsApp number env-driven, hidden
    when unset); typed API contract `src/types/api.ts`; fetch helper
    `src/lib/api.ts`.
  - `typecheck` script added (`tsc --noEmit`).
- Backend:
  - `config/settings.py` rewritten: `django-environ`, env-driven
    `DATABASE_URL` or `POSTGRES_*`; raises `ImproperlyConfigured` when no DB
    is configured (no silent SQLite); DRF settings; CORS restricted to
    `CORS_ALLOWED_ORIGINS` (default `http://localhost:3000`).
  - Apps: `apps.core` (`GET /api/v1/health/` with DB check),
    `apps.content` (`Project`, `MediaAsset` models per contract,
    read-only published-only `ProjectViewSet` at `/api/v1/projects/`).
  - Migrations committed under `apps/content/migrations/`.
  - Tests: 6 passing (health endpoint, published-only listing, contract
    shape, draft 404, AI-asset rule).
- Docs: `docs/BLUEPRINT.md`, `docs/CLIENT-DATA.md`, this file, `README.md`,
  `web/.env.example`, `api/.env.example`.

## Technical decisions

- Next 16 `cacheComponents: true` kept; dynamic year in footer uses
  `await io()` inside `<Suspense>` (required by Cache Components prerender).
- `TIME_ZONE = "Asia/Kolkata"` assumed for the Indian studio — confirm.
- Project `id` is UUID (serialized as string, matching TS `id: string`).
- Public API uses `Project.objects` = published-only manager; `all_objects`
  retained for admin.
- AI-generated assets are barred from `media_kind=photo` at model level.

## Verification results (actual)

- `web`: `npm run lint` — clean. `npx tsc --noEmit` — clean.
  `npm run build` — success; `/en` and `/hi` prerendered (Partial Prerender).
- `api`: `manage.py check` — 0 issues. `manage.py test` — 6 tests OK
  (run with `DATABASE_URL=sqlite:///db.sqlite3`; test DB is in-memory sqlite).
- PostgreSQL: the system cluster (v18, port 5432) is running but has no
  accessible credentials (peer auth, no `.pgpass`, no passwordless sudo).
  A **user-local PostgreSQL 18.7 cluster** was therefore created at
  `~/pgdata-kalaka` on port **5433** (data outside the repo), with role
  `kalakaar` (CREATEDB for tests) and database `kalakaar`. `api/.env`
  (gitignored) holds the real `DATABASE_URL`; `api/.env.example` documents
  the format. Verified against real Postgres: `manage.py check` clean,
  `migrate` applied 19 migrations, `migrate --check` OK,
  `showmigrations` all `[X]`, `manage.py test` 6/6 OK, health endpoint
  reports `"database": "ok"`.
- Browser verification (Playwright MCP, dev servers on :3000/:8000):
  - `/` → 307 → `/en`; `/en` and `/hi` return 200, `<html lang>` is `en` /
    `hi-Latn` respectively.
  - `/hi` renders Hinglish copy; EN/हिं switcher navigates `/hi` → `/en`.
  - Viewports 360 / 768 / 1440px: no horizontal overflow; desktop nav at
    ≥768px, hamburger menu at <768px opens all four links.
  - Console: 0 errors, 0 warnings across `/en`, `/hi`, `/hi/projects`.
  - API: `GET /api/v1/projects/` → `{"count":0,...}`; `POST` → 403;
    `/admin/` → 302 login.

## Known issues

- System PostgreSQL cluster (port 5432) remains inaccessible without the
  postgres password; dev uses the user-local cluster on 5433 instead.
  If the system cluster is preferred later, create the role/db per README.
- `assets/` and `assets-raw/` are empty — awaiting client files.
- No seed data; `/projects` etc. are placeholders by design.

## Pending work

- ~~Create Postgres role + `kalakaar` database~~ done via user-local
  cluster on port 5433; optionally migrate to system cluster if credentials
  become available.
- Browser pass at 360/768/1440px for `/en` and `/hi` (console errors, nav).
- Later steps per BLUEPRINT §9: homepage sections, project detail, WhatsApp
  provider + click logging, consultation flow, media pipeline, GSAP pass.
