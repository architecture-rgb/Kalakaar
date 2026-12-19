# Mithila Torana — V3.5 pavilion material & lighting pass

**Status: preview checkpoint — awaiting visual approval. No animation
rendered, no commits, no website changes.**

Material/lighting-only refinement of the approved V3.4 scene. No geometry,
massing, camera or choreography changes.

## Files changed

- `build_mithila_v3_5.py` (from `build_mithila_v3_4.py`)
- `mithila_scene_v3_5.blend` — **377 objects** (372 + 5 new `CV_inner_*`
  glow panels)
- Backups: `mithila-v3_4-scene-backup.blend`, `mithila-v3_4-renders-backup/`,
  plus all earlier versions.

## Materials adjusted

| Material | Change |
|---|---|
| `BronzeGlass` (new) | Dark bronze-tinted glazing for **all five** pavilion arches — transmission 0.85, IOR 1.45, roughness 0.14, coat 0.25. Replaces the previous alternating `Glass`/`Glow` split. |
| `PavilionGlow` (new) | Warm interior panel behind each arch (emission 1.0, warm 1.0/0.52/0.24), keyframed 0→1 across f70–80 (dusk arc only). Day renders show a dim warm interior surface, no artificial glow. |
| `FRAME` | Reused as the slim bronze arch surrounds (was `BRICK_D` on rings). |
| All other materials | Unchanged. |

## Verification results

- **All five arches share `BronzeGlass`** — confirmed in blend audit
  (v3_4 had mixed `{Glass, Glow}`; v3_5 has `{BronzeGlass}` ×5).
- **Daylight:** no interior glow — `PavilionGlow` emission keys start at
  f70; day preview (f60) pavilion zone mean 160.8, max 182, only 138/41600
  warm pixels (brick warmth, not glow).
- **Dusk:** warm interior pixels 4046/41600 in the pavilion zone, max 156
  — illuminated but not blown out; glass remains the darker distinct layer.
- **Geometry/camera:** `CamF` location (0.5, 30, 6.2), lens 42 identical;
  frame range 1–84 unchanged; object animation f-curves 982→997 (+15 for
  the five new inner panels only — no timing changes).
- **Bands/piers/arches:** geometry untouched; bands left as-is (already
  restrained concrete).

## Deliverables (`renders_v3_5/`)

- `preview_front_day.png`, `preview_front_dusk.png`
- `preview_hero_day.png`, `preview_hero_dusk.png`
- `comparison_v34_vs_v35.jpg` — V3.4 dusk | V3.5 dusk | V3.5 day (front)
- `comparison_v34_vs_v35_hero.jpg` — hero dusk comparison
- `contact_sheet_materials.jpg` + `sheet/` — 8 frames across assembly→dusk
- `README_V3_5.md`

## Caveats

- Transmission glass in EEVEE is approximate; check `preview_front_day.png`
  for milky/dark reads on the arches.
- Dusk glow strength 1.0 is restrained; if the interiors read too dim or
  too lamp-like, it's a single-value tweak.
