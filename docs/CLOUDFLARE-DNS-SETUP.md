# Cloudflare DNS Setup — kalakaardesignstudios.com

Status: **instructions only — no DNS changes have been or will be made by
the agent.** The domain already lives in the client's Cloudflare account;
nameservers stay untouched.

Goal: point the apex and `www` at Netlify while **preserving all existing
email and verification records**.

Companion docs: `NETLIFY-DEPLOYMENT.md`, `RENDER-DEPLOYMENT.md`,
`PRODUCTION-ENVIRONMENT-INVENTORY.md`.

---

## 0. Before touching anything

1. **Screenshot/export the current DNS zone** (Cloudflare dashboard →
   domain → DNS → Records → export or screenshot every record).
2. Identify which records are **email-related** — typical names:
   `MX`, `TXT` (SPF `v=spf1…`), `mail`, `autodiscover`, `imap`,
   `smtp`, DKIM selectors (`*._domainkey`, e.g. `google._domainkey`,
   `mailchimp._domainkey`), `DMARC` (`_dmarc`), and any verification
   `TXT` records (Google Workspace, Microsoft 365, Netlify, etc.).
   **These must remain byte-for-byte unchanged.**
3. Identify any **old WordPress/legacy records** — likely candidates:
   `A`/`CNAME` at `@` and `www` pointing at an old host, `A` records for
   `ftp`, `cpanel`, `webmail`, `blog`, `shop`, etc. Do **not** delete
   them until you know what still depends on them (email webmail
   subdomains, old campaigns, hard-coded links). The safe sequence is:
   repoint only `@` and `www`, leave everything else, revisit later.

## 1. What Netlify will tell you

After the Netlify site exists and the apex domain is added
(NETLIFY-DEPLOYMENT.md §5), Netlify shows the exact DNS targets. The
standard Netlify targets are:

| Record | Name | Value | Proxy |
|---|---|---|---|
| Apex | `@` (or `kalakaardesignstudios.com`) | `A` → `75.2.60.5` | **DNS only** (grey cloud) |
| WWW | `www` | `CNAME` → `<sitename>.netlify.app` | **DNS only** (grey cloud) |

`<sitename>.netlify.app` is **pending** — it is assigned when the Netlify
site is created; copy the exact value Netlify displays. Do not invent it.

Notes on the apex choice:

- Cloudflare supports **CNAME flattening** at the apex, so a
  `CNAME @ → <sitename>.netlify.app` *can* work — but Netlify's
  documented, most reliable apex setup is the `A 75.2.60.5` record
  above. Prefer the `A` record unless Netlify's UI explicitly shows a
  CNAME target for the apex.
- Do **not** use Cloudflare's "CNAME setup" redirect feature or page
  rules for this — plain DNS records are what Netlify verifies.

## 2. Record changes (only these two)

In Cloudflare → kalakaardesignstudios.com → **DNS → Records**:

1. **Apex** — if an existing `A`/`CNAME` record for `@` points at the old
   WordPress host, **edit it in place** to `A 75.2.60.5` (keep the same
   record type slot; do not leave two `@` A records). If a `CNAME @`
   exists, delete it and create the `A` record.
2. **WWW** — edit the existing `www` record to `CNAME www →
   <sitename>.netlify.app`.
3. Set **both records to "DNS only"** (grey cloud — proxy OFF) for
   initial verification and SSL issuance.
4. Save. **Change nothing else** — no MX, TXT, DKIM, DMARC, verification
   or subdomain records.

## 3. Verification order

1. `dig kalakaardesignstudios.com` / `dig www.kalakaardesignstudios.com`
   (or `nslookup`) until they return the Netlify targets — propagation is
   usually minutes on Cloudflare, allow up to 24 h.
2. Netlify dashboard → domain status flips to **verified**; Let's
   Encrypt cert issues automatically (requires DNS-only records).
3. `curl -I https://www.kalakaardesignstudios.com/` → 200 (canonical
   host; public URLs carry no `/en` prefix).
4. `curl -I https://kalakaardesignstudios.com/` → `301` → `https://www.…`
   (the `netlify.toml` apex→www domain redirect).
5. `curl -I https://www.kalakaardesignstudios.com/en` → `308` → `/`
   (the `src/proxy.ts` retired-prefix redirect).
5. Check email still works (send/receive a test message) — proves MX/TXT
   records survived.

## 4. After verification — proxy decision

- **Recommended: keep both records DNS-only (grey cloud).** Netlify's
  CDN + Let's Encrypt work directly; fewer moving parts.
- Proxying (orange cloud) through Cloudflare *can* work but requires SSL
  mode **Full (strict)** and adds a second CDN/hop in front of Netlify's
  own edge caching — only enable deliberately, never during initial
  bring-up, and re-verify redirects + the Maps iframe afterwards.

## 5. WordPress / legacy transition precautions

- The old site likely has `A @`/`CNAME www` records pointing at the
  previous host — those are the only records this change replaces.
- Leave `wp-*`, `wordpress`, old campaign landing subdomains, `ftp`,
  `cpanel`, `webmail` etc. untouched until their purpose is confirmed —
  some may still serve email webmail or be referenced by old material.
- If the old host sent email for the domain, its SPF/DKIM records must
  stay until mail sending fully migrates — coordinate with whoever
  manages the mailbox before removing anything.
- Keep a rollback note: previous `@`/`www` values (from the §0
  screenshot) so DNS can be reverted in minutes if needed.

## 6. What the agent did NOT do

No DNS records were viewed, modified or deleted; no nameserver changes;
no email records touched; no WordPress records removed. All steps above
are for the client/admin to perform in the Cloudflare dashboard.
