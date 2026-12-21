# Kalakaar Design Studios: project rules

Real client website for architect Ar. Anurag Aman.

## Read first
- `docs/BLUEPRINT.md`: product spec and source of truth. Read the sections your task names.
- `docs/PROGRESS.md`: what is done and decided. Update it at the end of every task.
- `docs/CLIENT-DATA.md`: every placeholder that still needs real data.
- Before Next.js code, follow `web/AGENTS.md` and the bundled docs in `web/node_modules/next/dist/docs/`.

## Layout
- `web/`: Next.js (App Router, TypeScript strict, Tailwind, next-intl)
- `api/`: Django 5.2 LTS + DRF, PostgreSQL, venv in `api/.venv`
- `assets-raw/`: client originals. Never edit them; write optimised copies elsewhere.

## Working rules
- Do only the task asked. State a short plan, then implement.
- Before saying done: run lint, typecheck and build (web) and check and tests (api). For UI work also use the `verify-ui` skill. Report real output, including failures.
- Commit after each completed task with a clear message.
- Say why before adding a dependency.
- Ask before adding a paid service, deleting data or files you did not create, or rewriting git history.

## Design
- Colour tokens: paper #EDE5D8, charcoal #343630, terracotta #A75D43, stone #A49A83, olive #68705C.
- Body text is charcoal on paper or paper on charcoal. Terracotta, stone and olive fail 4.5:1 for small text on these backgrounds.
- Type: Cormorant Garamond (display), Manrope (UI), Noto Sans Devanagari (fallback), loaded with `next/font`.
- Editorial asymmetric layouts and large imagery. Avoid identical card grids and decorative gradients.
- One orchestrated motion moment per page. No scroll hijacking or intro loader. Honour `prefers-reduced-motion`.
- GSAP for scroll sequences, CSS for simple transitions.
- WCAG 2.2 AA: keyboard access and visible focus.

## Content integrity
- Never invent COA registration, awards, testimonials, client names, locations, budgets, timelines, statistics or execution claims. Omit the field.
- Other missing data: obviously fake placeholders, in seed/config files only, listed in `docs/CLIENT-DATA.md`.
- Every image has `media_kind` (photo, render, sketch, drawing), alt text (en and hi) and source. Renders are never presented as built work.
- AI concept images show: "AI-generated conceptual visualization — not a completed Kalakaar project."
- Only the client-approved studio email may be published, as a `mailto:` link via `siteConfig.contact.email`.

## Language
- Every user-facing string lives in the en and hi message files.
- Hinglish is Roman script with `lang="hi-Latn"`, unless `docs/PROGRESS.md` records a different decision.

## Backend and security
- Secrets live in `.env` (gitignored). Keep `.env.example` current.
- Validate on the server and rate-limit public POSTs. Authenticate admin endpoints. Public APIs return published content only.
- The WhatsApp number comes from config. Messaging goes through a provider interface with a mock. No unofficial automation.
- A WhatsApp click is logged as a click, never as an enquiry.
- A consultation stays "Requested" until the studio confirms it.
