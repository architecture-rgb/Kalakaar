# Mithila Torana — V3.4 Variant A pavilion implementation

**Status: preview checkpoint — awaiting visual approval. No animation
rendered, no commits, no website changes.**

## What changed (targeted edit of V3.1 → `build_mithila_v3_4.py`)

The tall central brick volume was replaced by a **short raised pavilion**
per the approved V3.3 Variant A blockout:

- **Pavilion:** x[−2.2, 3.4] (~5.6 m wide, centre ≈ image 47 %),
  projects 0.5 m proud of the facade, z 6.95–9.50 — base band at the
  parapet line, brick cheeks/piers/spandrels, brick cornice + concrete
  coping. Sits *above* the main plaster facade.
- **Five arches inside the pavilion:** w 0.78 m, brick ring surrounds,
  glass 0.55 m deep in the reveal, two warm-glow interiors. All five are
  contained within the pavilion footprint (centres −1.32…2.52, edges
  clear of cheeks by ~0.2 m).
- **FF facade is now continuous plaster** — the pavilion no longer
  interrupts it; five asymmetric rectangular windows distributed across
  the full width (was split into two zones around the old volume).
- **Unchanged:** left curved bay, right brick volume (x 7.9–10.9), GF
  windows + arched door, horizontal bands, planters, quoins, site,
  materials, lighting arc, 84 f @ 24 fps choreography.
- **Animation:** pavilion shell moved to STAGE_ROOF (rises with roof
  elements f56–68); arch rings/glass/sills settle afterwards (f62–76) —
  volume-then-openings preserved.
- **Cameras:** targets raised slightly (z 3.9→4.4 / 4.0→4.6) to include
  the taller pavilion.

## Files

- `build_mithila_v3_4.py`, `mithila_scene_v3_4.blend` (372 objects)
- `renders_v3_4/preview_{frontF,frontF_day,hero,hero_day}.png`
- `renders_v3_4/overlay_front_vs_ext02.png`
- `renders_v3_4/comparison_{front,hero,front_day,hero_3up}*.png`
- `renders_v3_4/blockout_comparison_A.jpg` — V3.4 front vs Variant A blockout
- `renders_v3_4/contact_sheetF.jpg`, `contact_sheetH.jpg` + `sheet/`
  (8 frames each camera; means 164→124 day→dusk)
- Backups intact: V1, V2, V2.1, V3, V3.1 scenes/builders/renders.

## Known approximations

- Pavilion width ~5.6 m (landmark estimate ~5 m — kept slightly wider for
  five arches + piers); height above parapet ~1.7 m estimated.
- Only two arches glow at dusk; others are dark glass — readability of
  all five depends on reveal contrast.
- Arch count = 5 per reference column clusters; exact spacing estimated.
- Left feature remains the curved-bay interpretation.
