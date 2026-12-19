# Mithila Torana — Assembly Prototype v2 (revision)

Evidence-based rebuild of the v1 prototype. v1 is preserved untouched in
`mithila-v1-backup/` and `renders/` + `mithila_scene.blend`.

## What changed vs v1

**Architecture (from elevation.png + floor-plan.png + exteriors):**
- Facade language rebuilt around the elevation's actual rhythm: **five tall
  arched openings** per long facade at ground floor (recessed frame + dark
  reveal + warm lit infill), five smaller arched windows above, expressed
  on all four faces of both bars plus both connectors.
- Arched openings now have real depth illusion: plaster frame → dark reveal
  → infill (lit glow or mullioned glass).
- GF arches on courtyard faces are **lit at dusk** (emissive infill) —
  matching the warm glowing colonnade visible in exterior-02.
- Added **balconies** with glass railings on upper floor (slab + glass +
  steel top rail + posts), roof pergola with beams, stair bulkheads,
  parapet copings, boundary-wall piers, lawn panels, hedges, driveway.
- Curved bay retained (SE corner of east bar) with slit windows + arched
  lit door, now with plaster cap ring.

**Materials/lighting:**
- Darker exposed brick (stronger noise + bump), warm plaster, near-black
  bronze frames, dark reflective glass, steel, warmer ground/lawn.
- Lighting arc: neutral chalk day → dusk settle (cool blue-grey world,
  low warm sun, warm interior glow through arches + glass emission).
  Final frame mean luminance 132 vs exterior-02's 143 — close.

**Choreography (still 72f @24fps, fixed camera):**
- Site dressing → plinths → GF walls → slabs → FF walls → parapets
  (masses rise bottom-up, phased by storey) → facade panels resolve
  (grow-in) → glow infill → roof furniture → sheet fades → dusk + glow.

**Camera:** 38mm, position (21,-30,8) — lower/wider than v1 to match
exterior-02's eye-level dusk 3/4 composition with surroundings visible.

## Files

- `build_mithila_v2.py` — parametric builder (515 objects)
- `mithila_scene_v2.blend`
- `renders_v2/preview_clay.png` — clay-model check (neutral lighting)
- `renders_v2/preview_mid.png` — frame 50, assembled in daylight
- `renders_v2/preview_final.png` — frame 72, dusk hero frame
- `renders_v2/comparison_ext02.jpg` — side-by-side vs exterior-02
- `renders_v2/comparison_3up.jpg` — ref / day / dusk
- `renders_v2/contact_sheet_v2.jpg` — 8 frames (6,14,24,34,44,54,64,72)
- `renders_v2/sheet/f*.png` — the 8 sheet frames

## Known fidelity gaps (unchanged in kind, reduced in degree)

- Proportions still estimated; not the client model.
- Arches are flat panels with reveal illusion, not real openings —
  acceptable at hero distance, visible up close.
- Jaali/lattice screens hinted in elevation are not modelled.
- Camera approximates exterior-02's mood/angle but is not matched to it.
- Clay preview exposure is approximate (EEVEE brightness quirk).

## Rebuild

```bash
blender -b --python build_mithila_v2.py   # scene + 3 previews
blender -b --python render_sheet.py       # 8 sheet frames
blender -b --python render_anim_v2.py     # full 72f (not yet created — copy render_anim.py, point at v2 blend)
```
