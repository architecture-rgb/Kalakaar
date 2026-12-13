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
| `hero-iucaa.jpg` | Hero | File:Architecture of IUCAA 02.jpg (I.U.C.A.A., Pune) | CC BY 4.0 | DesiBoy101 |
| `work-courtyard.jpg` | Selected Work | File:Courtyard of Irish Museum of Modern Art (cropped).jpg | CC BY-SA 2.0 | William Murphy |
| `work-stepwell.jpg` | Selected Work | File:Adalaj Stepwell-Adalaj Ahmedabad-Gujarat-O0A0201.jpg | CC BY-SA 4.0 | Shivajidesai29 |
| `work-kerala-house.jpg` | Selected Work | File:Modern house in kerala.jpg | CC BY-SA 4.0 | Kottakkalnet |
| `work-kandalama.jpg` | Selected Work | File:Kandalama Hotel, Dambulla-Arch.GeoffreyBawa-SriLanka.jpg | CC BY-SA 4.0 | JanManu |
| `philosophy-seagram-plan.png` | Philosophy | File:Seagram Building Floor Plan.png | CC BY-SA 4.0 | Ludwig Mies van der Rohe |
| `philosophy-toowoomba-drawing.jpg` | Philosophy | File:Architectural drawing of the Public Offices, Toowoomba, 1887.jpg | CC BY 4.0 | Unknown author |
| `architect-sketch.jpg` | Architect intro | File:EFTA00002676 pencil sketch (South Elevation) | Public domain | FBI released file |
| `turnkey-iit-mandi.jpg` | Turnkey | File:IIT Mandi South Campus under construction Dec 2012 | CC BY-SA 4.0 | Tagooty |
| `turnkey-kolkata.jpg` | Turnkey | File:A Building construction in Kolkata 2.jpg | CC BY-SA 4.0 | Sumasa |

### Sample homepage entries (Step 3)

The four Selected Work cards ("Courtyard Study", "Stepwell House",
"Kerala Residence", "Garden Retreat") are **sample entries for layout
preview only** — names, categories and order are placeholders pending
the real project list. They carry a visible "Sample" badge and link to
`/projects` (no detail routes exist yet).

### Disabled signature interaction

`ProcessReveal` (sketch → render → built scroll sequence) is implemented
in `web/src/components/home/process-reveal.tsx` but **disabled** via
`processRevealEnabled = false` in `web/src/content/home.ts`. Enabling
requires three verified images of the SAME Kalakaar project (sketch,
render, built photo) with provenance — none exist yet.
