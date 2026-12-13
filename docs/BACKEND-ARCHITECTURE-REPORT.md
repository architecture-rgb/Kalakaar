# Backend Architecture Report — Step 9

Date: 2026-12-13 · Scope: investigation only. No code, schema, migration,
dependency or configuration changes were made. All findings verified against
source and a live `manage.py check` / `showmigrations` run.

## 1. Executive summary

A working Django backend **already exists** in `api/` and is further along
than the task brief assumed. It is not a stub: it runs Django 5.2.20 +
Django REST Framework 3.18.3 against **real PostgreSQL** (a user-local
PostgreSQL 18 cluster on port 5433), all migrations are applied, 12 tests
pass, and the consultation enquiry endpoint is live and verified end-to-end
by the website QA (Step 8).

The backend already implements the blueprint's core requirements: versioned
`/api/v1/` namespace, published-only public reads, Django admin content
management, server-side validation, honeypot + scoped rate limiting, and
minimal-receipt responses. **No rewrite or framework change is justified.**
The gaps are evolutionary (lead-management fields, WhatsApp click logging,
media upload pipeline), not architectural.

## 2. Existing technology versions

| Component | Version / state |
|---|---|
| Python | 3.14.4 (`api/.venv`) |
| Django | 5.2.20 (LTS line) |
| Django REST Framework | 3.18.3 |
| django-cors-headers | 4.9.0 |
| django-environ | 0.14.0 |
| django-filter | 26.2 |
| psycopg | 3.3.10 (+ binary) |
| Database | PostgreSQL (production target); SQLite reachable only via explicit `DATABASE_URL=sqlite:///...` for tests |
| Cache/throttle backend | Django default locmem cache (in-process) |
| ASGI/WSGI | `config.asgi` / `config.wsgi` both present; WSGI is the deployed entrypoint |

No Celery, Redis, channels, or other infra dependencies installed — correctly,
since nothing currently justifies them.

## 3. Project structure

```
api/
├── config/            # project package: settings, urls, wsgi, asgi
├── apps/
│   ├── core/          # health endpoint only
│   └── content/       # all domain models, serializers, views, urls, admin, tests
├── manage.py
├── requirements.txt
├── .env / .env.example   # env-driven config; .env gitignored
└── db.sqlite3         # stray file — see §10 observations
```

Two local apps (`apps.core`, `apps.content`) plus stock `django.contrib.*`
apps. `INSTALLED_APPS` includes admin, auth, sessions, messages,
staticfiles, corsheaders, rest_framework, django_filters.

Settings highlights (`api/config/settings.py`):

- `django-environ` driven; `SECRET_KEY`, `DEBUG`, `ALLOWED_HOSTS`,
  `CORS_ALLOWED_ORIGINS` all from env with safe dev defaults.
- Database resolution: `DATABASE_URL` wins → else discrete `POSTGRES_*` vars
  → else `ImproperlyConfigured` (no silent SQLite fallback). Correct.
- DRF defaults: `SessionAuthentication`, `IsAuthenticatedOrReadOnly`,
  page-number pagination (`PAGE_SIZE=20`), filter/search/ordering backends,
  `DEFAULT_THROTTLE_RATES = {"consultation": "5/hour"}`.
- `CORS_ALLOWED_ORIGINS` env-driven (default `http://localhost:3000`),
  `CORS_ALLOW_CREDENTIALS = False`.
- `TIME_ZONE = "Asia/Kolkata"`, `LANGUAGE_CODE = "en-us"`, `USE_TZ = True`.
- No `SECURE_*`/`CSRF_COOKIE_SECURE`/HSTS settings yet (expected at this
  stage; required before production deploy — see §8).

## 4. Consultation submission flow (traced, not inferred)

1. `web/src/components/consultation/consultation-form.tsx` — the only client
   component on `/consultation`. Client-side validation (name ≥2 chars,
   phone regex + ≥7 digits, email format, required selects), honeypot field
   `website` rendered off-screen with `tabIndex={-1}` `aria-hidden`.
2. `POST {NEXT_PUBLIC_API_URL}/consultations/` →
   `http://localhost:8000/api/v1/consultations/` with JSON body including
   `locale` and `website`.
3. Django: `config/urls.py` → `apps.content.urls` →
   `ConsultationRequestView` (`APIView`, `AllowAny`,
   `ScopedRateThrottle` scope `consultation`).
4. `ConsultationRequestSerializer` validates: name (strip, ≥2), phone
   (`^[+()\-.\s\d]{7,20}$` + ≥7 digits), email (DRF EmailField, optional),
   `project_type`/`project_stage` against TextChoices, `locale` ∈ {en, hi},
   `website` write-only CharField.
5. Honeypot: if `website` is non-empty the view returns
   `201 {"status":"received"}` **without saving** — indistinguishable from
   success to a bot.
6. `serializer.save()` → `ConsultationRequest.objects.create` in PostgreSQL.
   `website` is popped before create (never persisted).
7. Response is always the minimal `{"status":"received"}` — no PII echoed.
   Validation failures return DRF 400 with field errors; throttle returns 429.
8. Frontend treats any `res.ok` as success; non-OK → inline error panel.
   Duplicate submit prevented client-side (disabled + guard).

Verified live during Step 7 QA: 400 on bad email, 201 + DB row on valid,
429 after 5/hour, honeypot 201-without-save (unit test), test rows cleaned up.

## 5. API inventory

All endpoints under `/api/v1/` (versioned namespace ✓). Admin at `/admin/`.

| Method | URL | Purpose | Auth | Request | Response | Notes |
|---|---|---|---|---|---|---|
| GET | `/api/v1/health/` | Liveness + DB reachability | AllowAny | — | `{status, service, database}` | 200 `ok`/`degraded` |
| GET | `/api/v1/projects/` | List published projects | AllowAny (read) | query: `content_type`, `category`, `project_status`, `kalakaar_role`, `featured`, `search`, `ordering`, page | `{count,next,previous,results[]}` | Published-only via custom manager |
| GET | `/api/v1/projects/{slug}/` | Project detail | AllowAny (read) | — | Project object | 404 for draft/archived (manager-filtered) |
| POST | `/api/v1/projects/` | — | Session auth + IsAuthenticatedOrReadOnly → 403 anon | — | — | Read-only viewset; no write surface |
| POST | `/api/v1/consultations/` | Enquiry intake | AllowAny + ScopedRateThrottle 5/hour | JSON per serializer | 201 `{"status":"received"}` or 400/429 | Honeypot; no GET (405) |
| POST | `/api/v1/whatsapp/clicks/` | WhatsApp CTA click analytics | AllowAny + ScopedRateThrottle 30/hour | JSON `{page_path, locale, cta_type, project_slug?, service_id?}` | 201 `{"status":"recorded"}` or 400/429 | Click ≠ enquiry; no PII stored; GET → 405 |

**Contract note:** the frontend currently does **not** consume
`GET /projects/` — `web/src/lib/api.ts` defines `fetchProjects()` but nothing
calls it; project pages render from static `content/projects.ts` +
`messages/*.json`. The API contract (`web/src/types/api.ts`) is kept in sync
with serializers for a future cutover.

**Missing endpoints (justified by current requirements only):**
- None required *now*. Future, when justified: authenticated staff endpoints
  or admin-only usage of DRF for lead workflow; public read endpoints for
  studio/services content if the site moves off static messages.
- ~~WhatsApp click logging~~ — **implemented in Step 11** (see below).

## 6. Database architecture

PostgreSQL via `DATABASE_URL` (currently `postgresql://…@localhost:5433`).
`db.sqlite3` exists in `api/` as a leftover artifact of an earlier SQLite
config — harmless but should be removed/gitignored-check at cleanup time.

### Models (`apps/content/models.py`)

- **MediaAsset** — UUID pk; `url` (absolute URL, no file upload);
  `media_kind` (photo/render/sketch/drawing); `alt`/`title`-style
  `LocalizedTextField` (JSON `{en,hi}`, both non-empty, validated);
  `source`, `is_ai_generated`, `usage_rights`. `clean()` bars
  `is_ai_generated + media_kind=photo`. Ordering `created_at`.
- **Project** — UUID pk; unique `slug`; `title`, `summary`, `location`
  localized JSON; `content_type`, `category` free-form; `project_status`,
  `kalakaar_role` TextChoices; `featured`; `cover_image` FK→MediaAsset
  (SET_NULL); `gallery` M2M→MediaAsset; `publication_status`
  (draft/published/archived, `db_index`); timestamps.
  **Two managers:** `objects` = published-only (public API), `all_objects` =
  everything (admin).
- **ConsultationRequest** — UUID pk; `name`, `phone`, optional `email`;
  `project_type` + `project_stage` TextChoices; `project_location`,
  `project_area`, `message` (≤2000), `locale`; `status`
  (new/contacted/closed, `db_index`, default `new`); lead-management fields
  added in Step 10 — `internal_notes` (staff-only TextField),
  `follow_up_at` (nullable DateTimeField, `db_index`), `assigned_to`
  (nullable FK→User, `SET_NULL`, `related_name="assigned_consultations"`),
  `source` (CharField, default `"consultation_page"`), `updated_at`
  (`auto_now`); `created_at` (`auto_now_add`). Internal fields are
  admin-only — the public serializer does not expose them and unknown
  input keys are ignored.

### Migrations

`content.0001_initial` (MediaAsset, Project + M2M), `content.0002_consultationrequest`,
`content.0003_consultationrequest_assigned_to_and_more` (Step 10 lead fields —
five `AddField` ops, non-destructive, applied cleanly; table had 0 rows at
migration time so defaults were trivial) — all applied; `showmigrations`
reports all `[X]` including contrib apps. `makemigrations --check` clean.

### Indexes / constraints

- `Project.publication_status` and `ConsultationRequest.status` are indexed.
- `Project.slug` unique. UUID pks throughout (good for public exposure).
- No DB-level uniqueness on phone/email for enquiries (correct — repeat
  enquirers are legitimate).
- No `updated_at` on ConsultationRequest (append-mostly; status changes are
  tracked only via `status` — acceptable, could add `updated_at` later).

### Admin workflow (Step 10)

`ConsultationRequestAdmin` now provides the studio's lead workflow entirely
inside Django admin (staff-authenticated only):

- **Changelist**: name, phone, project_type, status (inline-editable via
  `list_editable`), assigned_to, follow_up_at, created_at; search across
  name/phone/email/project_location; filters on status, project_type,
  project_stage and created_at (`DateFieldListFilter`); `date_hierarchy` on
  created_at for drill-down.
- **Detail**: grouped fieldsets — "Enquiry" (submitted data), "Lead
  management" (status, assignee, follow-up, internal notes), "System"
  (collapsed readonly id/timestamps). `raw_id_fields` keeps the assignee
  picker usable as staff accounts grow.
- **Bulk actions**: "Mark selected as contacted" / "Mark selected as
  closed" (set `updated_at` explicitly since `queryset.update` bypasses
  `auto_now`).

### Gaps vs business requirements

| Requirement | State |
|---|---|
| Persist enquiries | ✅ `ConsultationRequest` |
| Validate server-side | ✅ serializer validators |
| Spam protection | ✅ honeypot + 5/hour scoped throttle (in-memory cache) |
| Success/failure responses | ✅ minimal receipt / 400 / 429 |
| Future enquiry management | ✅ Step 10: `status` + `internal_notes`, `follow_up_at`, `assigned_to`, `source`, `updated_at`; admin list_editible status, filters, date hierarchy, bulk actions |
| Project management via admin | ✅ Project/MediaAsset admin registered (metadata, status, ordering via `featured`+`created_at`, gallery inline) |
| Media classification & gallery | ✅ `media_kind` + M2M gallery; but **URL-only** — no file upload/storage |
| Lead management | ✅ basic — status workflow, notes, follow-up scheduling, assignment via Django admin (no dedicated lead API, by design) |
| Admin auth/permissions | ✅ stock Django auth + admin (SessionAuthentication for API) |
| Analytics | ❌ none |
| Email notifications | ❌ none (and no email contact rule applies to the *site*, not internal alerts — still unjustified now) |
| WhatsApp click logging | ✅ Step 11: `WhatsAppClick` model + `POST /api/v1/whatsapp/clicks/` + provider abstraction with mock |

## 7. Security assessment

**Good:**
- No silent SQLite fallback; `ImproperlyConfigured` without DB config.
- Public POST is `AllowAny` but rate-limited (5/hour/IP via DRF throttle),
  honeypot-filtered, server-validated, minimal response (no PII echo,
  no user data in error paths beyond field names).
- Public reads structurally limited to `publication_status=published` via a
  dedicated manager — drafts cannot leak even if a view is misconfigured.
- AI-generated media barred from `photo` kind at `clean()` (content
  integrity enforced server-side).
- CORS allowlist env-driven, credentials disabled.
- `.env` gitignored; `.env.example` documents all vars; no secrets in repo.
- Admin endpoints require Django auth; API defaults to
  `IsAuthenticatedOrReadOnly`.
- Phone numbers never logged; honeypot never persisted.

**Gaps / risks:**
- `DJANGO_DEBUG=true` in local `.env` — fine locally, **must be false** in
  production (already flagged in QA-REPORT §13).
- Throttle state lives in locmem cache → per-process; fine for a single
  worker, wrong if scaled horizontally (acceptable now; Redis only if needed).
- No `SECURE_SSL_REDIRECT`, `SESSION_COOKIE_SECURE`, `CSRF_COOKIE_SECURE`,
  HSTS, or `SECURE_PROXY_SSL_HEADER` settings — required at deploy behind TLS.
- `SECRET_KEY` has an insecure dev default — production must set a real one
  (documented in `.env.example`, not yet generated for prod).
- `ALLOWED_HOSTS`/`CORS_ALLOWED_ORIGINS` need production values at deploy.
- No request logging/audit trail for admin actions on enquiries beyond
  Django admin's own LogEntry (adequate).
- ConsultationRequest has no CAPTCHA; honeypot+throttle is proportionate for
  a brochure site — revisit only if spam appears.

## 8. Production-readiness assessment

**Ready for production with configuration only:** the consultation flow —
it is tested, rate-limited, validated, persisted, and admin-visible.

**Not yet production-complete:**
- Missing deploy-time settings (TLS/secure cookies/HSTS, real
  `SECRET_KEY`, `DEBUG=false`, prod `ALLOWED_HOSTS`/CORS).
- No static/media file pipeline: `MediaAsset.url` is an external URL field;
  there is no upload endpoint, `MEDIA_ROOT`, or storage backend. Media is
  currently served by the Next.js app from `web/public/images/` — the API
  never touches files. Decide deliberately whether project media stays
  static-in-web (simplest, current reality) or moves to Django storage.
- `db.sqlite3` stray file in `api/` should be deleted and
  `db.sqlite3`/`staticfiles/` confirmed in `.gitignore`.
- No Dockerfile/compose, CI, or deployment config exists anywhere in the repo.
- No backups/retention policy for `ConsultationRequest` (PII: name, phone,
  email, message). Recommend a documented retention decision with the client.

## 9. Recommended application modules (evolution, not rewrite)

Keep the modular monolith. Suggested additions **only when a requirement
lands**:

- `apps.leads` — **not needed**: Step 10 extended `ConsultationRequest`
  in place (notes, follow-up, assignee, source) per the "no separate leads
  app" decision. Revisit only if a `LeadActivity` timeline or multi-touch
  pipeline is genuinely required.
- `apps.whatsapp` — **implemented in Step 11**: `WhatsAppClick` analytics
  model, click endpoint, provider interface (`providers/base.py`) +
  `MockWhatsAppProvider`, `services.py` provider selection via
  `WHATSAPP_PROVIDER` env (default `mock`). A real provider requires the
  official WhatsApp Business Platform (Cloud API) — Meta Business
  verification, phone number ID, access token — none of which exist yet.
  No unofficial automation anywhere.
- `apps.analytics` — only if basic counters are actually wanted; a
  `PageEvent`/click-log table is cheap, a metrics stack is not.
- `apps.core` — already hosts health; add `/api/v1/health/` deep checks
  (DB + cache) when infra grows.

## 10. Recommended schema evolution (no implementation now)

1. ~~`ConsultationRequest` lead fields~~ — **implemented in Step 10**
   (see §6): `updated_at`, `internal_notes`, `follow_up_at` (indexed),
   `assigned_to` (FK→User, SET_NULL), `source` (default
   `consultation_page`). `follow_up_at` shipped as `DateTimeField` (more
   flexible than the originally-sketched DateField).
2. ~~`WhatsAppClick`~~ — **implemented in Step 11**: UUID pk, `created_at`,
   `page_path` (≤200, site-relative only), `locale` (en/hi choices),
   `cta_type` (general/project/service/consultation/contact choices),
   `project_slug`, `service_id`. Indexes on `(cta_type, created_at)`,
   `(locale, created_at)`, `(project_slug, created_at)`. Stores **no**
   message content, phone numbers, IPs or referrer URLs.
3. `MediaAsset`: add `file` ImageField **only if** uploads are adopted;
   keep `url` for externally-hosted assets; add ordering field if gallery
   order matters (currently M2M through-table ordering is undefined —
   `through` model with `position` may be needed for curated galleries).
4. Consider `db_index` on `ConsultationRequest.created_at` (already the
   default ordering) — low priority at this volume.
5. Data retention: decide PII retention period for enquiries; document it.

## 11. Proposed implementation sequence

Ordered by business value; each step independently shippable:

1. **Deploy hardening** (config only): prod env vars, secure-cookie/HSTS
   settings behind a `DEBUG`-gated block, real `SECRET_KEY`, prod CORS/hosts,
   remove `db.sqlite3`, add `.gitignore` entries if missing.
2. ~~**Lead-management fields**~~ — **done in Step 10** (migration
   `content.0003`, admin workflow below, 17/17 tests passing).
3. ~~**WhatsApp click logging**~~ — **done in Step 11** (provider
   interface + mock + click endpoint; frontend fires best-effort
   `keepalive` POSTs that never block `wa.me` navigation).
4. **Project content cutover decision**: keep frontend static (status quo)
   vs. populate `Project`/`MediaAsset` via admin and switch `fetchProjects()`
   live. Recommend *populate via admin* for the three real projects once
   client approves copy — it exercises the already-built contract.
5. **Media pipeline decision**: static assets in `web/public` (current) vs.
   Django `FileField` + S3-compatible storage. Defer until upload need is
   real; the URL-based `MediaAsset` already supports external CDNs.
6. **Nice-to-haves, deferred**: email notification on new enquiry (needs
   SMTP + justification), basic analytics, Celery/Redis (only if async
   tasks appear — e.g. notification batching or image processing).

## 12. WhatsApp integration (implemented Step 11)

### Provider architecture

`apps/whatsapp/providers/` defines the contract:

- `WhatsAppProvider` (ABC) — `send_text_message(to, text) -> MessageResult`.
- `MessageResult` — `{status, delivered, detail}`; `status` ∈
  `sent | simulated | failed`; `delivered` is only true for a real
  confirmed send.
- `MockWhatsAppProvider` — deterministic, no network calls, always
  `status="simulated"`, `delivered=False`. Cannot masquerade as a real
  send.
- `services.py` — `get_provider()` selects via `WHATSAPP_PROVIDER` env
  (default `"mock"`); `send_text_message()` is the single entry point a
  future official provider will serve. Unknown provider names raise.

Click tracking does **not** go through the provider — a click is an
analytics event, not a message.

### Click event schema (`WhatsAppClick`)

UUID pk · `created_at` · `page_path` (≤200 chars, must be a site-relative
path — full URLs, protocol-relative `//`, and whitespace rejected) ·
`locale` (`en|hi`) · `cta_type` (`general|project|service|consultation|
contact`) · `project_slug` (optional slug) · `service_id` (optional
`[a-z0-9_]+`). Indexes: `(cta_type, created_at)`, `(locale, created_at)`,
`(project_slug, created_at)`. **No** message content, phone numbers, IPs or
referrer URLs are stored. Django admin is read-only (no add/change).

### Endpoint contract

`POST /api/v1/whatsapp/clicks/` — `AllowAny` + `ScopedRateThrottle`
(`whatsapp_click` = 30/hour). Body validated by `WhatsAppClickSerializer`;
201 `{"status":"recorded"}`; 400 on malformed payloads; 405 on GET. The
endpoint exposes no administrative functionality.

### Frontend behaviour

`WhatsAppButton` accepts `cta`, `detail` (localized project/service name),
`projectSlug`, `serviceId`. With `NEXT_PUBLIC_WHATSAPP_NUMBER` set it builds
a localized `wa.me` URL (`whatsapp.messages.*` in en/hi; env
`NEXT_PUBLIC_WHATSAPP_MESSAGE` remains a global override) and fires
`trackWhatsAppClick()` — a non-blocking `fetch(..., {keepalive:true})`
whose failure is swallowed. Unset number → unchanged Demo badge, no link,
no tracking. Project detail pages gained a WhatsApp CTA in
`ProjectClosing` (the only page that lacked one).

### Mock vs production & remaining Meta requirements

Today everything is mock/demo: the provider simulates sends, and the
public site still shows the demo badge until the client confirms a real
WhatsApp Business number. Going live requires: Meta Business account +
verification, a dedicated business phone number (the personal
+91 82391 46691 is NOT assumed to be WhatsApp-enabled), WhatsApp Business
Platform credentials, then a real provider implementation behind the same
interface plus `WHATSAPP_PROVIDER` env change. Click-to-chat (`wa.me`)
itself needs no Meta API — only outbound messaging does.

## 13. Complexity & dependency estimate

| Item | Effort | New deps |
|---|---|---|
| Deploy hardening | S | none |
| Lead fields + admin UX | S | none |
| WhatsApp click logging | S–M | none (mock provider) |
| Project cutover to API | M | none |
| Media upload/storage | M–L | none for local FS; `django-storages`+S3 only if cloud storage chosen |
| Email notifications | S | none (Django mail) — but needs SMTP creds (paid service? ask first) |
| Celery/Redis | — | **do not add** until a concrete async need exists |

## 14. Observations / minor issues found (no action taken)

- `api/db.sqlite3` — stray artifact; confirm `.gitignore` covers it, delete later.
- `ConsultationRequest` lacks `updated_at` (minor).
- Gallery M2M has no explicit ordering — `Project.Meta.ordering` covers
  project lists, not gallery item order.
- `HealthResponse` TS type declares only `{status, service}` but the API
  also returns `database` — harmless superset, worth syncing eventually.
- Uncommitted work in tree: the whole consultation feature (model,
  migration `0002`, serializer/view/url/admin/tests changes) plus frontend
  pages — per Step 7/8 records this is awaiting review; preserved as-is.
- `apps/core/tests.py` + `apps/content/tests.py` = 12 tests total, all
  passing per Step 7 records (`manage.py check` re-verified clean today).

## 15. Bottom line

The existing backend is a sound modular monolith that already satisfies the
brief's consultation requirements and the blueprint's backend rules. Keep
Django + DRF + PostgreSQL + Django admin. The correct next investments are
lead-workflow fields, WhatsApp click logging, and deploy hardening — in that
order — not new infrastructure.
