# Progress

## Completed tasks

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
- PostgreSQL: server is running (cluster 18, port 5432) but no credentials
  available to this session — peer auth fails for user `sumit`, no `.pgpass`,
  no sudo. **PostgreSQL connectivity NOT yet verified.** Needs a role/db
  created by someone with postgres access; see README.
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

- PostgreSQL role/database not yet created (auth blocker above).
- `assets/` and `assets-raw/` are empty — awaiting client files.
- No seed data; `/projects` etc. are placeholders by design.

## Pending work

- Create Postgres role + `kalakaar` database, set real `DATABASE_URL`, run
  `migrate`, verify `/api/v1/health/` against Postgres.
- Browser pass at 360/768/1440px for `/en` and `/hi` (console errors, nav).
- Later steps per BLUEPRINT §9: homepage sections, project detail, WhatsApp
  provider + click logging, consultation flow, media pipeline, GSAP pass.
