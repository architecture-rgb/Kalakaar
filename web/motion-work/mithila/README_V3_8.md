# Mithila Torana — V3.8 final full animation render

**Status: complete — awaiting final approval.** Full 84-frame sequence
rendered from the approved `mithila_scene_v3_7_1.blend` (V3.7.1 camera
composition). Scene, geometry, materials, lighting, choreography and all
camera transforms untouched — no rebuild, source preserved.

## Render settings

| Setting | Value |
|---|---|
| Source scene | `mithila_scene_v3_7_1.blend` (378 objects) |
| Engine | Blender 4.5.18 EEVEE Next, 64 TAA samples |
| Resolution | 960 × 600, 100 % |
| Frame range | 1–84 @ **24 fps** (3.5 s) |
| Colour management | AgX — Medium High Contrast |
| Output frames | `renders_v3_8/anim_{hero,front}/f_0001–f_0084.png` |

## Cameras

- **`anim_hero/`** — `CamHeroFront` (approved V3.7.1): location
  (16, 33, 9.5), 35 mm, target (−1.5, 0, 4.2) — primary hero.
- **`anim_front/`** — `CamF` (0.5, 30, 6.2, 42 mm) — frontal reference.

## Deliverables (`renders_v3_8/`)

- `mithila_hero.mp4` — H.264, yuv420p, CRF 20, faststart (~240 KB)
- `mithila_front.mp4` — H.264, yuv420p, CRF 20, faststart (~180 KB)
- `hero_day_f60.png`, `hero_dusk_f84.png`
- `front_day_f60.png`, `front_dusk_f84.png`
- `contact_sheet_hero.jpg`, `contact_sheet_front.jpg` — 9 frames each
  (f1/15/30/45/58/66/72/80/84)
- `anim_hero/`, `anim_front/` — full PNG masters (84 each)

## Verification (numeric)

| Check | Hero | Front |
|---|---|---|
| Frames present | 84/84 | 84/84 |
| Mean luminance arc | 167.0 → 127.1 | 165.1 → 122.4 |
| Black/flicker frames | none (min = dusk level) | none |
| Max frame-to-frame Δ | 5.6 (f78, dusk transition) | 6.0 (f78) |
| Detached arch elements early | — | f30 arch zone: **0** warm/arch clusters |
| Five arches at f84 | integrated | 5 uniform clusters ~2400–2600 px each |

- Pavilion choreography confirmed: shell rise f56–68, arch assemblies
  f70–83 (V3.7 `scale_in` fix), dusk f70–80 — no floating elements.
- MP4s encoded from the PNG masters; PNG sequences are the masters.

## Notes

- No website code touched; videos not integrated anywhere yet.
- All previous scene versions and backups preserved.
