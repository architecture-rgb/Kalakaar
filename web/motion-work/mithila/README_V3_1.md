# Mithila Torana — V3.1 facade-composition correction

**Status: preview checkpoint — awaiting visual approval. No animation rendered.**

## What was wrong in V3

The five arches were distributed evenly across the whole upper facade. The
reference shows them **grouped inside a raised central brick architectural
volume**. V3.1 rebuilds the facade composition around that fact.

## Geometry changes

- **Central raised brick volume** — new element, x[-6.5, 2.5], projects
  0.40 m proud of the plaster facade, rises to z≈8.45 (1.25 m above the
  main parapet). Built as real masonry: projecting base band, brick cheeks,
  six brick piers (vertical divisions), conside + head spandrels, brick
  cornice and concrete coping.
- **Five tall narrow arches inside the volume** — w 1.15 m, real recessed
  openings: brick `arch_ring` surrounds, glass set 0.6 m deep in the
  reveal, two warm-glow interiors. The volume shell rises with the masses
  (STAGE_MASS); rings/glass settle afterwards (STAGE_FACADE/GLOW).
- **Right brick-clad projecting volume** — solid brick mass x[7.9, 10.9],
  projects 0.4 m, full GF+FF height with plaster parapet; applied window
  openings on its face.
- **Left feature kept** — curved brick bay on the front-left corner with
  arched door and slit windows (the "separate left-side arched feature").
- **Plaster FF zones** rebuilt outside the volumes: four rectangular
  recessed windows (two left, two right of the central volume) with
  piers/conside/head spandrels — no arches on the plaster facade.
- **GF rearranged asymmetrically** — four rectangular windows of varying
  width (-9.0/1.7, -6.9/1.4, -2.0/2.3 large central, 3.2/1.5) + arched
  entrance at x=5.6 right of centre (was x=7.4); header split around the
  door void; sill walls under each window.
- **Planters** repositioned to open wall zones (x=-7.9, 0.8, 4.4); left
  quoin only (right corner is the brick volume).
- **Camera** moved closer (y=34→30) so the facade fills the frame like the
  reference; roofline now includes the raised volume.

## Files

- `build_mithila_v3_1.py`, `mithila_scene_v3_1.blend` (366 objects)
- `renders_v3_1/preview_{frontF,frontF_day,hero,hero_day}.png`
- `renders_v3_1/overlay_front_vs_ext02.png`
- `renders_v3_1/comparison_{front,hero,front_day,hero_3up}*.png`
- `renders_v3_1/contact_sheet_v3_1.jpg` + `sheet/` (f02–f84, means
  176→146 day→dusk)
- V3 preserved: `mithila-v3-backup/`, `mithila_scene_v3.blend`,
  `build_mithila_v3.py`, `renders_v3/`

## Known approximations

- Central volume width/height and arch size estimated from the elevation
  ink bands; exact proportions unverified.
- Only two of the five arches glow at dusk; the rest are dark glass —
  readability of all five depends on reveal contrast.
- Right volume windows are applied (proud) rather than recessed.
- Curved bay interpretation of the "left-side arched feature" remains an
  assumption.
