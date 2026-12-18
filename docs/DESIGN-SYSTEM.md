# Design system — "Paper & Ink" editorial identity

Introduced with the homepage visual redesign (Dec 2026). Centralised in
`web/src/app/globals.css` (`:root` tokens) — never hardcode colours in
components; use the semantic utilities (`bg-background`, `text-foreground`,
`border-border`, `bg-inverse-surface`, `text-accent-ink`, …).

## Colour (light theme)

| Token | Value | Role |
| --- | --- | --- |
| `--theme-background` | `#F1EBDD` | Warm chalk — primary canvas |
| `--theme-surface` | `#FAF8F2` | Warm white — alternating sections, panels |
| `--theme-background-secondary` | `#E9E1CF` | Deeper chalk — quiet bands |
| `--theme-foreground` | `#292923` | Dark ink — primary text, charcoal sections |
| `--theme-foreground-secondary` | `#4C4A41` | Body secondary text |
| `--theme-foreground-muted` | `#6B6860` | Metadata/labels — AA-safe warm grey |
| `--theme-border` | `#D7D0C3` | Fine hairline dividers |
| `--theme-accent` | `#B9684D` | Terracotta — numerals, rules, large marks |
| `--theme-accent-ink` | `#9C4F33` | Terracotta for small text/links (AA) |
| `--theme-action` | `#9C4F33` | Primary buttons (AA on warm white) |
| `--theme-olive` | `#737B63` | Secondary accent — large marks only |
| `--theme-inverse-surface` | `#292923` | Deep charcoal dramatic sections |

Rules: terracotta/olive pass 4.5:1 only for large text — small text uses
`accent-ink` or ink. Dark theme ("Night Courtyard") is unchanged and
remains the OS/explicit dark experience.

## Type

- Display: **Space Grotesk** (`--font-grotesk` → `font-display`), weights
  400–700. Headlines `clamp()`-scaled, `leading-[0.95–1.05]`,
  `tracking-tight`. No italics (font has none).
- Body/UI: **Manrope** (`font-sans`).
- Devanagari: **Noto Sans Devanagari** via `html[lang="hi-Deva"]` override;
  letter-spacing resets already in place.
- Eyebrows/labels: `0.65–0.7rem`, semibold, uppercase,
  `tracking-[0.18–0.24em]`, `text-foreground-muted`.
- Index numerals: `font-display` terracotta (`text-accent`).

## Layout & graphic language

- `Container`: `w-full px-[clamp(1.5rem,4vw,5rem)]`, no max-width cap.
- Sections alternate `background` ↔ `surface` ↔ `background-secondary`;
  two `inverse-surface` chapters (approach, closing) plus the footer.
- Hairline `border-border` rules top/bottom of sections and between
  ledger rows; numbered markers `01–06`; `+` registration marks;
  olive grid-line panel for the commercial pathway (no verified
  commercial photography exists — never substitute residential work).
- Buttons: square (`rounded-none`), uppercase, semibold; primary =
  terracotta action, secondary = hairline border, inverse = chalk.
- Images: `MediaFigure fit="natural"` by default (source proportions,
  no crop); deliberate `cover` crops only where documented. Every
  figure keeps its classification chip; site photos captioned
  "Site photograph — construction in progress."

## Motion

Reuses existing primitives only: `.enter*` hero entrances,
`[data-reveal]` opacity reveals, `[data-image-reveal]` clipped image
reveals, `data-image-hover` scale. All gated by
`prefers-reduced-motion: no-preference` + `scripting: enabled`.
No scroll hijacking, no new dependencies.

## Homepage order

Hero → Needs (3 pathways) → Spaces (collage) → SelectedWork →
Approach (charcoal) → Services (index) → Journey (5 steps) →
ClosingCta (charcoal) → ProcessReveal (disabled, see
`src/content/home.ts`).
