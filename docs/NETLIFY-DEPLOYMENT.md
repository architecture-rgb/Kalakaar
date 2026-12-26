# Netlify Deployment — Kalakaar Design Studios frontend

Status: **prepared, not deployed.** This document is the runbook for the
first production deploy of `web/` (Next.js 16.5.1) to Netlify Free.

Companion docs: `RENDER-DEPLOYMENT.md` (API), `CLOUDFLARE-DNS-SETUP.md`
(domain), `PRODUCTION-ENVIRONMENT-INVENTORY.md` (all env vars).

---

## 1. Compatibility findings (verified 2026-12-21)

Netlify runs Next.js through its OpenNext adapter
(`@netlify/plugin-nextjs` v5), which Netlify **auto-installs at build
time** — it must NOT be added to `package.json` or pinned in
`netlify.toml` (Netlify recommends auto-updates).

| Feature used by this app | Netlify support |
|---|---|
| App Router, RSC, SSR, SSG, ISR | Full |
| `cacheComponents: true` + `partialPrefetching` (all routes ◐ PPR) | **Full** — verified in Netlify's feature matrix |
| `proxy.ts` middleware (next-intl locale routing) | Full — runs as Edge Function; next-intl middleware is edge-compatible |
| `next.config.ts` redirects (`/hi*` → `/en*`) | Full |
| `robots.ts` / `sitemap.ts` static metadata routes | Full |
| `next/image` | Full — served via Netlify Image CDN |
| Fonts (`next/font/google`, self-hosted woff2) | Full |
| Client `fetch` to external API (`NEXT_PUBLIC_API_URL`) | N/A — browser-side, needs Django CORS only |

Known adapter limitations that do **not** affect this app:

- Edge-runtime SSR pages run in the functions region (we use none).
- `beforeFiles` rewrites can't target `public/` files (we have none).
- Headers/redirects evaluate after middleware (we rely on neither ordering).
- Netlify Forms unsupported (we don't use it — the enquiry form posts to
  the Django API directly).

Local validation performed: `netlify build --offline` executed
`build.command` (`npm run build`) cleanly under Netlify's project
detection — `base = "web"` was honoured, `NODE_VERSION` applied, and the
production build passed (23 static generations, all routes ◐).
The full OpenNext bundling step requires a linked Netlify site and can
only be exercised by a real build/deploy preview — see §7.

## 2. Repository layout for Netlify

`netlify.toml` lives at the **repository root** (not `web/`) because the
repo is a monorepo (`web/` + `api/` + docs):

```toml
[build]
  base = "web"
  command = "npm run build"
  publish = ".next"

[build.environment]
  NODE_VERSION = "22"

[[redirects]]
  from = "https://kalakaardesignstudios.com/*"
  to = "https://www.kalakaardesignstudios.com/:splat"
  status = 301
  force = true
```

- `base = "web"` → Netlify runs `npm install` + `npm run build` inside
  `web/`; `publish`/env paths are relative to `web/`.
- The root `package.json` (shadcn devDep only) is ignored — no conflict.
- The `[[redirects]]` rule is a **domain-level redirect**: it only fires
  once `kalakaardesignstudios.com` is added as a domain alias pointing
  at Netlify (see `CLOUDFLARE-DNS-SETUP.md`). `www` is the approved
  canonical host — the apex 301s to www and www never redirects back.

## 3. Netlify project setup (one-time, manual)

1. app.netlify.com → **Add new site → Import an existing project** →
   connect the Kalakaar GitHub repository.
2. Netlify auto-detects Next.js. Confirm/keep:
   - Base directory: `web` (already in `netlify.toml`)
   - Build command: `npm run build`
   - Publish directory: `.next`
   - Node version: `22` (in `netlify.toml`; override in UI only if needed)
3. Do **not** install `@netlify/plugin-nextjs` manually and do **not** pin
   it — the runtime auto-updates.
4. First deploy will be a deploy preview/branch deploy; verify before
   setting the production domain (see §6).

## 4. Environment variables (Netlify UI → Site settings → Environment variables)

Set for **all deploy contexts** (Production + Deploy previews + Branch
deploys) unless noted. Full inventory with status: see
`PRODUCTION-ENVIRONMENT-INVENTORY.md`.

| Variable | Value | Status |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://www.kalakaardesignstudios.com` | **Update required** — canonical host changed from apex to www; rebuild after changing |
| `NEXT_PUBLIC_API_URL` | `https://<render-api-host>/api/v1` | **Pending** — only after the Render service exists (do not guess) |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | value from local `web/.env` (digits only, e.g. `91…`) | **Confirmed exists locally** — copy to Netlify; never commit |
| `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_API_KEY` | value from local `web/.env` | **Confirmed exists locally** — copy to Netlify; public-by-design embed key, still keep out of git |
| `NEXT_PUBLIC_WHATSAPP_MESSAGE` | *(empty — optional)* | Optional global override; leave unset for per-CTA messages |
| `NETLIFY_NEXT_SKEW_PROTECTION` | `true` | Recommended (opt-in skew protection) |

Notes:

- `NEXT_PUBLIC_*` values are **inlined at build time** — changing them
  requires a rebuild/redeploy, not just a restart.
- Until `NEXT_PUBLIC_API_URL` is set, the consultation form and WhatsApp
  click tracking will target `http://localhost:8000/api/v1` (the
  `siteConfig` fallback) and fail in production. The site itself renders
  fine; only enquiry submission + click analytics break. Sequence the
  Render deploy first or set the var immediately after.
- Never put secrets in `netlify.toml [build.environment]` — use the UI.

## 5. Custom domain setup

1. Site settings → **Domain management → Add custom domain** →
   `www.kalakaardesignstudios.com` (the canonical host). Netlify verifies
   DNS and provides the exact records to create in Cloudflare — see
   `CLOUDFLARE-DNS-SETUP.md` for the Cloudflare-specific steps.
2. Once www is live, add `kalakaardesignstudios.com` (apex) as a domain
   **alias** (Netlify UI). The `netlify.toml` redirect then 301s all apex
   traffic to www.
3. Netlify issues Let's Encrypt certificates automatically once DNS
   resolves — typically minutes after records propagate.

## 6. Production verification checklist

After first deploy + domain connection:

- [ ] `https://www.kalakaardesignstudios.com/` returns 200 and renders
      the homepage (hero video, sliders, Visit section) — no `/en`.
- [ ] `https://kalakaardesignstudios.com/` → 301 → `https://www.…/`.
- [ ] `https://www.kalakaardesignstudios.com/en` → 308 → `/`.
- [ ] View-source canonical/OG/sitemap URLs show
      `https://www.kalakaardesignstudios.com` — **no localhost, no /en**.
- [ ] `/consultation` submits an enquiry end-to-end (requires the API
      env var + Render service live).
- [ ] WhatsApp CTAs open `wa.me` and clicks POST to the API (check
      Django admin → WhatsApp clicks).
- [ ] Google Maps iframe loads on `/contact` and the Visit section.
- [ ] `robots.txt` + `sitemap.xml` reference the production domain.
- [ ] Deploy-preview deploys work for PRs (functions + edge middleware).
- [ ] Lighthouse pass on the deploy preview (home + one project page).

## 7. Known risks / manual steps remaining

- **Full adapter bundling unverified locally** — first real
  `netlify build`/deploy preview is the true compatibility test. If the
  OpenNext build fails, capture the build log before changing anything.
- **Netlify Image CDN quotas** on Free (transformation limits) — the site
  has ~80 images; monitor for HTTP 9422 errors in production.
- **Netlify Free limits:** 100 GB bandwidth/mo, 300 build minutes/mo —
  ample for launch; the 35 MB `public/` payload is served from CDN.
- **`instant = false`** segment config on project pages relies on Cache
  Components — supported, but verify project pages render on the preview.
