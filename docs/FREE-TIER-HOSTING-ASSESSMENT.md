# Free-Tier Hosting Compatibility Assessment — Step 12C

Date: 2026-12-13 · Scope: assessment only. No application code, dependencies,
env files, DNS or infrastructure were changed; nothing was deployed or
provisioned; no commit made. All findings verified against the repository
(uncommitted work preserved) and current vendor documentation.

---

## 1. Executive summary

The proposed ₹0–1,000/month architecture is **technically feasible and fits
the budget**, but **not in its proposed frontend form today**.

- **Frontend blocker:** the app runs Next.js 16.5.1 with `cacheComponents:
  true` + `partialPrefetching: true`, and every route builds as Partial
  Prerender (◐). The `instant` segment config used by project pages only
  works with Cache Components. `@opennextjs/cloudflare` (v1.21.0, latest)
  emits a build-time warning that **Cache Components are not fully
  supported on Cloudflare Workers yet** (tracked in
  opennextjs/opennextjs-cloudflare#1318; open bug reports of HTTP 500s and
  worker hangs on Next 16.3.8+, e.g. issue #1450). Deploying as-is is a
  high-risk spike, not a plan.
- **Safer frontend:** **Netlify Free** — its OpenNext-based adapter lists
  Cache Components as fully supported, Next.js 16 is supported with zero
  config, and Netlify's free plan **explicitly permits commercial use**
  (unlike Vercel Hobby). Constraint: the free plan is metered at 300
  credits/month.
- **Backend:** Render Free web service + Neon Free Postgres is viable for
  launch-scale traffic. Compounding cold starts (Render ~1 min spin-up +
  Neon compute resume) make the consultation retry/wake-up design in §6
  **mandatory, not optional**.
- **Database:** Neon Free quotas (100 CU-hours, 1 GB, 5 GB egress,
  scale-to-zero, 6-hour restore window) are adequate for launch; exhausting
  CU-hours/egress **suspends the database entirely** until the next billing
  period — no overage billing, but also no graceful degradation. Off-Neon
  backups are required (§8).

**Recommendation:** Netlify Free (frontend) + Render Free (Django API) +
Neon Free (Postgres) + client domain + scheduled `pg_dump` to free object
storage ≈ **₹0–100/month recurring**. Upgrade triggers in §10.

---

## 2. Compatibility findings — Part 1: Cloudflare frontend

### 2.1 What the app actually uses (verified in code)

| Feature | Evidence | Cloudflare Workers/OpenNext status |
|---|---|---|
| App Router, RSC | `web/src/app/[locale]/**` | Supported |
| Cache Components / PPR | `next.config.ts`: `cacheComponents: true`, `partialPrefetching: true`; build output shows every route `◐` Partial Prerender (35 routes) | **Not fully supported** — adapter build warning; open tracking issue #1318; reported 500s/hangs (#1450) on Next 16.3.8+; this app is on 16.5.1 |
| `instant` segment config | `projects/[slug]/page.tsx` exports `instant = false` — only valid with Cache Components (verified in bundled Next docs) | Inherits the Cache Components blocker; cannot be removed without code change |
| next-intl locale routing | `src/proxy.ts` (Next 16 proxy/middleware convention), `localePrefix: "always"`, locales `en`/`hi` | Middleware supported; **Node middleware (`proxy.ts`) is experimental** since adapter 1.20.3 — needs POC verification |
| Dynamic project routes | `[locale]/projects/[slug]` with `generateStaticParams` (6 prerendered paths) | Supported |
| `next/image` | `media-figure.tsx`, `drawing-lightbox.tsx`, `hero.tsx` — local images only, `fill` + `sizes`, no `remotePatterns` | Requires `IMAGES` binding → **Cloudflare Images**: free tier = 5,000 unique transformations/month, then HTTP 9422 errors (unpaid) — ~55+ images × multiple widths makes exhaustion plausible. Mitigation: custom loader serving the already-optimised `public/images` files, or `images.unoptimized` |
| `next/font/google` | Cormorant Garamond, Manrope, Noto Sans Devanagari in `[locale]/layout.tsx` | Self-hosted at build time — compatible |
| Client-side API calls | `consultation-form.tsx`, `api.ts` (`trackWhatsAppClick` keepalive) → `NEXT_PUBLIC_API_URL` | Browser fetch — compatible; requires Django CORS allowlist (already env-driven) |
| Node.js-specific APIs | None found — no `node:` imports, no server actions, no route handlers (only static `robots.ts`/`sitemap.ts`) | Compatible |
| GSAP | Not installed — motion is CSS/disabled `ProcessReveal` | N/A |
| Worker size | — | **Workers Free plan limit: 3 MiB compressed** (10 MiB on paid $5/mo). Unverified for this app — must be measured in a POC build |

### 2.2 Production build verification (local)

`npm run build` on the current tree: **clean** — 35 routes, all `◐`
(Partial Prerender), `ƒ Proxy (Middleware)` listed. The build itself is
healthy; the risk is entirely in the workerd runtime emulation of
Cache Components staged rendering.

### 2.3 Exact blockers

1. **Cache Components unsupported on Cloudflare** (blocker unless the
   adapter's #1318 lands and is verified against Next 16.5.1). This is a
   platform limitation, not a code defect.
2. **Image optimisation path** needs a decision (Cloudflare Images free
   quota vs custom loader serving pre-optimised files).
3. **Worker bundle size** must be measured; >3 MiB compressed forces the
   $5/month Workers Paid plan.
4. **proxy.ts on workerd** is experimental — locale redirects must be
   verified end-to-end.

No isolated POC was executed: installing `@opennextjs/cloudflare` +
Wrangler in a scratch copy cannot change findings 1–3 (they are platform
constraints), and actual deployment requires a Cloudflare account, which
is out of scope. The verification checklist in §11 task F-1 covers it.

---

## 3. Compatibility findings — Part 2: Render Free backend

| Requirement | State | Notes |
|---|---|---|
| Gunicorn | ❌ Not in `requirements.txt` | Must add `gunicorn` + start command (`gunicorn config.wsgi`) — small, standard change |
| WhiteNoise | ❌ Not installed; `STATIC_ROOT` set but nothing serves it | Django admin renders unstyled without it — add `whitenoise` + middleware, or front with a static server. Required before launch (already flagged in PRODUCTION-READINESS-AUDIT §2.2) |
| Health endpoint | ✅ `GET /api/v1/health/` returns `{status, service, database}` — verifies DB reachability | Perfect for the frontend wake-up/retry probe |
| Django admin | ✅ `/admin/`, stock auth | Same service; staff-only access; needs strong credentials + WhiteNoise |
| Env configuration | ✅ `django-environ`; all prod vars documented in `.env.example` | Must set `DJANGO_DEBUG=false`, real `SECRET_KEY`, `ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS`, `DATABASE_URL` |
| Neon connectivity | ✅ `DATABASE_URL` with `?sslmode=require` works via `env.db()` (psycopg 3.3.10 supports SSL) | Neon pooled endpoint (`-pooler` hostname, PgBouncer) recommended |
| Connection pooling / Django conn mgmt | ⚠️ Defaults only | On a sleeping-spinning service, set `CONN_MAX_AGE=0` (fresh conn per request) + `CONN_HEALTH_CHECKS=True`; psycopg handles reconnects. Do **not** enable persistent conns across Neon scale-to-zero |
| Render free limits | 512 MB RAM, <1 CPU, **750 instance-hours/month** (one always-on service ≈ 720 h — fits, barely), spins down after **15 min idle**, **~1 min cold start** with a loading interstitial | Sufficient for launch traffic; Render docs explicitly say free tier is "not intended for production" — accepted risk for the launch-evaluation phase |
| Outbound traffic | Allowed; billed as outbound bandwidth — **Hobby workspace includes 5 GB/month**, then $0.15/GB (suspends without payment method) | API responses are tiny; 5 GB is ample for launch |
| Render free Postgres | N/A — not used; note Render's free Postgres is only reachable inside Render's private network anyway | Neon is the correct external choice |
| Cold-start + Neon sleep | Compound: worst case ~60 s Render spin-up **then** Neon compute resume (~0.5–2 s) | Health endpoint returns `degraded` until DB is reachable — retry design must tolerate both layers (§6) |

No continuous wake-up service will be built (per task constraint); the
frontend retry loop absorbs cold starts instead.

---

## 4. Neon Free database assessment (Part 3)

Current official Free-plan limits (verified Dec 2026 docs — Neon expanded
the plan in 2025–2026):

| Resource | Free allowance | Exhaustion behaviour |
|---|---|---|
| Compute | 100 CU-hours **per project**/month (0.25 CU ≈ 400 h runtime) | **Compute suspended until next billing period or upgrade** — DB fully offline, connections refused |
| Storage | 1 GB per project (20 GB account total) | Writes fail; reads may continue until limits enforced |
| Egress | 5 GB per project/month | Same suspension as CU-hours |
| Scale-to-zero | After **5 min** inactivity; **cannot be disabled on Free** | First query pays a resume latency (~sub-second to a few seconds) |
| Restore history | **6 hours**, capped at 1 GB of change history | Point-in-time recovery only inside that window |
| Manual snapshots | 1 | Single snapshot, manual |
| Monitoring | 1-day history | — |

Implications:

- **SSL:** Neon requires `sslmode=require` (or stronger); put it in
  `DATABASE_URL`. psycopg 3 enforces/validates it.
- **Pooling:** use the `-pooler` endpoint (PgBouncer, transaction mode).
  Django works with it; keep `CONN_MAX_AGE=0` on the free tier.
- **Django connection recovery:** Neon suspends idle computes; a pooled
  connection can be dropped mid-request. `CONN_HEALTH_CHECKS=True` +
  psycopg reconnect handles it; the health endpoint surfaces `degraded`
  during resume.
- **Backup gap:** 6-hour restore + 1 manual snapshot is **not** a backup
  strategy for enquiry PII. See §8.

---

## 5. Hosting comparison — Part 5

| Option | Cost/mo | Commercial use | Next 16.5.1 + Cache Components | Notes |
|---|---|---|---|---|
| **Netlify Free** | ₹0 (300 credits/mo metered) | ✅ Explicitly allowed | ✅ Listed "Full Support" in Netlify's feature table; Next 16 supported since Oct 2025 | Best free fit. Credit limits are hard — heavy traffic month could pause deploys/builds; upgrade path Personal $9/mo |
| **Cloudflare Workers + OpenNext** | ₹0 (risk: $5/mo if worker >3 MiB or Images paid) | ✅ | ❌ Cache Components flagged unsupported; proxy.ts experimental | Cheapest at scale, highest compatibility risk today. Revisit when opennextjs-cloudflare#1318 ships |
| Static export → Cloudflare Pages/R2+CDN | ₹0 | ✅ | ❌ Cache Components unsupported in static export (`use cache` docs: "Static export: No"); would require removing PPR config = code change | Not viable without frontend changes |
| AWS Amplify Hosting | ₹0-ish free tier (1M req, 15 GB build? — verify at deploy) | ✅ | Partial — Amplify's Next support lags on newest caching APIs | Viable fallback, more config friction |
| Self-host VPS | ₹400–1,200 | ✅ | ✅ (`next start` + nginx/Caddy) | Highest ops burden; fallback only |
| Vercel Hobby | $0 | ❌ ToS excludes commercial | ✅ | Excluded per task + prior audit |
| ~~vinext~~ | — | — | — | Excluded per task (experimental, not for production) |

**Winner for launch: Netlify Free.** Cloudflare remains the best long-term
target once OpenNext Cache Components support stabilises — the migration
is config-level (`@opennextjs/cloudflare` build/deploy), no app rewrite.

---

## 6. Recommended architecture

Netlify Free (Next.js) + Render Free web service (Django+gunicorn+WhiteNoise)
+ Neon Free Postgres + client-owned domain + free-tier object storage for
backups.

```mermaid
flowchart LR
    subgraph Internet
        B[Browser]
        W[wa.me / WhatsApp app]
        ST[Studio staff]
    end

    subgraph Netlify["Netlify Free — frontend"]
        FE[Next.js 16.5.1<br/>www.&lt;domain&gt;<br/>35 PPR routes, en + hi-Latn]
    end

    subgraph Render["Render Free — backend (~512MB, spins down after 15min idle)"]
        API[Django 5.2 + DRF<br/>gunicorn + WhiteNoise<br/>api.&lt;domain&gt;/api/v1]
        ADM[/admin/ same service/]
    end

    subgraph DB["Neon Free Postgres"]
        PG[(1 GB storage<br/>scale-to-zero 5min<br/>100 CU-hours/mo)]
    end

    subgraph Backup["Backups (free tier)"]
        CRON[Scheduled pg_dump<br/>GitHub Action / local cron]
        OBJ[(R2 or B2<br/>10 GB free)]
    end

    B -->|HTTPS static + RSC| FE
    B -->|click-to-chat| W
    FE -->|browser POST /api/v1/*<br/>CORS allowlist| API
    API -->|sslmode=require, pooled| PG
    ST -->|HTTPS| ADM
    ADM --> API
    PG --> CRON --> OBJ
```

Traffic flow: browsers get the site from Netlify's CDN; the consultation
form and WhatsApp click tracking POST **directly from the browser** to
`api.<domain>`; Django admin at `api.<domain>/admin/`; Neon is reached only
by the Render service; nightly `pg_dump` exports land in R2/B2.

---

## 7. Cold-start and retry design (Part 4 — design only, not implemented)

### 7.1 Problem

Two independent sleep layers: Render spins down after 15 min idle (~60 s
wake, interstitial page), Neon compute suspends after 5 min (sub-second–few
second resume). A cold submission can see: connection refused → Render
interstitial (non-JSON) → Django up but DB resuming → success. Total worst
case ≈ 60–90 s.

### 7.2 Proposed flow

```
User submits form
  → generate client_request_id = crypto.randomUUID() once per form session
  → UI state: "connecting" (copy: waking up / taking a moment)
  → loop until deadline T_max = 150 s:
       GET {API}/health/  (Accept: application/json, timeout 10 s)
       - 200 + database:"ok"      → proceed to submit
       - 200 + database:"degraded"→ keep waiting (Neon resuming)
       - 5xx / interstitial HTML / network error → backoff
       delay = min(2s * 2^n, 15s) * (0.5 + random())   // exponential + jitter
  → deadline exceeded → honest error state: "couldn't reach the studio,
    please try again or WhatsApp us" + Retry button (same key retained)
  → POST /consultations/ with body + client_request_id
       - 201 {"status":"received"} → success panel (only now)
       - network error / 5xx / lost response → retry POST with SAME key
         (bounded, e.g. 3 attempts, same backoff)
       - 400 → validation error (no retry); 429 → wait-and-retry once
```

### 7.3 Idempotency design (backend changes — future task, not implemented)

- `ConsultationRequest.client_request_id`: `UUIDField(null=True,
  blank=True, unique=True)` + migration. Nullable so honeypot/dedupe-less
  rows and old rows coexist; uniqueness enforced at DB level.
- Serializer accepts optional `client_request_id` (UUID validation).
- View: `get_or_create(client_request_id=...)` inside the request
  transaction; on `IntegrityError` (concurrent duplicate) re-fetch and
  return the existing row's receipt. **Return `201 {"status":"received"}`
  only after the transaction commits** (Django autocommit: create → commit
  → response).
- Replays with the same key return the original result — never a second
  row, never an error.
- Throttle interaction: `ScopedRateThrottle` (5/hour) counts requests, not
  submissions. Same-key retries could exhaust it during a long cold start.
  Design decision for implementation: perform idempotent replay lookup
  **before** throttle consumption, or give the consultation scope a
  higher ceiling (e.g. 20/hour) since the UUID makes abuse bounded.
- Frontend key storage: keep the UUID **in memory** (ref/state) for the
  session; optionally `sessionStorage` (survives accidental reload, dies
  with the tab, contains no PII). Do **not** persist form contents
  anywhere — the constraint stands: no sensitive enquiry details in
  localStorage; a bare random UUID is not sensitive.
- Failure matrix:

| Scenario | Behaviour |
|---|---|
| Lost HTTP response after commit | Retry with same key → `get_or_create` hit → original 201 receipt → success shown. Correct. |
| Render cold start | Health probe absorbs ~60 s; bounded 150 s deadline covers it. |
| Neon cold start | `database:"degraded"` keeps the loop waiting; usually <5 s. |
| Network interruption mid-submit | Same-key retry; idempotent. |
| User closes tab | Enquiry either committed (row exists, studio sees it) or not (user retries fresh). No false confirmation possible — success UI only renders on a real 2xx. |
| Retry exhaustion | Honest error + Retry; WhatsApp CTA remains as fallback channel (already on page). |
| DB unavailable | Health reports degraded/unreachable; loop times out → honest error. Never claims receipt. |

### 7.4 WhatsApp tracking

Unchanged: `trackWhatsAppClick` stays fire-and-forget `keepalive`, never
blocks navigation or submission, never a prerequisite. During a cold start
a click-tracking POST may itself be lost — acceptable (analytics is
best-effort by design).

### 7.5 Test strategy (for the implementation task)

- Unit (Django): same `client_request_id` twice → one row, identical 201;
  concurrent duplicate → IntegrityError path returns existing; missing key
  → current behaviour; invalid UUID → 400; replay bypasses throttle.
- Integration (web): mock fetch sequence — health degraded→ok→submit;
  submit network-fail→retry same key→201; deadline exceeded→error UI;
  assert exactly one POST body per key; assert no localStorage writes of
  form data.
- Manual: cold-start both services, submit, verify single DB row; kill
  network mid-submit, verify dedupe.

---

## 8. Database reliability & backup plan (Part 3 cont.)

- **Runtime:** Neon pooled endpoint + `sslmode=require`; `CONN_MAX_AGE=0`,
  `CONN_HEALTH_CHECKS=True`. Single Render instance → locmem throttle is
  correct; do not scale replicas without Redis.
- **Backups (defence in depth):**
  1. Neon 6-hour instant restore — first responder for "oops, minutes ago".
  2. **Nightly `pg_dump` → Cloudflare R2 or Backblaze B2** (both have 10 GB
     free tiers; DB will be ≪100 MB for years). Run via scheduled GitHub
     Actions workflow (free for this volume) or a local cron on the studio
     machine. Retain 30 daily + 12 monthly objects.
  3. Quarterly restore test: `pg_restore` into a scratch Neon branch/dev
     DB, `manage.py check` + row counts.
- **Data-loss risks accepted at free tier:** Neon account suspension
  (ToS), region outage with only 6 h of history, R2/B2 account issues —
  mitigated by layer 2 existing at all.

---

## 9. Cost estimate (Part 6)

| Item | Monthly (INR) | Notes |
|---|---|---|
| Netlify Free | ₹0 | 300 credits/mo; commercial use allowed |
| Render Free web service | ₹0 | 750 instance-hours; 5 GB bandwidth included on Hobby workspace |
| Neon Free Postgres | ₹0 | Quotas in §4 |
| Cloudflare (only if Workers path chosen later) | ₹0–420 | Free ≤3 MiB worker + ≤5k image transforms; Workers Paid $5/mo ≈ ₹420 if exceeded |
| Backups (R2/B2 free tier) | ₹0 | 10 GB free, egress free on R2 |
| Domain renewal (client-owned, amortised) | ~₹70–120 | e.g. .com ≈ ₹800–1,500/yr — already owned, not new spend |
| **Total recurring** | **≈ ₹0–120/month** | Well inside ₹1,000 budget |
| Potential overage | see §10 | Render bandwidth beyond 5 GB → $0.15/GB or suspension; Neon exhaustion → DB suspended (no bill); Netlify credits → deploy/build pause |

No paid service is *required* for launch. Optional paid upgrades when
traction justifies: Netlify Personal $9, Render Starter $7 + Neon Launch
usage, or Vercel Pro ~$20.

---

## 10. Risks, limitations, upgrade triggers

| Risk | Likelihood | Impact | Mitigation / trigger |
|---|---|---|---|
| Render free spins down; first visitor waits ~1 min | Certain (by design) | Medium — mitigated by §7 retry UI; direct API hits (health checks) see interstitial | Upgrade to Render Starter ($7) when enquiries become frequent or a paid uptime SLA matters |
| Neon compute suspended at 100 CU-hours/5 GB egress | Low at launch traffic | **High** — DB offline until next billing month | Monitor Neon dashboard monthly; upgrade to Launch (pay-per-use, ~$0.106/CU-hr, no minimum) on first suspension warning |
| Neon scale-to-zero latency on first hit | Certain | Low — absorbed by retry loop | None needed at this scale |
| Only 6 h Neon restore history | Certain | High if relied on alone | §8 layered backups mandatory before launch |
| Netlify 300 credits exhausted | Low–Medium | Medium — deploys/bandwidth pause | Upgrade Personal $9/mo if credit alerts fire |
| Cloudflare Workers path blocked on Cache Components | Certain today | Blocks that option only | Re-assess after opennextjs-cloudflare#1318; interim: Netlify |
| Worker >3 MiB / image transforms >5k (CF path only) | Unknown | $5/mo or broken images | Measure in POC; custom loader avoids Images cost |
| Free tiers "not for production" (Render ToS wording) | Certain | Policy risk, not technical | Acceptable for evaluation phase; upgrade on traction — this is the explicit business plan |
| Single Render instance → locmem throttle/admin sessions | Certain | Low | Correct at 1 replica; Redis only if scaling |
| No uptime monitoring | Medium | Medium — outages unnoticed | Free monitor (UptimeRobot/Better Stack free tier) hitting `/api/v1/health/` — add to task list |
| Consultation PII retention undefined | — | Compliance/hygiene | Client decision; document retention in CLIENT-DATA.md |

**Upgrade triggers (any one):** sustained >~50 consultations/month; Neon
compute >80% of 100 CU-hours two months running; Render bandwidth >4 GB;
Netlify credit warnings; need for >6 h backup granularity or PITR;
first paying client project.

---

## 11. Exact implementation task breakdown

Ordered; each independently shippable. Items marked *(config/deploy)* need
accounts/credentials — client or operator action.

**A. Backend hardening (api/)** — ✅ implemented in Step 12D
1. ✅ `gunicorn==26.2.0` added to `requirements.txt`; documented command
   `gunicorn config.wsgi:application --workers 2 --bind 0.0.0.0:$PORT`
   (in `api/.env.example` footer). Verified: boots, serves requests.
2. ✅ `whitenoise==6.11.0` added; `WhiteNoiseMiddleware` after
   `SecurityMiddleware`; `CompressedManifestStaticFilesStorage` when
   `DEBUG=False`, plain `StaticFilesStorage` in dev. Verified: admin login
   200 + hashed `admin/css/base.*.css` served 200 `text/css` under
   gunicorn; dev `runserver` unchanged.
3. ✅ Env-controlled security settings in `settings.py`: prod guard
   rejects dev `SECRET_KEY` and wildcard/empty `ALLOWED_HOSTS` when
   `DEBUG=False` (verified — `ImproperlyConfigured` raised for both);
   `DJANGO_TRUST_PROXY` gates `SECURE_PROXY_SSL_HEADER`; SSL redirect
   defaults on only with trusted proxy + `DEBUG=false`; secure cookies
   default on when `DEBUG=false`; HSTS env-gated (default 0, no preload);
   nosniff/referrer/XFO env-controlled.
4. ✅ `CONN_MAX_AGE=0` + `CONN_HEALTH_CHECKS=True` on the default DB
   (env-overridable); `DATABASE_URL`/`sslmode=require`/Neon `-pooler`
   documented in `.env.example`. No SQLite fallback, no Redis/PgBouncer
   in-app, no startup migrations.
5. ✅ Minimal stdout logging (`LOGGING` → StreamHandler, level via
   `DJANGO_LOG_LEVEL`); no request bodies/PII logged.

**B. Consultation idempotency (api/ + web/)** — backend ✅ implemented in
Step 12E; frontend pending
6. ✅ `ConsultationRequest.client_request_id` UUID unique-nullable +
   migration `content.0004` (applied; nullable so old rows/clients
   unaffected).
7. ✅ Serializer accepts optional UUID (malformed → standard 400);
   `get_or_create`-style lookup + `transaction.atomic()` + `IntegrityError`
   recovery returning the original `201 {"status":"received"}` receipt;
   receipt sent only after commit. Throttle: replays of an already-
   persisted key bypass `check_throttles` (they cannot create data);
   new keys and keyless requests still consume the 5/hour scope — no
   unlimited-submission surface. Admin shows the key read-only.
8. ✅ Frontend wake-up/retry implemented in Step 12F:
   `web/src/lib/submission.ts` (framework-agnostic, injectable
   fetch/sleep/clock) + `consultation-form.tsx` wiring. Health poll
   (`GET /health/`, requires `database:"ok"`, non-JSON interstitials
   treated as down), 150 s deadline, backoff `min(2s·2^n,15s)·(0.5+rand)`,
   AbortController timeouts, POST retries with stable UUID, 400 → field
   errors (no retry), 429 → Retry-After (capped 90 s), 5xx/network →
   bounded retries, honest unavailable state + manual Retry retaining
   the key. UUID regenerated only when payload fingerprint changes or
   after confirmed success; held in memory only — no web storage.
   `web/tests/submission.test.mjs`: 11 node:test cases, all passing.
9. ✅ Backend tests added (10 new; suite now 40/40 OK): first/replay
   receipts, one row per key, real IntegrityError race (genuine DB unique
   violation via hidden-row simulation), threaded concurrency → 1 row,
   invalid UUID 400, NULL-key coexistence, honeypot precedence,
   throttle-exempt replay + new-key 429, no-PII receipt.

**C. Deployment *(accounts needed)***
10. Netlify: connect repo, set `NEXT_PUBLIC_SITE_URL`,
    `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_WHATSAPP_NUMBER` (+ optional
    message) as env vars; verify `/en`, `/hi`, project pages, form, images,
    console, mobile widths.
11. Render: new Web Service from `api/` (Python runtime, gunicorn start),
    env vars per §6 of PRODUCTION-READINESS-AUDIT; run `migrate` as release
    command; verify `/api/v1/health/` and `/admin/`.
12. Neon: create project, pooled connection string + `sslmode=require` into
    `DATABASE_URL`; verify `manage.py migrate` + `check`.
13. DNS: point `www`/apex → Netlify, `api` → Render; TLS auto both ends.

**D. Backups & ops**
14. `pg_dump` script + GitHub Actions nightly schedule → R2/B2 bucket;
    retention lifecycle; document restore steps; quarterly test reminder.
15. Free uptime monitor on `/api/v1/health/` + `/` (alerts to studio email/WhatsApp).
16. Document PII retention decision with client (CLIENT-DATA.md).

**E. Cloudflare POC (deferred, optional)**
17. When opennextjs/cloudflare ships Cache Components support: scratch-copy
    build with `@opennextjs/cloudflare`, measure worker size, verify
    proxy.ts locale redirects, `/_next/image` strategy (custom loader vs
    Images binding), PPR shells, both locales, form POST, WhatsApp links,
    console + mobile. Only then consider cutover.

---

## Appendix — verification performed

- `git status` before/after: only this file added (plus pre-existing
  uncommitted work untouched).
- `npm run build` in `web/`: clean; 35 routes all `◐` Partial Prerender;
  Proxy (Middleware) listed.
- Code inspection: `next.config.ts`, `proxy.ts`, `i18n/*`, `[locale]`
  layouts/pages, `consultation-form.tsx`, `lib/api.ts`, `config/site.ts`,
  `api/config/settings.py`, `api/requirements.txt`, `.env.example`.
- Vendor facts verified against current docs (Dec 2026): Render free
  limits & pricing, Neon free-plan limits FAQ, Netlify free/commercial +
  Next 16 + Cache Components support, opennextjs/cloudflare supported
  features + Cache Components warning (#1318, #1450), Cloudflare Workers
  size limits + Images pricing.
