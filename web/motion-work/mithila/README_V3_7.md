# Mithila Torana — V3.7 camera & assembly presentation refinement

**Status: preview checkpoint — awaiting visual approval. No animation
rendered, no commits, no website changes.**

Targeted presentation pass on the approved V3.5.2 architecture.
`mithila_scene_v3_7.blend` (378 objects = 377 + `CamHeroFront`).
Backups: `mithila-v3_5_2-scene-backup.blend`,
`mithila-v3_5_2-scene-backup2.blend`. V3.6 renders preserved.

## 1. New camera — `CamHeroFront`

The existing `Cam` hero sits at (24, −26, 9.5) — **north-east rear**,
which is why it showed the back/side facade. The principal front facade
faces **+Y (south)** — confirmed by `CamF` at y=30 and `FACE_Y=9`.

`CamHeroFront`: location **(22, 32, 10.5)**, lens **30 mm**, aimed at
(−2, −0.5, 4.0) — a south-east three-quarter view of the front facade:

- Five-arch pavilion, left curved bay feature, right brick volume all on
  the principal face; east side elevation visible for depth.
- Framing verified by projecting all building bounding-box corners
  (STAGE_MASS/FACADE/ROOF/GLOW) to camera space: silhouette spans
  ndc x ≈ 0.05–1.03, y ≈ −0.04–0.83 — building fills the frame with
  headroom; only the curved bay's extreme bbox *corners* graze the right
  edge (real curved surface is well inside — bound_box overestimates).
- `CamF` unchanged; `Cam` preserved for comparison.

## 2. Pavilion assembly fix — root cause found

`settle()` keyframes scale 0.55→1.0 **but leaves the object at 0.55
scale from frame 1** (constant extrapolation before f0). Every arch
part was therefore visible at 55 % size floating at its final position
while the pavilion shell didn't exist yet — the "detached floating
arches" in the V3.6 frontal sequence.

**Fix (animation only, no geometry change):** the 20 CV arch-part
objects (`CV_ring/glass/inner/sill` × 5) now use `scale_in`
(0.001→1.0), grouped per arch, starting **f70–74**, completing by ~f83:

- f1–69: pavilion zone empty — no floating elements.
- f56–76: pavilion shell (STAGE_ROOF) rises as before.
- f70–83: five arch assemblies grow into their openings, gentle
  left-to-right cascade.
- f70–80: dusk transition (unchanged).

## Deliverables (`renders_v3_7_preview/`)

- `hero_front_day.png` (f60), `hero_front_dusk.png` (f84) — CamHeroFront
- `assembly_f01.png`, `assembly_f48.png`, `assembly_f60.png`,
  `assembly_f72.png`, `assembly_f84.png` — CamF assembly checks
- `comparison_old_hero_vs_new_hero.jpg` — old rear hero | new front hero
- `mithila_scene_v3_7.blend`, `build_mithila_v3_7.py`

## Verification

- f01/f48 ASCII: no arch elements over the roof zone — opening is clean.
- f60: pavilion shell mid-rise, arches still absent.
- f72/f84: five arch interiors integrated in the shell band; dusk warm
  clusters present and uniform.
- Hero-front dusk: warm clusters resolved (arches + lit windows).
- Materials, geometry, lighting keys, CamF, frame range 1–84 @24 fps:
  all unchanged.

## Caveats

- `CamHeroFront` is a still-preview camera; final video camera choice
  awaits your approval.
- Bay-tip bbox corners graze the frame edge ~2 % — invisible on the
  curved surface but noted for completeness.
