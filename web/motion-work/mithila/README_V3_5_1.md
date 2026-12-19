# Mithila Torana — V3.5.1 pavilion glazing visibility correction

**Status: preview checkpoint — awaiting visual approval. No animation
rendered, no commits, no website changes.**

Targeted material/rendering correction of the approved V3.5 scene.
Geometry, cameras, animation timing and choreography unchanged.

## Diagnosis (before changes)

- **Day "opaque brown":** `BronzeGlass` was a Principled BSDF with base
  colour (0.13, 0.09, 0.06) + 0.85 transmission. EEVEE transmission tints
  transmitted light with the dark albedo, and the flat 0.6-strength world
  gave almost no environmental reflection → flat brown slab.
- **Dusk glow invisible:** the warm `PavilionGlow` emission (strength 1.0)
  sat behind that same 0.85-transmission dark glass and was absorbed to
  near-black. Connected-component analysis confirmed **zero** warm pixels
  in the arch zone at dusk in V3.5.
- **Dark patches at arch heads:** the `CV_inner_*` glow panels (base
  0.30/0.16/0.09, smaller than the glass arch) read as irregular dark
  cards through the brown-tinted glass near the arch curve.

## Changes (`build_mithila_v3_5_1.py` only)

- **`BronzeGlass` rebuilt** as Transparent + Glossy mix (no transmission):
  - Transparent BSDF, warm-neutral tint (0.68/0.60/0.50)
  - Glossy BSDF, bronze (0.34/0.19/0.09), roughness 0.07
  - Layer Weight Facing → ramp: face-on 22% glossy / grazing 82% glossy
  - `surface_render_method = 'DITHERED'` for correct transparency sorting
- **`PavilionGlow`:** base colour brightened (0.32/0.18/0.09) so the panel
  no longer reads as a dark card; emission colour softened to
  (1.0/0.62/0.32); dusk emission strength 1.0 → **1.6** (same keyframes,
  f70→f80 — timing unchanged).
- All five `CV_glass_*` still share the single `BronzeGlass` material.
- No geometry, transform, camera or animation edits.

## Verification

- **Dusk:** five warm interior clusters resolved at the arch positions
  (x≈329/381/434/485/537, y≈75), each ~2400 px — uniform across all five.
  Arch interior max luminance ~140–146, mean ~64 → illuminated, not blown.
- **Day:** emission is 0 at f60 (no artificial glow); small warm-tinted
  interior visible through glass (~830 px/arch) — reads as interior
  surface, flagged below.
- **Artifacts:** arch-zone ASCII shows clean arch outlines day and dusk;
  the irregular dark patches are gone (cause was the dark inner panel
  seen through brown glass — both fixed).
- **Preservation:** 377 objects (same as V3.5), `CamF`/`Cam` transforms
  identical, frames 1–84, all animation f-curves unchanged except the
  single emission-strength value.

## Deliverables (`renders_v3_5_1/`)

- `preview_front_day.png`, `preview_front_dusk.png`
- `preview_hero_day.png`, `preview_hero_dusk.png`
- `comparison_v35_vs_v351.jpg` — V3.5 dusk | V3.5.1 dusk | V3.5.1 day
- `sheet/` — 8-frame dusk-transition contact frames
- `mithila_scene_v3_5_1.blend`, `build_mithila_v3_5_1.py`
- Backups: `mithila-v3_5-scene-backup.blend`, `mithila-v3_5-renders-backup/`

## Caveats

- Transparent+Glossy is an approximation of real glazing — reflections
  are screen-space; check hero dusk for reflection quality at grazing
  angles.
- Day interiors show a warm tint through the glass (interior panel base
  colour). If it reads as "lit" rather than "interior shadow", darken
  `PavilionGlow` base colour further — one-value change.
