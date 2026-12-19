# Mithila Torana — V3.5.2 final clean architectural glazing

**Status: preview checkpoint — awaiting visual approval. No animation
rendered, no commits, no website changes.**

Final glazing pass on the approved V3.5 architecture. One rendering
change only; all geometry, cameras and animation untouched.

## Diagnosis

- **Granular/mottled glass:** `BronzeGlass` used
  `surface_render_method = 'DITHERED'`. EEVEE's dithered transparency is
  stochastic per-pixel — measured Laplacian variance in the dusk arch
  interior was **420** (vs ~4 for flat plaster). This was the noise.
- **Dark patches above arches:** same dither drop-outs concentrated at
  grazing angles near the arch heads where the Facing ramp pushes the
  mix toward the glossy lobe. Not z-fighting — verified no coplanar
  surfaces: glass panel y 9.06–9.14, inner panel 8.955–9.005, ring
  9.38–9.50, head spandrel starts z 8.99 above glass top ~8.93.
- **Day "texture":** measured flat-interior Laplacian variance is ~5.5
  (same as brick ~4.4) — the apparent variation was legitimate arch/
  reveal/inner-panel content, not noise.

## Change (`build_mithila_v3_5_2.py` only)

- `BRONZE_GLASS.surface_render_method`: `'DITHERED'` → **`'BLENDED'`**.
  Single glass layer per arch sorts cleanly; alpha is smooth, no
  per-pixel discard. Shader node tree unchanged (Transparent + Glossy,
  Layer Weight Facing ramp, bronze tint).
- Nothing else touched: same `PavilionGlow` emission keys (f70→f80,
  strength 1.6), same cameras, same 377 objects, same choreography.

## Verification (numeric)

| Metric | V3.5.1 | V3.5.2 |
|---|---|---|
| Dusk arch-interior Laplacian var | 396–420 | **4** |
| Dusk warm clusters (5 arches) | ~2400 px each, uniform | ~2600 px each, uniform (x 329/381/434/485/537) |
| Dusk interior max luminance | ~140 | ~140 — not blown |
| Day interior | emission 0 | emission 0 — no artificial glow |
| Day glass vs brick luminance | 83 vs 181 | same — glass clearly darker |
| Objects / frames / cameras | 377 / 1–84 / fixed | identical |

## Deliverables (`renders_v3_5_2/`)

- `preview_front_day.png`, `preview_front_dusk.png`
- `preview_hero_day.png`, `preview_hero_dusk.png`
- `comparison_v351_vs_v352.jpg` — V3.5.1 dusk | V3.5.2 dusk | V3.5.2 day
- `sheet/` — 8-frame dusk-transition contact frames
- `mithila_scene_v3_5_2.blend`, `build_mithila_v3_5_2.py`
- Backups: `mithila-v3_5_1-scene-backup.blend`,
  `mithila-v3_5_1-renders-backup/`

## Caveats

- BLENDED transparency sorts per-object; the five glass panels are the
  only blended surfaces in the arch zone, so ordering is correct — but
  judge `preview_hero_dusk.png` at grazing angles where the glossy lobe
  is strongest.
- The warm interior tint visible through the glass by day is the
  `PavilionGlow` base colour (emission is 0). One-value darken if it
  reads as "lit".
