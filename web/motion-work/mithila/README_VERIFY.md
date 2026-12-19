# Mithila V3.2 — facade verification (blockout)

**Status: verification checkpoint — no rebuild, no animation, awaiting approval.**

## 1. Scene/file verification

- Renders in `renders_v3_1/` were produced by `build_mithila_v3_1.py` →
  `mithila_scene_v3_1.blend` (both timestamped Dec 19 07:23; renders 07:23–24).
- Object audit at frame 84 confirms the raised volume exists and is placed:
  - `CV_*` shell: x[-6.75, 2.75], y[8.95, 9.56], z[3.67, 8.53] — projects
    ~0.45 m proud of the facade (y=9.0), rises ~0.7 m above main parapet.
  - Five `CV_ring_*` surrounds at x = -4.8…0.4, z 4.60–7.48; `CV_glass_*`
    infill 0.6 m behind the face; `CV_pier_*` brick divisions between.
  - `RBV_body` right volume x[7.9, 10.9], full height.
  - `CamF` at (0.5, 30, 6.2) → looks at (0, 4, 3.9): near-frontal on the
    south facade. Correct.
- **Conclusion: the geometry is present and positioned as reported.** The
  mismatch is therefore *readability*, not absence: at dusk the brick
  volume and plaster facade have similar luminance, the volume projects
  only ~0.4 m, and five dark arch-glass slots in a row can still read as
  "arches repeated across the facade".

## 2. Landmark extraction from exterior-02.jpg (2048×1152, dusk)

Method: luminance/edge profiles + colour-classified ASCII map
(brick = red-dominant, dark = openings). Coordinates are **estimates
(±30–50 px)** — please correct against the annotated image.

| Landmark | Image coords (px) | Confidence |
|---|---|---|
| Sky / roofline top of feature | y ≈ 95 | medium |
| Five-arch central group | x ≈ 950–1420, arches ~x1000/1085/1170/1255/1340, y ≈ 115–285 | medium-high (5 dark columns resolved) |
| Left arched/curved feature | x ≈ 560–860, y ≈ 100–300 | low-medium (solid dark-brick region) |
| Right brick volume | x ≈ 1460–2048+, y ≈ 95–830 (extends to right edge) | medium |
| Main plaster facade | x ≈ 200–1460, y ≈ 290–800 | medium |
| Strong horizontal band zone | y ≈ 450–570 (sustained edge peak) | medium |
| GF window/door zone | y ≈ 560–700, scattered dark openings | low-medium |
| Building base / foreground | y ≈ 700–830 | medium |

Elevation (`elevation.png`) shows the same ordering — left solid feature,
central arch group(s), right window/void zones — but its line work is
dense; exact storey assignment is uncertain. **Discrepancy documented:**
the elevation appears to show *two* arch-bearing zones (cols ~44–62 and
~67–85 of the sheet) which may be one wide feature, two volumes, or a
single feature plus side windows — unresolved without a cleaner read.

## 3. Blockout scene

`build_blockout.py` → `mithila_blockout.blend` + `renders_blockout/`:
flat white plaster mass, red brick central volume with five dark arch
panels, red left feature, red right volume, dark rectangular GF/FF
windows, two horizontal bands. Near-frontal 40 mm camera.

Files:
- `renders_blockout/blockout_front.png` — blockout render
- `renders_blockout/blockout_vs_ext02.jpg` — side-by-side
- `renders_blockout/overlay_blockout_ext02.png` — 50 % alpha overlay
- `renders_blockout/annotated_ext02.jpg` — reference with landmark boxes

## 4. The actual discrepancy (honest read)

1. **Geometry exists** — the five arches are grouped in a raised brick
   volume in the scene (verified bounds above).
2. **But it doesn't read as a distinct volume** — projection (0.4 m) and
   material contrast (brick vs plaster at dusk) are too weak; the five
   dark arch slots dominate the silhouette and look like arches repeated
   on the facade.
3. **Proportion uncertainty** — the reference feature may be wider/taller
   or positioned differently than my estimate (feature centre ~54 % across
   the facade, i.e. slightly right of centre).
4. **Elevation ambiguity** — the sheet may show the feature composition
   differently than exterior-02; needs a definitive read.

## 5. Decision needed before further modelling

Please check `annotated_ext02.jpg` and `overlay_blockout_ext02.png`:
- Are the landmark boxes in the right places?
- Does the blockout composition read as the reference?
- Is the central feature really one volume, and are the arches inside it?

Then I can correct proportions/contrast (deeper projection, stronger
brick/plaster separation, possibly taller volume) in one targeted pass.
