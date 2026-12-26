# Render Deployment — Kalakaar Django API

Status: **prepared, not deployed.** Runbook for deploying `api/` (Django
5.2.20 + DRF) to Render Free with Neon Free PostgreSQL.

The deployment is codified in **`render.yaml` at the repository root**
(a Render Blueprint — note it is NOT inside `api/`). Render reads it when
a Blueprint is created from the repo; `rootDir: api` scopes all commands
to the Django project.

Companion docs: `NETLIFY-DEPLOYMENT.md` (frontend),
`CLOUDFLARE-DNS-SETUP.md` (domain), `PRODUCTION-ENVIRONMENT-INVENTORY.md`.

---

## 1. What `render.yaml` already configures (verified)

| Setting | Value | Assessment |
|---|---|---|
| Service | `kalakaar-api`, Python, `plan: free`, region `singapore` | Correct — closest Render region to India |
| `rootDir` | `api` | Correct |
| `buildCommand` | `pip install -r requirements.txt && python manage.py collectstatic --noinput && python manage.py migrate --noinput` | Correct — collectstatic before migrate; migration failure aborts deploy |
| `startCommand` | `gunicorn config.wsgi:application --bind 0.0.0.0:$PORT --workers 2 --timeout 30 --graceful-timeout 10 --max-requests 1000 --max-requests-jitter 100` | Correct — sized for 512 MB Free tier; `--max-requests` bounds memory/leaks |
| `healthCheckPath` | `/api/v1/health/` | Correct — returns 200 even when DB reports `degraded` (deliberate: Neon cold resume must not flap deploys) |
| `PYTHON_VERSION` | `3.14.10` | Matches local `.venv` (Python 3.14) |
| `DJANGO_SECRET_KEY` | `generateValue: true` | Generated once by Render — never committed |
| `DJANGO_DEBUG` | `false` | Correct |
| `DJANGO_ALLOWED_HOSTS` | `kalakaar-api.onrender.com` | Correct default; append custom domain if one is added later |
| `DJANGO_TRUST_PROXY` | `true` | Correct — Render terminates TLS at its edge; required for `is_secure()`, secure cookies, `SECURE_SSL_REDIRECT` |
| `DATABASE_URL` | `sync: false` (prompted secret) | Neon pooled `-pooler` endpoint with `?sslmode=require` |
| `CORS_ALLOWED_ORIGINS` | `sync: false` (prompted secret) | Set to `https://www.kalakaardesignstudios.com` |
| `WHATSAPP_PROVIDER` | `mock` | Correct until official WhatsApp Business credentials exist |

Settings-level production behaviour (verified in `config/settings.py`):

- Refuses to boot with `DEBUG=false` + dev `SECRET_KEY` or wildcard/empty
  `ALLOWED_HOSTS`.
- `SECURE_SSL_REDIRECT` defaults on when `TRUST_PROXY=true` + `DEBUG=false`;
  session/CSRF cookies `Secure` by default in prod; HSTS opt-in (off).
- `X_FRAME_OPTIONS=DENY`, `SECURE_CONTENT_TYPE_NOSNIFF`,
  `SECURE_REFERRER_POLICY=same-origin`.
- `CONN_MAX_AGE=0` + `CONN_HEALTH_CHECKS=true` — Neon-safe (no stale
  pooled connections; each request verifies DB health).
- DRF `NUM_PROXIES=1` — throttle identity from rightmost XFF (Render's),
  spoof-resistant.
- Scoped throttles: consultations `5/hour`, whatsapp clicks `30/hour`.
- WhiteNoise `CompressedManifestStaticFilesStorage` serves `/admin/`
  static assets with far-future cache headers.
- Logging → stdout/stderr only; request bodies (enquiry PII) never logged.

## 2. Render service setup (one-time, manual)

**Option A — Blueprint (recommended):**

1. Render Dashboard → **New → Blueprint** → connect the Kalakaar GitHub
   repo. Render detects `render.yaml` at the root.
2. Review the plan (Free) and the prompted secrets:
   - `DATABASE_URL` — Neon pooled connection string (see §3).
   - `CORS_ALLOWED_ORIGINS` — `https://www.kalakaardesignstudios.com`
     (exact origin, no trailing slash, no wildcard — www is the
     canonical host; the apex 301-redirects to www at the Netlify edge
     before any API call).
3. Deploy. The build runs collectstatic + migrate; the health check hits
   `/api/v1/health/`.

**Option B — Manual service:** create a Web Service, runtime Python,
root dir `api`, build/start commands copied verbatim from `render.yaml`,
same env vars.

## 3. Neon PostgreSQL setup

1. neon.tech → New project (Free). Note the **pooled** connection string:
   host contains `-pooler`, append `?sslmode=require`.
2. Paste into `DATABASE_URL` when Render prompts.
3. Migrations run automatically in `buildCommand` — no manual step.
4. **Backups:** Neon Free keeps a 6-hour restore window only. Off-platform
   backup tooling already exists in `scripts/` (`db-backup.sh` —
   dump → age-encrypt → R2 upload; `backup-retention.py` — retention +
   monthly promotion; both unit-tested), but the GitHub Actions workflow
   it was designed for (`.github/workflows/database-backup.yml`) does
   **not** exist yet and the referenced design doc
   `docs/DATABASE-BACKUP-RECOVERY-DESIGN.md` is absent. Wiring it up
   requires GitHub secrets (`NEON_BACKUP_DATABASE_URL`,
   `BACKUP_AGE_RECIPIENT`, R2 credentials) — tracked as audit P1.

## 4. Environment variable inventory (backend)

| Variable | Value | Where set | Status |
|---|---|---|---|
| `DJANGO_SECRET_KEY` | auto-generated | render.yaml `generateValue` | Confirmed |
| `DJANGO_DEBUG` | `false` | render.yaml | Confirmed |
| `DJANGO_ALLOWED_HOSTS` | `kalakaar-api.onrender.com` (+ custom domain if added) | render.yaml | Confirmed |
| `DJANGO_TRUST_PROXY` | `true` | render.yaml | Confirmed |
| `DATABASE_URL` | Neon pooled `postgresql://…?sslmode=require` | Render secret prompt | Pending — needs Neon project |
| `CORS_ALLOWED_ORIGINS` | `https://www.kalakaardesignstudios.com` | Render secret prompt | Pending — update: canonical host is now www |
| `WHATSAPP_PROVIDER` | `mock` | render.yaml | Confirmed |
| `PYTHON_VERSION` | `3.14.10` | render.yaml | Confirmed |
| Optional overrides | `DJANGO_SECURE_HSTS_SECONDS`, `DJANGO_LOG_LEVEL`, `DJANGO_CONN_MAX_AGE` | env | Defaults are correct; change only deliberately |

Do **not** set `DJANGO_SECURE_SSL_REDIRECT=false`,
`DJANGO_TRUST_PROXY=false`, or any `SESSION/CSRF_COOKIE_SECURE=false` in
production — the defaults are already correct.

## 5. Post-deploy verification

- [ ] `https://kalakaar-api.onrender.com/api/v1/health/` →
      `{"status":"ok","database":"ok"}` (first hit may take ~1 min cold
      start; `degraded` during Neon resume is expected and self-heals).
- [ ] `GET /api/v1/projects/` returns published projects only.
- [ ] `POST /api/v1/consultations/` with a valid payload → `201
      {"status":"received"}`; invalid payload → 400; 6th request/hour →
      429.
- [ ] `POST /api/v1/whatsapp/clicks/` → `201 {"status":"recorded"}`.
- [ ] Admin: create the staff superuser (`python manage.py
      createsuperuser` via Render Shell) with a strong unique password.
- [ ] CORS: a browser `fetch` from `https://www.kalakaardesignstudios.com`
      succeeds; from any other origin it is blocked.
- [ ] Cold-start enquiry: submit the form after >15 min idle — the
      frontend wake-up flow should carry it through within ~60 s.

## 6. Operational notes

- **Free-tier realities:** 512 MB RAM, spins down after 15 min idle,
  single instance, no pre-deploy command (migrations live in
  `buildCommand` — correct). Expect ~30–60 s cold starts; the frontend
  retry/wake-up design exists precisely for this.
- **Custom API domain (optional, later):** if a friendlier API hostname
  is wanted, add it in Render and append it to `DJANGO_ALLOWED_HOSTS`
  (comma-separated) — then update `NEXT_PUBLIC_API_URL` on Netlify and
  redeploy the frontend.
- **Scaling triggers:** upgrade off Free when enquiry volume grows,
  cold-start complaints appear, or Neon CU-hours/egress approach quotas.
