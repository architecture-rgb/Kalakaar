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

### Temporary homepage imagery (Step 3)

All files in `web/public/images/tmp/` are **temporary placeholders — not
Kalakaar work**. Sourced from Wikimedia Commons under the licences below;
each is listed in `web/src/content/media.ts` with full provenance. They
are visibly labelled ("Sample" badges, "Temporary imagery" captions, alt
text) and must be replaced by client-supplied photography, sketches and
renders. Replacing = overwrite the folder + update the manifest.

| File | Used in | Source (Wikimedia Commons file) | Licence | Credit |
|---|---|---|---|---|
| `hero-mysore-brick.jpg` | Hero | File:Modern residential architecture with curved design and exposed brick in Mysore, India.jpg | CC BY 2.0 | Evan Lovely |
| `work-kerala-house.jpg` | Selected Work | File:Modern house in kerala.jpg | CC BY-SA 4.0 | Kottakkalnet |
| `work-baithurahma.jpg` | Selected Work | File:Baithurahma - House Project.jpg | CC BY-SA 4.0 | Msp7com |
| `work-kerala-village.jpg` | Selected Work | File:A Typical House in Kerala.JPG | CC BY-SA 3.0 | Rameshng |
| `work-hillside.jpg` | Selected Work | File:Beautiful Houses Mountainside.jpg | CC BY-SA 3.0 | Pdpics |
| `philosophy-seagram-plan.png` | Philosophy | File:Seagram Building Floor Plan.png | CC BY-SA 4.0 | Ludwig Mies van der Rohe |
| `philosophy-toowoomba-drawing.jpg` | Philosophy | File:Architectural drawing of the Public Offices, Toowoomba, 1887.jpg | CC BY 4.0 | Unknown author |
| `architect-sketch.jpg` | Architect intro | File:EFTA00002676 pencil sketch (South Elevation) | Public domain | FBI released file |
| `turnkey-iit-mandi.jpg` | Turnkey | File:IIT Mandi South Campus under construction Dec 2012 | CC BY-SA 4.0 | Tagooty |
| `turnkey-kolkata.jpg` | Turnkey | File:A Building construction in Kolkata 2.jpg | CC BY-SA 4.0 | Sumasa |

Retired in the Step 3 visual review (recognisable landmarks / heritage
monuments removed from portfolio slots): `hero-iucaa.jpg`,
`work-courtyard.jpg` (museum courtyard), `work-stepwell.jpg` (Adalaj
stepwell monument), `work-kandalama.jpg` (Geoffrey Bawa hotel).

Every temporary image now also renders a visible overlay disclosure —
"TEMPORARY REFERENCE — NOT KALAKAAR WORK" (Hinglish equivalent on `/hi`)
— driven by `media.placeholder` in `MediaFigure`/`ProcessReveal`.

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

### Sample homepage entries (Step 3)

The four Selected Work cards ("Modern Residence", "House Study",
"Village Home", "Hillside Homes") are **sample entries for layout
preview only** — names, categories and order are placeholders pending
the real project list. They carry a visible "Sample" badge and link to
`/projects` (no detail routes exist yet).

### Disabled signature interaction

`ProcessReveal` (sketch → render → built scroll sequence) is implemented
in `web/src/components/home/process-reveal.tsx` but **disabled** via
`processRevealEnabled = false` in `web/src/content/home.ts`. Enabling
requires three verified images of the SAME Kalakaar project (sketch,
render, built photo) with provenance — none exist yet.
