# Mithila Torana — V3.7.1 hero camera refinement

**Status: preview checkpoint — awaiting visual approval. Camera-only
change; no animation rendered, no commits, no website changes.**

Refines `CamHeroFront` from V3.7 per review: less left-side elevation,
tighter composition. All geometry, materials, lighting, animation and
`CamF`/`Cam` unchanged. Scene saved as `mithila_scene_v3_7_1.blend`
(378 objects); V3.7 blend and backups preserved
(`mithila-v3_7-scene-backup.blend`).

## Camera change (only change)

| | V3.7 | V3.7.1 |
|---|---|---|
| Location | (22.0, 32.0, 10.5) | **(16.0, 33.0, 9.5)** |
| Lens | 30 mm | **35 mm** |
| Target | (−2.0, −0.5, 4.0) | **(−1.5, 0.0, 4.2)** |

Moved closer to the frontal axis (x-offset 22→16 at similar distance)
= smaller three-quarter angle, less side elevation; longer lens +
closer standoff tightens the composition.

## Framing verification (bbox projection, building collections only)

- V3.7: silhouette width ≈ **70 %** of frame — too small.
- V3.7.1: silhouette width ≈ **81 %** — inside the 75–85 % target,
  with margins; height span ndc y ≈ 0.08–0.73 (roofline and ground
  both inside frame).
- Pavilion, left bay, right brick volume, entrance all remain in frame
  (see `hero_front_day.png` ASCII-verified composition).

## Deliverables (`renders_v3_7_1_preview/`)

- `hero_front_day.png` (f60), `hero_front_dusk.png` (f84)
- `assembly_f01/48/60/72/84.png` — re-rendered, identical to V3.7
  (camera-only change confirmed)
- `comparison_v37_vs_v371.jpg` — V3.7 dusk | V3.7.1 dusk
- `mithila_scene_v3_7_1.blend`, `build_mithila_v3_7_1.py`

## Caveats

- Still a preview camera; final video camera choice awaits approval.
- If the three-quarter angle now reads too flat, a one-step nudge is
  location x 16→18 at same lens — but the current angle keeps visible
  depth on the east return.
