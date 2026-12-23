# Progress

## Completed tasks

### Stage 6 — first-party business identity correction (2026-12-23, not deployed)

- Corrected the canonical postal PIN **846001 → 846003** per client
  confirmation (2026-12-23). Single source `web/src/config/site.ts`
  (`studio.addressLines` + `studio.address`) — every first-party
  surface inherits it: contact, consultation, homepage visit strip,
  studio pages, footer, `maps.ts` URLs/embed, JSON-LD `PostalAddress`
  (derived from `addressLines`), and `llms.txt`.
- **`web/public/llms.txt`:** added a `Location:` line with the full
  confirmed address and an explicit "only location" note (previously
  no address was published there).
- **Structured data:** no code change needed — `postalAddress()` parses
  `addressLines`, so `postalCode` now emits 846003 automatically.
  Verified live on prod build: one LocalBusiness + one Person per page,
  `@id` links intact, no `sameAs`/geo/ratings added.
- **First-party audit:** `846001` existed only in `siteConfig` (now
  fixed) — messages files contain no PIN literals; `hi.json`/
  `hi-Deva.json` do not exist (en.json only). Maps embed uses a place
  query (no hard-coded coordinates) — unchanged, still resolves via
  Google.
- **Verified on prod build (`next start` :4173):** `/en`, `/en/contact`,
  `/en/consultation`, `/en/studio` all render 846003 with zero 846001;
  JSON-LD `postalCode: 846003`; llms.txt 200 text/plain; sitemap 9 URLs
  + 9 x-default; `/hi/projects` → 308 → `/en/projects`; eslint clean;
  tsc clean except pre-existing gitignored `motion/desktop.ts` gsap
  errors; 23/23 node tests; `next build` clean.
- **Remaining 846001 occurrences:** historical docs only (CLIENT-DATA
  PDF record, PROGRESS history, Stage 3/5 audit snapshots) — intentionally
  preserved; `.next` build cache stale until next build.
- **Not done (client-dependent):** GBP edits (prohibited — working Maps
  pin), `sameAs` (awaiting canonical social URLs), Patna listing
  (unproven ownership — client checks GBP Manager), Houzz 362→382,
  GSC/Bing manual checks, COA/legal-name/Gateway House questions.
- Report: `docs/SEO-AI-DISCOVERABILITY-STAGE-6-REPORT.md`.
- No commits, pushes, or deploys.

### Stage 5 — off-site entity consistency & discoverability audit (2026-12-23)

- Audit-only; report at
  `docs/SEO-AI-DISCOVERABILITY-STAGE-5-AUDIT.md`. No code, account, GBP,
  directory, DNS, GSC or Bing changes; no commits.
- Verified live: Stage 4 deployed — `llms.txt` 200 text/plain, sitemap
  `lastmod` + `x-default`, new titles live, JSON-LD present (no
  `sameAs`, correctly pending client confirmation).
- **Patna GBP listing** (`exa.ai/library/place/8k6c3c0b5wr`,
  Rukanpur/Jyotipuram, Patna 800014, 5.0/22 reviews): publicly visible,
  links to `kalakaardesignstudios.com/home` — a **dead path**
  (`/home` → 307 → `/en/home` → 404, WordPress-era URL). No phone/email
  on listing; only name + domain connect it to the Darbhanga studio —
  relationship **unproven** (old/duplicate GBP, unrelated same-name
  business, or abandoned profile all possible). Client must check GBP
  Manager; no report/claim/merge action taken.
- **Citations:** Facebook ID 1558046637824965 verified genuine —
  resolves to "Studio Kalakaar | Darbhanga" (vanity
  `facebook.com/voidsandvolume`); first `sameAs` candidate pending
  client confirmation. LinkedIn, BidandBuild, plyinsight, interiola,
  Houzz all HTTP 200.
- **Client confirmations (2026-12-23, supersede earlier PIN
  assumption):** correct postal PIN is **846003**, not 846001; Darbhanga
  is the **only** business location — no Patna or New Delhi firm exists.
  NAP divergences reassessed: directory PINs of 846003
  (plyinsight/interiola/artsofarchitecture/Houzz) are now *correct*;
  remaining citation issue is Houzz house number **362** (confirmed
  382). **[superseded]** The pre-confirmation audit treated 846001 as
  canonical and 846003 as the mismatch — reversed. Client decision:
  leave GBP unchanged (Manager shows 846003 = correct; public display
  lagged at 846001; PIN edits break the Maps pin — preserve the working
  location; public GBP data may take time to reflect 846003). New Delhi
  listing: unrecognised, discarded, suspended, marked temporarily
  closed — no further action unless client requests. Patna listing:
  publicly visible, links to dead `/home` path, no phone/email, only
  shared name+domain connect it — client confirms no Patna firm;
  relationship unproven; no claim/merge/report action taken.
- **Site-data contradiction found:** `web/src/config/site.ts` still
  publishes PIN 846001 (approved earlier, now superseded by 846003) —
  flagged as a Stage 6 code fix; not changed in this docs-only task.
- **New finding:** BidandBuild article byline "Ar. Anurag Aman **Shah**,
  … **COA Registered**" + "Gateway House" project not on the website —
  name variant, unverified COA claim, unlisted project; client
  questions documented, no action.
- GSC/Bing dashboard checks documented as client manual steps (WP URL
  coverage, sitemap status, URL inspection, Bing verify+submit).
- Future Stage 6 candidates: ~~published PIN 846001→846003 in
  `siteConfig`~~ **done in Stage 6**; remaining: `sameAs`, optional
  `geo`, project attribution, legacy WP-path redirects if GSC shows
  equity.

### Stage 4 — low-risk technical discoverability improvements (deployed)

- Implements the code-actionable items from the Stage 3 audit.
- **Sitemap** (`web/src/app/sitemap.ts`): per-route `lastModified`
  (real content-change dates from git history, not build dates) and
  `x-default` hreflang alternate for parity with `localeAlternates()`.
  9 URLs preserved.
- **`web/public/llms.txt`**: concise factual overview — name, founder,
  Darbhanga location, services, all public page + project URLs, render-
  labelling note. No invented claims; supplementary aid only.
- **Metadata** (`en.json` + `projects/page.tsx`): section titles
  improved ("The studio & its architect", "Architecture, interiors &
  turnkey services", "Start a project consultation", "Contact the
  studio"); projects index gets `metaTitle` "Residential architecture
  projects" fixing the ~100-char truncation — the visible H1 is
  unchanged.
- **Not done (client-dependent):** `sameAs` (awaiting canonical social
  URLs), attribution wording, GBP/NAP, geo coords, crawler policy.
- **Verified:** eslint clean; tsc clean for touched files (pre-existing
  gitignored `src/lib/motion/desktop.ts` gsap errors unchanged); 23/23
  node tests; `next build` clean; served sitemap shows 9 URLs + 9
  lastmod + 9 x-default; `llms.txt` 200 text/plain; JSON-LD/canonicals/
  OG intact; no visual changes.
- No commits, pushes, or deploys.

### Stage 2 — legacy Hindi URL redirect repair (deployed)

- **Root cause:** `next.config.ts` `redirects()` never ran before the
  next-intl middleware under the Netlify/OpenNext runtime, so `/hi*`
  requests were intercepted by `src/proxy.ts` and 307-prefixed with
  `/en` (`/hi` → `/en/hi` → 404). Reproduced live in Phase A; now fixed
  by handling the legacy families inside the proxy itself.
- **Implementation:** `web/src/proxy.ts` now checks `/hi-Deva` and `/hi`
  prefixes before delegating to `createMiddleware(routing)` and returns
  `NextResponse.redirect(url, 308)`. Path segments preserved, trailing
  slashes normalised, query strings preserved via `nextUrl.clone()`.
  The `redirects()` block was removed from `next.config.ts` (single
  mechanism — config redirects never fire early enough on Netlify, and
  keeping both would let `next start` mask the proxy path locally).
  Comments in `next.config.ts`/`i18n/routing.ts` updated.
- **Verified on production build (`next start` :4173):** `/hi`,
  `/hi/projects`, `/hi/projects/meera-mansion`, `/hi/studio`,
  `/hi/services`, `/hi/consultation`, `/hi/contact`, `/hi-Deva`,
  `/hi-Deva/projects`, `/hi-Deva/studio` all → **308** to the correct
  `/en` equivalent; query strings preserved
  (`/hi/projects?utm_source=test` → `/en/projects?utm_source=test`);
  every final destination returns **200**; `/en*` routes unaffected;
  `/en/hi` still correctly 404s; no redirect loops (1 hop, `/hi/`
  takes 2 hops via trailing-slash normalisation — both 308).
- eslint clean, `tsc` clean for touched files (pre-existing gitignored
  `src/lib/motion/desktop.ts` gsap errors unchanged), 23/23 node tests
  pass, `next build` clean. No commits, no deploys.

### Stage 1 — SEO/AI entity identity improvements (deployed)

- Implements backlog items 2–4 from `docs/SEO-AI-DISCOVERABILITY-PHASE-A.md`.
- **JSON-LD:** new `web/src/lib/structured-data.ts` emits one
  `application/ld+json` @graph site-wide from `[locale]/layout.tsx`:
  `ProfessionalService` (@id `/#organization`) + `Person` founder
  (@id `/#founder`, linked via `founder`/`worksFor`). All values derive
  from `siteConfig` (name, phone, email, addressLines → PostalAddress,
  architect name) plus approved copy (`areaServed` India, six
  `knowsAbout` services from `/services`, jobTitle verbatim from
  `/studio`). `logo` uses the existing square `KICON.jpeg`; no ratings,
  hours, geo, priceRange, credentials or `sameAs` (none verified).
  Serialization escapes `<` to prevent script breakout. Exactly one
  block per page (verified on all 9 routes + 404).
- **Homepage metadata:** new `home.meta` keys in `en.json`; title is
  now "Kalakaar Design Studios — Architecture & Interior Design in
  Darbhanga, Bihar" (literal — the layout title template does not apply
  to the same-segment index page), description rewritten from approved
  facts only. Canonical/hreflang unchanged.
- **Project OG:** `[slug]/page.tsx` `generateMetadata` now sets
  `openGraph.url` (canonical), per-project hero image and alt text;
  `siteName`/`type`/`locale` restated because a page-level `openGraph`
  replaces the layout's wholesale. Twitter card/image follow
  automatically (verified).
- **Project attribution:** investigated — no "Designed by …" wording
  exists in approved copy; proposed wording documented in the Stage 1
  report, awaiting client confirmation. Not implemented.
- **Verified:** eslint clean; `tsc --noEmit` clean for all touched files
  (8 pre-existing errors remain in gitignored, unimported
  `src/lib/motion/desktop.ts` which references uninstalled `gsap` —
  unrelated local artifact, temporarily moved aside for `next build`,
  then restored); 23/23 node tests pass; `next build` clean; served HTML
  on `next start` (:4173) confirms one valid JSON-LD block per page,
  improved homepage title/description, correct per-project OG
  url/image/alt, preserved canonicals/hreflang.
- No commits, no deploys, no env/config/dependency changes.
- **Correction (same day):** primary entity `@type` changed from
  `ProfessionalService` to `LocalBusiness` in
  `web/src/lib/structured-data.ts` — all properties and the
  founder/worksFor links unchanged; re-verified one business entity per
  page in served JSON-LD.

### Phase 4A — Netlify deployment preparation (not deployed)

- Confirmed architecture: Netlify Free (OpenNext adapter
  `@netlify/plugin-nextjs`, auto-installed — do NOT pin) + Render Free
  (`render.yaml` Blueprint at repo root) + Neon Free + Cloudflare DNS
  (nameservers untouched).
- Compatibility verified against Netlify's feature matrix: App Router,
  Cache Components/PPR (all routes ◐), next-intl middleware (edge),
  next.config redirects, robots/sitemap routes, next/image (Image CDN),
  next/font — all supported. No adapter dependency added (zero-config
  approach per Netlify recommendation).
- New `netlify.toml` at repo root: `base="web"`, `command="npm run
  build"`, `publish=".next"`, `NODE_VERSION=22`, plus a domain-level
  `www → apex` 301 redirect (activates once www DNS points at Netlify).
- Local validation: `netlify build --offline` ran the build command
  cleanly under Netlify detection (base honoured, Next 16.5.1 build
  passed). Full OpenNext bundling requires a linked site — flagged as
  the first deploy-preview check.
- New docs: `NETLIFY-DEPLOYMENT.md`, `RENDER-DEPLOYMENT.md` (fills the
  previously dangling reference), `CLOUDFLARE-DNS-SETUP.md` (apex A
  75.2.60.5 + www CNAME, DNS-only during verification, email/WordPress
  record preservation rules), `PRODUCTION-ENVIRONMENT-INVENTORY.md`.
- `render.yaml` comment updated to reference the real audit doc.
  Discovered `scripts/db-backup.sh` + `backup-retention.py` exist but
  their GitHub workflow and design doc are missing — noted in
  RENDER-DEPLOYMENT.md.
- Pending values documented, not invented: `NEXT_PUBLIC_API_URL` (after
  Render service exists), `DATABASE_URL` (after Neon project), Netlify
  site hostname for the www CNAME.
- Verified: eslint, tsc, 4/4 node tests, `manage.py check`, 48/48 Django
  tests, `netlify.toml` valid TOML, `next build` clean. No app code
  changed; no commits, no deploys, no DNS/cloud changes.

### Phase 3 — site-wide production-readiness audit

- Full audit delivered at `docs/PRODUCTION-READINESS-AUDIT.md` (audit-only;
  no code/config/env changes, no commits). Covers all 9 public routes +
  API surface, 5 breakpoints both themes, SEO, performance, a11y, FE/BE
  architecture, security and ops readiness.
- Headline results: 0 Critical defects; 2 High (unset
  `NEXT_PUBLIC_SITE_URL` → localhost canonicals/sitemap; 1.97 MB hero MP4
  auto-download), 8 Medium, 6 Low, 5 Info. All checks green: eslint, tsc,
  next build, 4/4 node test files, 48/48 Django tests (SQLite — local
  Postgres 5433 was down), `manage.py check --deploy`, `makemigrations
  --check`, `npm audit` clean. No horizontal overflow or broken images on
  any route at 360–1440px.
- Launch prerequisites identified: set frontend env vars on chosen host
  (frontend hosting still undecided — Netlify Free remains the standing
  recommendation), verify Maps key referrer restrictions, and two
  referenced deploy docs are missing (`docs/RENDER-DEPLOYMENT.md`,
  `docs/BACKEND-PRODUCTION-READINESS-AUDIT.md`).

### Phase 2 — homepage restructuring (Balanced Editorial, Option B)

- New section order on `/en`: Hero → Selected Work → Who We Design For
  (Needs) → Our Approach → Services → The Journey → Visit → Closing CTA
  → Footer. `Spaces` section removed from the homepage (component file
  deleted; its `home.spaces` message keys removed). `ProcessReveal`
  still mounted but disabled (`processRevealEnabled = false`, renders
  null). Contact/Consultation/Services/Studio pages untouched.
- **Needs** rewritten as a compact typographic ledger — three numbered
  audience rows (new homes / renovation / commercial), hairline rules,
  no imagery, each linking to `/consultation`.
- **Selected Work** preserved in full — all three `DesignStudy`
  comparison sliders + scroll/drag/keyboard interactions verified
  (aria-valuenow 50→54 via ArrowRight, →80 via pointer drag); section
  padding/gaps trimmed (py-20/28 → 14/20, gaps 16–24 → 12–20).
- **Approach** keeps the charcoal treatment, philosophy dl and site
  photos; padding trimmed (py-20/28 → 14/20, dl mt-12 → 8).
- **Services** replaced by a compact 2×3 numbered index — six entries
  linking to `/services` (no per-service anchors exist), Turnkey keeps
  its featured tag; header link + consultation/WhatsApp CTAs retained.
  `home.services.description` + `turnkeyPoints` keys removed.
- **Journey** condensed from five steps to three concise steps
  (`en.json` `home.journey.steps` rewritten; idea→proposal→handover
  arc preserved).
- **Visit** (Phase 1) reused unchanged before Closing CTA; Closing CTA
  padding reduced (py-24/36 → 16/24). Footer and the Devanagari brand
  line untouched. Theme switcher untouched this phase.
- **Measured heights** (prod build :4173): 390px **12,430 → 9,631px**
  (−22%); 1440px **~9,900 → 6,921px** (−30%); also 360px 9,823,
  768px 8,626, 1024px 6,371. Above the 6.5–7.5k mobile aspiration —
  the preserved hero video (~907px) and three-slider Selected Work
  (~2,126px) alone account for ~3k; further cuts would require
  compressing signature sections the brief said to keep.
- **Verified:** eslint, `tsc --noEmit`, `next build`, all 4 node test
  files pass. No horizontal overflow at 360/390/768/1024/1440; 0
  console errors; 0 broken images; hero video present; reduced-motion
  fallback confirmed (static 50/50 study split, slider unfocusable);
  services links → `/en/services`, visit map/directions/email intact;
  footer `कलाकार डिज़ाइन स्टूडियोज़` present. Dark theme checked at
  390px (hero, approach, visit+map). Screenshots `audit/phase2-*.png`
  (untracked). Not committed, not deployed.

### Mobile theme toggle — raised clear of bottom-edge content

- `MobileThemeToggle` (`theme-switcher.tsx`) bottom offset raised from
  `1.25rem` to `7.5rem` (+ safe-area inset). Same fixed bottom-left
  positioning model, appearance, size, icons and behaviour — only the
  offset changed; still `lg:hidden`, desktop header toggle untouched.
- Why 7.5rem: the footer's bottom text row sits ~88–120px above the
  viewport bottom at max scroll, so the toggle's bottom edge must clear
  ~120px or it covers the copyright/Devanagari brand line. Verified at
  360×800 and 390×844 on the prod build (:4173): zero footer
  intersections at max scroll on `/`, `/contact`, `/consultation`;
  worst-case scroll position leaves a 68px gap above the Visit
  section's Get Directions button (previously overlapped). Brand text
  `कलाकार डिज़ाइन स्टूडियोज़` unchanged. Lint, typecheck, `next build`
  clean. Screenshots `audit/toggle-fix-*.png` (untracked). Not committed.

### Phase 1 — contact details, Google Maps & location experience

- **Single source of truth:** `siteConfig.contact` gained `email` /
  `emailDisplay` (`architecture@kalakaardesignstudios.com`,
  client-approved); new `siteConfig.studio` holds the approved full
  address ("382, Ar. Anurag Aman, Benta - Ayachi Nagar Rd, Darbhanga,
  Bihar 846001, India") as `addressLines` + `address`. Maps URLs built in
  `src/lib/maps.ts` (place search, directions with optional origin,
  Embed API place-mode iframe). No coordinates hard-coded — the address
  query resolves via Google (verified: Geocoding API → Benta - Ayachi
  Nagar Rd, Darbhanga).
- **Email (`mailto:`):** new row in `ContactChannels`, location-section
  contact strip, secondary link in homepage `ClosingCta`, and a link in
  `ConsultationStudio`; footer shows the address as a Google Maps link
  plus the email. Navbar untouched.
- **Maps:** new `StudioMap` component (Embed API `place` mode,
  `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_API_KEY`, lazy iframe in a fixed-ratio
  frame; graceful link fallback + dev warning when the key is absent).
  `/contact` location section rebuilt: full address, interactive map,
  Get Directions, Open in Google Maps, phone/email/WhatsApp strip.
  New homepage `Visit` section before `ClosingCta` (address + compact
  lazy map + directions + contact link). **Street View omitted** —
  metadata API returned ZERO_RESULTS for the address.
- **Directions:** `DirectionsButton` requests geolocation only on click;
  granted → `origin=lat,lng`, denied/unavailable → destination-only.
  Verified both paths in-browser; a real click opened Google Maps.
- **Consistency cleanup:** `/studio` intro + architect facts and the
  consultation studio block now render the address from `siteConfig`
  (stale "Ayachi Nagar, Darbhanga, Bihar" message strings removed);
  `footer.location`, `contact.location.{place,studioLabel,studioAddress}`,
  `consultation.studio.basedIn` and the two studio fact `value` keys
  removed from `en.json`. Site is English-only — only `en.json` exists.
- **Rules/docs:** BLUEPRINT §1/§5, AGENTS.md content rule,
  CLIENT-DATA.md updated for the approved email/address/maps key.
- **Verified** on prod build (:4173): eslint, `tsc --noEmit`,
  `next build`, 23/23 node tests clean. No horizontal overflow at
  360/390/768/1024/1440; dark theme checked; 0 console errors. Map
  iframe confirmed loading tiles centred on the resolved address.
  Screenshots in `audit/phase1-*.png` (untracked). Not committed.
- **Note:** the Maps key is a `NEXT_PUBLIC_` embed key; it appeared once
  in terminal output during verification (curl URL echo). It is
  referrer-restricted by design, but rotate it in Google Cloud if your
  policy requires.

### Audit — homepage length, contact email, studio address & Google Maps (audit only)

- Full audit delivered at `docs/HOMEPAGE-CONTACT-LOCATION-AUDIT.md`.
  Key findings: no email is configured or publishable yet (an address
  exists in the client PDF but the no-email rule blocks it — client
  confirmation + rule change required); full street address
  "Ayachi Nagar, Darbhanga, Bihar 846003" exists in messages but no
  maps/coordinates/Street View anywhere; homepage measures ~12,400px at
  390px (~14.7 viewport heights, footer at ~11.5k px) and ~9,900px at
  1440px. Three reduction options proposed (A minimal / B balanced
  editorial — recommended / C conversion-focused); no code changed.
  Screenshots in `audit/audit-home-*.png` (untracked). Awaiting client
  decisions listed in the report §6 before any implementation.

### Homepage — architectural drawing → visualisation study (Selected Work)

- **Asset discovery:** only Mithila Torana has both drawings and
  renders. Pair confirmed with the owner: `mithila-torana/
  drawings/elevation.png` (6623×4678 PNG, `mediaKind: drawing`) ↔
  `mithila-torana/exterior-02.jpg` (2048×1152 JPEG,
  `visualClass: archViz`, `media.mithilaExt2`). Aranya and Meera have
  drawings but no renders; no other pair exists. Casa Sol (21st.dev)
  assessed and rejected: MIT but install-gated behind a 21st.dev API
  key, GSAP-dependent, and a hero-style scene that conflicts with the
  section constraints.
- **New component** `home/design-study.tsx` (client): both images
  `next/image fill` + `object-cover` in one shared `aspect-[16/10]`
  frame — spatially aligned, no distortion. Render layer revealed
  left→right via `clip-path` driven by a `--study-wipe` CSS var.
  Scroll-scrubbed on entry (wipe 0→0.5 as the figure travels 90%→45%
  of viewport height, throttled rAF, passive listeners — no loop);
  draggable divider (pointer events, `touch-pan-y` preserves vertical
  scroll) plus a `role="slider"` keyboard handle (arrows/Home/End,
  Shift for larger steps). Once the visitor drags/keys, scroll stops
  driving the wipe. Drag-end click is suppressed so the surrounding
  project link doesn't navigate; plain click still does.
- **Fallbacks:** no-JS and `prefers-reduced-motion` render a static
  50/50 compare split with both classification chips ("Drawing" /
  "Architectural Visualisation") — images visible immediately, no
  grip or hint. Hint + grip appear only when the interactive path is
  active. New strings `home.work.study.{compare,hint}` in en, hi
  (Hinglish) and hi-Deva; key parity preserved.
- **Placement:** Selected Work → Mithila Torana entry; the study
  takes the primary image slot, secondary accent and meta column
  unchanged. Hero, copy, section order and all entrance timings
  untouched. `mithilaExt1` no longer appears on the homepage (still on
  the project page).
- **Verified** on prod build (:4173): eslint, `tsc --noEmit`,
  `next build` clean; 23/23 node tests pass. Scroll scrub measured
  (wipe tracks scroll position), drag sets wipe and disables scrub,
  drag+click does not navigate, plain click navigates to
  `/projects/mithila-torana`, keyboard End → wipe 1.0 / aria-valuenow
  100. No horizontal overflow at 1440/768/390/360; en/hi/hi-Deva all
  render; dark theme fine; reduced-motion shows the static split.
  0 console errors (only the documented hero preload warning).
  Screenshots in `shots/design-study-*.png` (untracked).

### Homepage — single architectural mask reveal (Approach site photos)

- **React Bits note:** no React Bits MCP server is configured in this
  environment (available: github, context7, shadcn, git, playwright).
  Checked reactbits.dev directly: the only matching component, **Scroll
  Mask** (image revealed through a mask on scroll), is **React Bits Pro**
  (paid, license-gated registry). The free library has no image mask/
  curtain scroll reveal — `Scroll Reveal` is text-only and
  `Animated Content` is a GSAP wrapper, not an image mask. Per the task
  fallback, implemented a lightweight CSS equivalent instead: no new
  dependency, no rAF loop, no scroll hijacking.
- **Implementation:** new opt-in `maskReveal` / `maskRevealDelay` props
  on `MediaFigure` emit `data-image-mask-reveal` /
  `data-image-mask-reveal-delay` on the figure. `RevealObserver`'s shared
  IntersectionObserver now also watches the new attribute (same
  once-only, reduced-motion and no-JS fallbacks). In `globals.css`,
  gated by the existing `(prefers-reduced-motion: no-preference) and
  (scripting: enabled)` block: `.media-figure-image` transitions
  `clip-path` from `inset(0 100% 0 0)` to `inset(0)` over 950ms with
  `--ease-editorial` and per-step delays (90–360ms). clip-path does not
  affect layout, so no CLS; the `next/image` still loads normally and
  stays visible without JS or under reduced motion.
- **Applied to one composition only:** the two documentary site
  photographs in the Approach (charcoal) chapter —
  `mithilaSiteInt3` (delay 1) and `meeraSite7` (delay 3) — the only
  homepage images that had no image reveal. Hero, all copy, structure,
  existing `data-image-reveal` curtain timing and `home-rest` entrance
  untouched. Same verified manifest assets; sitePhoto classification
  and captions unchanged.
- **Verified** on prod build (:4173): eslint, `tsc --noEmit`,
  `next build` clean; 23/23 node tests pass. No horizontal overflow at
  1440/768/390/360; both figures reveal exactly once on scroll in en,
  hi (hi-Latn) and hi-Deva; dark theme fine; reduced-motion shows both
  images immediately (`clip-path: none`, `data-revealed` set by
  observer fallback). 0 console errors; the only warning is the
  documented pre-existing hero preload/srcset quirk. Screenshots in
  `shots/mask-reveal-*.png` (untracked).

### Project detail pages — visual & responsive refinement (Phase 3.3)

- Duplicate hero imagery removed: `[slug]/page.tsx` now filters the
  hero media out of the exterior/interior galleries (content data and
  manifest untouched).
- `project-gallery.tsx`: per-item `sizes` derived from each cell's
  `lg:col-span-N` (was a flat 33vw for all); portrait documentation
  photos (aspect < 0.85) are width-constrained below `lg` so they read
  as plates instead of extreme strips — nothing is cropped.
- `project-drawings.tsx`: thumbnails switched to `fit="natural"`
  (aspect 1.416) — floor plans/elevations are no longer cover-cropped;
  lightbox unchanged.
- `project-hero.tsx`: metadata block labelled "At a glance"
  (location/status/area); render heroes (Mithila) get an explicit
  architectural-visualisation note under the image.
- `projects.detail` gains `atAGlance`, `heroVizNote`, `vizGalleryNote`
  in all three locales; galleries made entirely of renders (Mithila
  exterior + interior) show the viz note under the section heading.
- Verified on prod build (:4173): lint/typecheck/build/4 tests clean;
  no horizontal overflow at 360/390/768/1440 across locales; drawing
  lightbox still opens; prev/next, WhatsApp and SEO unchanged.
  Screenshots in `audit/detail3-*.png` (untracked).

### Projects listing redesign (Phase 3.2)

- `project-index.tsx` rebuilt as a curated editorial index: typographic
  intro (H1 + description + residential-scope note), three deliberately
  different project compositions — Aranya as a poster entry (category
  line, full-width lead photo, oversized title, meta column), Meera as
  the two-image feature (exterior + interior detail, quiet meta
  column), Mithila as a text-led entry with its render framed and a
  written visualisation note — plus a charcoal closing enquiry block
  (consultation + WhatsApp CTAs).
- Metadata rows now include Status (data already existed in messages).
- New `projects.index` keys in all three locales: `scopeNote`,
  `statusLabel`, `vizNote`, `closing.{eyebrow,title,body,ctaProject,
  ctaWhatsApp}`. No detail-page, manifest or content-data changes.
- Verified on prod build (:4173): lint, `tsc --noEmit`, `next build`
  and all 4 node tests clean; no horizontal overflow at 360/390/768/1440
  in en/hi/hi-Deva; dark theme and reduced-motion paths unchanged.
  Screenshots in `audit/redesign-index-*.png` (untracked).

### Phase 3.1 — Projects section audit (audit only, no code changes)

- Full audit of `/projects` listing + all three case-study templates,
  media manifest, locales, SEO and responsive behaviour. Key findings:
  hero image duplicated as first gallery image on every detail page,
  drawings cover-cropped to 4:3, gallery `sizes` undersells wide spans,
  portrait site photos render as extreme strips, no mid-page CTA,
  4 orphaned near-duplicate `mithila-torana/site-0*.jpg` files, generic
  alt text, no per-page OG image or JSON-LD. Detail-page fixes deferred
  to a later phase.

### Homepage visual redesign — "Paper & Ink" editorial identity

- **New visual system** (`docs/DESIGN-SYSTEM.md`): warm chalk `#F1EBDD`
  canvas, warm-white `#FAF8F2` alternating sections, deep-charcoal
  `#292923` dramatic chapters, terracotta accents. All values live in
  the existing `:root` theme tokens in `globals.css` — light palette
  updated, dark "Night Courtyard" theme unchanged. Accent/action colours
  were darkened (`#9C4F33`/`#7F3E27`) so buttons and small text keep
  WCAG AA; muted text moved to `#6B6860` (4.7:1 on chalk).
- **Typography**: display face swapped from Cormorant Garamond to
  Space Grotesk (`--font-grotesk`, weights 400–700) via `next/font`;
  Manrope body and the Noto Sans Devanagari `hi-Deva` override are
  unchanged. Site-wide `font-display` usages pick up the new face.
  Buttons are now square, uppercase and semibold (were pill/medium).
- **Homepage rebuilt** as a consumer journey, not a portfolio:
  Hero (oversized headline + meta scope row + wide photo with an
  overlapping interior plate) → Needs (three numbered pathways —
  new home / renovation / commercial; commercial gets an olive
  grid-line panel because no verified commercial photography exists)
  → Spaces (asymmetric photo + labelled-render collage with
  project/location captions) → SelectedWork (restyled, same verified
  facts) → Approach (charcoal chapter: value statement + idea →
  drawings → space + site photos) → Services (numbered editorial
  index, turnkey stays featured inline) → Journey (5 plain-language
  steps) → ClosingCta (charcoal enquiry block: Start a project +
  WhatsApp + services). `ProcessReveal` remains mounted but disabled.
- **Removed** the homepage-only `architect`, `turnkey`, `interiors`,
  `design-execution` and `philosophy` components (superseded by the
  new sections; their copy/media remain available in messages/manifest
  where reused — e.g. `home.philosophy.steps` powers Approach).
- **New strings** added to all three locales: `home.hero.scope`,
  `home.needs.*`, `home.spaces.*`, `home.approach.*`, `home.journey.*`,
  `home.services.ctaStart`, `home.closing.{eyebrow,body,ctaConsultation}`.
  hi = Hinglish (hi-Latn), hi-Deva = Devanagari; parity test passes.
- **Header fix**: the header WhatsApp button is now `xl`-only — the
  wider uppercase label overflowed the viewport at exactly 1024px.
- **Verification** (prod build on :4173, Playwright): no horizontal
  overflow at 360/390/430/768/1024/1440/1920 on `/en`, `/hi`,
  `/hi-Deva`; all 17 homepage images load; Space Grotesk confirmed on
  h1/h2; hi-Deva keeps Noto Sans Devanagari; dark theme and
  prefers-reduced-motion verified (all 39 reveals visible, no
  animation). Lint, `tsc --noEmit`, `next build` clean; 23/23 node
  tests pass. Known pre-existing quirk unchanged: hero image preload
  picks w=640 while the img fetches the correct larger candidate
  (Chrome "preloaded but not used" warning).
- `verify-ui` skill unavailable; UI checked directly via Playwright
  screenshots in `shots/redesign-*.png` (untracked).

### Phase 1 — visual audit and creative direction

- Audited the rendered site on the current worktree at 375, 430, 768,
  1024, 1440 and 1920px. All nine published routes returned successfully
  for `en`, `hi` and `hi-Deva` at each width (162 route/viewport
  combinations), with no horizontal overflow or clipped text. Invalid
  routes returned 404 with the correct document language for all three
  locales. The mobile menu and page footer were also inspected.
- **Preserve:** the paper/charcoal palette, Cormorant/Manrope pairing,
  Noto Sans Devanagari locale font, asymmetric project imagery, image
  type/status labels, compact mobile menu and existing content/functionality.
  Devanagari renders correctly; English and Latin-Hindi typography should
  remain unchanged.
- **Audit findings:** the homepage uses 39 opacity-only scroll reveals and
  repeats the design-plus-construction/one-team proposition in multiple
  sections. Project-index entries share a similar row pattern, while detail
  pages repeat the same hero-to-gallery sequence despite distinct project
  stories; the Meera Mansion and Mithila Torana galleries are especially
  long. Studio, services, consultation and contact share near-identical
  split heroes; on a 375px screen, the studio's long copy and metadata push
  its first image well below the opening view. At 1024px the desktop
  navigation is visually compressed, though it does not overflow.
- **Accessibility opportunity:** small metadata using charcoal at 50% or
  60% opacity on paper has estimated contrast ratios of 2.62:1 and 3.35:1
  respectively, below WCAG AA for normal text. The 75% sample is 4.92:1.
  Devanagari eyebrow labels also inherit wide Latin-style tracking, which
  looks unnatural in that script.
- **Proposed direction — an architectural field journal:** make the home
  page a clear journey from a strong image-led introduction through selected
  work, drawings/materials and a single evidence-led design-to-site chapter;
  remove duplicated turnkey claims without removing useful information.
  Give the three project pages different editorial rhythms: courtyard and
  plan-led storytelling for Aranya, a construction-progress narrative for
  ongoing Meera Mansion, and a design-visualisation/material-led story for
  ongoing Mithila Torana. Keep render, drawing and site-photo distinctions
  explicit.
- Recompose the projects index so its three entries do not read as repeated
  cards. Make studio storytelling lead with the architect and design
  approach; present services as a clear, example-led index; bring contact
  paths and the consultation form into a more direct, mobile-friendly
  hierarchy. Keep form behaviour, contact options and existing copy intact.
- **Motion and responsive approach:** replace page-wide reveal repetition
  with one purposeful image/story transition per page and restrained
  interaction feedback. Keep secondary content immediately readable,
  respect reduced motion and avoid scroll hijacking or a new animation
  dependency. Treat 375/430px as intentional image-led compositions, give
  768/1024px an intermediate layout and navigation treatment, and use
  1440/1920px for expansive imagery while retaining readable text widths.
- This phase is audit and direction only; no redesign code was changed.
  The local preview server was stopped. Existing uncommitted project/page/
  asset work was left untouched. Implementation should begin only after
  review of this direction.

### Website-wide image aspect-ratio and distortion audit (uncommitted — awaiting review)

- **Root cause:** `MediaFigure` always rendered `next/image` with `fill` +
  `object-cover` inside fixed `aspect-*` containers, so every source was
  cropped to a frame that often mismatched its real ratio. All project
  photography and renders are ~16:9 (1.778), drawings ~1.42, several site
  photos are portrait (0.562, one 0.45), and the architect portrait is
  0.812 — yet containers forced 4:5, 4:3, 16:10, 5:4 and 21:9 frames.
  Worst cases: landscapes in `aspect-[4/5]` (~45% of the frame visible),
  the 0.45 site photo in `aspect-[4/3]` (~34% visible), drawings in
  `aspect-[4/5]`, and the portrait in landscape hero frames.
- **Fix:** added `aspect` (intrinsic width/height, measured from
  `web/public/images/`) to every `MediaItem` in `src/content/media.ts`,
  and a `fit="natural"` mode to `MediaFigure` that sizes the frame from
  `media.aspect` — source proportions preserved with zero crop. All
  gallery/editorial usages (project galleries, home interiors, selected
  work pairs, turnkey band, design-execution-adjacent figures, studio
  process/execution, services figures, page heroes) now use natural fit;
  grid spans, offsets, captions and classification chips are unchanged.
- **Deliberate crops kept:** project hero `16:9 → 2:1` at md+ (~11% side
  crop, cinematic); projects-index cards `16:10` (~10%); design-execution
  band `16:10`; drawings in `4:3` frames (~6%); architect portrait in
  `4:5` frames (~2%, matches source 0.812). Drawing lightbox already used
  `object-contain`. No `object-fit: fill` anywhere.
- **Verified** at 360/390/768/1440px on `/`, `/hi`, project detail pages,
  `/projects`, `/studio`, `/services`, `/consultation`, `/contact`: every
  rendered frame matches its source ratio (or an intentional mild crop
  listed above); no horizontal overflow; dark mode unaffected. Lint,
  typecheck, production build and all 23 frontend tests pass.
- Note: `meera-mansion/site-03.jpg` is an extremely tall source (0.45);
  it now renders at full height, producing a tall editorial figure —
  intentional per the preserve-proportions rule.

### Third website locale — Hindi in Devanagari (`hi-Deva`)

- Added `/hi-Deva/...` alongside the unchanged `/en/...` and `/hi/...`
  routes; `hi` remains Latin-script Hindi (`lang="hi-Latn"`), and the new
  locale renders as `lang="hi-Deva"`.
- Added `web/src/messages/hi-Deva.json` with translations for all 518
  existing strings. Added three shared message keys for the accessible
  language-switcher label, the Devanagari locale name and the WhatsApp demo
  badge; all three files now have 521 leaves with exact key and interpolation
  parity.
- The language switcher now uses **English**, **Hindi** and **हिंदी** on
  desktop and mobile, with the current page, query string and fragment
  preserved while switching.
- Reused the existing Noto Sans Devanagari `next/font` setup, scoped to
  `hi-Deva`; English and Latin-Hindi typography remains unchanged.
- Canonical URLs use each locale route. `hreflang` alternates and sitemap
  languages distinguish `en`, `hi-Latn` and `hi-Deva`; `x-default` remains
  English. Open Graph language metadata uses Hindi for both Hindi scripts.
- The API continues to accept only its existing `en` / `hi` locale values;
  website Hindi submissions and click tracking map to `hi`, without backend
  or enum changes.
- Verified: next-intl `defineRouting` accepts `hi-Deva`; frontend lint,
  typecheck and all 20 frontend tests pass; the production build generates
  routes for all three locales. API `manage.py check` and all 40 API tests
  pass.
- Browser verification: all nine published routes return successfully for
  each locale; project-page switching preserves query strings and fragments,
  direct reload works, and browser back/forward navigation works. Canonical
  URLs, three-way `hreflang` alternates and sitemap locale entries were
  checked.
- Checked the homepage, mobile menu and all ten Devanagari page states
  (including not-found) at 1440px and 390px. No horizontal overflow or
  clipped text was found; the consultation form shows localized validation,
  and Noto Sans Devanagari loads only for `hi-Deva`.
- Local build used the existing `http://localhost:3000` fallback because
  `NEXT_PUBLIC_SITE_URL` was unset; production must set it to the canonical
  site origin. The `verify-ui` skill was unavailable, so UI checks were
  performed directly in the browser.

### Language refinement — approved copy applied to en + hi messages

- Applied the owner-approved writing direction to
  `web/src/messages/en.json` and `hi.json`: ~300 explicit key updates
  per locale plus all `home.media.*` alt texts/captions rewritten to the
  approved short patterns (photograph / site photograph / 3D visual /
  drawing distinctions preserved) and `projects.*.features` arrays
  rewritten per approved wording.
- Service names normalised to the approved set: Architecture, Interior
  Design, Turnkey Projects, 3D Visualisation, Renovation, Consultancy
  (was "Turnkey Solutions" / "3D Visualization").
- WhatsApp demo copy replaced with live-contact wording per §11
  (`whatsapp.demoNote`, `contact.channels.whatsapp.note`); Hinglish
  WhatsApp templates rewritten gender-neutrally from the studio's
  perspective.
- Keys, JSON structure, arrays/order, `{name}`/`{phone}` interpolation
  and en/hi parity (518 = 518) preserved — verified programmatically.
  Factual fields (names, locations, statuses, areas, captions,
  qualifications) unchanged. No code, layout or config touched.
- Verified: both JSON files parse, `npm run lint` clean, `npm run build`
  clean (all routes prerender).

### Content extraction for language review (uncommitted — awaiting review)

- Created `docs/CONTENT-EXTRACTION.md`: every user-facing string in
  `web/src/messages/en.json` and `hi.json` extracted verbatim — 518 leaf
  strings per locale, perfect key parity (verified programmatically).
  Organized by page/section with unique IDs (`EN-…`/`HI-…`), exact text,
  source file and translation key for each.
- Section C documents 14 hardcoded/non-i18n strings: honeypot "Website"
  label, "Demo" WhatsApp badge, locale-switcher "Language"/"EN"/"हिं",
  header home aria-label, wordmark text, phone number, footer copyright
  composition, disabled process-reveal `mediaKind` output, arrow glyphs.
- Section D records coverage, dynamically composed strings, unused keys
  (`site.architect`, `footer.languageLabel`, `language.*`,
  `home.process.*`, `home.media.disclosure`, `placeholder.*`, dormant
  `whatsapp.demoNote`), and duplicated copy across closing sections.
- Extraction only — no copy, code, layout or translation files were
  modified. Uncommitted page/image work left untouched. Not committed.

### Step 13 — wider responsive layout + subtle motion system (commit `93e982e`)

- **Layout**: shared `Container` widened from `max-w-6xl` (1152px) to
  `max-w-[110rem]` with fluid gutters `px-[clamp(1.25rem,4vw,5rem)]`.
  `SiteHeader` now reuses `Container` so header/content alignment is
  identical (was a duplicated `max-w-6xl` row). Content column grows
  ~24% at 1440px and ~65% at 1920px; gutters stay intentional. Reading
  widths unchanged — text blocks keep their own `max-w-*`. `not-found`
  intentionally stays narrow.
- **Motion — entrance**: `globals.css` gained `.enter` /
  `.enter-media` / `.enter-image` keyframes (opacity + ~12px rise,
  `--enter-delay` stagger via `.enter-d1..d4`, ~500–650ms refined
  ease-out), gated by `prefers-reduced-motion: no-preference`.
  All six page heroes (home, studio, services, consultation, contact,
  project detail) migrated off the old `hero-rise`/`hero-image` classes.
- **Motion — scroll reveals**: new client component
  `reveal-observer.tsx` — one shared `IntersectionObserver` mounted in
  `[locale]/layout.tsx`; sets `data-revealed` once per element and
  unobserves. CSS transition for `[data-reveal]` is gated by
  `(prefers-reduced-motion: no-preference) and (scripting: enabled)` so
  content is fully visible with JS disabled, reduced-motion, or no
  observer support; observer rescans on route/locale change.
  `data-reveal` + `data-reveal-delay` applied to `SectionHeading`
  (eyebrow/title/description, covers every section), gallery `<li>`
  items with per-item stagger, and major content blocks across home,
  project, studio, services, consultation and contact sections.
  `MediaFigure` gained opt-in `revealDelay` prop.
- **Critical fix during verification**: CSS `transform` on ancestors
  made Chrome over-select `next/image` srcset candidates (1920w fetched
  for a 335px render + "preloaded but not used" warnings). A/B-tested
  against the old hero. Reveals are therefore **opacity-only** —
  `[data-reveal]` and `.enter-media`/`.enter-image` carry no transform;
  only `.enter` text elements keep their small rise. Verified: hero
  images fetch w=640 matching preload, 0 console warnings across repeat
  loads.
- **Verification** (prod build, Playwright MCP): container 1425px at
  1440px viewport (was 1152px). No horizontal overflow at 1920 / 1440 /
  768 / 390 / 360px. All 39 `[data-reveal]` elements on `/en` reveal
  exactly once on scroll; reduced-motion emulation shows everything
  visible with animations disabled. `/hi` unaffected (attributes are
  locale-agnostic). `npx tsc --noEmit` clean, `npx eslint src` clean,
  `next build` clean (Cache Components/PPR preserved, all routes).
- **Commit scope**: only Step-13 hunks staged. Prior-step uncommitted
  work (SEO metadata, project pages, image swaps, consultation/contact
  features) left untouched; reveal attributes inside still-untracked
  prior-step components remain with that work.
- **Known limitations**: reveal coverage is per-section opt-in, not
  every element; one residual intermittent srcset over-fetch on a
  non-hero image is a pre-existing `sizes` quirk unrelated to this
  change. Screenshots in `shots/` (before/after, untracked).

#### Step 13 follow-up — removed remaining width cap

- User review showed gutters still ~128px at large viewports: the
  `max-w-[110rem]` (1760px) cap on `Container` re-engaged above ~1900px,
  producing (viewport−1760)/2 + 80px side space. Verified live: only
  `Container` constrains page width — all section `max-w-*` classes are
  intentional reading widths on text blocks.
- `Container` is now `w-full px-[clamp(1.5rem,4vw,5rem)]` — no max-width
  cap. Measured: 65px gutters at 1636px, 57.6px at 1440px, 76.8px at
  1920px (container 1905px, was 1760px); 24px mobile gutters unchanged
  in spirit (was 20px). Header/footer inherit automatically.
- Studio hero rebalanced 6/6 → text `col-span-5` / image `col-span-7`
  (matches the 5/7 split used by all other page heroes); image `sizes`
  updated to `58vw`. Image render width at 1636px: 717px → 846px.
- Verified on prod build: no horizontal overflow at 1440/1636/1920/390;
  `tsc --noEmit` + `eslint` clean; `next build` clean.
- Known minor: project-detail hero (`sizes="100vw"` + `priority`)
  emits a Chrome "preloaded but not used" warning — the preload picks
  w=640 while the img correctly fetches w=1920 for its ~1750px render.
  Pre-existing Next/Image behaviour on prior-step page code, not a
  regression from the width change; actual fetch size is correct.
- Commit scope: `container.tsx` + this file. The `studio-hero.tsx`
  grid tweak is applied in the working tree but left uncommitted —
  that file is part of the still-uncommitted studio-page work and
  cannot be committed without bundling it.

### Consultation form — form-level validation warning

- Extracted client-side field rules into pure
  `web/src/lib/enquiry-validation.ts` (`validateEnquiry` returns error
  keys + `ENQUIRY_FIELD_ORDER` for focus management) — unit-testable
  without a React runner (project has none).
- `consultation-form.tsx`: new `reviewWarning` state set only after an
  invalid submit attempt. Renders a `role="alert"` panel immediately
  above the Send button with `errors.reviewTitle` +
  `errors.reviewBody` (en + Hinglish hi-Latn added). Failed validation
  still returns before `submitEnquiry` — zero health/POST calls — and
  now focuses the first invalid field in visual order. The warning and
  stale field errors clear as soon as the form validates again on
  edit, or when a new submit starts. Backend 400 keeps the existing
  `errors.reviewFields` message inside the same alert container;
  network/5xx/uncertain outcomes still map only to the unavailable
  panel — never to validation.
- Tests: `web/tests/enquiry-validation.test.mjs` — 7 node:test cases
  (empty/missing mandatory, invalid email, invalid phone formats,
  valid case, field order, en+hi string parity). **18/18 pass** with
  the submission suite. Warning visibility/clearing and the no-API-call
  guard verified live on the prod build (Playwright): empty submit →
  warning + 3 field errors + focus on `name` + zero requests to the
  API; bad email → warning; fixing email → warning clears with no
  resubmit; stub 400 → field error + form warning; hi locale + 390 px
  mobile confirmed (warning 65 px above Send button, no overflow).
- Lint, `tsc --noEmit`, `next build` all clean.

### Step 12F review — unavailable-state contact options

- The Step 12F error path previously showed only a one-line
  `errors.unavailable` message. Review against the consultation UX
  requirement found the apology + direct-contact fallback missing.
- `consultation-form.tsx`: new `unavailable` state (set only for
  genuinely uncertain outcomes — deadline, exhausted retries, lost
  response; validation 400s keep the inline field-error path). Renders
  an `role="alert"` panel with apology title/body plus two direct
  contact actions: `WhatsAppButton cta="consultation"` (existing
  config-driven integration → real `wa.me/918239146691` link, click
  tracked best-effort, non-blocking) and a `tel:+918239146691` link
  labelled with `siteConfig.contact.phoneDisplay`. The Try again button
  is unchanged — same payload fingerprint → same `client_request_id`.
- New strings (en + Hinglish hi-Latn): `errors.unavailableTitle`,
  `errors.unavailableWhatsApp`, `errors.unavailablePhone` (`{phone}`
  ICU param fed from config); `errors.unavailable` rewritten to the
  fuller apology body. Message-parity test extended to the new keys.
- Verified on prod build against a stub API (health ok + POST 500 →
  bounded retries → unavailable): en desktop + hi mobile (390 px, no
  overflow) both show the panel; stub logs confirmed 6 POSTs across
  auto-retries + manual Try again all carried the same UUID; switching
  the stub to 201 → success panel, no error state. WhatsApp href
  confirmed `https://wa.me/918239146691?text=…book a consultation…`,
  tel href `tel:+918239146691`. Lint/tsc/build clean, 11/11 tests pass.

### Step 12F — frontend consultation wake-up & retry

- New `web/src/lib/submission.ts`: pure, injectable submission engine —
  no React/Next imports. Phase 1 polls `GET {API}/health/` until
  `database:"ok"` (non-2xx, non-JSON interstitial HTML, timeouts and
  network errors all count as "down"; valid JSON with degraded DB counts
  as "database" phase); a shared 60 s deadline covers health checks,
  POSTs and retry waits; per-request AbortController (8 s health / 15 s
  POST); backoff `min(1000·2^attempt,8000)·(0.5+random())`.
- Phase 2 POSTs `/consultations/` with `client_request_id` embedded once
  and reused for every attempt: 201 → success; 400 → `validation` with
  DRF field names (never retried); 429 → respects `Retry-After` (capped
  at 15 s and the shared deadline); 5xx/network/timeout → bounded retries
  (default 3 attempts); anything else → `unavailable`. Success is only
  reported on a real 201.
- `consultation-form.tsx`: status union now idle/working/success/error +
  `phase` state; accessible `role="status"` phase line and `role="alert"`
  errors; secondary "Try again" button on error resubmits the identical
  request. UUID lives in a ref bound to a payload fingerprint — reused
  for true retries and manual retry, regenerated when the payload
  changes or after confirmed success; never touches web storage.
- New strings in `messages/{en,hi}.json`: `form.status.*` (4 phases),
  `form.retry`, `errors.checkField/reviewFields/unavailable` (Hinglish
  hi-Latn). No email, no PII logging, WhatsApp untouched.
- Tests: `web/tests/submission.test.mjs` — `node:test` cases with
  mocked fetch/sleep/clock (no new dependency; Node 24 type-strips the
  `.ts` import): degraded→ready→POST, interstitial HTML retry, health
  network error, bounded shared deadline → unavailable with zero POSTs, lost POST
  → same-UUID retry, bounded 5xx exhaustion, 400 no-retry + field
  parsing, 429 Retry-After honoured, manual-retry key reuse, no-storage/
  no-logging source guard, en+hi message parity. **11/11 pass.**
- Verification: `npm run lint` clean, `tsc --noEmit` clean,
  `npm run build` clean (35 routes `◐`). Live check on prod build +
  real API: form submit → health poll → 201 → success panel; DB row
  persisted with `client_request_id` (test row deleted after). The
  CORS-mismatch window during setup exercised the real retry loop
  (repeated health probes until API reachable) — recovered and
  submitted successfully.
- Commit also carries earlier uncommitted consultation-page files
  (form/messages are shared with steps 7–10 work — inseparable).

### Consultation waiting experience (2026-12-13)

- Added a localized editorial waiting panel beside the form, shown only
  while the request is pending. Twelve original, unattributed architecture
  quotes rotate on a stable-height panel; the panel pauses off-screen and
  quote motion is disabled for reduced-motion preferences.
- The form remains visible and its fields are locked during submission and
  uncertain outcomes. Success remains the existing acknowledgement; failure
  replaces the quotes with an honest uncertainty message, a same-key retry,
  the verified studio phone (+91 82391 46691), and WhatsApp only when the
  approved number is configured. The unverified secondary number is omitted.
- Health polling, database readiness, POST attempts and all waits now share
  a 60 s maximum. Health checks stop once ready; request timeouts and
  `Retry-After` waits are bounded by the remaining budget. This is a
  deliberate trade-off: the slowest free-tier Render cold starts (about a
  minute) may reach the fallback rather than delaying visitors further.
  A retry keeps the original `client_request_id`; backend uniqueness and
  replay handling prevent duplicate consultation rows if an earlier POST
  was accepted but its receipt was lost.
- New waiting, quote and fallback copy is provided in English, Hinglish
  (`hi-Latn`) and Devanagari Hindi.
- Verification: web lint and typecheck pass; all 22 web tests pass; the
  production build succeeds. Django system check reports 0 issues and all
  40 API tests pass. Browser checks covered pending quote rotation, a mocked
  201 acknowledgement, unavailable fallback, reduced motion, light mode at
  375 px, and 375/430/768/1024/1440 px across all three locales with no
  horizontal overflow or page errors. One dev-only hydration warning
  referenced existing `data-revealed` mutations on unrelated reveal sections;
  the quote component itself rendered its deterministic initial quote.

### Step 12E — consultation submission idempotency (backend)

- `ConsultationRequest.client_request_id`: `UUIDField(null=True,
  blank=True, unique=True)` + migration `content.0004` (applied to dev
  Postgres; additive only, no rows touched).
- Serializer accepts optional `client_request_id` (DRF UUIDField —
  malformed → standard 400). Field excluded from response (receipt stays
  `{"status":"received"}`); admin shows it read-only in System fieldset.
- View (`ConsultationRequestView`): with a key, looks up existing row →
  returns original receipt; else `transaction.atomic()` + `save()`;
  `IntegrityError` → verifies winner row exists → same receipt (re-raises
  otherwise). Success is only returned after the atomic block commits.
  Keyless requests unchanged. Honeypot still short-circuits before any
  persistence (a honeypot+key request saves nothing and does not burn
  the key).
- Throttling: `check_throttles` override exempts **only** replays of an
  already-persisted key (verified UUID + row exists) — they cannot create
  data, so a lost response can never strand an enquiry behind a 429.
  New keys and keyless posts still consume the 5/hour scope. Documented
  in the view docstring.
- Tests: +10 (suite **40/40 OK** on local Postgres): first/replay 201s,
  single row per key, no-PII receipt, invalid UUID 400, NULL-key
  coexistence, legacy NULL rows valid, honeypot precedence, real
  IntegrityError race (unique violation via race-window queryset shim),
  4-thread concurrency → 1 row (TransactionTestCase), throttle-exempt
  replay + new-key 429 under a patched 1/min rate.
- Docs: FREE-TIER-HOSTING-ASSESSMENT §11.B updated. Commit also carries
  the previously-uncommitted Step 7/10 consultation files + migrations
  0002/0003 — inseparable at file granularity (same as `84e51b5`).
- Deferred: frontend UUID + wake-up/retry (next task).

### Step 12D — Django backend foundation for free-tier deployment

- `api/requirements.txt`: added `gunicorn==26.2.0`, `whitenoise==6.11.0`
  (installed into `api/.venv`).
- `api/config/settings.py`:
  - `WhiteNoiseMiddleware` after `SecurityMiddleware`; `STORAGES` uses
    `CompressedManifestStaticFilesStorage` when `DEBUG=False`, plain
    `StaticFilesStorage` in dev.
  - Production guard: `DEBUG=False` + dev `SECRET_KEY` →
    `ImproperlyConfigured`; `DEBUG=False` + empty/wildcard
    `ALLOWED_HOSTS` → `ImproperlyConfigured` (both verified).
  - Env-controlled security: `DJANGO_TRUST_PROXY` gates
    `SECURE_PROXY_SSL_HEADER`; `DJANGO_SECURE_SSL_REDIRECT` (default on
    only with trusted proxy + DEBUG off); `DJANGO_SESSION_COOKIE_SECURE` /
    `DJANGO_CSRF_COOKIE_SECURE` (default on when DEBUG off);
    `DJANGO_SECURE_HSTS_SECONDS` (default 0, no preload);
    `DJANGO_SECURE_REFERRER_POLICY` (same-origin);
    `DJANGO_X_FRAME_OPTIONS` (DENY); `DJANGO_SECURE_CONTENT_TYPE_NOSNIFF`.
  - DB: `CONN_MAX_AGE` (default 0) + `CONN_HEALTH_CHECKS` (default True)
    via env; `DATABASE_URL`/`sslmode=require` unchanged.
  - `LOGGING`: console StreamHandler, `DJANGO_LOG_LEVEL` (default INFO);
    no request bodies/PII logged.
- `api/.env.example`: documented all new vars, Neon pooled-endpoint +
  `sslmode=require` DATABASE_URL format, and the production runbook
  (gunicorn command, `migrate` as release step, `collectstatic`).
- `.gitignore`: added `staticfiles/` (collectstatic output).
- Verification: `manage.py check` clean; `manage.py test` **30/30 OK**;
  prod-mode guard tests raise correctly; gunicorn 26.2.0 boots with
  `--workers 2` and serves `/api/v1/health/` 200, `/admin/login/` 200,
  hashed admin CSS 200 `text/css`, consultations POST validates (400 on
  empty body); `SECURE_SSL_REDIRECT` correctly 301s plain HTTP when
  `DJANGO_TRUST_PROXY=true`; dev `runserver` unchanged (admin/health/
  static all 200).
- Deferred per scope: consultation idempotency, frontend retry, Render/
  Neon provisioning, deploy.

### Step 12C — free-tier hosting compatibility assessment (uncommitted — awaiting review)

- Assessment only; no code/config/env/DNS/infra changes, no deploy, no
  commit. Report: `docs/FREE-TIER-HOSTING-ASSESSMENT.md`.
- Key finding: Cloudflare Workers + `@opennextjs/cloudflare` is **blocked
  today** — the app requires Cache Components (`cacheComponents`,
  `partialPrefetching`, `instant` config; all 35 routes build `◐` PPR) and
  the adapter flags Cache Components as not fully supported (issue #1318,
  bugs #1450 on Next 16.3.8+; app is on 16.5.1).
- Recommended instead: **Netlify Free** frontend (commercial use allowed,
  Cache Components fully supported, Next 16 zero-config; 300 credits/mo)
  + **Render Free** Django (needs gunicorn + WhiteNoise added) + **Neon
  Free** Postgres + client domain + scheduled `pg_dump` → R2/B2.
  ≈ ₹0–120/month recurring.
- Render/Neon compound cold starts (~60 s + resume) make the consultation
  wake-up/retry + UUID idempotency design (§7 of report) mandatory before
  launch; design + test strategy documented, not implemented.
- Neon Free exhaustion suspends the DB entirely (no overage billing);
  6-hour restore window insufficient alone → layered backup plan included.
- Verified locally: `npm run build` clean, all routes `◐`; git status
  unchanged except the new doc.

### Step 12 — confirmed WhatsApp number configuration (commit `a020acf`)

- Client confirmed primary business WhatsApp `+91 82391 46691`
  (international `918239146691`); secondary `8949400575` not used.
- `web/.env` created (gitignored) with
  `NEXT_PUBLIC_WHATSAPP_NUMBER=918239146691` +
  `NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1`.
  `web/.env.example` updated: placeholder `9198XXXXXXXX` kept, comment
  notes the real value lives only in local `.env`.
- No code changes needed — `WhatsAppButton` was already env-driven;
  all contextual/localized messages, tracking and demo fallback
  preserved as built in Step 11.
- Verification: `npm run lint` clean, `npx tsc --noEmit` clean,
  `npm run build` OK. Playwright on production builds:
  - Real number: 5 `wa.me/918239146691` links on `/en`, 0 demo badges;
    `/hi` project page shows Hinglish project message under
    `lang="hi-Latn"`; click opened real WhatsApp share URL.
  - Tracking: click on `/services` turnkey CTA persisted
    (`/services | en | service | turnkey`) via
    `POST /api/v1/whatsapp/clicks/`; verification row deleted after.
  - API-unavailable: click still opened wa.me (tracking non-blocking).
  - Demo fallback: build with `NEXT_PUBLIC_WHATSAPP_NUMBER=` empty →
    0 wa.me links, 5 demo badges.
  - 0 console errors; no horizontal overflow at 360/375/768/1440.
- Docs: `docs/CLIENT-DATA.md` updated (number confirmed; production
  deploy must set the env var); this entry.

### Step 11 — WhatsApp provider + click tracking (commit `84e51b5`)

- Backend `apps/whatsapp/`: `WhatsAppClick` model (UUID, created_at,
  page_path ≤200 site-relative, locale en/hi, cta_type
  general/project/service/consultation/contact, optional project_slug +
  service_id; indexes on cta_type/locale/project_slug × created_at; **no**
  PII/message content/IPs/referrers). Migration `whatsapp.0001` applied.
- Provider layer: `providers/base.py` (`WhatsAppProvider` ABC +
  `MessageResult{status,delivered,detail}`), `providers/mock.py`
  (deterministic, no network, always `simulated`/`delivered=False`),
  `services.py` selects via `WHATSAPP_PROVIDER` env (default `mock`).
- `POST /api/v1/whatsapp/clicks/` — AllowAny + ScopedRateThrottle
  `whatsapp_click` 30/hour; serializer rejects non-relative page_path,
  bad locale/cta_type, malformed slugs; 201 `{"status":"recorded"}`;
  admin is read-only with filters + date hierarchy.
- Frontend: `WhatsAppButton` props `cta`/`detail`/`projectSlug`/
  `serviceId`; localized `whatsapp.messages.*` (en + Hinglish hi-Latn);
  `NEXT_PUBLIC_WHATSAPP_MESSAGE` kept as global override; click fires
  `trackWhatsAppClick()` — non-blocking `fetch keepalive`, errors
  swallowed. Demo badge path untouched (no link, no tracking).
  `ProjectClosing` gained the project's first WhatsApp CTA
  (project context). Turnkey CTAs on home/services pages tagged
  `service`/`turnkey`; consultation closing `consultation`; contact
  channels `contact`; header/nav/footer/closings default `general`.
- Verified: api `check`/`makemigrations --check`/`migrate` clean,
  `manage.py test` **30/30 OK** (13 new: provider contract, mock
  honesty, persistence, invalid locale/cta/path/slug rejection,
  missing fields, 429 throttle, no-PII, click≠enquiry). Web `lint`,
  `tsc --noEmit`, `build` clean. Playwright (prod build + real API):
  demo state = 0 wa.me links + 5 demo badges; configured state = 5
  contextual wa.me links (general/service/project/consultation/
  contact verified), real clicks persisted rows
  (`/` service turnkey, `/projects/aranya-courtyard-house` project,
  Hinglish messages on `/hi` with `lang="hi-Latn"`), API-down click
  still opened wa.me (tracking never blocks), 0 console errors,
  no horizontal overflow at 360/375/768/1440. Test rows deleted.
- Note: `web/.env.example` and `web/src/lib/api.ts` were previously
  untracked due to overly broad gitignore rules (`.env*`, `lib/`);
  force-added now so the feature commits completely — ignore rules
  themselves left unchanged (repo-owner decision).
- Commit `84e51b5` also carries earlier uncommitted step-7/10 hunks in
  shared files (`api/config/settings.py`, `urls.py`, messages,
  `.env.example`s) — inseparable at file granularity.

### Step 10 — consultation lead management (uncommitted — awaiting review)

- `ConsultationRequest` extended in place (no new app): `updated_at`
  (`auto_now`), `internal_notes`, `follow_up_at` (nullable, `db_index`),
  `assigned_to` (nullable FK→User, `SET_NULL`), `source` (default
  `"consultation_page"`). Migration `content.0003` — five AddField ops,
  non-destructive, applied to dev Postgres; table had 0 rows.
- `ConsultationRequestAdmin` upgraded: list shows name/phone/type/status
  (inline-editable)/assignee/follow-up/created; filters status, type,
  stage, created_at (`DateFieldListFilter`); `date_hierarchy`; search
  name/phone/email/location; grouped fieldsets (Enquiry / Lead management /
  System); `raw_id_fields` assignee; bulk actions mark-contacted/closed.
- Public API untouched: `POST /api/v1/consultations/` schema, validation,
  honeypot, 5/hour throttle and minimal 201 receipt all preserved; internal
  fields are not in the serializer and cannot be set or read publicly.
- Tests: 5 new (internal fields unsettable via API + receipt stays
  minimal, field defaults/persistence, `updated_at` advances on save,
  admin changelist + change form render management fields). Suite now
  **17/17 OK**.
- Verified: `manage.py check` clean, `makemigrations --check` clean,
  `migrate` applied, `manage.py test` 17 OK on real Postgres.
- Docs updated: `docs/BACKEND-ARCHITECTURE-REPORT.md` (model, migrations,
  admin workflow, gaps table, sequence).

### Step 9 — existing backend discovery & architecture audit (uncommitted — awaiting review)

- Read-only investigation of `api/` (no code, schema, migration, dependency
  or config changes; no commit). Full report:
  `docs/BACKEND-ARCHITECTURE-REPORT.md`.
- Confirmed the backend is real and working: Django 5.2.20 + DRF 3.18.3 on
  PostgreSQL (user-local cluster :5433), all migrations applied,
  `manage.py check` clean, 12 tests passing, consultation endpoint live.
- Documented the traced submission flow (Next.js form →
  `POST /api/v1/consultations/` → serializer validation → honeypot →
  ScopedRateThrottle 5/hour → `ConsultationRequest` row → minimal 201
  receipt), full API inventory, model/migration/index review, security and
  production-readiness assessment.
- Key findings: no rewrite justified; gaps are evolutionary — lead fields
  (notes/follow-up/assignee), WhatsApp click logging (blueprint §6, absent),
  deploy hardening (secure cookies/HSTS/prod env), media-upload decision
  deferred. Redis/Celery/email/analytics explicitly not yet justified.
- Minor observations recorded in report §13 (stray `api/db.sqlite3`,
  missing `updated_at` on enquiries, gallery ordering undefined,
  `HealthResponse` type superset).

### Step 8 — website-wide QA & integration audit (uncommitted — awaiting review)

- Full audit of all 18 locale routes on the production build; see
  `docs/QA-REPORT.md` for the complete report. No P0/P1 issues.
- Fixes applied: `/projects` index h1 + metadata, canonical/hreflang/
  Open Graph/robots/sitemap (new `src/lib/seo.ts`, `app/robots.ts`,
  `app/sitemap.ts`, `metadataBase` in layout), localized 404 for
  unmatched locale paths (`app/[locale]/[...rest]/page.tsx` catch-all +
  new `notFound` message namespace replacing the wrong "Coming soon"
  copy and hardcoded "← Home").
- Verified: 0 broken images site-wide, 0 horizontal overflow at
  360–1440 across 9 pages, 0 console errors, all journeys pass,
  consultation form success (201)/failure/validation states re-verified,
  reduced-motion honoured, `aria-current` nav state correct.
- Deploy dependencies recorded in QA-REPORT §13: `NEXT_PUBLIC_SITE_URL`,
  production `CORS_ALLOWED_ORIGINS`, `DJANGO_DEBUG=false`.

### Contact page (uncommitted — awaiting review)

- `/[locale]/contact` is now a real page (was `PlaceholderPage`): five
  sections — `contact-hero` (portrait + intro), `contact-channels`
  (WhatsApp demo + phone `tel:` rows), `contact-location` (Darbhanga /
  across-India editorial block), `contact-enquiry` (charcoal band →
  /consultation), `contact-closing` (Consultation + Projects CTAs).
- No form, no new endpoint — per the agreed boundary the page is
  frontend-only. `siteConfig.contact` gained `phone`/`phoneDisplay`
  (+91 82391 46691 from the client personal-info PDF) rendered as a
  `tel:+918239146691` link. WhatsApp stays demo (aria-disabled badge,
  honest "being activated" note); no wa.me link; no email anywhere.
- `content/contact.ts` holds the hero image pick
  (`architectPortrait`); all copy under `contact.*` in
  `messages/{en,hi}.json` (Hinglish); `generateMetadata` added.
- Verification: lint/tsc/build clean (/en|hi/contact prerendered).
  Playwright on production build (:3100): both locales 200,
  `lang` en/hi-Latn, 1 image 0 broken, no horizontal overflow at
  360/375/393/768/1280/1440, 0 console errors/warnings, tel: link +
  consultation/projects CTAs resolve, locale switch preserves route,
  focus outline visible, 0 wa.me links, mobile menu untouched.
  Screenshots: `/tmp/kalaka-verify/contact-{en,hi}-{1280,375}.png`.

### Consultation page + enquiry endpoint (uncommitted — awaiting review)

- `/[locale]/consultation` is now a real page (was `PlaceholderPage`):
  five sections — `consultation-hero` (Aranya exterior),
  `consultation-enquiry` (server chrome + client form),
  `consultation-next` (three "what happens next" steps),
  `consultation-studio` (verified architect facts + portrait),
  `consultation-closing` (Services / Projects / WhatsApp-demo CTAs).
- `consultation-form.tsx` is the only client component: 8 fields
  (name*, phone*, project_type* required; email, location, area,
  stage, message optional), inline validation with `aria-invalid` +
  `aria-describedby`, submitting/success/error states, duplicate
  submit prevented (disabled + guard), honeypot `website` field.
- Backend: new `ConsultationRequest` model + migration
  (`content.0002_consultationrequest`) in `apps/content`; serializer
  validates name/phone regex/email/project_type/stage/locale;
  `POST /api/v1/consultations/` — AllowAny + `ScopedRateThrottle`
  scope `consultation` = 5/hour (`DEFAULT_THROTTLE_RATES`); returns
  minimal `{"status":"received"}` 201, never echoes PII; honeypot
  returns 201 without saving; admin registered (status workflow:
  new/contacted/closed). No phone numbers logged anywhere.
- Option values in `web/src/content/consultation.ts` mirror the
  Django TextChoices — keep in sync.
- Copy under `consultation.*` in `messages/{en,hi}.json` (Hinglish);
  `generateMetadata` added. No email/phone published; WhatsApp stays
  demo state; consultation stays "received" until studio confirms.
- Verification: api `check` clean, `test` 12/12 OK (6 new
  consultation tests), `migrate` applied to dev Postgres.
  Endpoint live-tested: 400 bad email, 201 valid persisted, 429 after
  5/hour. Web: lint/tsc/build clean (/en|hi/consultation prerendered).
  Playwright on production build (:3100) + real API (:8000): both
  locales 200, `lang` en/hi-Latn, 2 images 0 broken, no overflow at
  360/375/393/768/1280/1440, 0 console errors/warnings, required +
  email validation shown inline, real submission → success panel +
  row persisted in DB, forced-network-failure → error message, locale
  switch preserves route, focus outline visible, 0 wa.me links.
  Screenshots: `/tmp/kalaka-verify/consultation-{en,hi}-{1280,375}.png`.
- Test rows created during verification were deleted from the dev DB.

### Services page (uncommitted — awaiting review)

- `/[locale]/services` is now a real page (was `PlaceholderPage`): six
  editorial sections as server components under
  `web/src/components/services/` — `services-hero` (intro + Meera
  Mansion exterior), `services-flagship` (Turnkey Solutions as the
  strongest treatment — charcoal band, staggered site photography,
  WhatsApp-demo + Projects CTAs), `services-architecture` (exteriors +
  renders alongside real drawings), `services-interiors` (photos and
  interior visualisations, labelled by medium), `services-supporting`
  (3D Visualisation / Renovation / Consultancy as an editorial index
  with one labelled figure each), `services-closing` (Consultation /
  Contact / WhatsApp-demo CTAs).
- Content/layout picks centralised in `web/src/content/services.ts`;
  all copy under `services.*` in `messages/{en,hi}.json` (Hinglish).
  `generateMetadata` added (title "Services" — template appends site
  name). Nav's existing `/services` link now resolves to the real page.
- Hierarchy implemented per brief: Turnkey = flagship ("From concept
  to completion, under one roof" positioning), Architecture + Interior
  Design = primary disciplines (numbered 01/02), 3D Visualization +
  Renovation + Consultancy = supporting (03). No extra services added.
- Media: only existing `media.ts` manifest entries reused — no new
  assets. Site photographs carry "Site Photograph" chips; Mithila
  renders keep "Architectural/Interior Visualisation" chips; drawings
  render on white with "Drawing" chips. No render presented as built
  work; renovation figure is a labelled site photograph, not claimed
  renovation work.
- Copy stays within documented claims: no timelines, statistics,
  guarantees or invented capabilities. Turnkey points reuse the
  already-flagged capability wording (see CLIENT-DATA.md).
- Homepage, projects, studio, nav, footer, mobile menu untouched.
- Verification: `npm run lint` clean, `npx tsc --noEmit` clean,
  `npm run build` OK (/en/services + /hi/services prerendered).
  Playwright on production build (next start :3100): both locales 200;
  `lang` = en / hi-Latn; 15 images, 0 broken; no horizontal overflow
  at 360/375/393/768/1280/1440; 0 console errors/warnings; all five
  classification chips render; locale switcher preserves route
  (/en/services → /hi/services); Tab focus shows 2px charcoal
  outline; CTAs link to /consultation, /contact, /projects; 0 wa.me
  links (demo badges only). Screenshots:
  `/tmp/kalaka-verify/services-{en,hi}-{1280,375}.png`.

### Mobile nav overlay regression fix (uncommitted — awaiting review)

- Root cause: `backdrop-blur-md` on the sticky `<header>` makes it the
  containing block for `position:fixed` descendants, so the mobile menu's
  `fixed inset-0` dialog was trapped inside the ~64px header box
  (measured: dialog height 64px vs 812px viewport) — nav items and the
  WhatsApp CTA spilled over page content. Latent since the header blur
  was introduced; surfaced visually once /studio added tall serif type.
- Fix in `web/src/components/mobile-nav.tsx` only: the dialog is now
  rendered via `createPortal` to `document.body` (still `fixed inset-0
  z-50 bg-paper`, opaque). Added `min-h-0 overflow-y-auto` to the nav
  list for short viewports. No markup, styling, copy or behaviour
  changes otherwise — aria-modal/dialog semantics, aria-expanded,
  focus-in/focus-restore, Escape, scroll lock and auto-close on
  navigation all preserved (verified below).
- Verification on production build: dialog rect = full viewport at
  360/375/393/768 on /en/studio; same check passed on /en,
  /en/projects and all three project pages at 375; /hi/studio at 375
  (`lang="hi-Latn"`). No horizontal overflow, opaque paper background,
  0 console errors/warnings. Escape closes + restores focus to trigger
  + unlocks scroll; menu link navigates and auto-closes; locale
  switcher inside menu navigates /hi/studio → /en/studio and closes.
  `npm run lint`, `npx tsc --noEmit`, `npm run build` all clean.
  Screenshots: `/tmp/kalaka-verify/navfix-studio-375-{before,open}.png`,
  `navfix-home-375-open.png`.

### Studio page (uncommitted — awaiting review)

- `/[locale]/studio` is now a real page (was `PlaceholderPage`): six
  editorial sections as server components under
  `web/src/components/studio/` — `studio-hero` (intro), `studio-architect`
  (portrait + verified facts only), `studio-philosophy` (six themes +
  project drawings), `studio-process` (six-stage "From idea to space"
  sequence, alternating figures), `studio-execution` (charcoal band with
  one example per media classification + legend), `studio-closing`
  (Consultation / Contact / WhatsApp-demo CTAs).
- Content/layout picks centralised in `web/src/content/studio.ts`;
  all copy under `studio.*` in `messages/{en,hi}.json` (Hinglish).
  `generateMetadata` added (title "Studio" — template appends site name).
- Architect facts limited to client-supplied data: the personal-info
  PDF yields name, designation "Principal Architect", firm, phone and
  Ayachi Nagar, Darbhanga address. Email and phone are NOT published
  (no-email rule; WhatsApp demo state preserved). "Founder" retained
  from approved homepage copy; NIT Jaipur unchanged (still the only
  supplied education fact). Portrait `studio/anurag-aman.jpg` reused.
- Media: only existing `media.ts` manifest entries reused — no new
  assets; renders/drawings/site photos keep their classification chips.
- Homepage, projects index, project pages, nav, footer, mobile menu
  untouched (architect section's existing `/studio` link now resolves
  to the real page).
- Verification: `npm run lint` clean, `npx tsc --noEmit` clean,
  `npm run build` OK (/en/studio + /hi/studio prerendered). Playwright
  on production build: `/en/studio` + `/hi/studio` 200; `lang` = en /
  hi-Latn; 12 images, 0 broken; no horizontal overflow at
  360/375/393/768/1280/1440; 0 console errors/warnings on both locales;
  locale switcher preserves route (/hi/studio → /en/studio); Tab focus
  shows 2px charcoal outline; 0 wa.me links (demo badges only).
  Screenshots: `/tmp/kalaka-verify/studio-{en,hi}-{1280,393,375}.png`.

### Project detail pages (uncommitted — awaiting review)

- Three bilingual case-study routes live under
  `/[locale]/projects/[slug]`: `aranya-courtyard-house`,
  `meera-mansion`, `mithila-torana` (6 prerendered paths).
  `/projects` is now a real index; homepage Selected Work cards link
  to the detail pages (only that link changed on the homepage).
- `web/src/content/projects.ts` centralises per-project structure
  (hero, exterior/interior/site galleries, drawings); all copy lives in
  `messages/{en,hi}.json` under `projects.*`, sourced from the client
  PDFs (concept, features, materials, verified facts only).
- Components in `web/src/components/project/`: `project-hero`,
  `project-narrative`, `project-gallery` (asymmetric grids, reused for
  exterior/interior/site sections), `project-drawings` (PDF sheets
  rasterised to PNG + `DrawingLightbox` client component — native
  `<dialog>`, Esc/backdrop close, keyboard accessible),
  `project-closing` (prev/next project nav + consultation CTA),
  `project-index`.
- Media pipeline expanded: every supplied exterior/interior/site image
  is now optimised into `web/public/images/projects/<slug>/` with
  source-numbered filenames; PDF drawings rasterised under
  `drawings/`. `media.ts` rewritten as a compact manifest covering all
  ~55 assets; homepage keys were remapped to source indices (same
  images — homepage visuals unchanged, verified).
- Classification preserved: Mithila renders labelled
  Architectural/Interior Visualisation; site pics Site Photograph;
  drawings Drawing. Site section explicitly notes construction is
  ongoing. Aranya has no site photos — section omitted.
- Next 16 note: `[slug]` page exports `instant = false` (whole page is
  URL-data-dependent; no meaningful static shell).
- Verification: lint/tsc/build clean (build prerenders all 6 project
  routes). Playwright: all 3 EN + HI pages render, 0 broken images,
  classification chips on every image, lightbox opens/closes (Esc),
  prev/next nav works, `/projects` index links resolve, homepage
  unchanged (22 images, 0 broken, detail links live). No horizontal
  overflow at 360/375/768/1280/1440. Screenshots:
  `/tmp/kalaka-verify/proj-*.png`.

### Homepage redesign with original client projects (commit pending — see git log)

- Client supplied original project media under `assets/` for three
  projects: ARANYA COURTYARD HOUSE (Jhanjharpur, Madhubani — courtyard
  residence), MEERA MANSION, MITHILA TORANA. Per-project PDFs (project
  details, floor plans, elevations) extracted for facts but not
  published as web assets.
- All Wikimedia `web/public/images/tmp/` imagery removed. Optimised
  derivatives now live in `web/public/images/projects/{aranya-courtyard,
  meera-mansion,mithila-torana}/` (~1600–2048px JPG/PNG) plus
  `web/public/images/studio/anurag-aman.jpg` (client profile photo).
- `web/src/content/media.ts` rewritten as the central manifest: every
  entry carries `mediaKind` (photo/render/drawing), `altKey`, `source`,
  `credit`, `license` ("Client supplied — usage rights to confirm"),
  `aiGenerated`, and provenance. Temporary placeholders eliminated;
  classification chips ("Project Photograph", "Architectural
  Visualisation", "Interior Visualisation", "Site Photograph",
  "Drawing") render from `mediaKind`, not placeholder flags.
- Section redesign in `web/src/components/home/`:
  `hero` (Aranya exterior, full-bleed editorial), `selected-work`
  (three real projects, asymmetric varied grid, links to `/projects`),
  `interiors` (new — image-led interior vocabulary across the three
  projects), `design-execution` (new — charcoal section using genuine
  site photographs; explicitly does not claim renders were built as
  visualised), `philosophy` (now uses Aranya floor-plan drawing +
  Meera site photo), `architect` (real client portrait + NIT Jaipur
  only), `turnkey` (retained copy; site-photo treatment),
  `closing-cta` (unchanged behaviour).
- Verified render/photo/drawing classification: Mithila EXT/INT
  RENDERs labelled "Architectural/Interior Visualisation"; SITE PIC /
  SITE EXT / SITE INT labelled "Site Photograph"; PDF floor plans
  rasterised to PNG and labelled "Drawing". No render is presented as
  a built photograph.
- WhatsApp behaviour unchanged — still demo badge (no number configured).
- Verification: `npm run lint` clean, `npx tsc --noEmit` clean,
  `npm run build` OK (21 routes). Playwright at 360/375/768/1024/1440
  on `/en` + `/hi`: all client images load, 0 broken, 0 console errors,
  no horizontal overflow at any width, `lang="hi-Latn"` on `/hi`.
  Screenshots: `/tmp/kalaka-verify/v2-*.png`.
- `assets/` client originals (144 MB) left untracked — committing that
  volume of binaries is a client/repo-owner decision.

### Step 3 visual review fixes (commit `dc10438`)

- Visible disclosure: every `placeholder` media item now renders an
  overlay chip "TEMPORARY REFERENCE — NOT KALAKAAR WORK" (Hinglish on
  `/hi`) via `MediaFigure` and `ProcessReveal` — driven by the manifest
  flag, so real client media drops the chip automatically.
- Image reselection: hero replaced (IUCAA institutional photo → Mysore
  exposed-brick contemporary residence, closer to the client's design
  vocabulary); Selected Work rebuilt around residential imagery —
  removed museum courtyard, Adalaj stepwell monument and the Kandalama
  hotel (recognisable landmark/heritage). Retained: Kerala modern house,
  Kerala house project, Kerala village house, mountainside homes.
- `media.ts`: added `aiGenerated` flag to every entry (all `false`);
  manifest remains the single source for src/kind/source/licence/credit.
- Turnkey capability claims flagged for client confirmation in
  CLIENT-DATA.md (no stats or guarantees added).
- Verification: lint/tsc/build clean; Playwright at 360/375/768/1440 on
  `/en` + `/hi` — 10 disclosure chips with consistent wording per
  locale, 0 broken images, no horizontal overflow, no chip overflow at
  360px (10.4px), 0 console errors, locale-aware nav links intact, no
  wa.me links. Screenshots: `/tmp/kalaka-verify/fix-*.png`.

### Step 3 — Homepage implementation (commit `e625aa4`)

- All seven homepage sections built as server components under
  `web/src/components/home/`: `hero` (cinematic asymmetric opening, one
  dominant image, `preload` LCP image per Next 16), `selected-work`
  (4 clearly-badged SAMPLE entries, asymmetric varied-aspect grid),
  `philosophy` (idea→drawing→space annotations + plan/drawing figures),
  `services` (6 confirmed services as editorial index; Turnkey pulled
  out as charcoal feature panel), `architect` (sketch stands in for
  portrait; NIT Jaipur as supplied education only), `turnkey`
  (charcoal execution band, construction imagery, no invented stats),
  `closing-cta`.
- Central content layers: `src/content/media.ts` (every image's src,
  media_kind, licence, credit, provenance, placeholder flag — one-folder
  replacement) and `src/content/home.ts` (section ordering, service
  ids, `processRevealEnabled` flag).
- Imagery: 10 temporary files in `web/public/images/tmp/` sourced from
  Wikimedia Commons (CC BY / CC BY-SA / public domain) — full provenance
  in docs/CLIENT-DATA.md. None are Kalakaar work; visible "Sample" /
  "Temporary imagery" labels and alt text say so.
- Signature sketch→render→built: `ProcessReveal` component built
  (sticky scroll track + passive scroll driver, static fallback,
  reduced-motion safe) but DISABLED — no verified same-project triplet
  exists. Flip `processRevealEnabled` when client media arrives.
- i18n: all homepage strings in `messages/en.json` + `hi.json`
  (Hinglish, Roman script, `lang="hi-Latn"` preserved).
- `WhatsAppButton` gained optional `label` prop; still renders the
  aria-disabled demo badge while `NEXT_PUBLIC_WHATSAPP_NUMBER` is unset
  — no fake wa.me links.
- Motion: single orchestrated moment = hero entrance (CSS keyframes,
  `prefers-reduced-motion` disables it — verified animationName "none").
  No GSAP added (no scroll-driven need while ProcessReveal is off).
- Verification: `npm run lint` clean, `npx tsc --noEmit` clean,
  `npm run build` OK (21 routes). Playwright MCP on production build:
  `/en` + `/hi` 200; `lang` = en / hi-Latn; no horizontal overflow at
  360/375/768/1440; all 10 images load (0 broken after scroll); 0 console
  errors/warnings; 4 "Sample" badges render; mobile menu opens
  (aria-expanded + dialog); Tab focus shows 2px charcoal outline;
  reduced-motion emulation disables hero animation; no wa.me links.
  Screenshots: `/tmp/kalaka-verify/verify-{360,375,768,1440}-*.png`.

### Step 2 — Final interaction verification

Re-verified the shipped shell (no code changes required):

- `/en` and `/hi` render; `lang="en"` / `lang="hi-Latn"`.
- Language switching preserves route both directions via header switcher
  (`/en/services` → `/hi/services` → `/en/services`) and inside the mobile
  menu (`/en` → `/hi`, menu auto-closes on navigation).
- Mobile menu at 375px: opens as `aria-modal` dialog, `aria-expanded`
  toggles, focus moves into dialog, Escape closes and returns focus to the
  trigger, body scroll locked while open.
- All six nav links exercised from the mobile menu (Home, Projects,
  Studio, Services, Consultation, Contact) — every one navigates correctly.
- WhatsApp CTA is an `aria-disabled` demo badge ("Chat on WhatsApp ·
  Demo"); no `wa.me` link exists, so it cannot falsely imply a started
  conversation.
- Footer at 768px: 3-column grid (~250/179/179px), legible, no overflow —
  no layout change needed.
- No horizontal overflow at 360/768/1440; `:focus-visible` shows the
  2px charcoal outline; header compacts on scroll.
- Console: 0 errors, 0 warnings attributable to the app.
- `npm run lint`, `npx tsc --noEmit`, `npm run build` all pass.
- Screenshots: `/tmp/kalaka-verify/{mobile-menu-375,footer-768,footer-768-view}.png`.

### Step 2 — Design system and global shell (commit `b055042`)

- Tokens: brand palette + `accent-ink` (#8A4630, 5.6:1 on paper) added to
  `globals.css` `@theme`; terracotta/stone/olive documented as
  decorative-only for small text (WCAG). Focus-visible ring, selection
  colour, reduced-motion-safe smooth scroll (`data-scroll-behavior`).
- Typography: Cormorant Garamond (display) + Manrope (UI) + Noto Sans
  Devanagari via `next/font`; `font-display`/`font-sans` theme fonts.
- i18n: all nav/header/footer/button/WhatsApp/a11y strings moved to
  `messages/en.json` + `hi.json`; new keys for Services and Consultation;
  Hinglish stays Roman script, `lang="hi-Latn"` preserved.
- Header: client component, sticky, compacts 64→56px after 24px scroll
  (height transition, no layout shift); 6 nav items; active-link accent
  rule; locale switcher now visible at all widths; WhatsApp CTA hidden on
  mobile (present in overlay instead).
- MobileNav: full-screen dialog overlay at <1024px — Escape closes,
  focus moves to close button on open and back to trigger on close,
  body scroll locked, `aria-expanded`/`aria-controls`/`aria-modal`,
  numbered display links, locale switcher + WhatsApp CTA inside.
  Remounted per route (`key={pathname}`) so links close it.
- Footer: charcoal editorial band — wordmark, tagline, Explore nav,
  Visit block (Darbhanga, Bihar · serving across India), WhatsApp CTA,
  copyright with dynamic year via `io()`+Suspense, Devanagari name.
  No email, no Instagram (unverified), no invented address/services.
- New routes `/services`, `/consultation` (placeholder pages) for nav
  consistency.
- Components: `ui/container`, `ui/button` (+`button-classes`),
  `ui/section-heading`, `wordmark` (single replaceable wordmark),
  `whatsapp-button` (config-driven; demo badge state when
  `NEXT_PUBLIC_WHATSAPP_NUMBER` unset — no fake wa.me link).
- No new dependencies (GSAP deferred — CSS covers shell interactions).
- Verification: `tsc --noEmit` clean, `eslint` clean, `next build` OK
  (21 routes). Browser-verified at 360/768/1440 on `/en`+`/hi`: no
  horizontal overflow, locale switch preserves route, menu opens/closes
  with correct aria + focus return, scroll-compact header works,
  `:focus-visible` 2px charcoal outline confirmed, 0 console errors.

### PostgreSQL local configuration fix (commit `d94564d`)

- Diagnosed: system cluster (PG 18, :5432) online but inaccessible — peer
  auth for `sumit` fails (no such role), no `.pgpass`, sudo needs password.
- Created user-local PG 18.7 cluster at `~/pgdata-kalaka` (port 5433,
  socket in /tmp), role `kalakaar` + db `kalakaar`, `CREATEDB` granted for
  the test database. No existing database touched or dropped.
- `api/.env` created (gitignored, chmod 600) with real `DATABASE_URL`;
  `api/.env.example` updated with correct format/port notes.
- README gained reproducible setup for both system-cluster and user-local
  paths; PROGRESS updated with real verification output.
- Verified: `check`, `test` (6 OK), `migrate --check`, `showmigrations`,
  live `/api/v1/health/` → `"database": "ok"`, `/api/v1/projects/` 200.

### Step 1 — Foundation (commit `875a613`)

- Inspected repo: Next.js 16.5.1 + Tailwind 4 scaffold in `web/`, Django 5.2.20
  project in `api/` (SQLite default, DRF/cors/environ already in requirements).
- Frontend:
  - `next-intl@4.17.2` installed; locales `en` + `hi` (Hinglish, Roman script,
    `lang="hi-Latn"`), `localePrefix: "always"`, default `en`.
  - Next 16 renamed middleware → `proxy.ts`; locale middleware lives in
    `web/src/proxy.ts`.
  - Routes: `/[locale]`, `/[locale]/projects`, `/[locale]/studio`,
    `/[locale]/contact` — placeholder pages, no invented content.
  - App shell: `SiteHeader` (desktop nav + mobile menu + locale switcher),
    `SiteFooter`. Design tokens in `globals.css` (`@theme`).
  - Fonts via `next/font/google`: Cormorant Garamond, Manrope,
    Noto Sans Devanagari.
  - Central config `src/config/site.ts` (WhatsApp number env-driven, hidden
    when unset); typed API contract `src/types/api.ts`; fetch helper
    `src/lib/api.ts`.
  - `typecheck` script added (`tsc --noEmit`).
- Backend:
  - `config/settings.py` rewritten: `django-environ`, env-driven
    `DATABASE_URL` or `POSTGRES_*`; raises `ImproperlyConfigured` when no DB
    is configured (no silent SQLite); DRF settings; CORS restricted to
    `CORS_ALLOWED_ORIGINS` (default `http://localhost:3000`).
  - Apps: `apps.core` (`GET /api/v1/health/` with DB check),
    `apps.content` (`Project`, `MediaAsset` models per contract,
    read-only published-only `ProjectViewSet` at `/api/v1/projects/`).
  - Migrations committed under `apps/content/migrations/`.
  - Tests: 6 passing (health endpoint, published-only listing, contract
    shape, draft 404, AI-asset rule).
- Docs: `docs/BLUEPRINT.md`, `docs/CLIENT-DATA.md`, this file, `README.md`,
  `web/.env.example`, `api/.env.example`.

### Hydration warning diagnosis (2026-12-13)

- Reported `data-ube-extension="true"` on `<html>` in `LocaleLayout` is a
  browser-extension DOM injection, not app code: the attribute appears
  nowhere in `web/src`; SSR responses for `/en`, `/hi`, and `/hi-Deva`
  contain only the app's expected root attributes.
- Rechecked in a fresh integrated browser page: initial loads for all
  three locales and client navigation `/en` → `/en/projects` plus locale
  switches `/en` → `/hi` → `/hi-Deva` had matching `lang` and root
  attributes, with no hydration warnings or page errors. A Next dev
  warning about the homepage image preload appeared after navigating away
  quickly; it is unrelated to hydration.
- No `typeof window`, `Date.now()`, `Math.random()`, or locale-dependent
  date/number formatting occurs during render. Browser APIs are in effects
  or event handlers; reveal and scroll animation code runs after hydration.
- `npm run lint`, `npm run typecheck`, and `npm run build` all pass. No
  application code changes or `suppressHydrationWarning` were needed.
  Users with the extension may still see a development warning from its
  injected attribute.

## Technical decisions

- Next 16 `cacheComponents: true` kept; dynamic year in footer uses
  `await io()` inside `<Suspense>` (required by Cache Components prerender).
- `TIME_ZONE = "Asia/Kolkata"` assumed for the Indian studio — confirm.
- Project `id` is UUID (serialized as string, matching TS `id: string`).
- Public API uses `Project.objects` = published-only manager; `all_objects`
  retained for admin.
- AI-generated assets are barred from `media_kind=photo` at model level.

## Verification results (actual)

- `web`: `npm run lint` — clean. `npx tsc --noEmit` — clean.
  `npm run build` — success; `/en` and `/hi` prerendered (Partial Prerender).
- `api`: `manage.py check` — 0 issues. `manage.py test` — 6 tests OK
  (run with `DATABASE_URL=sqlite:///db.sqlite3`; test DB is in-memory sqlite).
- PostgreSQL: the system cluster (v18, port 5432) is running but has no
  accessible credentials (peer auth, no `.pgpass`, no passwordless sudo).
  A **user-local PostgreSQL 18.7 cluster** was therefore created at
  `~/pgdata-kalaka` on port **5433** (data outside the repo), with role
  `kalakaar` (CREATEDB for tests) and database `kalakaar`. `api/.env`
  (gitignored) holds the real `DATABASE_URL`; `api/.env.example` documents
  the format. Verified against real Postgres: `manage.py check` clean,
  `migrate` applied 19 migrations, `migrate --check` OK,
  `showmigrations` all `[X]`, `manage.py test` 6/6 OK, health endpoint
  reports `"database": "ok"`.
- Browser verification (Playwright MCP, dev servers on :3000/:8000):
  - `/` → 307 → `/en`; `/en` and `/hi` return 200, `<html lang>` is `en` /
    `hi-Latn` respectively.
  - `/hi` renders Hinglish copy; EN/हिं switcher navigates `/hi` → `/en`.
  - Viewports 360 / 768 / 1440px: no horizontal overflow; desktop nav at
    ≥768px, hamburger menu at <768px opens all four links.
  - Console: 0 errors, 0 warnings across `/en`, `/hi`, `/hi/projects`.
  - API: `GET /api/v1/projects/` → `{"count":0,...}`; `POST` → 403;
    `/admin/` → 302 login.

## Known issues

- System PostgreSQL cluster (port 5432) remains inaccessible without the
  postgres password; dev uses the user-local cluster on 5433 instead.
  If the system cluster is preferred later, create the role/db per README.
- `assets/` and `assets-raw/` are empty — awaiting client files.
- No seed data; `/projects` etc. are placeholders by design.

## Pending work

- ~~Create Postgres role + `kalakaar` database~~ done via user-local
  cluster on port 5433; optionally migrate to system cluster if credentials
  become available.
- Browser pass at 360/768/1440px for `/en` and `/hi` (console errors, nav).
- Later steps per BLUEPRINT §9: homepage sections, project detail, WhatsApp
  provider + click logging, consultation flow, media pipeline, GSAP pass.

### Premium light/dark theme (2026-12-13)

- Added light and dark theme options. The device colour-scheme is the initial
  default; explicit choices persist in `localStorage` and synchronize across
  tabs. A parser-time initializer applies saved choices before paint.
- Centralized semantic theme colors in `web/src/app/globals.css`. Light mode
  retains the warm paper palette; dark mode uses warm charcoal, aged-paper
  text and subdued terracotta. No dependency was added.
- Added accessible, translated theme controls to desktop navigation, mobile
  tabs and the mobile menu. Shared sections, cards, forms, buttons, drawings
  and navigation now use theme-aware tokens; natural image colors are preserved.
- Visual QA covered homepage, navigation, consultation form and a dark
  project-detail page, across light/dark/device preferences, direct and client
  navigation, all three locales, and 375/430/768/1024/1440/1920px viewports.
  No horizontal overflow was found in the route/viewport sweep. The dark
  project screenshot retained the render's natural colors and detail.
- Verification: `npm run lint`, `npm run typecheck`, `node --test
  tests/*.test.mjs` (20 passing), and `NEXT_BUILD_DIST_DIR=.next-theme-build
  npm run build` all pass from `web/`. Lint was rerun successfully after
  removing the temporary build output that ESLint initially picked up.

### Mobile utility and theme-switch refinement (2026-12-13)

- Added two compact lower-left mobile tabs for locale and theme selection.
  They open independent option panels, close on outside press or Escape, and
  keep keyboard focus usable. Panels use the existing locale routing and
  preserve the current path, query and hash.
- Desktop now uses a direct icon-only sun/moon toggle. Mobile theme choices
  are Light and Dark only; the `system` theme option has been removed.
- Explicit choices are stored in localStorage. The parser-time bootstrap
  applies the saved palette through CSSOM without
  mutating hydrated HTML; without a saved choice, CSS follows the device
  preference. No hydration suppression or continuously-following device
  listener is used, and static prerendering is preserved.
- Verification: `npm run lint`, `npm run typecheck`, all 23 web tests and
  `npm run build` pass.
- Production-browser checks covered device-based first visits in both modes,
  explicit preference persistence across a changed device preference and
  reload, desktop icon switching, and no System option. Mobile checks covered
  375/390/430px portrait, 844×390px landscape, and 768×1024px tablet; controls
  stayed fixed while scrolling, had no horizontal overflow, and remained
  available in the tablet navigation menu. At 1024×768px, desktop navigation
  and its theme toggle were visible while floating tabs were hidden.
- Verified exclusive panels, outside-click and Escape closure, restored focus,
  reduced-motion behavior, all three locale choices, and locale switches
  preserving query/hash. Inspected 390px consultation screenshots with the
  controls collapsed and the Light/Dark panel open.

### Mobile navigation + Devanagari typography (2026-12-13)

- Removed the numeric prefixes and duplicate language/theme selectors from
  the mobile menu; kept the primary links, separators and existing WhatsApp
  action. Desktop navigation and its selectors are unchanged.
- Moved the compact mobile controls to 72vh (68vh in short landscape) with a
  safe-area-aware bottom cap and a 16px gap. At 375/390/430px their collapsed
  bounds did not intersect consultation fields or buttons.
- Kept the self-hosted Noto Sans Devanagari `next/font` face; its 400/500/600/
  700 weights and Devanagari shaping loaded correctly. The visual break was
  inherited Latin tracking (`-1.2px` on a display heading and `3.36px` on an
  eyebrow) plus tight heading line heights. Added a `hi-Deva`-only reset for
  letter/word spacing and 1.65 body / 1.35 heading line-height. English and
  Latin Hindi retain Cormorant/Manrope styles.
- Browser QA captured the mobile menu, homepage, project index, Aranya and
  Mithila detail pages, studio, services, consultation form/validation and
  contact at 390px; also checked the homepage at 1440px and light/dark themes.
  A 63-case sweep of all nine Devanagari routes at 375, 390, 430, 768, 1024,
  1440 and 1920px found no horizontal overflow, missing headings or unloaded
  Devanagari fonts. At 375×667 the menu's six links scroll while the WhatsApp
  action remains visible; language and theme choices work through the
  floating controls.
- Verification: web lint, typecheck, 23 tests and isolated production build
  pass; API check and 40 tests pass. `verify-ui` was unavailable, so screenshots
  and interaction checks were performed directly in the browser.
- Remaining dev-console diagnostics: a React script-tag warning appears on
  client-side locale changes (the existing beforeInteractive theme script is
  in the dynamic locale layout), alongside Next image/preload advisories.
  Direct route loads and the tested UI remain functional; this task did not
  change the theme-script architecture.

### Warm Materialism dark theme (2026-12-14)

- Implemented the approved experimental "Warm Materialism — Architectural
  Editorial at Night" dark palette by replacing only the dark token values
  in `web/src/app/globals.css` (both the `data-theme="dark"` block and the
  `prefers-color-scheme` fallback). The light palette and every component
  are untouched, so light mode is unchanged by construction.
- Palette: warm brown-charcoal background `#302923`, secondary `#382F28`,
  elevated `#41372E`, deep charcoal inverse/footer `#211F1D`, ivory
  foreground `#EEE5D9`, secondary `#C5B8A9`, muted `#B0A291`, terracotta
  `#B97559` (hover `#C98568`), olive `#92947B`, border `#55483D`.
- Contrast-driven adjustments vs the approved draft: muted text lifted to
  `#B0A291` (approved `#A99B8C` measured 4.28:1 on elevated surfaces,
  below AA); primary action buttons now use terracotta with a deep ink
  foreground `#201A14` (4.72:1) instead of the light theme's charcoal
  button; `accent-ink` (error/active-nav text) set to `#D08F6F` for AA on
  secondary surfaces; `control-border` `#96826C` for 3:1 on inputs.
- One component fix: `studio-execution` legend divider changed from
  `border-paper/15` to `border-inverse-foreground/15` — identical colour in
  light mode, but visible on the dark inverse band.
- Verification: `npm run lint`, `npm run typecheck`, 23/23 web tests and
  `npm run build` pass. Browser-checked dark and light at 375/768/1440px
  on home, projects index, Aranya Courtyard House detail, studio and
  consultation, plus services/contact and `hi-Deva` home at 1440px dark.
  An in-page WCAG contrast audit found zero sub-threshold text elements
  on every dark page; pixel analysis confirmed the brown-charcoal tonal
  rhythm, deep charcoal footer/bands and no unthemed light surfaces.
  Theme toggle round-trips light↔dark, saved preferences apply before
  paint via the existing override mechanism, device-preference first
  visit works, and there is no horizontal overflow at 375px.
- Screenshots saved under `shots/` (`dark-*`/`light-*`, 375/768/1440).
- Remaining: final visual review by the client; `verify-ui` skill was
  unavailable so inspection used Playwright screenshots plus computed
  style/pixel analysis.

### Motion and interaction refinement (2026-12-14)

- Existing motion stack: CSS entrance/stagger classes in `globals.css`, one
  shared `RevealObserver` using `IntersectionObserver` (plus a
  `MutationObserver` for streamed/client-added content), and opt-in
  `data-reveal` targets. No GSAP, Framer Motion or other animation dependency
  was present; none was added.
- Added a reusable opt-in clipped reveal to `MediaFigure`. The observer watches
  the figure, while CSS clips its inner image wrapper; this keeps the target
  measurable by IntersectionObserver. Applied to the homepage hero and
  selected-work pairs, project-list images and detail-page focal galleries,
  Studio/architect imagery, and the Services, Consultation and Contact heroes.
  Related home images use a short 50ms stagger. Labels, captions, crops,
  aspect ratios and source assets are unchanged.
- Refined the homepage and shared editorial hero choreography: display
  headings use a short clip-mask entrance, supporting copy follows, and the
  two homepage actions have a brief stagger. Major `SectionHeading` titles
  and project-index titles receive a small upward scroll reveal. The sequence
  remains CSS-only and finishes within roughly one second.
- Added restrained interaction feedback: active and hovered navigation links
  share an underline transition without affecting sibling links; project-index
  images scale to 1.02 only on hover/focus-capable devices; project titles,
  arrows and buttons use existing semantic accent/action tokens. Button
  movement, image scaling and underline transitions are gated by
  `prefers-reduced-motion`.
- The existing observer still reveals once and unobserves. Missing observer
  APIs or constructor failures reveal all targets immediately (failures are
  logged). CSS motion states are disabled for reduced motion and when browser
  scripting is disabled. Reveal effects do not change layout dimensions,
  use no scroll handler, add no client bundle dependency, and do not animate
  image transforms during the reveal.
- No page composition, content, translations, locale routing, theme tokens or
  image classification was changed. No page-transition layer was added.
- Browser verification on the local site covered the homepage, projects index,
  Aranya detail, Studio, Services, Consultation and Contact; light/dark
  screenshots; a 390px mobile homepage; project image hover; keyboard focus;
  scroll-triggered image-group reveal; client navigation; `en` → `hi` →
  `hi-Deva` locale switching with the case-study slug retained; and browser
  Back. No horizontal overflow was found at the checked mobile/desktop sizes.
  Reduced-motion emulation confirmed no heading animation, no image clip and
  immediate reveals. A mid-transition browser check confirmed the image clip
  progresses to its fully revealed state.
- Verification: web lint and typecheck pass; all 23 web tests pass; the
  production build succeeds and generates all 46 static/partial-prerendered
  pages. API `manage.py check` is clean and all 48 API tests pass. The build
  ran in a separate hard-linked validation copy so it would not replace the
  active local preview's `.next` directory. No commit was created.
- Limitations: a JavaScript-disabled browser context was not available for
  direct testing; the existing `scripting` media-query guard keeps hidden
  states off when scripting is disabled. The local development browser still
  reports the previously documented theme-script hydration warning and
  occasional Next Image preload advisories; these were not introduced or
  changed by this motion pass. `verify-ui` was not available, so verification
  used the shared browser and Playwright tools directly.

### Mobile image delivery and Contact portrait (2026-12-14)

- Audited the complete media manifest against `web/public/images/`: of 62
  unique image URLs, 17 resolved exactly, two floor plans existed at the
  project directory root but were referenced under a nonexistent `drawings/`
  directory, and 43 derivatives were absent. The current `assets/` working
  tree contained only `.gitkeep`; the approved originals were read from
  repository history and used read-only to regenerate those 43 derivatives.
  Photo/render derivatives were generated as JPEGs at max 2048px and quality
  82; missing PDF sheets were rasterised to PNG at 200 DPI. No originals were
  changed or restored to the working tree.
- Root cause was the expanded manifest no longer matching the published
  derivative set, plus the two incorrect floor-plan paths—not a global
  optimizer or mobile-only failure. Before repair, Chrome at 360px on
  Services selected the `aranya-courtyard/interior-05.jpg` 384px candidate,
  which returned 404 from both its direct URL and `/_next/image`.
- Updated the two floor-plan manifest URLs to their exact existing paths.
  Every one of the 62 manifest URLs now exists and serves image data. The
  existing Next Image optimizer/configuration remains enabled.
- Production CSS inspection showed the `MediaFigure` image's computed
  `object-fit` was `fill` despite its `object-cover` utility class. Set
  `objectFit: "cover"` explicitly in its inline style. The Contact portrait
  now uses a 4:5 mobile frame, retains the existing 16:10 small/tablet and
  5:4 desktop frames, and uses `object-position: center 35%`. A 390px
  production screenshot confirmed the face and upper body remain visible
  without distortion.
- Fresh production browser checks covered Home, Projects index, Services and
  Contact at 360, 390, 768 and 1440px (16 route/viewport combinations; 164
  image observations), plus all three project case studies at those same
  widths (12 more combinations; 256 image observations). All loaded with
  positive natural dimensions, all lazy images revealed after scrolling,
  and there were no image 4xx/5xx responses, failed requests, console errors
  or horizontal overflow. All 62 direct source URLs and 124 384px/640px
  optimizer candidates returned valid image data.
- Verification: `npm run lint`, `npm run typecheck`, and a clean-cache
  production `npm run build` all pass. Browser checks ran against that fresh
  production build in an isolated copy, leaving the existing preview build
  untouched. Django `manage.py check` is clean and all 48 API tests pass;
  no backend code was changed.
- Limitation: the pre-existing `next start` process on port 3000 was started
  before these new public files and continued to return stale 404s; it was
  left running. Restart it to refresh its public-asset map. No Cloudflare
  tunnel hostname was supplied, so the tunnel itself could not be verified.
- No referenced image assets remain missing. The approved originals are still
  absent from the current `assets/` working tree; future replacements require
  the client archive.

### Homepage redesign — Milestone 1: image-led hero (2026-12-18)

- Rebuilt only the homepage hero (`web/src/components/home/hero.tsx`) per the
  approved plan. The split 5/7 composition is replaced by an editorial,
  image-led layout: small-caps eyebrow, an oversized Cormorant headline
  ("Spaces, Thought Differently." at `clamp(3rem,10vw,6.75rem)`), then a
  5/7 grid pairing the supporting copy + CTAs (left) with a large
  architectural photograph (right, `aspect-[2/1]` deliberate crop of the
  16:9 source — same crop family previously used for this image).
- Mobile-first: single column stacks eyebrow → headline → copy/CTAs →
  image. The photo runs edge-to-edge via negative margins matching the
  shared `Container` padding (`-mx-[clamp(1.5rem,4vw,5rem)]`, reset at
  `lg`); the frame auto-sizes into the margins (no `w-full`, which left a
  right-side gap — caught and fixed during browser verification).
  `aspect-[16/10]` below `lg` keeps the crop mild (~10% side crop).
- Imagery unchanged: `media.hero` (Aranya Courtyard House exterior-02,
  `projectPhoto` chip retained), `MediaFigure` with `priority`/`preload`,
  `imageReveal` clip reveal and `.enter*` text stagger — the page's single
  orchestrated motion moment. No transforms on reveal ancestors; no new
  dependencies; tokens only.
- CTAs: "Explore Our Work" → `/projects`, "Start a Project" →
  `/consultation` (existing enquiry flow). `home.hero.*` copy updated in
  `en.json`, `hi.json` (Hinglish `hi-Latn`) and `hi-Deva.json` (Devanagari)
  with key parity — 23/23 web tests pass including the i18n parity suite.
- Verified on a fresh production build (`next start -p 4789`): lint,
  typecheck and build clean; no horizontal overflow at 390px (mobile,
  edge-to-edge image confirmed x=0 w=viewport) or 1440px; `/hi` and
  `/hi-Deva` render translated hero copy in the correct scripts; with
  `prefers-reduced-motion: reduce` all hero content is fully visible
  (opacity 1, no clip-path). Console clean apart from the documented
  Next/Image srcset over-fetch advisory (pre-existing Chrome quirk, also
  present on other pages).
- Scope: hero only. `SelectedWork`, `Interiors`, `DesignExecution`,
  `Philosophy`, `Services`, `Architect`, `Turnkey`, `ProcessReveal` and
  `ClosingCta` are unchanged pending later milestones.
- Note: stale `next start`/`next dev` processes already occupy ports
  3000/3100/3101/3210 serving older builds; verification used port 4789.

### Hero refinement — copy polish and mobile utility controls (2026-12-18)

- Targeted follow-up to Milestone 1; hero composition, CTAs, imagery and
  component structure unchanged.
- `home.hero.subheading` rewritten in all three locales to a concise,
  customer-focused welcome covering new homes, renovations and commercial
  spaces (en: "Welcome to Kalakaar Design Studios. We are an architecture
  and interior design studio for new homes, renovations and commercial
  spaces."; hi: Hinglish equivalent; hi-Deva: Devanagari equivalent).
  Headline "Spaces, Thought Differently." already in place from Milestone 1.
- `media.hero` classification confirmed correct and left unchanged:
  `mediaKind: "photo"`, `visualClass: "projectPhoto"`, source
  `ARANYA COURTYARD_EXTERIOR 2.jpeg` — a client-supplied photograph, so the
  "Project Photograph" chip is accurate.
- Mobile utility controls (`globals.css` `.mobile-utility-controls`):
  repositioned from mid-viewport (~72vh, where they overlaid the new
  edge-to-edge hero photo) to `top: 4.5rem`, anchored in the 24px left
  gutter directly below the sticky header. Removed the `translateY(-50%)`
  centering and the two vertical-repositioning media queries (landscape
  variants now inherit the same top anchor; the 768–1023px short-landscape
  `display:flex` exception is preserved). Component logic, IDs, aria
  attributes and panel behaviour untouched.
- Verified on production build (`next start -p 4789`): at 390px the rail
  sits at x=0 y=72–176, fully inside the left gutter — horizontally
  adjacent to but not overlapping hero text (x≥24) or imagery (y≥509);
  language panel opens with all three locales; no horizontal overflow.
  At 1440px the rail is hidden as before. With `prefers-reduced-motion:
  reduce` all hero content renders fully visible at both widths.
  Lint, typecheck, build and all 23 web tests pass.

### Homepage redesign — Milestone 2: SelectedWork editorial showcase (2026-12-18)

- Rebuilt only `web/src/components/home/selected-work.tsx`. The repeated
  meta-column + image-pair rows are replaced by an editorial showcase:
  each of the three projects is a single large `<Link>` (accessible name
  "View project: {name}") containing a wide lead image with a smaller
  offset accent image, beside a quiet meta column (index, name,
  location · status, one-line description, view-project affordance).
- Desktop (lg): asymmetric 12-column rows alternating meta side —
  Aranya meta-left/images-right, Meera meta-right/images-left (secondary
  image order-swapped to the left), Mithila meta-left with a narrower
  image block; meta vertically centred against the image group.
  Secondary accent images carry per-project vertical offsets
  (`lg:mt-8/16/20`) for staggered rhythm.
- Mobile (<sm): clean vertical sequence — lead image (natural 16:9,
  full content width) then meta; secondary accent images are
  `hidden sm:block` so phones get one strong image per project without
  tiny crops or excess height. No horizontal overflow at 390px
  (scrollWidth = clientWidth = 375).
- Imagery: all six images reuse the media manifest — Aranya/Meera
  photographs (`projectPhoto` chips) and Mithila Torana architectural
  visualisations (`archViz` chips verified live). `fit="natural"` keeps
  source proportions (no crops); `imageReveal` clip reveals staggered
  1–2 plus `hoverScale` feedback inside the `group` link — the section's
  motion stays within the existing CSS primitives and reduced-motion
  gates.
- Content integrity: names, locations, statuses and the new one-line
  descriptions reuse existing translations only — `home.work.items.*`
  plus `projects.{id}.description` (already translated in en, hi and
  hi-Deva). No new message keys were needed; no facts invented.
- Verified on production build (`next start -p 4789`): lint, typecheck,
  build and all 23 web tests pass (i18n parity intact). At 1920px the
  three rows measure ~460px each with correct side alternation and no
  overlap; at 390px each project is ~490–510px with one visible image;
  scroll-reveal fires once per figure; `/hi` renders Hinglish copy and
  links correctly; console clean.
- Scope: SelectedWork only — hero, other homepage sections, project
  pages, navigation and backend untouched.

### SelectedWork mobile consistency refinement (2026-12-18)

- Follow-up to Milestone 2. Mobile sequence verified uniform at 390px:
  lead image → number/name → location · status → description → view
  link for all three projects, with an identical 32px image-to-meta gap
  (the `gap-8` on the link grid). All desktop-only behaviour was already
  breakpoint-scoped (`sm:`/`lg:` order, offsets and column placement do
  not apply below 640px); the reported inconsistency was most likely the
  stale preview server on port 3000 serving the pre-Milestone-2 build.
- Added `scroll-mt-24` to the `#work-heading` target so section
  navigation clears the 64px sticky header.
- Aranya secondary image changed from `aranyaExt1` to `aranyaInt2`
  (interior photograph): pixel-diff check showed exterior-03 is a
  near-duplicate of exterior-02 (RMSE 0.5) and exterior-01/02 are
  similar facade views (RMSE 55); an interior gives the pair genuine
  contrast while staying a verified `projectPhoto` asset. No new imagery.
- Verified on production build (`next start -p 4789`): at 390px all
  three articles measure ~491–513px with image-first ordering and
  consistent spacing, no horizontal overflow; at 1440px the asymmetric
  alternating layout is unchanged (meta x=58/x=957, images opposite,
  secondary accents visible). Element screenshots saved to `shots/`
  (work-section-1440.png, work-section-390.png — untracked). Lint,
  typecheck, build and all 23 web tests pass.

### Visual review captures — homepage light/dark (2026-12-18)

- Review-only task; no application code changed. Production build
  (`next build` + `next start -p 3100`) screenshotted with Playwright at
  390px and 1440px, full page, both themes.
- Theme mechanics confirmed: `kalakaar-theme` localStorage wins;
  otherwise `prefers-color-scheme` decides (globals.css dark media
  query). Earlier dark-everywhere screenshots came from a dark OS/UA
  colour scheme with no saved preference — not a palette bug.
- Captures in `shots/`: review-light-390.png, review-dark-390.png,
  review-light-1440.png, review-dark-1440.png, review-menu-390.png,
  review-controls-390.png.
- Findings reported to user: mobile utility tabs are fixed edge
  controls that overlay full-bleed imagery while scrolling; the mobile
  menu contains no tagline (hero h1 is "Spaces, Thought Differently."
  in en, but hi.json hero heading still reads "Different thinking,
  different spaces." and site/footer tagline is "Spaces shaped by
  imagination." — three different strings in use).

### Mobile nav integration, tagline consolidation, light-first theme, commercial panel (2026-12-18)

- Removed the floating `MobileUtilityControls` edge tabs entirely:
  component deleted, render removed from `[locale]/layout.tsx`, and the
  `.mobile-utility-controls` / `.mobile-utility-panel` CSS plus its
  keyframes removed from `globals.css`. Language and theme selection now
  live inside the mobile nav drawer.
- `mobile-nav.tsx` drawer rebuilt: header (wordmark + close, 24px
  gutter) → tagline descriptor (`site.tagline`) → primary nav →
  LANGUAGE group (`LocaleSwitcher` panel variant, route/query/hash
  preserved, drawer closes on select) → APPEARANCE group (Light/Dark via
  existing `useTheme`, `aria-pressed`, active = `bg-action`) → pinned
  WhatsApp CTA. Middle region scrolls (`overflow-y-auto`); CTA stays
  pinned. Verified at 390×844 (no scroll needed), 375×667 and 844×390
  (scrolls, CTA visible at bottom).
- Tagline consolidated to "Spaces, Thought Differently." (en),
  "Alag soch, alag spaces." (hi), "अलग सोच, अलग जगहें।" (hi-Deva)
  across `site.tagline`, `footer.tagline` and `home.hero.heading`.
  Added `theme.appearanceLabel` to all three message files for the
  drawer APPEARANCE label.
- Theme default is now light for first-time visitors: removed the
  `prefers-color-scheme: dark` fallback block from `globals.css`, set
  `:root color-scheme: light`, and `theme-provider`/`theme-switcher`
  fall back to `"light"` instead of the OS preference. Saved
  `kalakaar-theme` still wins both ways; no new storage key, no
  hydration mismatch (init script unchanged — it only applies a saved
  theme before paint).
- Commercial pathway: grid-line/blueprint panel replaced with a
  typographic editorial panel (olive-tinted field, thin border, large
  `03`, heading, description, CTA) containing the row's full content —
  no grid lines, diagrams or pseudo-imagery.
- Files changed: `src/components/mobile-nav.tsx`,
  `src/components/mobile-utility-controls.tsx` (deleted),
  `src/components/theme-provider.tsx`, `src/components/theme-switcher.tsx`,
  `src/components/home/needs.tsx`, `src/app/[locale]/layout.tsx`,
  `src/app/globals.css`, `src/messages/{en,hi,hi-Deva}.json`.
- Verified: `npm run lint`, `npm run typecheck`, `node --test
  tests/*.test.mjs` (23 pass), `npm run build` — all clean. Production
  screenshots via `next start -p 3200` in `shots/review2-*.png`.
  Browser-verified: Escape closes + focus returns to hamburger, locale
  switch /en→/hi preserves route and closes drawer, theme Light/Dark
  applies instantly and persists, empty-storage + dark OS emulation
  renders light, saved dark renders dark, no console errors, no
  horizontal overflow, reduced-motion OK.

### Homepage hero headline + first-load entrance (2026-12-18)

- Hero heading replaced with the customer-centred question and new
  supporting copy in all three locales. `site.tagline`/`footer.tagline`
  keep "Spaces, Thought Differently." — the hero question is page copy,
  not the brand line.
- Headline now Space Grotesk 600, `clamp(2.9rem,7.2vw,6.5rem)` (~104px
  at 1440, ~46px at 390/360), line-height 0.98, explicit `<br></br>`
  breaks via next-intl `t.rich` (self-closing `<br/>` is NOT parsed by
  use-intl — it renders escaped and caused a 95px overflow; fixed).
- Entrance is CSS-only (`.home-enter-*` in globals.css, scoped to the
  homepage — the shared `.enter` system used by other page heroes is
  unchanged): meta 0ms/300ms, headline 100ms/450ms +18px, subcopy
  500ms/350ms +10px, CTAs grouped 600ms/350ms +8px, hero photo keeps
  the existing clipped reveal held to 650ms/450ms, `.home-rest` wraps
  sections 2+ in a single 750ms/450ms +8px fade. Verified by sampling
  computed opacity/transform/clip-path every ~60ms from navigation
  commit: headline leads, rest follows, all settle by ~1.3s.
- Reduced-motion: `animation-name: none`, opacity 1 — verified.
- Verified on production build (`next start -p 3200`): lint, typecheck,
  23/23 tests, build all clean. No horizontal overflow at 360/390/1440.
  CTA → /en/consultation works. Under 6× CPU + ~200KB/s throttle the
  h1 is in the DOM at commit (SSR) and visible ~1.1s — no JS gate, no
  blank page. Locales render translated headlines with correct breaks.
- Screenshots in `shots/hero2-*.png` (home + hero viewport, 390/1440,
  light/dark).

### Choreographed homepage entrance sequence (2026-12-18)

- Replaced the previous loose hero timing with one 9-stage sequence,
  measured from first paint: H1 0ms/550ms → eyebrow+scope 250/400 →
  wordmark 500/450 → desktop nav 700/450 → header controls (theme,
  locale, WhatsApp, mobile hamburger) 850/400 → subcopy 900/450 → CTAs
  1100/450 → hero photo 1250/600 → remaining sections (.home-rest)
  1500/500. All opacity + ≤12px translateY (clip-path for the photo),
  ease-editorial, CSS-only inside prefers-reduced-motion:no-preference.
- Header entrance is route-scoped: `SiteHeader` applies
  `.home-enter-brand/-nav/-controls` only when `usePathname() === "/"`,
  so other routes render the header immediately. Wordmark link made
  `inline-flex` so the transform applies.
- Hero photo moved off the JS IntersectionObserver reveal to a pure CSS
  `.home-enter-photo` animation (opacity + clip-path) — deterministic
  timing, no hydration dependency; `imageReveal` props removed from the
  two hero MediaFigures; `.home-hero-media` override CSS deleted.
- `.home-rest` delay/duration updated to 1500ms/500ms; old
  `.home-enter-title` (-18px) replaced by `.home-enter-h1` (12px).
- Verified on production build (`next start -p 3200`): computed-style
  sampling every 100ms at 1440 and 150ms at 390 shows each stage
  becoming visible in order and all complete by ~1.9s; sequence frames
  saved to `shots/seq-{0,300,600,900,1300,1900}ms.png`. No overflow at
  360/390/430/768/1440, /en/projects header unaffected, /hi renders
  translated headline in sequence, reduced-motion shows everything
  immediately (animation-name none, opacity 1), zero console messages.
- Lint, typecheck, 23/23 tests, build — all clean.

### Homepage entrance re-choreographed (2026-12-18, correction)

- Reordered into the approved 9-stage editorial sequence with ~350ms of
  breathing room between stages (~7s total): hero divider 0/500 → H1 +
  wordmark together 850/550 → eyebrow 1750/450 → scope 2550/450 →
  desktop nav + header controls (one stage) 3350/450 → subcopy
  4150/450 → CTAs 4950/450 → hero photo 5750/600 → .home-rest
  6650/500. All inside prefers-reduced-motion:no-preference, CSS-only.
- The hero meta row was split: eyebrow and scope are now separate
  .home-enter-eyebrow/.home-enter-scope elements, and the row's
  border-b was replaced by an explicit .home-enter-divider element
  (h-px bg-border, aria-hidden) so the rule can fade in alone first.
- H1 and header wordmark share .home-enter-identity (same delay/
  duration); nav and controls share the stage-5 timing. Header classes
  remain home-route-only.
- Verified on production build via Playwright run_code sampling every
  ~100-250ms from navigation commit at 1440 and 390: every stage
  becomes visible strictly in order, H1+wordmark before both
  descriptor lines, all complete ~7.3s. No overflow at 360/390/430/
  768/1440, /en/projects header unaffected, /hi translated headline
  sequences, reduced-motion renders all immediately (animation none),
  dark theme fine, zero console errors (one pre-existing image-preload
  warning). Lint/typecheck/23 tests/build clean.
- Frames: shots/seq3-{500,1000,...,7000}ms.png, seq3-reduced-motion.png,
  seq3-hi-loaded.png, seq3-dark-loaded.png.

### Homepage entrance shortened + manually configurable (2026-12-18)

- Sequence retimed to ~1.7s settle: divider 0/300 → H1+wordmark
  200/350 → eyebrow 400/300 → scope 550/300 → nav+controls 700/300 →
  copy 850/350 → CTAs 1000/300 → photo 1150/450 → .home-rest
  1300/400. Same DOM/classes as the previous choreography.
- All timing now lives in one documented `:root` block in
  globals.css (`--intro-line-*` … `--intro-rest-*`, delay + duration
  per stage); the .home-enter-* rules only map class → variable, so
  retiming needs CSS edits only, no React/TS changes.
- Verified on production build: computed animation-delay/duration for
  all 11 elements match the spec exactly at 1440 and 390; identical
  order confirmed by opacity sampling; reduced-motion shows all
  immediately; /en/projects header unaffected; hi-Deva dark fine;
  no overflow at 360; 0 console errors on fresh loads.
  Lint/typecheck/23 tests/build clean.

### Mobile-specific homepage entrance (2026-12-18)

- Root cause of "missing" mobile transition: no CSS override bug —
  the desktop-timed sequence did run on mobile (verified by opacity
  sampling), but its ~1.7s spread plus 8px travel made it subtle, and
  on slower devices first paint can lag style resolution so early
  stages finish before the first visible frame.
- Added a `--mobile-intro-*` variable set to the same :root config
  block in globals.css (line ~176) and a nested
  `@media (max-width: 767px)` inside the no-preference block that
  remaps every .home-enter-* stage to the mobile values and drops
  translateY to 6px. The hero photo swaps the desktop clip-path wipe
  for a plain opacity/translate fade on mobile (home-enter keyframes);
  .home-rest uses --home-rest-y (now var-driven, 6px mobile / 8px
  desktop). Desktop and 768px+ computed values verified unchanged.
- Mobile timing: divider 0/200 → identity 80/300 → descriptor
  180/250 → categories 260/250 → nav+controls 320/250 → copy 380/300
  → cta 480/250 → image 550/350 → rest 650/300; settles ~950ms.
- Verified: dense in-page opacity sampling at 390px shows strict
  stage order completing ~950ms; computed delay/duration match spec
  at 360/390/430; desktop 1440 and tablet 768 unchanged; dark theme,
  hi, hi-Deva, reduced-motion all pass; 6x CPU + 200KB/s throttle →
  first content ~880ms, all done ~1.9s, no blank page; no overflow.
  Lint/typecheck/23 tests/build clean.
- Frames: shots/mob-{0,150,300,500,750,1000,1200}ms.png,
  mob-dark-1200ms.png.

### Entrance retimed: exact durations, headline/logo split (2026-12-18)

- New fade durations applied to BOTH desktop and mobile: headline
  700ms, logo 500ms, descriptor/categories/navigation/copy/cta 300ms,
  image 400ms, rest 400ms. Short staggered delays (each stage starts
  after the previous has begun): desktop 0/200/400/550/700/850/1000/
  1150/1300ms; mobile 0/120/240/340/440/540/640/740/840ms.
- `.home-enter-identity` split into `.home-enter-headline` (H1) and
  `.home-enter-logo` (wordmark) so they can have different durations;
  hero.tsx and site-header.tsx class names updated.
- All timing remains in the single :root config block in globals.css
  (--intro-* desktop, --mobile-intro-* mobile); stage classes only map
  to variables.
- Verified on production build: computed animation-delay/duration for
  all stages match spec at 1440, 768, 390 and 360; sequence order
  preserved; reduced-motion immediate; /en/projects unaffected.
  Lint/typecheck/23 tests/build clean.

### Entrance durations retimed (2026-12-18)

- Durations only, delays unchanged: headline 400ms, logo 700ms,
  descriptor/categories/copy 1000ms (desktop + mobile vars). Navigation,
  CTA, image, rest, divider untouched. Verified computed values at
  1440 and 390 on production build; lint/typecheck/build clean.

### Entrance holds added (2026-12-18)

- Three hold variables added to the :root timing config; dependent
  stage delays are now calc()-derived so holds genuinely pause the
  sequence (measured from fade END): --intro-hold-after-headline
  1300ms (H1 fade end → logo start), --intro-hold-after-logo 800ms
  (logo fade end → descriptor start), --intro-hold-before-body 450ms
  (copy fade end → .home-rest). Mobile equivalents
  --mobile-intro-hold-* with same values and 100ms staggers.
- Verified computed delays on production build: desktop logo 1.7s,
  descriptor 3.2s, rest 5.1s; mobile logo 1.7s, descriptor 3.2s,
  rest 4.95s. Opacity sampling shows the visible pauses; frames in
  shots/hold-{0,1000,2000,3000,4000,5000,5500}ms.png. Reduced-motion
  and other routes unaffected. Lint/typecheck/build clean.

### Entrance holds added (2026-12-18)

- Three HOLD durations added to the :root timing config in globals.css:
  --intro-hold-headline 1300ms, --intro-hold-logo 800ms,
  --intro-hold-text 450ms (plus --mobile-intro-hold-* equivalents).
  Holds = pause after a stage's fade completes before the next gated
  stage starts. Gated delays are calc() chains, so editing a hold or
  duration re-times everything downstream automatically.
- Resolved desktop timeline: H1 0/400 → logo 1700/700 → text group
  3200-4100 (descriptor/categories/nav/copy/cta, 1000/300ms fades,
  150ms stagger) → photo 5100/400 → rest 5250/400 (settle ~5.6s).
  Mobile: same holds, 100ms stagger (image 4950, rest 5050).
- Verified: computed delays resolve the calc chains exactly at 1440
  and 390; dense opacity sampling shows the three holds as visible
  pauses; reduced-motion immediate; hi-Deva dark fine; no overflow.
  Lint/typecheck/build clean.
- Frames: shots/hold-{400,1800,2600,3400,4200,5000,5600}ms.png.

### Entrance timing corrected (2026-12-18)

- Holds reduced: --intro-hold-headline 1300→400ms, --intro-hold-logo
  800→300ms, --intro-hold-text 450→250ms (mobile mirrored). Text fades
  descriptor/categories/copy 1000→500ms (mobile mirrored).
- --intro-image-delay re-gated from copy completion to CTA completion
  + hold-text (calc chain); --intro-rest-delay now waits for the
  image fade to finish + 150ms desktop / 100ms mobile breathing room.
- Resolved desktop: H1 full 0.4s, logo 0.8→1.5s, text 1.8s, copy full
  2.75s, CTA full 2.7s, image 2.95→3.35s, body starts 3.5s — matches
  targets exactly. Mobile: image 2.75→3.15s, body 3.25s.
- Verified computed values at 1440/390 on production build;
  reduced-motion immediate; other routes unaffected.
  Lint/typecheck/build clean.

### Theme-aware favicon (2026-12-18)

- Replaced default favicon with the supplied PNGs via metadata.icons
  in [locale]/layout.tsx: /LightMode.png for prefers-color-scheme
  light, /DarkMode.png for dark (system scheme, independent of the
  site's saved theme). Deleted src/app/favicon.ico so no competing
  icon is registered. Title/OG metadata untouched.
- Verified: both links emit in HTML with correct media attributes,
  both assets return 200, lint/typecheck/build clean.

### Theme-aware navbar logo (2026-12-18)

- Header wordmark replaced with the supplied PNG lockups via two
  next/image elements (.theme-logo-light/.theme-logo-dark, h-8 w-auto,
  alt "Kalakaar Design Studios") inside the existing logo Link —
  entrance animation and layout untouched.
- Swap mechanism follows the established theme-icon pattern: new
  --theme-logo-light/dark-display vars added to :root, [data-theme
  light] and [data-theme dark] blocks in globals.css; the theme
  provider/init script copies them into the override stylesheet, so
  the logo tracks the SAVED site theme (not OS prefers-color-scheme)
  and switches instantly without reload.
- Scope: site-header only — mobile-nav drawer and footer still use
  the typographic Wordmark (footer uses `dark` variant).
- Verified live: light→LightMode.png, saved dark→DarkMode.png, theme
  toggle swaps without reload, mobile 390 correct, favicon links and
  title unchanged. Lint/typecheck/build clean.

### Navbar logo sizing fix (2026-12-18)

- PNG lockups are 1774×887 canvases with ~50% transparent padding
  (artwork ~1423×444, 3.2:1). Added object-view-box crop +
  object-fit:contain + aspect-ratio:3.21/1 to .theme-logo-light/
  .theme-logo-dark so displayed height = visible artwork height.
- Sizes: h-9 (36px) mobile, md:h-10 (40px) desktop, md:group-data-
  [scrolled]:h-9 when header shrinks to 56px. w-auto + aspect ratio
  preserved; theme swap mechanism unchanged; home-enter-logo intact.
- Verified: 128×40px @1440 top, 116×36px scrolled & @390, dark theme
  correct. Lint/typecheck/build clean.
- Shots: shots/logo-{desktop-top,desktop-scrolled,mobile,mobile-dark}.png

### Navbar logo enlarged (2026-12-18)

- site-header.tsx only: logo classes now h-11 (44px) mobile,
  md:h-12 (48px) desktop, md:group-data-[scrolled]:h-10 (40px
  scrolled). globals.css crop/aspect/theme rules untouched.
- Verified: 154×48 @1440, 128×40 scrolled, 141×44 @390, dark theme
  ok. Lint/typecheck/build clean.

### Dark-mode favicon swapped (2026-12-18)

- [locale]/layout.tsx icons.icon dark entry now points to
  /DarkModeFavicon.png (light stays /LightMode.png). Verified both
  link tags in HTML and asset 200. Caveat: DarkModeFavicon.png is
  JPEG-encoded data served as image/png — browsers generally sniff
  and render it, but the file may need re-export as real PNG.

### Favicon "not appearing" — root cause was stale server (2026-12-18)

- Investigation: HTML/config were already correct on production builds
  (:3000 dev, :3200 prod both emit the two media-keyed icon links; no
  app/icon.*, favicon.*, or manual link tags exist). Chromium decodes
  DarkModeFavicon.png fine despite JPEG-in-PNG.
- Actual cause: a stale `next start` server on :3100 (started before the
  favicon changes) kept the old build manifest in memory and served
  `/favicon.ico?...` — the old icon — regardless of reloads.
- Fix: restarted :3100 with `next start -p 3100`; it now emits the
  correct light/dark icon links. If Chrome still shows old icons, clear
  the per-site favicon cache (chrome://favicon or site data) — Chrome
  caches favicons aggressively.

### Single favicon for whole site (2026-12-18)

- [locale]/layout.tsx icons.icon simplified to one unmediated entry:
  /DarkModeFavicon.png (image/png). Light/dark media-keyed pair removed.
- No app/icon.*, favicon.*, or manual link tags exist — nothing competes.
- Navbar logo still uses /LightMode.png + /DarkMode.png via theme vars
  (unchanged, not favicons). Title, OG, theme switching untouched.
- Verified: single <link rel="icon"> on /en, /hi, /hi-Deva across
  :3000/:3100/:3200; asset 200 image/png. Lint/typecheck/build clean.

### System-scheme favicon pair restored (2026-12-18)

- [locale]/layout.tsx icons.icon back to two media-keyed entries:
  light -> /LightModeFavicon.png, dark -> /DarkModeFavicon.png
  (both real 321x310 PNGs, type image/png). Follows
  prefers-color-scheme, independent of site theme.
- Verified: both links in HTML on all locales/servers; both assets 200.
  Lint/typecheck/build clean; :3100/:3200 restarted on new build.

### Mithila Torana 3D assembly prototype (2026-12-19, uncommitted)

- No client 3D source exists; reconstructed parametric Blender scene at
  web/motion-work/mithila/ (build_mithila.py -> mithila_scene.blend).
- 72-frame @24fps assembly: elevation-sheet backdrop -> masses rise ->
  openings resolve -> roof/enclosure -> sheet fades -> dusk settle with
  lit windows (matches evening character of exterior-02).
- Deliverables: preview stills, anim frames, contact_sheet.jpg,
  mithila_assembly.mp4/.webm, hero stills at 1600x1000, README with
  assumptions + export plan (~1.2-1.7MB WebP sequence est.).
- Fidelity: massing/proportions estimated from floor-plan + renders;
  camera is generic 3/4, not pixel-matched to exterior-02. Reconstruction,
  not the client model. Visual QC limited — stills/video need human review.
- Nothing placed in web/public; homepage untouched; not committed.

### Mithila assembly v2 revision (2026-12-19, uncommitted)

- Evidence-based rebuild in web/motion-work/mithila/ (build_mithila_v2.py,
  mithila_scene_v2.blend, renders_v2/). v1 preserved in mithila-v1-backup/.
- Facade rebuilt from elevation.png: 5 tall arches GF + arched windows FF
  per long face, recessed frame/reveal/glow construction, lit arches at
  dusk, balconies, pergola, boundary piers, lawn/hedges/driveway.
- Dusk lighting arc matches exterior-02 mood (final mean 132 vs ref 143).
- Deliverables for review: preview_clay/mid/final, comparison_ext02.jpg,
  comparison_3up.jpg, contact_sheet_v2.jpg + sheet frames.
- Stopped before full 72f render per preview-first workflow.

### Mithila assembly v2.1 facade revision (2026-12-19, uncommitted)

- build_mithila_v2_1.py + mithila_scene_v2_1.blend + renders_v2_1/.
- Fixed inside-out N/S arch panels (arch_panel rebuilt in XZ plane),
  removed mullion crosses + plaster placeholder frames, layered
  surround/glass/sill openings, bay tightened w/ string courses,
  dual cameras (CamA courtyard facade eval, Cam hero), settle-in
  choreography, better trees.
- Previews + comparisons + contact sheet delivered; awaiting visual
  review before full 72f render.

### Scroll-driven cinematic background (2026-12-19, uncommitted)

- New client island `web/src/components/scroll-background.tsx`, mounted
  once in `src/app/[locale]/layout.tsx` (applies to all pages).
- Fixed `-z-10` layer, `pointer-events-none`, `aria-hidden`; poster
  `<picture>` + scroll-synced `<video>` (paused, muted, playsInline,
  preload=metadata) + theme-aware `bg-background/60` scrim.
- Sources: `/sunlight_casting.mp4` (>=768px) / `/Vertical_video.mp4`
  (mobile), chosen via matchMedia; only the relevant file is fetched.
  Posters: `public/images/scroll-bg-{desktop,mobile}.jpg` (f@2.5s).
- Scroll progress maps to full ~5.04s duration; rAF-throttled, 0.05s
  seek deadband, seeks only at readyState>=1. Reduced-motion: no src is
  ever attached — poster only. No scroll hijacking, no new deps.
- Verified: lint/typecheck/build clean; scrollY↔currentTime linear both
  directions; single-video network requests; reduced-motion sends no
  mp4 request; 0 console errors. Screenshots in
  `web/motion-work/scroll-bg/`. Not committed.

### Dark glass material pass (2026-12-19, uncommitted)

- `globals.css` dark theme tokens converted from opaque hex to
  hierarchical translucent rgba (background 0.45 → inverse-surface
  0.82); light theme tokens untouched. New tokens: `--theme-media-chip`
  (replaces `bg-paper/85` on image kind labels — old alpha would have
  been diluted by the translucent paper token) and
  `--theme-backdrop-scrim` (scroll-bg overlay, was `bg-background/60`
  which would have weakened once the token turned translucent).
- `scroll-background.tsx` overlay now `bg-[var(--theme-backdrop-scrim)]`.
- `mobile-nav.tsx` overlay gained `backdrop-blur-md` (bg-paper is now
  translucent). Header already had `bg-navigation-background/90` +
  `backdrop-blur-md` → effective ~0.72 smoked glass.
- All section/card/form/footer surfaces are token-driven, so the whole
  site went glass automatically; images/video unchanged.
- Verified: lint/typecheck/build clean; computed bg alphas correct per
  section; light theme still fully opaque; 0 console errors.
  Screenshots in `web/motion-work/glass-pass/`. Not committed.

### Hero video repositioning (2026-12-19, uncommitted)

- `hero.tsx` only: media column `relative order-first lg:order-none
  lg:col-span-8 lg:-mt-44`; h1 gained `relative z-10`; grid mobile
  spacing `mt-10 gap-10` → `mt-8 gap-8` (lg values unchanged).
- Desktop 1440: video top 564→388, ~512/561px visible incl. building.
- Mobile 390: video reordered above copy/CTA, top 654→398, fully
  visible; primary CTA fully in view, secondary peeks at fold bottom.
- Positioning only — playback, assets, animation untouched. Lint,
  typecheck, build clean. Screenshots in `web/motion-work/hero-reposition/`.

### Hero video repositioning v2 (2026-12-19, uncommitted)

- Reverted `lg:-mt-44` overlap and h1 `relative z-10`; reclaimed space
  via spacing only: Container `pt-10/14/16` → `pt-8/12/10`, eyebrow
  row `pb-4`→`pb-2`, h1 `mt-8/10`→`mt-6/8`, grid `lg:mt-14` removed
  (mt-8 all breakpoints).
- Desktop 1440: h1 bottom 468, video top 500 — 32px clear gap, zero
  overlap, no z-index layering; ~400px of frame visible incl. upper
  building. Mobile 390: order-first kept, video 380–639 fully visible,
  primary CTA fully in view, secondary bottom ~29px below fold.
- hero.tsx only; lint/typecheck/build clean. Screenshots in
  web/motion-work/hero-reposition/*-v2.png.

### Hero video repositioning v3 (2026-12-19, uncommitted)

- hero.tsx: media column `lg:col-span-7 lg:col-start-6 lg:w-full
  lg:max-w-[730px] lg:justify-self-end lg:-mt-20
  min-[1330px]:-mt-28`; h1 gained lg-only size clamp
  `lg:text-[clamp(2.75rem,6.4vw,5.6rem)]` (mobile clamp untouched).
- 1440: video 730px wide, top 354, fully in viewport; headline right
  edges all left of video left edge — zero overlap possible.
- 1280: video fluid 658px, top 348, 21px clear of headline line 2.
- Mobile 390 unchanged (order-first, original type size, CTAs same).
- lint/typecheck/build clean. Screenshots *-v4.png in
  web/motion-work/hero-reposition/.

### Hero two-column restructure (2026-12-19, uncommitted)

- hero.tsx: h1 moved inside the hero grid as first child; media is
  second child placed `lg:col-start-2 lg:row-start-1 lg:row-span-2
  lg:self-center`; copy/CTA third at `lg:col-start-1 lg:row-start-2`.
  Grid is `lg:grid-cols-[minmax(0,7fr)_minmax(0,13fr)] lg:gap-12`.
- DOM order headline→video→copy preserves the mobile sequence with no
  order classes; all previous -mt/order hacks removed.
- 1440: video 820px wide, top 212, vertically centred beside headline
  (h1 top 155); 48px horizontal clearance, zero overlap possible.
  1280: video 725px, top 254, same clearance.
- Trade-off: headline now wraps in ~440px column (more lines, bottom
  ~594) — typography itself unchanged. Mobile verified ~unchanged.
- lint/typecheck/build clean. Screenshots *-v5.png.

### Hero headline tablet wrap fix (2026-12-19, uncommitted)

- hero.tsx only: added `lg:max-xl:` (1024–1279px) overrides —
  grid cols `8fr/12fr` (was 7fr/13fr) and headline
  `text-[clamp(2.5rem,5vw,4.8rem)]` (was 6.4vw clamp).
- 1024: all three headline segments single-line (was 2 lines each);
  1279: clean; 768/820 unchanged (single column, never wrapped).
- NOTE: identical wrapping still occurs at >=1280 (xl+) — left
  column ~390-440px vs headline needs ~450-500px. Left for desktop
  per scope; flagged for follow-up.
- lint/typecheck/build clean. Screenshots tablet-{1024,1279}-v6.png.

### hi-Deva display serif + needs image crop (2026-12-19, uncommitted)

- layout.tsx: added `Noto_Serif_Devanagari` (variable, devanagari+latin
  subsets, `preload:false`, `--font-serif-deva`) applied only for
  `hi-Deva`; added `latin` subset to `Noto_Sans_Devanagari` for embedded
  English/project names.
- globals.css `html[lang="hi-Deva"]`: `--font-display` now resolves to
  serif-deva → sans-deva → serif; `--font-sans` to sans-deva → manrope.
  Headings get `font-weight:500`, `letter-spacing:0`, `line-height:1.3`.
  Existing `*` resets (tracking/word-spacing normal, leading 1.65)
  unchanged. Colours untouched — hierarchy stays via existing tokens.
- needs.tsx: `NeedItem` gained `imageFit`/`imageFrame`/`imagePosition`;
  renovation row (`meeraSite9`, portrait 576×1025) now renders
  `fit="cover"` in `aspect-[4/3]` frame, `object-position: center`.
  Other rows keep `natural` sizing. Frame 410×307 @1440 (was ~410×730).
- Verified: lint, typecheck, build, 4/4 node test files clean; /en
  fonts unchanged (Space Grotesk 600, tracking intact, no Devanagari
  vars); /hi-Deva h1/h2 = Noto Serif Devanagari 500. Screenshots in
  shots/hi-Deva-{390,768,1024,1440}-{hero,needs}.png + en-1440-*.png.

### Light-mode backdrop + contrast + portrait crops (2026-12-19, uncommitted)

- globals.css `:root` (light): `--theme-backdrop-scrim` alpha 0.62→0.30;
  added `--theme-backdrop-wash` (subtle ivory vertical gradient) and
  `--theme-hero-scrim` (localized diagonal scrim behind hero text).
  `--theme-foreground-muted` #6b6860→#5f5c53 (was 4.28:1 on
  `--theme-background-secondary`, below AA; now ≥5.1:1 on all light
  surfaces). Dark block: wash/hero-scrim = `none`, scrim unchanged.
- scroll-background.tsx: added `.scroll-backdrop-wash` layer (inert in
  dark). hero.tsx: `hero-backdrop-scrim` class on hero section.
- Portrait site photos (aspect < 0.85) at natural size produced
  stretched rows; now cropped to `aspect-[4/3]` cover frames, matching
  the needs.tsx precedent: studio-process.tsx (meeraSite4, was
  633×1128), services-flagship.tsx (meeraSite8, was 353×628),
  services-supporting.tsx (meeraSite3, was 522×1161 → 522×392).
  Project galleries keep their existing width-constrained portrait
  treatment — intentional editorial plates, unchanged.
- QA sweep: all /en + /hi-Deva routes audited at 1440/1024/768/390,
  light+dark; no horizontal overflow anywhere (honeypot field excepted).
  404 page clean. Dark mode verified inert (wash/hero-scrim compute
  to none; muted stays #a8a095).
- lint/typecheck/build clean; api `manage.py check` clean (tests need
  Postgres :5433 — not running, unrelated to web changes).

### Needs renovation row grid fix (2026-12-19, uncommitted)

- needs.tsx: renovation `imageSpan` gained `lg:order-first`. Root cause:
  sparse grid auto-placement — text (`lg:col-start-7`) took row 1 cols
  7-12, then the image (`lg:col-start-1`) could not be placed before the
  cursor in the same row, so it dropped into an implicit second row
  (~358px below the copy at 1440, row height 778px). With order-first
  the image claims row 1 cols 1-4 first; both items share one 347px row
  (li height 460px, tops within ~5px). Mobile/tablet stacking unchanged
  (order-first is lg+ only; DOM order preserved). 4:3 crop and focal
  position untouched. Verified en+hi-Deva at 1440/1024, stacking at
  768/390. Screenshots before/after-hidezva-needs-renovation.png,
  after-en-needs-renovation-{1440,1024}.png.

### Site-wide typography/contrast pass (2026-12-19, uncommitted)

- globals.css `body`: inherited font-weight 400 → 500. The type scale
  otherwise runs medium/semibold (headings 500+, buttons/labels explicit);
  body/caption copy at 400 read thin at description sizes, especially in
  hi-Deva Noto Sans Devanagari. Explicit-weight elements unaffected.
  Applied globally — thin body text is the same defect in dark mode;
  dark colours/contrast unchanged.
- Live video-composited contrast probe (canvas sampling of actual video
  frames + scrim 0.30 + wash): worst measured text element ≈5.0:1 desktop,
  ≈5.2:1 mobile; only accent numeral "01" at 3.2:1 (large/decorative).
  Opaque-surface tokens unchanged from prior pass (muted #5f5c53 ≥5.1:1).
- Font audit: en = Space Grotesk display + Manrope body; hi-Deva =
  Noto Serif Devanagari 500 headings (lh 1.3, no tracking) + Noto Sans
  Devanagari body. All consistent; no changes needed to families,
  sizes, tracking, or Devanagari heading design.
- Screenshots (repo root): typo-light-{home,services,project-detail,
  consultation,studio-process}.png, typo-hi-{home,studio}.png,
  typo-dark-{home,home-mid}.png.
- lint/typecheck/build clean.

### Light-mode section scrims + accent-ink contrast (2026-12-19, uncommitted)

- globals.css `:root`: added `--theme-section-scrim` (warm chalk
  gradient, ~0.84 alpha) + `.section-backdrop-scrim` utility; applied
  to every section that carries text while staying transparent over
  the scroll video (home services/spaces/process-reveal, all studio/
  services/consultation/contact heroes+closings+transparent bodies,
  project hero/narrative/gallery-light, projects index sections,
  404). `.hero-backdrop-scrim` now layers hero-scrim over
  section-scrim. Dark: `--theme-section-scrim: none` — computed
  `none`/`none, none` verified live, dark unchanged.
- `--theme-accent-ink` #9c4f33 → #8f4529: form asterisks/errors and
  index numerals measured 3.97–4.3:1 on light surfaces; now ≥4.6:1.
- Video-composited contrast audit (canvas-sampled real frames +
  scrim/wash/section layers, WCAG ratios) across /en + /hi-Deva routes
  at 1440 and 390: all body/secondary/muted/caption/metadata text now
  ≥4.5:1. Remaining sub-4.5 items are decorative accent numerals
  ("01"–"06", "+") at ~3:1 — brand terracotta, intentional.
- lint/typecheck/build clean. Probe script was temporary
  (public/audit.js, deleted).

### Git ignore cleanup (2026-12-19)

- Added repository-wide ignores for `node_modules/` and tar archives
  (`*.tar`, `*.tar.*`, `*.tgz`); broadened the web-local dependency
  ignore to cover nested `node_modules` directories.
- Confirmed no dependency-tree or tar archive files are tracked.
  The untracked `web/motion-work/blender.tar.xz` (299 MB) is now ignored;
  package manifests and lockfiles remain eligible for version control.

### Asset replacement — study pair, portrait, dark logo (2026-12-19, uncommitted)

- Supplied `assets/` files integrated; originals untouched.
- **Selected Work study:** DesignStudy generalized — props renamed
  `drawing/render` → `base/reveal`; chips now derive from each image's
  `visualClass` and sit on the visible side of the wipe (base chip
  right, reveal chip left). Mithila entry now pairs
  `study-render.jpg` (= assets/CL.jpeg, matches exterior-03 render,
  archViz chip) as the wipe-revealed left image with
  `study-site-photo.jpg` (= assets/CR.jpeg, Mithila site photo,
  sitePhoto chip) as the base right image. Alt text reuses existing
  accurate keys (mithilaExt3 / mithilaSiteExt1); `study.compare`
  aria-label updated in en/hi/hi-Deva. Drag, keyboard, scroll-scrub
  and reduced-motion paths unchanged.
- **Portrait:** `media.architectPortrait` now serves KDP
  (`/images/studio/anurag-aman.jpg` overwritten with assets/KDP.jpeg,
  900×1600, aspect override 0.812→0.5625, source field updated).
  Reaches studio-architect, contact-hero (natural fit — full image)
  and consultation-studio. The two aspect-[4/5] cover crops got
  `objectPosition="center 25%"` to keep the head/shoulders in frame.
- **Dark logo:** new `/KICON-dark.png` — assets/KICON.jpeg cropped to
  the artwork band (1360×660) with black background converted to
  alpha. site-header dark lockup now uses it; `.theme-logo-dark` got
  its own `aspect-ratio: 2.06/1` + `object-fit: contain` (split from
  the shared LightMode view-box crop). Light logo, favicons, mobile
  drawer Wordmark and footer unchanged.
- Verified on prod build (:3210): eslint, tsc, next build, 4/4 node
  tests clean; 0 console errors. Study images load (CL left/reveal,
  CR right/base), drag 0.5→0.75 and End→1.0 work, chips/aria correct
  in en/hi/hi-Deva, no horizontal overflow at 1440/390, dark theme
  swaps to KICON, portrait renders on /studio /contact /consultation.
  Not committed — awaiting visual review.

### KICON extended to light mode (2026-12-19, uncommitted)

- site-header.tsx: BOTH theme instances now use /KICON-dark.png —
  the exact same asset in light and dark. Old LightMode.png/DarkMode.png
  lockups no longer referenced (files left in public/, unused).
- globals.css: `.theme-logo-light`/`.theme-logo-dark` share
  `object-fit: contain` + `aspect-ratio: 2.06/1` (old LightMode
  view-box crop removed). Light instance gets
  `background: var(--theme-inverse-surface)` + `border-radius: 8px` —
  KICON artwork is ~96% near-white, invisible on paper without a
  dark plate; the plate reproduces the supplied black background.
  No filters, recolour or artwork edits.
- Verified on prod build (:3210): same 90×44 (82×40 scrolled)
  footprint both themes, plate only in light, theme toggle swaps
  instantly, no overflow at 390/768, 0 console errors. Lint,
  typecheck, build clean. Favicons untouched. Not committed.

### KICONF as light-mode brand icon (2026-12-19, uncommitted)

- Supplied `assets/KICONF.png` (1254×1254, dark artwork on paper,
  ~2.08:1 lockup) processed to `/KICONF.png` (1095×550):
  cropped to artwork bounds (x80–1175, y320–870 of source) and the
  paper background converted to alpha via luminance threshold
  (opaque 15.5%, transparent 83.8%). No filters/recolour; dark
  KICON-dark.png untouched.
- site-header.tsx: light instance now `/KICONF.png` (1095×550);
  dark stays `/KICON-dark.png`. Previous light-mode charcoal plate
  removed — KICONF is dark artwork needing no plate.
- globals.css: `.theme-logo-light`/`.theme-logo-dark` each keep
  `object-fit: contain` with own aspect-ratio (1.99/1 vs 2.06/1 —
  supplied artworks differ slightly; heights identical so widths
  differ ~3px, imperceptible).
- Verified on prod build (:3210): light 95×48 @1440/768, 87×44 @390;
  dark 98×48/87×44; instant theme-toggle swap light→dark→light with
  correct asset each time, no reload/flash; 0 console errors; no
  horizontal overflow. Screenshots: kiconf-{light,dark}-desktop.png,
  kicon-{dark,light}-mobile.png (repo root, untracked). Lint,
  typecheck, build clean. Favicon untouched. Not committed.

### Navbar height & brand icon scale-up (2026-12-19, uncommitted)

- User pointed the light logo at the supplied filename: public now
  serves the processed KICONF derivative at `/KICONF.png` (1095×550,
  transparent); `KICON-light.png` duplicate removed. Dark stays
  `/KICON-dark.png` — both untouched artwork-wise.
- site-header.tsx only: header height now responsive —
  `h-[68px]` mobile / `md:h-[76px]` tablet / `lg:h-20` desktop;
  scrolled `h-16` / `md:h-[70px]` / `lg:h-[76px]`. Logo heights —
  `h-12` mobile / `md:h-[54px]` / `lg:h-14`; scrolled `h-11` /
  `md:h-12` / `lg:h-[52px]`. Aspect ratios preserved via CSS
  (1.99 vs 2.06 — ~4px width delta between themes, heights equal).
- Verified on prod build (:3210): 390px header 69/logo 48 (scrolled
  65/44), 768px 77/54, 1024px 81/56, 1440px 81/56 (scrolled 77/52);
  burger stays centred (40×40), mobile menu opens full-screen, no
  horizontal overflow anywhere, light/dark swap correct. Lint,
  typecheck, build clean; 0 console errors. Screenshots navbar-*.png
  at repo root (untracked). Not committed.

### Navbar logo size tokenised (2026-12-19, uncommitted)

- globals.css `:root`: new primary controls
  `--navbar-logo-height-{desktop:68px, tablet:62px, mobile:56px}`
  with explanatory comment; scrolled state derives via
  `calc(var - 8px)`. `.navbar-brand-logo` class applies the var per
  breakpoint (768/1024) incl. `header[data-scrolled]` overrides —
  all logo sizing now lives in globals.css; site-header carries no
  hardcoded logo heights.
- Assets re-cropped tighter so the var controls *visible* artwork:
  KICONF.png 1080×530, KICON-dark.png 1342×640 (~8px margins).
  Header heights raised to match: h-[72px]/md:h-[80px]/lg:h-[88px],
  scrolled h-16/md:h-[72px]/lg:h-20.
- Verified on prod build (:3210): logo renders at exactly the var
  values — 68px @1440 (60 scrolled), 56px @390 (both themes), no
  overflow, theme swap intact. Lint/typecheck/build clean;
  0 console errors. Screenshots navbar-vars-*.png (repo root).
  Not committed.

### English-only site + floating mobile theme toggle (2026-12-20, uncommitted)

- Client requirement: English only; mobile theme toggle permanently
  visible outside navbar/drawer.
- i18n: `routing.locales` is now `["en"]` only; `/en` remains the
  canonical prefix (`localePrefix: "always"` — smallest safe change,
  all routes already live under `app/[locale]`). Removed
  `localeToLanguageTag`; `seo.ts`/`sitemap.ts` now emit a single `en`
  hreflang + `x-default`, canonical stays `/en/*`.
- Redirects (next.config.ts, run before next-intl middleware):
  `/hi` and `/hi/:path*` → `/en[/:path*]`, `/hi-Deva` and
  `/hi-Deva/:path*` → `/en[/:path*]` (308 permanent). Verified:
  `/hi` → `/en`, `/hi/projects` → `/en/projects`,
  `/hi-Deva/studio` → `/en/studio`, `/hi/projects/<slug>` →
  `/en/projects/<slug>`.
- Removed: `LocaleSwitcher` component + usages (desktop navbar,
  mobile drawer), `language` + unused `footer.languageLabel`
  message keys, `messages/hi.json`, `messages/hi-Deva.json`,
  Devanagari Google fonts (Noto Sans/Serif Devanagari) and the
  `html[lang="hi-Deva"]` CSS blocks in globals.css. `lang="en"`,
  `og:locale` fixed `en_IN`.
- Locale payloads: WhatsApp click tracking and consultation form now
  send `locale: "en"` literally; `useLocale` imports dropped.
  `types/api.ts` `Locale = "en" | "hi"` kept — backend contract
  unchanged, API untouched.
- Mobile theme toggle: new `MobileThemeToggle` in theme-switcher.tsx,
  rendered in `[locale]/layout.tsx` inside ThemeProvider +
  NextIntlClientProvider. `position: fixed`, left 20px, bottom
  `calc(1.25rem + env(safe-area-inset-bottom))`, 48px circular,
  `z-40`, `lg:hidden` — desktop keeps the navbar ThemeSwitcher at
  lg+, no duplicate at any breakpoint. Reuses ThemeIcons +
  `theme.*` strings; localStorage `kalakaar-theme` persistence
  unchanged. Mobile drawer no longer contains theme or language
  sections.
- Tests: i18n.test.mjs rewritten for single-locale (asserts only
  en.json ships, no `language.*` keys); enquiry-validation and
  submission tests now check `["en"]` only. `node --test
  tests/*.test.mjs`: 23 pass.
- Verified on prod build (:3100): `/` → 307 `/en`; all `/en/*`
  routes 200; `/en/nonexistent` and `/en/fr/foo` → localized 404;
  sitemap/robots emit `/en` URLs only. Playwright at 390/768/1024/
  1440: floating toggle visible <lg only (20px left, 20px bottom,
  48px), navbar toggle ≥lg, stays fixed while scrolling, toggles
  light↔dark immediately, persists across reload/navigation;
  drawer opens with nav + WhatsApp only. 0 console errors.
  Lint, typecheck, `next build` clean. Screenshots at repo root:
  mobile-390-{light,dark,drawer}.png, desktop-1440-navbar.png
  (untracked). Not committed.

### Mithila hero v2 — reveal into real photograph (2026-12-20, uncommitted, awaiting review)

- Audit: deployed `mithila-hero.mp4` is byte-identical to
  `motion-work/mithila/renders_v3_8_1/mithila_hero.mp4` (960×600, 24 fps,
  5 s, H.264/yuv420p, faststart, no audio). Per-frame diff of the 120
  masters shows all motion ends ~f83; f84–120 are bit-identical holds —
  the 3D build already completes, so no Blender re-render was needed.
- New sequence built entirely in post from approved masters +
  `exterior-06.jpg` (2048×1152, centre-cropped to 16:10, no generative
  edits): f0–107 render assembly+hold → 24f cross-dissolve → 132f Ken
  Burns (zoom 1.00→1.06, ±14 px drift, smootherstep) → 36f final hold.
  300 frames @24fps = 12.5 s, 960×600, ends on a static photo frame
  (no loop reset; hero-video.tsx behaviour unchanged).
- Outputs in `motion-work/mithila/hero_reveal/`: `build_hero.py`,
  300 PNG masters, `mithila-hero-v2.mp4` (CRF21, 1.80 MB) and
  `mithila-hero-v2-crf23.mp4` (CRF23, 1.39 MB), review stills in
  `review/` + `review/video/`. Both MP4s verified: h264/yuv420p,
  960×600, 24 fps, 12.5 s, moov before mdat (faststart), no audio.
- NOT integrated: deployed MP4/poster untouched pending client review.
  On approval: copy chosen MP4 over `mithila-hero.mp4` and optionally
  regenerate the poster from the final frame.

### Mithila hero v3 — directional wipe reveal (2026-12-20, uncommitted, awaiting review)

- Client feedback: v2's 1 s cross-dissolve ghosted (render and photo
  have different camera angles). Replaced with a soft-edged directional
  wipe — 56 px feathered vertical mask edge sweeping left→right over
  20 frames (0.83 s, smootherstep). Render fully concealed behind mask;
  verified <0.4% sampled pixels blend (feather band only).
- Assembly frames and exterior-06.jpg untouched; Ken Burns move,
  drift, easing and final hold identical to v2. New timeline: 296
  frames @24fps = 12.33 s (wipe is 7 frames shorter than the dissolve).
- New candidates in `motion-work/mithila/hero_reveal/`:
  `mithila-hero-v3.mp4` (CRF21, 1.66 MB) and
  `mithila-hero-v3-crf23.mp4` (CRF23, 1.28 MB); v2 files preserved.
  `build_hero_wipe.py` regenerates `frames_wipe/` + `review_wipe/`
  stills/video-frame grabs. Specs verified: h264/yuv420p, 960×600,
  24 fps, faststart (moov@36 < mdat), no audio.
- Still NOT integrated; deployed MP4/poster untouched, nothing
  committed.

### Mithila hero v3 integrated as production hero video (2026-12-20, uncommitted)

- Client approved v3 (directional wipe). Deployed:
  `motion-work/mithila/hero_reveal/mithila-hero-v3.mp4` (CRF21) copied
  over `web/public/images/projects/mithila-torana/mithila-hero.mp4`
  (1,663,391 bytes, h264/yuv420p, 960×600, 24fps, 12.33s, faststart,
  no audio). Previous 5s render-loop MP4 preserved at
  `motion-work/mithila/renders_v3_8_1/mithila_hero.mp4`.
- `mithila-hero-poster.jpg` regenerated from the final frame
  (`frames_wipe/f_0295.png`, the exterior-06 photo at end of Ken
  Burns) so reduced-motion users see the real photograph. 960×600,
  q88 progressive JPEG.
- `hero-video.tsx` untouched — play-once/viewport-pause/hold-last-frame/
  reduced-motion behaviour verified live, no code changes needed.
- Verified on prod build (:3000, `next start`): eslint clean, tsc
  clean, `next build` clean (23 routes). Playwright desktop 1920 +
  mobile 390: hero video autoplays on intersection (t→12.33, ended,
  holds last frame), poster `<img>` loads via next/image, final video
  frame and poster average-colour match (same photo scene), 0 console
  errors. Screenshot `hero-final-desktop.png` (repo root, untracked).
- Asset check through the Cloudflare origin: `localhost:3000` serves
  the new MP4 (Content-Length 1,663,391 = new file) and poster. The
  quick-tunnel hostname could not be recovered (ephemeral trycloudflare
  URL printed to the tunnel's terminal; last known hostname is dead),
  so end-to-end verification through the public hostname still needs
  the current tunnel URL from the user.
- Not committed, not deployed.

### Mithila hero v4 — KICON signature ending (2026-12-20, uncommitted, awaiting review)

- Client approved v3 integration, then requested a refined ending:
  KICON mark fades in during the final ~1s over the still-moving
  exterior-06 photo, settling into the hold as a brand signature.
- Asset prep: `assets/KICON.jpeg` is 1600×1600 white line-art on pure
  black; cropped to mark bbox (1348×648), luminance→alpha (black
  dropped, JPEG noise floored), tinted charcoal #343630 — no
  rectangular background or sticker box.
- Timeline unchanged through f234 (assembly + wipe + Ken Burns are
  the approved v3 frames, hardlinked). f235–f295 composite the icon:
  smootherstep fade + scale 0.94→1.0 (A) / 0.96→1.0 (B), settled by
  f274, static through hold. Two treatments rendered:
  - A `mithila-hero-v4-a.mp4`: 520px, left-centre (262,250), op 0.90 —
    1.73 MB
  - B `mithila-hero-v4-b.mp4`: 360px, low-left (310,420), op 0.55 —
    1.70 MB
  Both h264/yuv420p 960×600 24fps 12.33s faststart no-audio CRF21.
- Stills: `hero_reveal/review_v4/` (midfade/settled/final per
  treatment) + `review_v4/video/` grabs from encoded MP4s.
- Production `mithila-hero.mp4` and poster still the approved v3 —
  NOT replaced. Nothing committed or deployed.

### Mithila hero v5 — KICON brand reveal ending (2026-12-20, uncommitted, awaiting review)

- Client rejected both v4 overlay treatments (tinted transparent
  mark). New direction: the actual `web/public/KICON.jpeg` used
  verbatim — full image with its black field, mark uncropped,
  untinted — as a centred foreground card over the softened house.
- v3 frames f0–f259 preserved bit-exact (hardlinks). New ending
  f260–f359 (~4.2s, total 15.0s): house photo Gaussian-blurs
  (0→13px A / 0→8px B), desaturates and dims; KICON fades in and
  runs one continuous smootherstep zoom through the hold — no
  velocity reversal, ends composed.
- Candidates in `hero_reveal/`: `mithila-hero-v5-a.mp4` (house
  fainter, KICON ~full-height, 2.02MB) and `mithila-hero-v5-b.mp4`
  (house more visible, KICON smaller/gentler, 2.03MB). Both
  h264/yuv420p 960×600 24fps faststart no-audio CRF21. Stills in
  `review_v5/` + `review_v5/video/`.
- Production `mithila-hero.mp4` + poster still approved v3 — NOT
  replaced. Nothing committed/deployed. If approved: swap MP4 and
  regenerate poster from the KICON final frame.

### Mithila hero v5c — revised centred KICON reveal (2026-12-20, uncommitted, awaiting review)

- Client feedback: v5a/b KICON too large (filled frame). v5c keeps
  the house full-frame with gradual blur (0→8px), brightness→0.82,
  contrast→0.90; actual `web/public/KICON.jpeg` verbatim as a centred
  contained rectangle — final width 510px = 53.1% of 960px frame
  (height 525px ≈ 87.5%), original aspect, full lockup visible.
- Animation: bg softening leads, KICON fades in p0.10–0.55, scales
  0.90→1.00 (p0–0.60) then gentle continuous zoom to ~1.03 through
  the hold — all smootherstep, no jumps. v3 frames f0–f259 untouched
  (verified bit-identical).
- `mithila-hero-v5c.mp4`: 360f @24fps = 15.0s, h264/yuv420p,
  faststart, no audio, CRF21, 2.02MB. Stills `review_v5c/` +
  `review_v5c/video/`. Prior candidates preserved; production
  unchanged; nothing committed.

### Mithila hero v5c promoted to production (2026-12-20, uncommitted)

- Client approved v5c. `mithila-hero-v5c.mp4` copied over
  `web/public/images/projects/mithila-torana/mithila-hero.mp4`
  (2,017,342 bytes; h264/yuv420p, 960×600, 24fps, 15.0s, faststart,
  no audio — ffprobe verified). `mithila-hero-poster.jpg`
  regenerated from `frames_v5c/f_0359.png` (960×600 JPEG q88) so
  reduced-motion users see the KICON-over-blurred-house ending.
- `hero-video.tsx` untouched. Verified on prod :3000: desktop
  1440px — video autoplays, runs to t=15.0 ended=true and holds;
  hero frame 820×513 (16:10). Mobile 390px — playing, frame
  375×234 correctly contained with existing bleed. Poster loads
  via next/image; 0 console errors. Screenshot
  `hero-v5c-final-desktop.png` (repo root, untracked).
- All prior candidates preserved under `motion-work/mithila/
  hero_reveal/`. Not committed, not deployed.

### Hero video playback fix — missing MP4 restored (2026-12-20, uncommitted)

- Symptom reported: homepage hero showed only the static poster.
- Root cause found: `web/public/images/projects/mithila-torana/
  mithila-hero.mp4` was missing from the working tree (git status
  showed it deleted — removed externally after the v5c promotion,
  likely during local git operations). The component correctly
  attached the src on intersection, the request 404'd, `play()`
  never succeeded, and the poster <img> stayed visible by design.
- No code change needed: `hero-video.tsx` and `hero.tsx` are correct.
- Fix: re-copied the exact approved
  `motion-work/mithila/hero_reveal/mithila-hero-v5c.mp4` (MD5
  e86d901fb877996271f9f0b2f41c2bde identical) to the production
  path. ffprobe: h264/yuv420p 960×600 24fps 15.0s 2,017,342B.
- Verified on prod :3000 — desktop 1440: MP4 request 200, video
  opacity fades in, currentTime advances (2.82s → 15.0s, ended=true,
  holds final KICON frame). Mobile 390: playing, frame 375×234
  contained. Reduced-motion emulation: video src never attached,
  poster only — correct. 0 console errors. Screenshot
  `hero-v5c-playing-final.png` (repo root).
- Note: the file was deleted once already; if it disappears again,
  check for stray `git checkout`/`git clean`/`git restore` runs.
  Not committed, not deployed.

### Before/after comparison slider rolled out to all projects (2026-12-20, uncommitted)

- Client approved the Mithila `DesignStudy` comparison and wants it
  site-wide. `DesignStudy` moved `components/home/` →
  `components/ui/design-study.tsx` (single reusable typed component;
  added optional `compareLabel` prop so non-Mithila pairs get a
  generic aria-label — Mithila keeps its render↔photo wording).
- New client pairs (all confirmed photographs by client):
  `ARANYA COURTYARD_L/R.jpeg` → `aranya-courtyard/study-left|right.jpg`
  (1920w); `MEERA MANSION_L/R.jpg` → `meera-mansion/study-left|right.jpg`
  (1920w / native 1139w). Mithila pair unchanged (CL render ↔ CR site
  photo — already documented in media.ts).
- media.ts: +4 MediaItems (mediaKind photo, visualClass projectPhoto,
  provenance to root assets/ files) + aspect overrides.
- Homepage Selected Work: `study` added to aranya + meera entries —
  all three projects now use the slider; titles/meta/links unchanged.
- /en/projects index: all three primaries replaced with DesignStudy at
  identical aspect-[16/10] — fixes Aranya's inconsistent sizing;
  Meera's two-image composition replaced by the single comparison;
  Mithila vizNote retained.
- Detail pages: new "Side by side / Two views of the project" section
  directly after ProjectHero on all three case studies (study pairs
  declared on ProjectDefinition; render pairs get the viz note,
  photo pairs the photo note). Galleries/drawings/nav untouched.
- en.json: +4 media alt keys, `study.comparePhotos`,
  `projects.detail.study{Eyebrow,Title,PhotoNote,VizNote}`.
- Verified on prod build :3211 — typecheck/lint clean, 23/23 node
  tests pass, `next build` clean. Playwright: 3 sliders per location
  with correct image pairs; mouse drag 0.5→0.8 + touch drag →0.7;
  aria-valuenow tracks; identical 1.6 aspect at 360/390/768/1440;
  no horizontal overflow at 360; dark-theme chips legible; 0 real
  console errors (one synthetic-pointer setPointerCapture warning is
  a test artifact). Screenshots: qa-home-selected-work-studies.png,
  qa-projects-index-studies.png, qa-project-detail-study.png.
- Not committed, not deployed.

### Aranya study pair correction (2026-12-20, uncommitted)

- Client correction: Aranya slider right/base image is now the
  existing `aranya-courtyard/interior-03.jpg` (the literal path
  `/images/projects/interior-03.jpg` does not exist — used the
  project-scoped file). Left image unchanged
  (`study-left.jpg` ← `ARANYA COURTYARD_L.jpeg`). Applies to
  homepage, /en/projects and the case-study page via the single
  `aranyaStudyRight` manifest entry. Orphaned `study-right.jpg`
  derivative deleted; alt text updated to "Interior photograph…".
- Verified on prod :3211 desktop+mobile: all three locations serve
  interior-03 as base + study-left as reveal; image loads
  (naturalWidth 390 @390px viewport). typecheck/lint/build clean.

### SEO + AI discoverability Phase 0 audit (2026-12-21)

- Audit-only pass; report at `docs/SEO-AI-DISCOVERABILITY-AUDIT.md`.
- Confirmed live: `NEXT_PUBLIC_SITE_URL` not in effect — canonical, OG
  image, robots sitemap URL and all sitemap.xml URLs emit
  `http://localhost:3000` (F-SEO-01 still unfixed).
- Confirmed live: `/hi*` legacy redirects broken — 307 to `/en/hi*` then
  404; next.config.ts redirects are shadowed by next-intl proxy under
  OpenNext (earlier audit's 308 claim no longer true).
- No JSON-LD anywhere; no llms.txt/manifest; single shared OG image;
  generic home title/description; no AI-crawler groups in robots.txt
  (all crawlers currently allowed — verified via UA probes, all 200).
- SSR HTML verified rich; www→apex 301 works; NAP consistent.
