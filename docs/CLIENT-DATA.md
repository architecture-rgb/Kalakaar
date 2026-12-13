# CLIENT-DATA.md — outstanding placeholders and approvals

Everything below is **sample/config-only** or **missing real client data**.
Nothing here may be presented as real on the public site.

## Business identity

| Item | Status | Where |
|---|---|---|
| Studio legal name / tagline approval | pending | `web/src/messages/*.json` (`site.name`, `site.tagline`) |
| Official logo files | **missing** — temporary typographic wordmark in `web/src/components/wordmark.tsx`, replace there only | `web/src/components/wordmark.tsx` |
| Confirmed services list | missing — footer links to `/services` only, no invented service names | `web/src/messages/*.json`, footer |
| Instagram handle | not provided — intentionally absent until verified | footer |
| Architect name "Ar. Anurag Aman" | given in brief, confirm | `web/src/config/site.ts`, messages |
| COA registration number | **missing — do not invent** | `web/src/config/site.ts` → `coaRegistration: null` |
| Studio address / city | missing | not yet in config |
| WhatsApp business number | missing | `NEXT_PUBLIC_WHATSAPP_NUMBER` env; header CTA hidden until set |
| WhatsApp prefilled message | missing | `NEXT_PUBLIC_WHATSAPP_MESSAGE` env |
| Email | intentionally absent (no email contact anywhere) | — |

## Content

| Item | Status |
|---|---|
| Project list, titles, summaries (en + Hinglish) | none yet — `/projects` is a placeholder page |
| Project photos/renders with alt text, source, usage rights | none in `assets/` yet |
| Studio/about copy | placeholder page only |
| Contact/consultation copy | placeholder page only |
| Testimonials, awards, statistics, client names | **must not be invented** — omit until supplied |
| Project taxonomy (`content_type`, `category`) | provisional values in model help text |

## Technical placeholders

| Item | Status |
|---|---|
| `web/.env.example` values | localhost defaults |
| `api/.env.example` `DJANGO_SECRET_KEY` | placeholder — generate a real one |
| `DATABASE_URL` credentials | placeholder `kalakaar:kalakaar` — set real credentials |
| `TIME_ZONE = "Asia/Kolkata"` | assumed for an Indian studio — confirm |
| Homepage/footer copy in `messages/*.json` | draft copy pending client approval |

## Assets

- `assets-raw/` is empty — awaiting client originals.
- `assets/` is empty — optimised derivatives go here, never edit `assets-raw/`.
