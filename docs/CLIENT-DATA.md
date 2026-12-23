# CLIENT-DATA.md — outstanding placeholders and approvals

Everything below is **sample/config-only** or **missing real client data**.
Nothing here may be presented as real on the public site.

## Business identity

| Item | Status | Where |
|---|---|---|
| Studio legal name / tagline approval | pending | `web/src/messages/*.json` (`site.name`, `site.tagline`) |
| Official logo files | **missing** — temporary typographic wordmark in `web/src/components/wordmark.tsx`, replace there only | `web/src/components/wordmark.tsx` |
| Confirmed services list | **now published on `/services`** — six services per client brief (Architecture, Interior Design, Turnkey Solutions, 3D Visualization, Renovation, Consultancy); descriptions pending client approval | `web/src/messages/*.json` (`services.*`), `/services` page |
| Instagram handle | not provided — intentionally absent until verified | footer |
| Architect name "Ar. Anurag Aman" | given in brief, confirm | `web/src/config/site.ts`, messages |
| COA registration number | **missing — do not invent** | `web/src/config/site.ts` → `coaRegistration: null` |
| Studio address | **approved & published** — "382, Ar. Anurag Aman, Benta - Ayachi Nagar Rd, Darbhanga, Bihar 846003, India"; single source `siteConfig.studio` in `web/src/config/site.ts`; rendered on `/contact`, `/consultation`, homepage visit strip, `/studio` facts and footer (maps link). PIN corrected 846001→846003 on 2026-12-23 client confirmation (Stage 6); do not edit GBP address (working Maps pin) | `web/src/config/site.ts`, `web/src/lib/maps.ts` |
| WhatsApp business number | **confirmed** — client approved +91 82391 46691 as the primary business WhatsApp; configured as `NEXT_PUBLIC_WHATSAPP_NUMBER=918239146691` in local `web/.env` (gitignored). Secondary number 8949400575 is NOT used. Meta Business verification still required only for outbound messaging (click-to-chat needs none) | `NEXT_PUBLIC_WHATSAPP_NUMBER` env; CTAs now render real `wa.me` links when set, demo badge when empty |
| Studio phone +91 82391 46691 | **published** on `/contact` as `tel:` link (from `ANURAG AMAN_PERSONAL INFO.pdf`) | `web/src/config/site.ts` `contact.phone` |
| WhatsApp prefilled message | missing | `NEXT_PUBLIC_WHATSAPP_MESSAGE` env |
| `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_API_KEY` | **set locally** (gitignored `web/.env`); powers the Maps Embed API place-mode iframe on `/contact` and the homepage visit strip. Key must keep HTTP-referrer restrictions covering the production domain. Street View metadata API returned ZERO_RESULTS for the studio address — no Street View UI is rendered | `web/.env`, `web/src/lib/maps.ts` |
| Email | **approved & published** — `architecture@kalakaardesignstudios.com` (from `ANURAG AMAN_PERSONAL INFO.pdf`, client-approved for display); `mailto:` links on `/contact`, `/consultation`, homepage closing CTA and footer; single source `siteConfig.contact.email` | `web/src/config/site.ts` |

## Content

| Item | Status |
|---|---|
| Project list, titles, summaries (en + Hinglish) | none yet — `/projects` is a placeholder page |
| Project photos/renders with alt text, source, usage rights | none in `assets/` yet |
| Studio/about copy | placeholder page only |
| Contact/consultation copy | `/consultation` now live — form + copy pending client approval; endpoint persists to `ConsultationRequest` (staff see it in Django admin) |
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

- Optimised client-supplied derivatives live under `web/public/images/`;
  source originals are never modified. The current `assets/` working-tree
  directory contains only `.gitkeep`. During the mobile image repair, the
  approved source files were recovered read-only from repository history
  to regenerate the missing derivatives; the originals were not restored
  into the working tree. Future replacements should use the approved client
  archive.
- `assets-raw/` remains empty; `assets/` remains the intended originals
  drop zone for this project.

### Client-supplied project media (homepage + case studies)

All temporary Wikimedia imagery (`web/public/images/tmp/`) has been
removed. The site uses only client-supplied media, classified visibly
via `mediaKind` chips in `MediaFigure`. Full manifest with provenance:
`web/src/content/media.ts`. Filenames now match source numbering —
e.g. `exterior-03.jpg` = the project's third exterior file — and ALL
supplied project images are published (optimised derivatives only;
originals stay in `assets/`). Each `MediaItem` carries its intrinsic
`aspect` ratio; `MediaFigure` uses `fit="natural"` so images keep source
proportions, and `fit="cover"` only for deliberate crops.

**Aranya Courtyard House** (`assets/ARANYA COURTYARD HOUSE/`;
Jhanjharpur, Madhubani — courtyard residence per project PDF; built-up
~4,437 sqft on ~26,366 sqft site; status "Design Phase" per PDF):

| Web files | Source files | media_kind | Used in |
|---|---|---|---|
| `projects/aranya-courtyard/exterior-01..05.jpg` | `ARANYA COURTYARD_EXTERIOR 1-5.jpeg` | photo | Hero (02), Selected Work, case study |
| `projects/aranya-courtyard/interior-01..07.jpg` | `ARANYA COURTYARD_INTERIOR 1-7.jpeg` | photo | Homepage Interiors, case study |
| `projects/aranya-courtyard/floor-plan.png` | `ARANYA COURYARD_FLOOR PLAN.pdf` (rasterised @200dpi) | drawing | Homepage Philosophy, case study |
| `projects/aranya-courtyard/study-left.jpg` + `interior-03.jpg` (existing) | `ARANYA COURTYARD_L.jpeg` (root `assets/`) + `ARANYA COURTYARD_INTERIOR 3.jpeg` | photo | Selected Work, Projects index, case study comparison |

**Meera Mansion** (`assets/MEERA MANSION/`; ~4,500 sqft per PDF;
status "Ongoing Project" per PDF):

| Web files | Source files | media_kind | Used in |
|---|---|---|---|
| `projects/meera-mansion/exterior-01..07.jpg` | `MEERA MANSION_EXTERIOR1-7.jpg` | photo | Selected Work, case study |
| `projects/meera-mansion/interior-01..05.jpg` | `MEERA MANSION_INTERIOR1-5.jpg` | photo | Homepage Interiors, case study |
| `projects/meera-mansion/site-01..09.jpg` | `MEERA MANSION_SITE PIC1-9` | photo | Design-to-Execution, Turnkey, case study site section |
| `projects/meera-mansion/drawings/floor-plan.png` | `MEERA MANSION_FLOOR PLAN.pdf` | drawing | case study |
| `projects/meera-mansion/drawings/elevation.png` | `MEERA MANSION_ELEVATION DRAWING.pdf` | drawing | case study |
| `projects/meera-mansion/drawings/section.png` | `MEERA MANSION_SECTIONAL DRAWING.pdf` | drawing | case study |
| `projects/meera-mansion/drawings/site-plan.png` | `MEERA MANSION_SITE PLAN.pdf` | drawing | case study |
| `projects/meera-mansion/study-left.jpg` / `study-right.jpg` | `MEERA MANSION_L.jpg` / `MEERA MANSION_R.jpg` (root `assets/`) | photo | Selected Work, Projects index, case study comparison |

**Mithila Torana** (`assets/MITHILA TORANA/`; ~5,000 sqft per PDF;
status "Ongoing – Residential Architecture" per PDF):

| Web files | Source files | media_kind | Used in |
|---|---|---|---|
| `projects/mithila-torana/exterior-01..06.jpg` | `MITHILA TORANA_EXT RENDER1-6.jpg` | render → "Architectural Visualisation" | Selected Work, case study |
| `projects/mithila-torana/interior-01..05.jpg` | `MITHILA TORANA_INT RENDER1-5.jpg` | render → "Interior Visualisation" | Homepage Interiors, case study |
| `projects/mithila-torana/site-ext-01..06.jpg` | `MITHILA TORANA_SITE EXT 1-6.jpeg` | photo | Design-to-Execution, case study |
| `projects/mithila-torana/site-int-01..04.jpg` | `MITHILA TORANA_SITE INT 1-4.jpeg` | photo | Design-to-Execution, case study |
| `projects/mithila-torana/floor-plan.png` | `MITHILA TORANA_FLOOR PLAN.pdf` (rasterised @200dpi) | drawing | Homepage Philosophy, case study |
| `projects/mithila-torana/drawings/elevation.png` | `MITHILA TORANA_ELEVATION DRAWING.pdf` | drawing | case study |
| `projects/mithila-torana/study-render.jpg` / `study-site-photo.jpg` | `assets/CL.jpeg` (render) / `assets/CR.jpeg` (site photo) | render + photo | Selected Work, Projects index, case study comparison |

**Studio**: `studio/anurag-aman.jpg` ← `ANURAG AMAN_PROFILE.jpeg`
(client-supplied portrait, approved for the Architect section).
`ANURAG AMAN_PERSONAL INFO.pdf` contents verified (Step 4): full name
ANURAG AMAN, designation PRINCIPAL ARCHITECT, firm KALAKAAR DESIGN
STUDIOS, email architecture@kalakaardesignstudios.com (now published as `mailto:` links — client-approved; see business-identity table), phone +91 82391 46691 (published as `tel:` link on `/contact` — see business-identity table), address 382, AR. ANURAG AMAN, BENTA - AYACHI NAGAR RD, DARBHANGA, BIHAR 846001 (client-approved full address, previously published via `siteConfig.studio` — PIN since corrected to 846003, see note below) The PDF contains no biography, education or
credentials; the architect section uses only these facts plus the
previously approved NIT Jaipur line.

**2026-12-23 address correction:** the client confirms the postal PIN is
**846003** (superseding the 846001 recorded above; the site was updated
to 846003 in Stage 6). The street line "382, AR. ANURAG AMAN, BENTA -
AYACHI NAGAR RD, DARBHANGA" is unchanged. The GBP public display may
lag — client preserves the working Maps pin.

**Deliberately excluded source files** (not published to `web/public/`):
`IMG-20241225-WA0037.jpg` (unidentified WhatsApp image — content
unverified) and `ANURAG AMAN_PERSONAL INFO.pdf`.
Everything else supplied is now published as optimised derivatives.

### Remaining client approvals

- Written confirmation of usage rights/credits for the supplied media
  (manifest records "Client supplied project asset").
- Confirmation of exact project facts now published on the case-study
  pages (names, categories, locations, areas, statuses, concept/features/
  materials text adapted from the project PDFs — please review wording).
- Whether `IMG-20241225-WA0037.jpg` should be used anywhere (currently
  excluded as unverified).
- WhatsApp number confirmed and set locally → CTAs render real `wa.me`
  links with localized contextual messages; click events persist via
  `POST /api/v1/whatsapp/clicks/`. Demo badge still renders whenever the
  env var is empty/unset (verified). Outbound messaging additionally
  requires Meta Business verification — see
  `docs/BACKEND-ARCHITECTURE-REPORT.md` §12.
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
  `home.services.turnkeyPoints`, `services.flagship.body/points`).
- Services page copy (`services.*` in messages) is draft pending client
  approval — especially service scope wording for 3D Visualization,
  Renovation and Consultancy, which describe general capability rather
  than documented project examples.
- Consultation page copy (`consultation.*`) and the enquiry form fields
  are draft pending client approval — confirm the project-type/stage
  option lists match how the studio wants to triage enquiries, and who
  monitors `ConsultationRequest` rows in Django admin (status workflow
  new → contacted → closed is a suggestion, not confirmed process).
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
