# SEO Release-Path Verification — Stage 1 & 2

**Date:** 2026-12-23 · **Type:** audit-only. No staging, commits, pushes,
merges, fetches that modify refs, or code changes were performed.
(`git ls-remote` and unauthenticated GitHub API `GET` calls were used —
both are read-only and do not modify remote-tracking state.)

---

## 1. Git repository details — exact command outputs

### `git status --short`

```
 M docs/PROGRESS.md
 M web/next.config.ts
 M web/src/app/[locale]/layout.tsx
 M web/src/app/[locale]/page.tsx
 M web/src/app/[locale]/projects/[slug]/page.tsx
 M web/src/i18n/routing.ts
 M web/src/messages/en.json
 M web/src/proxy.ts
?? docs/SEO-AI-DISCOVERABILITY-PHASE-A.md
?? web/src/lib/structured-data.ts
```

### `git branch -vv`

```
* main f9ab7d2 [origin/main] ss saved
```

### `git remote -v`

```
origin	https://github.com/sumitk87549/Kalakaar.git (fetch)
origin	https://github.com/sumitk87549/Kalakaar.git (push)
```

**Only one remote exists: `origin` → `sumitk87549/Kalakaar` (the
"original" repository). There is NO remote pointing at the production
repository `architecture-rgb/Kalakaar`.**

### `git log --oneline --decorate -10`

```
f9ab7d2 (HEAD -> main, origin/main, origin/HEAD) ss saved
c09c89b chore: trigger production rebuild
70f3546 Netlify
bded413 fix: configure Netlify Next.js runtime
dfbecd4 docs: prepare production deployment configuration
5bd274a fix: adjust mobile theme toggle clearance
b9934c4 feat: restructure homepage with balanced editorial layout
bceb53c fix: track web source files ignored by lib pattern
5a06bb7 google-maps added
d2116dd CH5
```

### `git rev-parse HEAD` / `--show-toplevel`

```
f9ab7d20c30be6fea7ac63cde834f50ae97c6c9cdcbba816a711991311078979
/home/sumit/Documents/GitHub/Kalakaar
```

---

## 2. Production repository relationship

Established via read-only `git ls-remote` and the public GitHub API
(no fetch, no ref modification):

| Repo | `main` tip | Notes |
|---|---|---|
| Local `main` | `f9ab7d2` "ss saved" | = `origin/main` (sumitk87549) — in sync |
| `origin` (sumitk87549/Kalakaar) | `f9ab7d2` | identical to local HEAD |
| Production (architecture-rgb/Kalakaar) | `cf424276` "Merge branch 'sumitk87549:main' into main" | **no local remote configured** |

- Production `main` contains `c09c89b` plus **4 merge commits**
  (`404268a`, `6f4e180`, `48a8141`, `cf42427`) — all titled
  "Merge branch 'sumitk87549:main' into main" / PR #1. The established
  release pattern is: push to `sumitk87549:main`, then merge into
  `architecture-rgb:main`.
- `compare c09c89b...cf424276` on the production repo: **0 files
  changed** — the 4 merge commits are tree-identical to `c09c89b`.
  Production content == `c09c89b` ("chore: trigger production rebuild").
- `compare f9ab7d2...main` on the production repo: status **diverged**,
  prod ahead_by 4 (the empty merges), behind_by 1 (missing `f9ab7d2`
  "ss saved" — the commit that moved audit screenshots into `SS/`).
- The production commit object `cf424276` is **not present in the local
  object store**, so ancestry could not be verified locally; the API
  comparison above substitutes for it.

### Do Stage 1 & 2 exist in local main?

**No — they are uncommitted working-tree changes only.** `HEAD`
(`f9ab7d2`) predates all Stage 1/2 work. Nothing is staged or committed.

### Can the release be pushed directly?

- To `origin` (sumitk87549): yes — local `main` == `origin/main`; a
  normal push after committing works (fast-forward).
- To production (architecture-rgb): **no direct push is possible** —
  the branches have diverged (prod has 4 merge commits local lacks).
  A merge (or PR) into production `main` is required, exactly matching
  the 4 previous release merges.

### Recommended release sequence

1. Review the working tree; commit Stage 1 + Stage 2 (+ audit docs if
   desired) on local `main` with a clear message.
2. `git push origin main` (sumitk87549/Kalakaar).
3. Merge `sumitk87549:main` into `architecture-rgb/Kalakaar` `main` —
   via GitHub PR (as PR #1 did) or a local merge pushed to the prod
   repo. Note this merge will also carry `f9ab7d2` "ss saved" (the `SS/`
   reorganisation), which prod does not yet have.
   - Optional: add the prod repo as a second remote
     (`git remote add production https://github.com/architecture-rgb/Kalakaar.git`)
     to make step 3 a local operation; requires a one-time fetch.
4. Netlify auto-deploys `architecture-rgb:main`.
5. Post-deploy verification: `/hi` → 308 → `/en`; JSON-LD present with
   `https://kalakaardesignstudios.com/#organization`; project OG URLs on
   the apex origin; Rich Results Test on one project URL.

---

## 3. Proxy matcher observation — `web/src/proxy.ts:35`

Current matcher:

```ts
matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"]
```

The `.*\\..*` negative lookahead excludes **any path containing a dot**
from the proxy. Consequence: legacy URLs like `/hi/old-page.html` or
`/hi-Deva/file.pdf` bypass `proxy.ts` entirely → they 404 instead of
redirecting. Before Stage 2, `next.config.ts` `redirects()` applied
globally (no matcher), so such URLs *would* have redirected — a small
behaviour delta, low real-world impact (retired Hindi URLs with file
extensions are unlikely to exist in the index).

**Can dotted paths be included safely?** Yes, but only for the legacy
prefixes — not globally:

- `/robots.txt`, `/sitemap.xml`, `/favicon.png`, `/KICON*.png`,
  `/images/**`, `/file.svg`, `*.mp4` all contain dots and must stay
  excluded — running next-intl middleware on them risks unwanted
  locale redirects.
- `/api/**`, `/_next/**`, `/_vercel/**` are already excluded by the
  other lookaheads.

**Recommendation (not implemented):** add two explicit matcher entries
for the legacy families, e.g.
`"/hi/:path*"` and `"/hi-Deva/:path*"` (Next matcher supports
path-to-regexp). These would let the proxy see dotted legacy paths and
redirect them, while every other dotted path remains excluded. Next.js
dedupes overlapping matchers. Priority: **low** — only worth doing if
legacy dotted URLs are known to exist; check GSC Coverage for `/hi*`
404/redirect anomalies after deploy before deciding.

Do **not** simply remove `.*\\..*` — that would send `robots.txt`,
`sitemap.xml`, fonts, images and video files through the intl middleware.

---

## 4. Remaining risks

| # | Risk | Severity | Note |
|---|---|---|---|
| R1 | Stage 1+2 uncommitted — work exists only in working tree | High (process) | Commit before any branch operations |
| R2 | Production repo has no local remote; merge step is manual | Medium | Follow the established `sumitk87549:main` → `architecture-rgb:main` merge pattern |
| R3 | `f9ab7d2` "ss saved" not yet in prod — next merge carries the `SS/` reorg too | Low | Confirm intended; it's already on origin/main |
| R4 | Dotted legacy `/hi*` paths 404 instead of redirecting | Low | See §3; optional matcher hardening |
| R5 | `NEXT_PUBLIC_SITE_URL` must be set in Netlify prod env for correct JSON-LD/OG/canonical origins | Medium | Already proven effective on live site; re-verify post-deploy |
| R6 | Gitignored `src/lib/motion/desktop.ts` breaks local `next build` type-check (missing `gsap`) | Low | Not deployed (gitignored); recommend local cleanup, not part of release |
| R7 | Netlify/OpenNext proxy ordering for the Stage 2 fix is verified on `next start` but not yet on Netlify | Medium | First post-deploy check: `curl -I https://kalakaardesignstudios.com/hi` must return 308 → `/en` |
| R8 | Project "Designed by" attribution still awaits client-approved wording | Info | Not implemented; does not block release |

---

## 5. Stage 1 & 2 presence verification summary

| Item | In HEAD `f9ab7d2`? | In working tree? |
|---|---|---|
| Stage 1 JSON-LD (`structured-data.ts`, layout script) | No | Yes (uncommitted) |
| Stage 1 homepage metadata (`home.meta`, page.tsx) | No | Yes (uncommitted) |
| Stage 1 project OG metadata (`[slug]/page.tsx`) | No | Yes (uncommitted) |
| Stage 2 proxy redirects (`proxy.ts`, `next.config.ts`, `routing.ts`) | No | Yes (uncommitted) |
| `LocalBusiness` @type correction | No | Yes (uncommitted) |
| `docs/SEO-AI-DISCOVERABILITY-PHASE-A.md` | No | Yes (untracked) |
