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

- `assets/` now holds client-supplied originals (144 MB, untracked in
  git — committing that volume of binaries is a repo-owner decision).
  Optimised web derivatives live under `web/public/images/`; originals
  are never modified.
- `assets-raw/` remains empty; `assets/` is being used by the client as
  the originals drop zone for this project.

### Client-supplied homepage media (homepage redesign)

All temporary Wikimedia imagery (`web/public/images/tmp/`) has been
removed. The homepage now uses only client-supplied media, classified
visibly via `mediaKind` chips in `MediaFigure`. Full manifest with
provenance: `web/src/content/media.ts`.

**Aranya Courtyard House** (`assets/ARANYA COURTYARD HOUSE/`;
Jhanjharpur, Madhubani — courtyard residence per project PDF; built-up
~4,437 sqft on ~26,366 sqft site; status "Ongoing"/design phase per PDF):

| Web file | Source file | media_kind | Used in |
|---|---|---|---|
| `projects/aranya-courtyard/aranya-exterior-01.jpg` | `ARANYA COURTYARD_EXTERIOR 2.jpeg` | photo | Hero + Selected Work |
| `projects/aranya-courtyard/aranya-exterior-02.jpg` | `ARANYA COURTYARD_EXTERIOR 3.jpeg` | photo | Selected Work |
| `projects/aranya-courtyard/aranya-interior-01.jpg` | `ARANYA COURTYARD_INTERIOR 2.jpeg` | photo | Interiors |
| `projects/aranya-courtyard/aranya-interior-02.jpg` | `ARANYA COURTYARD_INTERIOR 4.jpeg` | photo | Interiors |
| `projects/aranya-courtyard/floor-plan.png` | `FLOOR PLAN.pdf` (rasterised) | drawing | Philosophy |

**Meera Mansion** (`assets/MEERA MANSION/`; ~4,500 sqft per PDF;
status ongoing/design phase):

| Web file | Source file | media_kind | Used in |
|---|---|---|---|
| `projects/meera-mansion/meera-exterior-01.jpg` | `MEERA MANSION_EXTERIOR1.jpg` | photo | Selected Work |
| `projects/meera-mansion/meera-exterior-02.jpg` | `MEERA MANSION_EXTERIOR2.jpg` | photo | Selected Work |
| `projects/meera-mansion/meera-interior-01.jpg` | `MEERA MANSION_INTERIOR1.jpg` | photo | Interiors |
| `projects/meera-mansion/meera-interior-02.jpg` | `MEERA MANSION_INTERIOR4.jpg` | photo | Interiors |
| `projects/meera-mansion/meera-site-01..04.jpg` | `MEERA MANSION_SITE PIC1/3/5/7/8.jpg` (4 of 5 selected) | photo | Design-to-Execution, Philosophy |

**Mithila Torana** (`assets/MITHILA TORANA/`; ~5,000 sqft per PDF;
status ongoing/design phase):

| Web file | Source file | media_kind | Used in |
|---|---|---|---|
| `projects/mithila-torana/mithila-exterior-01.jpg` | `MITHILA TORANA_EXT RENDER1.jpg` | render → "Architectural Visualisation" | Selected Work |
| `projects/mithila-torana/mithila-exterior-02.jpg` | `MITHILA TORANA_EXT RENDER5.jpg` | render | Selected Work |
| `projects/mithila-torana/mithila-interior-01.jpg` | `MITHILA TORANA_INT RENDER4.jpg` | render → "Interior Visualisation" | Interiors |
| `projects/mithila-torana/mithila-interior-02.jpg` | `MITHILA TORANA_INT RENDER5.jpg` | render | Interiors |
| `projects/mithila-torana/mithila-site-01..04.jpg` | `MITHILA TORANA_SITE EXT 1/2/4`, `SITE INT 1/3` | photo | Design-to-Execution |
| `projects/mithila-torana/floor-plan.png` | project PDF (rasterised) | drawing | available |

**Studio**: `studio/anurag-aman.jpg` ← `ANURAG AMAN_PROFILE.jpeg`
(client-supplied portrait, approved for the Architect section).
`ANURAG AMAN_PERSONAL INFO.pdf` was used only to confirm facts — it is
NOT a web asset and must not be published.

**Deliberately excluded source files** (kept in `assets/`, not copied
to `web/public/`): all duplicate/alternate exterior & interior frames,
remaining site pics (Meera SITE PIC2/4/6/9, Mithila SITE EXT 3/5/6,
SITE INT 2/4), elevation/section/site-plan PDFs beyond the two floor
plans used, `IMG-20241225-WA0037.jpg`, and the personal-info PDF.
Rationale: avoid redundant near-identical frames; reserve alternates
for project detail pages.

### Remaining client approvals

- Written confirmation of usage rights/credits for the supplied media
  (manifest currently records "Client supplied — rights to confirm").
- Project detail pages for the three projects (routes do not exist yet;
  Selected Work currently links to `/projects`).
- Confirmation of exact project facts to publish (locations, areas,
  statuses — PDFs say "Ongoing"/design phase; nothing is presented as
  completed).
- Which Meera/Mithila site photographs should be prioritised.
- WhatsApp number still unset → CTAs show demo badge.
- `assets/` (144 MB) is untracked; decide whether originals belong in
  git or a separate asset store.

### Claims pending client confirmation

The following homepage statements describe studio capability and should
be confirmed by the client before launch (no statistics or guarantees
are stated):

- Turnkey: "design and execution together under one roof", "a single
  team takes your space from first sketch to final finish", "design and
  site execution coordinated by the same studio", "a single point of
  contact from concept to handover", "what you approve on paper is what
  gets built on site" (`home.turnkey`, `home.services.items.turnkey`,
  `home.services.turnkeyPoints`).
- Services section intro: "six disciplines under one roof … guided by a
  single team" (`home.services.description`).
- Architect bio wording around the aesthetics-first approach
  (`home.architect.bio`) — NIT Jaipur is the only supplied fact.

### ProcessReveal signature interaction

`ProcessReveal` (sketch → render → built scroll sequence) remains
implemented in `web/src/components/home/process-reveal.tsx` but
**disabled** via `processRevealEnabled = false` in
`web/src/content/home.ts`. The supplied media now includes real renders
and site photos, but no verified sketch→render→built triplet of the
SAME project exists yet — enabling still requires that provenance.
