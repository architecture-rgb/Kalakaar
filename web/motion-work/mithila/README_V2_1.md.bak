# Mithila Torana — Assembly Prototype v2.1 (facade fidelity revision)

Targeted refinement of v2. v1 preserved in `mithila-v1-backup/`,
v2 scene/renders preserved (`mithila_scene_v2.blend`, `renders_v2/`,
`mithila_scene_v2.blend.bak`, `renders_v2_backup/`).

## Fixes in v2.1

**Facade openings (highest priority):**
- Removed the cross-shaped mullion bars entirely (they were the reported
  "cross marks" — an artefact I introduced, not in the references).
- Removed the oversized plaster frame panels (the "white placeholder"
  shapes).
- Openings rebuilt as layered arch panels: dark recessed surround
  (frame + shadow gap) → glass or warm-glow infill set proud → slender
  sill. Reads as a window/door, not a flat shape.
- **Bug fix:** v2's N/S arch panels were rotated inside-out (arch tops
  faced into the wall — proper rotations can't map panel-up to world-up
  for ±Y normals). `arch_panel` was rebuilt in the XZ plane (X=width,
  Z=up, Y=normal) with correct per-facing Euler rotations; all arches
  now upright and front-facing on all four sides.

**Curved bay:**
- Radius tightened 3.4 → 3.05, added plinth ring + two plaster string
  courses, arched lit door + two GF slits + one FF arch window on the
  camera-facing quadrant, tangent-oriented panels.

**Cameras (two, per brief):**
- `CamA` — facade-evaluation: eye-level inside the courtyard, straight
  onto the east bar's five-arch courtyard facade (the elevation
  composition). Used for `preview_facadeA*` and `clay_CamA_*`.
- `Cam` (hero) — wider three-quarter exterior from the SE, 38mm, dusk —
  used for the animation and `preview_heroB*`.

**Materials/lighting:**
- Brick noise scale refined (5.0, bump 0.9); trees rebuilt as
  two-stage trunks + 6-blob clustered crowns; lighting arc unchanged
  (chalk day → dusk + interior glow).

**Choreography:** same storey-phased assembly; facade panels now
settle (0.55→1 grow + ease over 12f, GF before FF) instead of popping.

## Files (`renders_v2_1/`)

- `preview_facadeA_mid.png` — CamA, frame 50, day: **best facade eval**
- `preview_facadeA.png` — CamA, frame 72, dusk (courtyard is deeply
  shadowed at dusk — expected, darker than hero)
- `preview_heroB_mid.png` / `preview_heroB.png` — hero cam day/dusk
- `clay_CamA_f*.png`, `clay_Cam_f50.png` — clay checks
  (note: in clay all facade panels merge into wall colour — openings
  are material-driven, so clay only validates massing; frame 40+ in the
  enclosed courtyard reads flat by design)
- `comparison_{facadeA,facadeA_mid,heroB}_vs_ext02.jpg`,
  `comparison_hero_3up.jpg`, `comparison_v2_vs_v21.jpg`
- `contact_sheet_v2_1.jpg` + `sheet/f*.png` — 8 frames, hero cam
- `mithila_scene_v2_1.blend`, `build_mithila_v2_1.py`

## Remaining honest gaps

- Still a reconstruction; proportions estimated; arches are flat-panel
  illusions (no real openings) — fine at hero distance.
- Jaali/lattice screens from the elevation are not modelled.
- CamA courtyard view is shadowed at dusk by design; use the day frame
  for material judgement.
- ext-02's exact camera is not matched — heroB approximates its mood.
