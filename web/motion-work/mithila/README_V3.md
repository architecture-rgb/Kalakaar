# Mithila Torana — V3 facade-first reconstruction

**Status: preview checkpoint — awaiting visual approval. No animation rendered.**

## Why V3

V2.1 review showed the facade composition was wrong: brick-heavy, arches on
every face, no plaster dominance, no horizontal bands, no asymmetric left
feature. V3 rebuilds the architecture from the references before any
rendering.

## Reference map (established from image analysis)

| Asset | What it shows |
|---|---|
| `drawings/elevation.png` | Front elevation sheet. Programmatic ink analysis: building band y≈1988–4523; arch band y≈1980–2650 contains a **large dense left feature (x≈792–1681)** and **five tall narrow arched openings** grouped across the rest (x≈2150–5900), asymmetric spacing. Lower band has smaller rectangular openings. |
| `exterior-02.jpg` | Verified dusk hero view: predominantly **white plaster** facade, brick accents only, five tall narrow upper arches, distinct left-side arched/curved feature, rectangular recessed GF windows, projecting horizontal bands, greenery in facade planters, asymmetric composition, dusk sky ~top 30%, eye-level 3/4. |
| `floor-plan.png` | Two bars around a courtyard slot + end links (U-shaped section). |
| `exterior-01,03–06` | Alternate angles/interiors; used for massing sanity only. |

**Discrepancy noted:** the elevation's five upper arches sit on the *upper*
facade while GF openings are rectangular — V2/V2.1 had arches on both floors.
V3 corrects this.

## What changed in V3

- **Material balance flipped:** white plaster is now the dominant facade
  material; brick only as accent (curved bay, quoins, band trims, rear bar,
  planters).
- **Real recessed openings on the hero facade:** the front (south) face is
  built as piers + spandrels + sill/head bands with a 0.35 m deep niche;
  glazing sits at the back of the recess. Not flat panels.
- **Five tall narrow FF arches** (w 1.35 m) with dark bronze ring frames and
  glass/ glow infill — real arched geometry via `arch_ring` (outer arch minus
  inner arch, extruded).
- **Left feature:** modest curved half-round bay (r 2.5 m, brick) on the
  front-left corner with arched door + slit windows — the "distinct
  left-side arched feature", kept subordinate per review.
- **GF:** five rectangular recessed windows + arched entry door (right of
  centre), brick-trimmed projecting bands at GF head and FF head, facade
  planters with greenery, brick quoins at corners.
- **Massing:** front bar 22×8 m G+1, rear bar 18×8 m G+1, single-storey end
  links, enclosed courtyard slot. Rear/side faces use simpler applied
  openings (hero is frontal).
- **Cameras:** `CamF` near-frontal elevation match (42 mm); `Cam` SE
  three-quarter hero (38 mm) for the animation.
- **Animation order revised** per brief: site → masses phased (cores → GF →
  slabs → FF/parapet/bay) → facade settle (piers/bands → openings → glow) →
  roof furniture → sheet fade → dusk. 84 f @ 24 fps.

## Files

- `build_mithila_v3.py` — parametric builder (rerunnable)
- `mithila_scene_v3.blend` — 322 objects
- `renders_v3/preview_{frontF,frontF_day,hero,hero_day}.png`
- `renders_v3/overlay_front_vs_ext02.png` — 50% alpha alignment overlay
- `renders_v3/comparison_{front,hero,front_day,hero_3up}*.png`
- `renders_v3/contact_sheet_v3.jpg` + `sheet/` — 8 frames (f02–f84)
- Backups preserved: `mithila-v1-backup/`, `mithila-v2_1-backup/`,
  `mithila_scene.blend`, `mithila_scene_v2.blend`, `mithila_scene_v2_1.blend`,
  all prior builders/renders.

## Known approximations (not exact reconstruction)

- Exact arch count/spacing inferred from ink density, not dimensioned.
- Curved bay size/orientation estimated; may not match the drawing's left
  feature exactly.
- Rear/side facades are simpler than the front (applied panels, not recesses).
- No jaali screens, balustrade detailing, or junction craft.
- Camera approximates exterior-02; not pixel-matched.
