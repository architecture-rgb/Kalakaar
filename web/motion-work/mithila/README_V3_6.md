# Mithila Torana — V3.6 final animation render

**Status: complete.** Full 84-frame sequence rendered from the approved
`mithila_scene_v3_5_2.blend`. Scene, geometry, materials, cameras and
animation curves untouched — verified backup taken first
(`mithila-v3_5_2-scene-backup.blend`).

## Render settings

| Setting | Value |
|---|---|
| Source scene | `mithila_scene_v3_5_2.blend` (377 objects) |
| Engine | Blender 4.5.18 EEVEE Next, 64 TAA samples |
| Resolution | 960 × 600, 100 % |
| Frame range | 1–84 @ **24 fps** (3.5 s) |
| Colour management | AgX — Medium High Contrast, PNG RGBA frames |
| Output | `renders_v3_6/anim_{front,hero}/f_0001–f_0084.png` |

## Cameras

- **`anim_front/`** — `CamF` frontal architectural view (0.5, 30, 6.2,
  42 mm) — the elevation/arch-read shot.
- **`anim_hero/`** — `Cam` three-quarter hero (24, −26, 9.5) — the
  presentation shot.

## Deliverables (`renders_v3_6/`)

- `anim_front/f_0001.png … f_0084.png` — full PNG sequence
- `anim_hero/f_0001.png … f_0084.png` — full PNG sequence
- `mithila_front.mp4` — H.264 yuv420p, CRF 20, faststart (~180 KB)
- `mithila_hero.mp4` — H.264 yuv420p, CRF 20, faststart (~240 KB)
- `contact_sheet_front.jpg`, `contact_sheet_hero.jpg` — 8 frames each
  (f10/25/40/55/62/68/74/84)

## Verification (numeric)

- **Frame count:** 84/84 per camera, no missing frames.
- **Lighting arc:** front mean luminance 163.6 (f5, day) → 122.4 (f81+,
  dusk); hero 176.2 → 145.9. Smooth monotonic settle f66–81, no jumps.
- **No flicker/black frames:** min frame mean = dusk level (122/146),
  max = day level — no dips or blowouts.
- **Pavilion choreography:** shell rise f56–68 precedes arch-opening
  settle f62–76 (animation data unchanged from approved V3.5.2); ASCII
  checks at f60/66/72/80 show the five-arch group assembling then
  resolving into five consistent lit interiors.
- **Five-arch consistency at f84 (front):** five warm interior clusters
  at x≈329/381/434/485/537, ~2400–2600 px each — uniform, no missing or
  intersecting arches.
- **Final frame:** completed building, dusk lighting, all elements
  present.

## Caveats

- MP4s are lightweight (CRF 20); re-encode at lower CRF if the client
  needs maximum fidelity.
- PNG sequences are the masters — the MP4s are web-friendly proxies.
- No website files touched; nothing committed.
