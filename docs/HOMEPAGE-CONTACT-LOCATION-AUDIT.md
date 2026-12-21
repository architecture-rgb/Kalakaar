# Homepage, Contact & Location Audit

Audit-only report for the three client requests: (A) display the client's
email, (B) publish the studio address with a Google Maps experience, and
(C) reduce the excessive homepage length on mobile. No source code,
assets, styling, content, routes or configuration were changed.

Measurements were taken on the running dev server (`next dev`,
`http://localhost:3000/en`) with Playwright at 360 / 390 / 768 / 1024 /
1440px. Dev-mode markup is identical to production for layout purposes;
heights may differ by a few pixels under `next build`.

---

## 1. Contact information inventory

### 1.1 Email — NOT currently configured or published

- `web/src/config/site.ts` `siteConfig.contact` contains only `phone`,
  `phoneDisplay`, `whatsappNumber`, `whatsappMessage`. There is no email
  field anywhere in config, content files, components or messages.
- The only "email" strings in the site are the **optional enquiry-form
  field** (`contact.form` / consultation form labels in
  `messages/*.json`) — that collects the *visitor's* email; it is not a
  studio contact address.
- **Important:** `docs/CLIENT-DATA.md` records that the client-supplied
  `ANURAG AMAN_PERSONAL INFO.pdf` contains
  `architecture@kalakaardesignstudios.com`. It was deliberately not
  published because `docs/BLUEPRINT.md` §5 and `AGENTS.md` state
  "No email contact option anywhere" / "No email contact anywhere on the
  site."
- **Conclusion:** an email address *does* exist in client-supplied data,
  but publishing it requires the client to explicitly confirm it and the
  project rules (BLUEPRINT §5, AGENTS.md content-integrity section) to be
  updated. Until then it must not be added. If the client wants a
  different address, it still needs to be supplied.

### 1.2 Where contact details currently appear

| Location | File | What it shows |
|---|---|---|
| Contact page — channels | `src/components/contact/contact-channels.tsx` | WhatsApp CTA + phone `+91 82391 46691` as `tel:` link. **No email row.** |
| Contact page — location | `src/components/contact/contact-location.tsx` | "Ayachi Nagar, Darbhanga, Bihar – 846003" as plain text (`contact.location.studioAddress`). No map, no link. |
| Contact page — enquiry/closing | `contact-enquiry.tsx`, `contact-closing.tsx` | Links to `/consultation` and `/projects`; no direct contact details. |
| Consultation form | `src/components/consultation/consultation-form.tsx` (~L506–517) | WhatsApp button + `tel:` fallback showing `phoneDisplay`. |
| Footer (all routes) | `src/components/site-footer.tsx` | Wordmark, tagline, WhatsApp button, nav, "Visit us" block: architect name + `footer.location` = **"Darbhanga, Bihar"** only + "Working with clients across India." |
| Header (desktop ≥xl) | `src/components/site-header.tsx` L104–106 | WhatsApp button only (no phone/email). |
| Mobile nav drawer | `src/components/mobile-nav.tsx` L153 | WhatsApp button only. |
| Homepage closing CTA | `src/components/home/closing-cta.tsx` | WhatsApp button + consultation/projects links. |
| Project detail closing | `src/components/project/project-closing.tsx`, `project-index.tsx` | WhatsApp CTA. |
| Services / Studio / Consultation closings | `services-closing.tsx`, `studio-closing.tsx`, `consultation-closing.tsx`, `services-flagship.tsx`, `consultation-studio.tsx` | WhatsApp CTAs; no phone/email. |
| Studio page facts | `messages/*.json` `studio.intro.facts`, `studio.architect.facts` | "Ayachi Nagar, Darbhanga, Bihar" (no pincode). |

### 1.3 Single source of truth

`web/src/config/site.ts` → `siteConfig.contact` is already the intended
single source for phone and WhatsApp (the WhatsApp button reads only from
there). **Recommendation:** extend it with `email`, `emailDisplay`, and a
single `address` object (lines + locality + pincode + a pre-encoded
Google Maps query/destination string). The address is currently
hard-coded in **four** message locations (`contact.location.studioAddress`,
`studio.intro.facts.practice`, `studio.architect.facts.basedIn`,
`footer.location`) — centralising it in `siteConfig` (with the display
strings remaining in messages only where a translated label is needed)
prevents the drift the client is now asking us to fix.

### 1.4 Recommended email implementation

- Add `email` / `emailDisplay` to `siteConfig.contact`; render only when
  set (same pattern as `whatsappNumber`'s honest empty state).
- Render as a real `<a href="mailto:…">` styled like the existing
  secondary/tertiary links — underlined on hover, visible focus ring,
  `aria-label` not needed since the address is the text.
- Integration points (in priority order): Contact channels (new "Email"
  row beside WhatsApp/Phone), footer "Visit us" block, consultation-form
  fallback line, homepage closing CTA (optional), project closing blocks
  (optional). Keep it out of the header — the header is already crowded
  at 1024px (see PROGRESS notes).
- New strings needed in `en`, `hi` (hi-Latn) and `hi-Deva` message files:
  e.g. `contact.channels.email.{label,title,body,cta}`.
- **Rule change required first:** update `docs/BLUEPRINT.md` §5 and
  `AGENTS.md` to permit a published studio email, and record the
  client-approved address in `docs/CLIENT-DATA.md`.

---

## 2. Studio address and Google Maps audit

### 2.1 What exists

- **Address:** "Ayachi Nagar, Darbhanga, Bihar 846003" exists in
  `contact.location.studioAddress` (en; hi/hi-Deva equivalents exist).
  Studio page uses the shorter "Ayachi Nagar, Darbhanga, Bihar" (no
  pincode). Footer shows only "Darbhanga, Bihar".
- **Maps:** no Google Maps links, embeds, coordinates, place IDs or
  Street View references anywhere in `src/`, messages or config.
- **Contact page location section:** exists (`ContactLocation`) but is a
  text-only editorial block — explicitly commented "No invented street
  address or map" (written before the full address was verified).
- **Homepage/footer location:** footer "Visit us" shows city-level only;
  homepage has no location section at all.

### 2.2 Missing information (must come from client or verification)

- Confirmation that "Ayachi Nagar, Darbhanga, Bihar 846003" is the
  address to publish (it comes from the personal-info PDF; treat as
  verified-but-confirm).
- Whether the studio is at a specific street/house number — "Ayachi
  Nagar" is a locality; Google may resolve it to the neighbourhood
  centre rather than a doorstep.
- Coordinates / Google Maps place ID — none configured. They can be
  obtained by geocoding the address once, then hard-coded in
  `siteConfig` (preferred — stable, no runtime geocoder dependency).
- Street View coverage at that address — unknown until checked. Ayachi
  Nagar, Darbhanga is a residential area; coverage is plausible but
  **must be verified** (see below) before promising it.

### 2.3 Recommended implementation

**Contact page**

1. Upgrade `ContactLocation` into a real location section: full address
   as text, an embedded interactive map, and action buttons.
2. **Interactive map — recommended approach:** Google Maps **Embed API**
   (`https://www.google.com/maps/embed/v1/place?key=…&q=…` or
   `…/streetview?location=…&key=…`). It gives zoom controls, pan/tilt on
   mobile, and an official, ToS-clean iframe. **Requires:** a Google
   Cloud API key with the *Maps Embed API* enabled, HTTP-referrer
   restrictions, and a billing account (Embed API usage is free/unlimited
   for embeds, but Google still requires billing to be enabled on the
   project). Alternative with **zero key**: link out to
   `https://www.google.com/maps/search/?api=1&query=<address>` and use a
   static preview image — less interactive. The legacy
   `google.com/maps?q=…&output=embed` iframe works without a key but is
   undocumented and can break; not recommended for a client site.
   **Recommendation: Embed API key**, since the client explicitly asked
   for an embedded map; fall back to outbound links if no key is
   provisioned.
3. **Street View:** if coverage is verified, add either a second Embed
   API iframe (`/streetview?location=lat,lng&key=…`) or a "See street
   view" link to
   `https://www.google.com/maps?layer=c&cbll=lat,lng&cbp=…`. Verify
   coverage first via the Street View Static/metadata check or by
   opening the address in Google Maps manually. If no coverage, omit the
   control entirely rather than showing a dead end.
4. **Get Directions:** `https://www.google.com/maps/dir/?api=1&destination=<urlencoded address>`
   — no key needed, opens the visitor's maps app with turn-by-turn.
   For "from my location", append `&origin=<lat,lng>` obtained via
   `navigator.geolocation.getCurrentPosition` **only inside the click
   handler**. On `PERMISSION_DENIED`/`POSITION_UNAVAILABLE`/timeout,
   silently fall back to the no-origin URL (optionally with a small
   inline note). Never request geolocation on page load. This is a
   tiny client component (~60 lines); no library needed.
5. Keep `tel:`/WhatsApp/email CTAs alongside the map.

**Homepage** — add a compact "Visit" strip (address + small static map
preview linking to the full map + directions CTA), placed just before
the closing CTA so it does not lengthen the page meaningfully (~250–350px
mobile). See §3 options — under Option B/C it can be a single row.

**Footer** — replace `footer.location` ("Darbhanga, Bihar") with the
full address rendered as a link to
`https://www.google.com/maps/search/?api=1&query=<address>` (or the
place URL once a place ID exists). No embed in the footer — performance
and CLS.

**Privacy/performance/accessibility notes**

- The Embed API iframe is lazy-loadable (`loading="lazy"`, fixed
  aspect-ratio box to avoid CLS, `title` attribute for the iframe).
  It loads ~300–500KB of Google JS — acceptable on the contact page,
  **not** on the homepage (use a static image/link there).
- Geolocation is click-gated; no permission prompt on load.
- Address text must remain real text (not text inside the map image) for
  screen readers and SEO; add `PostalAddress` schema.org markup on the
  contact page when implemented.

---

## 3. Homepage section-by-section audit

Rendered section heights measured at **390×844** (mobile) — the
client's complaint is specifically about mobile. Desktop figures at
1440×900 in parentheses where they differ materially.

| # | Section | Purpose | Mobile height | Images | Verdict |
|---|---|---|---|---|---|
| 1 | **Hero** (`hero.tsx`) | Identity, headline, scope, video hero | ~907px (~1.1 screens) | 1 video + poster | Essential. Video is lazy (src attached on intersection, poster fallback). Could tighten padding slightly. |
| 2 | **Needs** (`needs.tsx`) | "Who we design for" — new home / renovation / commercial | **~1,995px** — the single largest section | 2 | Useful but heavy: three stacked rows each with image+copy. Commercial row has no verified photo (olive panel). Content largely duplicated by Services + Studio pages. Prime candidate for condensation. |
| 3 | **Spaces** (`spaces.tsx`) | Visual collage "what kind of spaces" | ~1,660px | 5 | Pretty but redundant with Selected Work — several of the same photos reappear one section later (e.g. `aranyaInt2`, `mithilaExt2` appear in both Spaces and Selected Work). Merge or cut. |
| 4 | **Selected Work** (`selected-work.tsx`) | 3 projects + design-study comparison | **~2,246px** — largest media block | 9 | Core conversion content — keep, but it carries the page almost alone. The interactive design-study is a signature moment; keep. |
| 5 | **Approach** (`approach.tsx`) | Charcoal chapter: values + idea→drawings→space + site photos | ~1,252px | 2 | Distinctive brand moment; content overlaps Studio page philosophy/process. Keepable but trimmable (site photos could go). |
| 6 | **Services** (`services.tsx`) | Six-service editorial index | ~1,806px | 0 | Long text list; duplicates `/services` page almost entirely. Can become a compact strip or 2-col summary. |
| 7 | **Journey** (`journey.tsx`) | 5-step process in plain language | ~954px | 0 | Useful trust content; also on `/studio` (process) and `/consultation` (next steps). Condensable to 3 steps or a single line. |
| 8 | **Closing CTA** (`closing-cta.tsx`) | Enquiry invitation | ~660px | 0 | Essential — the conversion endpoint. Keep. |
| 9 | **Footer** (site-footer) | Nav + visit + WhatsApp | ~877px mobile | 0 | Reachable only after ~11,550px of scroll on mobile. |

**Total document height:** ~12,430px at 390px ≈ **14.7 viewport
heights**; footer top at ~11,550px. At 1440×900 the page is ~9,894px
(footer at ~9,411px) — long on desktop too.

Other contributors:

- Every section uses `py-20 md:py-28` (~160px vertical padding per
  section on mobile → ~1,100px of pure padding across 8 sections).
- `home-rest` adds a shared first-load fade but no extra height.
- 22 `<img>` + 2 `<video>` elements on the page; all `next/image` with
  lazy loading below the fold (verified `loading` attrs), so performance
  is fine — the problem is **scroll length**, not weight.
- Reveal animations are opacity-only and once-only; no scroll hijacking.
  Sticky header (72–88px) is the only persistent element.

### Redundancy map

- Needs ≈ Services ≈ Studio intro (audience/service overlap).
- Spaces ≈ Selected Work imagery (same projects, same photos reused).
- Approach ≈ Studio philosophy/process.
- Journey ≈ Studio process + Consultation "what next".
- Net: roughly 40–50% of homepage content is duplicated on inner pages.

---

## 4. Three homepage options

### Option A — Minimal reduction (keep structure)

- Keep all 8 sections in order. Reduce `py-20`→`py-14`/`py-16` on mobile,
  tighten Needs rows (image smaller or every-other-row), cut Spaces from
  5 images to 3, trim Services copy per row, shorten Journey to 3 steps.
- **Sections remaining:** all. **Removed:** nothing structural; some copy
  and 2 images.
- **Expected mobile height:** ~9,500–10,500px (−15–25%). Footer still
  ~11+ screens down.
- **Trade-offs:** lowest risk, keeps the editorial identity, but does not
  fix the core problem — the page is still ~3× longer than a typical
  marketing homepage and still front-loads explanation before proof.

### Option B — Balanced editorial homepage (recommended)

- **Hero** (keep, minor padding trim)
- **Selected Work** moved up to position 2 — proof before explanation
- **Needs** condensed to a single horizontal-strip/accordion of the three
  pathways (~600px) or merged into a "Who we design for" line inside
  Services
- **Spaces** merged into Selected Work (drop the separate collage; the
  project entries already carry images)
- **Approach** kept as the charcoal chapter but shortened (drop the two
  site photos or the step grid — pick one)
- **Services** condensed to a 2×3 compact index with links (~700px)
- **Journey** reduced to 3 steps or a single sentence + link
- **Visit strip** (new, for the address/maps request) + **Closing CTA**
- **Moved to inner pages:** detailed needs copy → `/services` +
  `/studio`; full journey → `/studio` process; Spaces collage content →
  project pages (already there).
- **Removed:** the standalone Spaces section and the standalone Needs
  rows; some duplicated copy.
- **Expected mobile height:** ~6,500–7,500px (−40–45%). Footer ≈ 8
  screens — acceptable for an editorial studio site.
- **Trade-offs:** requires real editorial decisions about which copy
  survives; hero→work ordering is a bigger change than Option A but is
  the standard portfolio-site pattern. Best balance of identity,
  credibility and length.

### Option C — Short, conversion-focused homepage

- **Hero** (keep)
- **Selected Work** (3 projects, possibly without the design-study
  interaction to save ~400px, or keep it — it's the signature moment)
- **Services** as a one-line-per-service compact list (~500px)
- **Visit + Closing CTA** combined charcoal block (address, directions,
  WhatsApp, consultation)
- Everything else (Needs, Spaces, Approach, Journey) removed from the
  homepage; Approach's best line moves into the hero sub-copy or Closing
  CTA; Journey lives only on `/studio`/`/consultation`.
- **Removed:** Needs, Spaces, Approach, Journey sections entirely.
- **Expected mobile height:** ~4,500–5,500px (−55–65%). Footer ≈ 5–6
  screens.
- **Trade-offs:** fastest path to enquiry, but the site loses its
  "architectural journal" editorial character — the charcoal Approach
  chapter and the design-study are the most distinctive brand assets.
  Risk of feeling generic; also removes the "who we design for"
  reassurance that pre-qualifies enquiries. Only recommended if the
  client's priority is purely lead capture.

### Recommendation

**Option B.** It directly answers "visitors never reach the footer"
without sacrificing the studio's identity: proof (work) comes first,
explanation is condensed, and the address/directions block lands right
before the CTA where it converts. Option A doesn't fix the length
complaint; Option C overshoots and discards differentiating content.
Final choice should be confirmed with the client, since it changes the
approved "Paper & Ink" homepage composition recorded in PROGRESS.md.

---

## 5. Responsive & performance measurements

| Viewport | Doc height | Footer top | Notes |
|---|---|---|---|
| 360×800 | ~12,548px | ~11,670px | Same stacked layout as 390; no overflow |
| 390×844 | ~12,429px | ~11,552px | ~14.7 viewport heights |
| 768×1024 | ~11,820px | ~11,337px | Tablet still fully stacked — Needs alone 2,515px |
| 1024×900 | ~9,167px | ~8,684px | First breakpoint with 2-col sections; nav compressed but OK |
| 1440×900 | ~9,894px | ~9,411px | Taller than 1024 due to larger imagery |

- **Sticky elements:** header only (shrinks 88→80px on scroll). Mobile nav
  is a portal drawer; no interference observed.
- **Media:** hero video src attaches on first intersection (verified in
  `hero-video.tsx`); images lazy-load; `next/image` serves responsive
  srcsets. No layout shift observed from media.
- **Footer discoverability:** on mobile the footer begins ~11.5k px down;
  there is no sticky CTA, so a mobile visitor who doesn't scroll to the
  end never sees footer contact info — reinforcing the case for the
  homepage Visit strip and for email/address in earlier sections.
- Screenshots captured: `audit/audit-home-390-top.png`,
  `audit/audit-home-390-needs-spaces.png`, `audit/audit-home-1440-top.png`.

---

## 6. Missing client-provided information

1. **Email address to publish** — `architecture@kalakaardesignstudios.com`
   exists in the client PDF but is blocked by the no-email rule; client
   must confirm it (or supply another) and approve the rule change.
2. **Address confirmation** — confirm "Ayachi Nagar, Darbhanga, Bihar
   846003" is publishable as the studio address; ideally a street/house
   number or Google Maps place link.
3. **Google Maps platform decision** — who owns the Google Cloud project
   for the Embed API key (billing account required), or approval to use
   key-less outbound links only.
4. **Street View coverage** — to be verified at the confirmed address;
   not currently known.
5. **Homepage direction** — client sign-off on Option A/B/C (this audit
   recommends B).

## 7. Prioritised implementation plan (after approval)

1. **Client confirmations** (§6) — blocks email + maps accuracy.
2. **Rule/config update** — BLUEPRINT §5 + AGENTS.md email clause,
   CLIENT-DATA.md entries; add `email`, `address`, `maps` fields to
   `siteConfig`; add message keys in en/hi/hi-Deva.
3. **Email rollout** — `mailto:` in contact channels, footer, consultation
   fallback (small, independent change).
4. **Maps** — geocode/verify address → place URL + coordinates; contact
   page location section with Embed API iframe (or key-less fallback),
   Street View (if covered), click-gated directions; footer address link;
   homepage visit strip (depends on chosen homepage option).
5. **Homepage** — implement approved option; re-measure at all five
   breakpoints; update PROGRESS.md.
6. **Verify** — lint, typecheck, `next build`, node tests, Playwright
   pass at 360/390/768/1024/1440 in all three locales; `verify-ui` skill
   for UI work per AGENTS.md.
