# Mithila Torana — Architectural Assembly Prototype

Reconstructed 3D scene + assembly animation for the Kalakaar homepage hero
motion-art study. **This is a reconstruction, not the client model.** No
original 3D source exists in the repository; the model was built
parametrically in Blender from the project's 2D references.

## Files

- `build_mithila.py` — full parametric scene builder (run with Blender)
- `render_anim.py` — renders the 72-frame animation from the saved .blend
- `mithila_scene.blend` — saved Blender project (Blender 4.5.18 LTS)
- `renders/preview_{stageA,stageC,stageE,final}.png` — stage stills, 960×600
- `renders/anim/f_0001.png … f_0072.png` — full frame sequence
- `renders/contact_sheet.jpg` — 8-frame contact sheet
- `renders/mithila_assembly.mp4` — 3 s preview (H.264, ~343 KB)
- `renders/mithila_assembly.webm` — 3 s preview (VP9, ~114 KB)

## Rebuild

```bash
blender -b --python build_mithila.py      # builds scene + preview stills
blender -b --python render_anim.py        # renders all 72 frames
ffmpeg -framerate 24 -i renders/anim/f_%04d.png -c:v libx264 -pix_fmt yuv420p mithila_assembly.mp4
```

Portable Blender 4.5.18 LTS lives at `~/tools/blender/blender`
(extracted tarball; EEVEE Next renders headless on this machine's
AMD iGPU — no CUDA required).

## Scene

- Two parallel G+1 bars (~8.5 × 16 m each) flanking a courtyard, linked by a
  single-storey entrance wing — footprint inferred from `floor-plan.png`
  (two dense bar regions separated by a gap; absolute dimensions assumed,
  see below).
- Curved half-round bay (~r 3.3 m, full height) on the SE corner of the
  east bar — the signature curved façade element seen in the renders.
- Arched ground-floor windows on both bars' long facades, arched entrance
  on the wing, horizontal glazing bands on the upper floor, slit windows
  on the curved bay.
- Roof: parapets, pergola (posts + slats) on the east-bar terrace, roof
  planters, stair bulkhead, boundary wall, planting, trees, courtyard
  paving.
- Materials: procedural noise-textured brick, plaster, concrete, glass,
  wood, foliage — restrained approximations of the render palette.

## Animation (72 frames @ 24 fps = 3 s)

| Frames | Stage |
|---|---|
| 1–8   | Warm chalk field; the verified elevation drawing stands as a backdrop sheet; site dressing scales in |
| 8–34  | Building masses rise into position from below, staggered |
| 30–46 | Arched openings and glazing resolve (scale-z pop, staggered) |
| 38–56 | Roof, pergola, planters and enclosure elements rise into place |
| 56–66 | Elevation sheet fades out |
| 60–70 | Light settles to dusk — cool world, low warm sun, windows emit warm light — matching the evening character of `exterior-02.jpg` |
| 72    | Final composed frame |

Fixed camera throughout (50 mm equiv., 3/4 front view). No camera move in
v1, per brief.

## Modelling assumptions (documented, not verified)

- **Dimensions are assumed.** The floor plan gives proportions but no
  dimension strings were legible; footprint/bar sizes are estimated from
  the ~5,000 sq ft brief (≈465 m², assumed G+1 → ~230 m² footprint).
- **Room-level interior is not modelled** — only exterior massing.
- The curved bay is modelled as a full-height half-cylinder; the renders
  suggest it may be partial-height — unverified.
- Upper-floor glazing is simplified to horizontal bands; exact window
  rhythm on side/rear facades is approximate.
- Pergola, planters and trees are representative, not surveyed.
- Material colours are sampled-by-eye from the renders, not photogrammetry.

## Fidelity status vs references

- **Silhouette/massing:** plausible two-bar + courtyard + curved-bay
  composition consistent with `floor-plan.png` and the exterior renders,
  but proportions are estimated — **not verified against the client's
  design intent**.
- **Camera:** a generic 3/4 view; it does **not** pixel-match
  `exterior-02.jpg` (impossible without the original camera/data).
- **Lighting:** day→dusk settle approximates the evening mood of
  `exterior-02.jpg`; exact sun position is guessed.
- **Known gaps:** no interior, no detailed façade articulation (balustrade
  profiles, jaali screens, material junctions), flat shading detail,
  no entourage beyond trees/planters.

## Export plan (for website use, not yet produced)

- Sequence: 72 frames → decimate to ~60 for web; render hero stills at
  1600×1000 for the final frame (poster = frame 72).
- Format: WebP q≈80, ~960×600 → est. 18–28 KB/frame ≈ **1.2–1.7 MB**
  total; AVIF could halve it. Lazy-load below the fold.
- Scrub mechanism: reuse the `DesignStudy` scroll/drag pattern —
  frame index driven by scroll position, no rAF loop,
  `prefers-reduced-motion` → static final frame.
- Mobile: same sequence; frames are lightweight enough that no separate
  mobile cut is needed at this resolution.

## Environment

- Blender 4.5.18 LTS portable (`~/tools/blender/`), EEVEE Next,
  64 TAA samples, AgX Medium High Contrast.
- Headless render ~2.5 s/frame at 960×600 on AMD Radeon 610M iGPU.
- ffmpeg for video; Python venv at `web/motion-work/venv` (PIL/numpy/cv2)
  for contact sheets and checks.
