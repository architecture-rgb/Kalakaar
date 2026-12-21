# Kalakaar Design Studios — Product Blueprint

Source of truth for the Kalakaar website. Real commercial website for architect
**Ar. Anurag Aman**. This document captures the product requirements; it does
not replace client-supplied content, which lives in `docs/CLIENT-DATA.md`.

## 1. Product summary

A trilingual (English, Latin-script Hindi and Devanagari Hindi) marketing
site for an architecture studio, with a Django REST API backend for content
managed through Django admin.
Primary conversion action: WhatsApp contact. Email contact limited to the
client-approved studio `mailto:` link.

## 2. Applications

- `web/` — Next.js (App Router, TypeScript strict, Tailwind CSS 4, next-intl).
- `api/` — Django 5.2 LTS + Django REST Framework, PostgreSQL.
- `assets/` — optimised/replacement-ready website assets.
- `assets-raw/` — immutable client originals. Never edit.

## 3. Locales and language

- Website locales: `en` (English), `hi` (Hindi in Latin script), and
  `hi-Deva` (Hindi in Devanagari script).
- Hinglish is written in **Roman script**; the `hi` locale renders with
  `lang="hi-Latn"`.
- Devanagari Hindi uses `lang="hi-Deva"`.
- Every user-facing string lives in
  `web/src/messages/{en,hi,hi-Deva}.json`.
- Locale-aware routing: `/en/...`, `/hi/...`, `/hi-Deva/...`; default locale
  `en`.
- The existing API locale values remain `en` and `hi`; both Hindi website
  scripts map to the API's `hi` value.

## 4. Design system

- Light-mode brand palette: paper `#EDE5D8`, charcoal `#343630`,
  terracotta `#A75D43`, stone `#A49A83`, olive `#68705C`.
- The website supports only light and dark themes. On a first visit, the
  device colour-scheme preference selects the initial theme; explicit choices
  persist as `light` or `dark` in `localStorage`. A parser-time CSSOM bootstrap
  applies saved choices without mutating hydrated HTML; absent a choice, CSS
  follows the device preference. Theme values are semantic CSS custom
  properties in `web/src/app/globals.css`, with
  Tailwind CSS 4 `@theme` tokens for backgrounds, surfaces, foregrounds,
  borders, accents, navigation, cards, inputs, focus and actions. Desktop uses
  a direct icon-only sun/moon toggle; mobile uses compact lower-left tabs for
  locale and Light/Dark selection.
- Dark mode is a warm charcoal palette, not an inversion: background
  `#242522`, secondary background `#2D2E2A`, elevated surface `#353630`,
  primary text `#E9E2D6`, secondary text `#B9B1A4`, muted text `#AAA296`,
  terracotta accent `#D39477`, and separators `#494941`.
- Keep small text at 4.5:1 or better against its actual surface. Terracotta,
  stone and olive remain decorative accents in light mode; dark-mode semantic
  text colors are contrast-checked against the page, secondary, elevated and
  inverse surfaces.
- Type: Cormorant Garamond (display), Manrope (UI), Noto Sans Devanagari
  (fallback), loaded via `next/font`.
- Editorial asymmetric layouts, large imagery. No identical card grids, no
  decorative gradients.
- One orchestrated motion moment per page. No scroll hijacking, no intro
  loader. Honour `prefers-reduced-motion`.
- GSAP for scroll sequences; CSS for simple transitions.
- WCAG 2.2 AA: keyboard access and visible focus.

## 5. Content integrity (non-negotiable)

- Never invent COA registration, awards, testimonials, client names,
  locations, budgets, timelines, statistics or execution claims. Omit the
  field instead.
- Other missing data: obviously fake placeholders allowed only in
  seed/config files and must be listed in `docs/CLIENT-DATA.md`.
- Every image has `media_kind` (`photo | render | sketch | drawing`), alt text
  in all website locales, and a `source`. API `MediaAsset` alt values remain
  `en` and `hi` per the existing data contract.
- Renders are never presented as built work. AI concept images must show:
  *"AI-generated conceptual visualization — not a completed Kalakaar project."*
- The client-approved studio email may be published as a `mailto:` link
  (`siteConfig.contact.email`); no other email contact options.

## 6. Contact

- WhatsApp number comes from configuration (`NEXT_PUBLIC_WHATSAPP_NUMBER`).
- Messaging goes through a provider interface with a mock implementation.
  No unofficial WhatsApp automation.
- A WhatsApp click is logged as a click — never as an enquiry.
- A consultation stays "Requested" until the studio confirms it.

## 7. Backend

- Django 5.2 LTS, Django REST Framework, PostgreSQL.
- Versioned API namespace: `/api/v1/`.
- `GET /api/v1/health/` health endpoint.
- Django admin for content management.
- Public APIs return published content only.
- Validate on the server; rate-limit public POSTs; authenticate admin
  endpoints.
- Secrets in `.env` (gitignored); `.env.example` kept current.

## 8. API data contract (v1)

TypeScript mirror: `web/src/types/api.ts`.
DRF serializers: `api/apps/content/serializers.py`.

### LocalizedText

```json
{ "en": "string", "hi": "string (Hinglish, Roman script)" }
```

Both keys required and non-empty. `location` on Project is optional/nullable.

### MediaAsset

| Field | Type | Notes |
|---|---|---|
| id | uuid string | |
| url | string | absolute URL |
| media_kind | `photo \| render \| sketch \| drawing` | renders never shown as built work |
| alt | LocalizedText | required en+hi |
| source | string | provenance |
| is_ai_generated | boolean | AI assets get the disclaimer label |
| usage_rights | string | e.g. pending approval |

### Project

| Field | Type | Notes |
|---|---|---|
| id | uuid string | |
| slug | string | URL lookup key |
| title | LocalizedText | |
| summary | LocalizedText | |
| content_type | string | e.g. residential — taxonomy pending client |
| category | string | free-form until client confirms |
| project_status | `concept \| in_progress \| completed \| on_hold` | |
| kalakaar_role | `concept_design \| design_development \| execution \| consultation` | |
| location | LocalizedText \| null | optional |
| featured | boolean | |
| cover_image | MediaAsset \| null | nested, read-only |
| gallery | MediaAsset[] | nested, read-only |
| publication_status | `draft \| published \| archived` | public API returns `published` only |

List endpoints use DRF page-number pagination:
`{ count, next, previous, results }`.

## 9. Roadmap (foundation → full site)

Foundation (this task): app shells, i18n routing, design tokens, API contract,
health endpoint, docs.

Later steps (not in scope now): homepage sections per blueprint, project
detail pages, consultation request flow, WhatsApp provider + click logging,
media pipeline into `assets/`, GSAP motion pass, SEO metadata.
