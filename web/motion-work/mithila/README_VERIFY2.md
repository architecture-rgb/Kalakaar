# Mithila V3.2 — corrected landmark map & blockout re-evaluation

Image-analysis only. No geometry, animation, or website changes.
Reference: `exterior-02.jpg`, original 2048×1152. Annotation:
`renders_blockout/annotated_ext02_v32.png`.

## Corrected landmarks (px → normalized by 2048×1152)

User-supplied anchors (given in a 1648 px-wide annotation, scaled ×1.2427):
left arch x≈200–325→**248–404**; five-arch feature x≈650–1030→**808–1280**.
Vertical extents refined from luminance/edge profiles.

| # | Region | px box (x0,y0,x1,y1) | normalized (x0,y0,x1,y1) | Basis |
|---|---|---|---|---|
| 1 | Left single tall arch | 248,270 → 404,800 | .121,.235 → .197,.695 | user x-range; y = dark opening zone (uncertain bottom) |
| 2 | Five-arch group | 830,110 → 1260,290 | .405,.096 → .615,.252 | column profile: 5 dark clusters ~x860/950/1040/1140/1225 |
| 3 | Central volume extent (est.) | 790,90 → 1310,540 | .386,.078 → .640,.469 | brick/dark zone; base uncertain ±80 px |
| 4a | Plaster facade, left of volume | 404,290 → 790,800 | .197,.252 → .386,.695 | lit plaster band between features |
| 4b | Plaster facade, right of volume | 1310,290 → 1470,800 | .640,.252 → .717,.695 | narrow plaster strip before brick volume |
| 5 | Right brick volume | 1470,95 → 2048,830 | .717,.083 → 1.0,.720 | red-dominant mass; right edge cropped by frame |
| 6 | FF window zone | 300,290 → 1470,545 | .146,.252 → .717,.473 | mid facade band (rectangular windows inferred) |
| 7 | GF window/entrance zone | 300,545 → 1470,800 | .146,.473 → .717,.695 | lower facade, scattered dark openings |
| 8 | Horizontal band candidate | y≈285–300 | — | edge peak at y≈292 |
| 9 | Horizontal band candidate | y≈520–575 | — | sustained edge peak y≈450–570 |
| 10 | Base / boundary / ground | y≈800–860+ | — | building meets foreground |

## Ambiguities (documented, not invented)

- **Left arch bottom**: dark region runs y≈410–790 but includes shadowed
  wall/plinth — true arch extent uncertain (boxed conservatively).
- **Central volume base**: arches clearly end ~y290; whether the brick
  volume continues to ~y530 or the plaster FF resumes there is unclear.
  The volume may be a *raised pavilion* whose base is the FF parapet.
- **Right volume left edge** (~x1470): transition from plaster strip to
  brick is gradual in the dusk render.
- **Band positions**: two candidate horizontal lines (y≈292, y≈547);
  which are architectural bands vs window heads is unresolved.
- **Elevation vs exterior-02**: elevation sheet appears to show two
  arch-bearing zones — still unexplained; possibly a different facade or
  a misread of dense line work.

## Blockout re-evaluation (mithila_blockout.blend, Cam 40 mm)

Projected blockout landmarks into render space, normalized within each
image's own building bbox (blockout bbox px x[38,933] y[115,468];
ref bbox est. x[150,2048] y[95,830]).

| Feature | Ref (norm.) | Blockout (norm.) | Verdict |
|---|---|---|---|
| Left arch x-position | 0.05–0.13 | 0.06–0.18 | **aligns** (blockout slightly wider) |
| Left arch height | 0.24–0.96 | 0.21–0.94 | **aligns** |
| Arch-group centre | ~0.47 | ~0.55 | **misplaced ~8% right** (world +X by ~1.5–2 m) |
| Arch-group width | 0.23 of facade | 0.32 of facade | **too wide** (~6.8 m vs ~5 m) |
| Arch-group height | top ~25% of building | top ~65% | **proportion mismatch** — ref arches occupy only the upper quarter; either the volume is a short raised pavilion or the building is taller below |
| Right brick volume | x≥0.70, full height | x 0.82–0.97, full height | **aligns**, slightly narrower in blockout |
| GF window zone | y 0.60–0.96 | y ~0.81 | **aligns** |
| Horizontal bands | y≈0.27, ~0.55–0.62 | y≈0.17, 0.58 | upper band too high in blockout |

## Cannot be established from references

- Exact arch count inside the group (5 assumed from column clusters).
- True depth/projection of the central volume.
- Whether the left "feature" is a flat arch, curved bay, or tower.
- Interior window counts in GF/FF zones.
- Parapet/cornice profiles.

## Next step (pending approval)

Corrected proportions for one targeted V3.3 pass: shift arch group ~2 m
toward image-left, narrow volume ~25%, reduce its height so arches occupy
the top ~25–30% of the facade, verify band heights. Awaiting visual
review of `annotated_ext02_v32.png`.
