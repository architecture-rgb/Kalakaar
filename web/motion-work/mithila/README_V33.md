# Mithila V3.3 — pavilion vs deeper-feature blockout test

**Status: two-variant preview — awaiting visual approval. No detailed
scene changes, no animation, no commits.**

## What was built

`build_blockout_v33.py` → `mithila_blockout_v33.blend` +
`renders_blockout_v33/`. Flat white / brick-red / dark-grey only.
Identical camera (40 mm, near-frontal) and shared composition for both
variants:

- Main plaster mass 22×8 m, G+1, parapet to z≈7.8
- Horizontal bands at GF head (z≈3.55) and FF head (z≈7.05)
- Left tall arched feature (world +X → image left), x≈8.6
- Right brick-clad volume full height (world −X → image right), x≈−8.8
- Asymmetric GF windows + arched door; rectangular FF windows on plaster
- **Central feature x[−1.8, 3.2]** (~5 m wide, centre ≈ image 47 %),
  projecting 0.5 m proud for a visible shadow

## The two interpretations

**A — short raised pavilion** (`blockout_A_pavilion.png`)
Brick box sitting *on* the roof/parapet: z 7.0–9.3. Five narrow arches
(w 0.85, ~1.6 m tall) grouped inside, brick piers/spandrels, base band +
cornice. Everything below stays white plaster — FF windows, bands,
GF arrangement all visible beneath. Matches the reading that the
reference arches occupy only the top ~25 % of the facade.

**B — deeper raised feature** (`blockout_B_deeper_feature.png`)
Brick volume from the FF slab up: z 3.4–9.3, still ending above the GF
window zone. Five taller arches (h_rect 2.3) in its upper zone, two
small rectangular windows on its FF face, GF below stays plaster.
Tests whether the reference feature is a taller central block rather
than a rooftop pavilion.

## Deliverables

- `renders_blockout_v33/blockout_A_pavilion.png`
- `renders_blockout_v33/blockout_B_deeper_feature.png`
- `renders_blockout_v33/comparison_A_vs_ext02.jpg`
- `renders_blockout_v33/comparison_B_vs_ext02.jpg`
- `renders_blockout_v33/comparison_A_vs_B.jpg`
- `renders_blockout_v33/overlay_A_ext02.png`
- `renders_blockout_v33/overlay_B_ext02.png`

## Structural assumptions (explicit)

- Feature width ~5 m and centre ~47 % across the facade — from corrected
  landmarks (arch group x830–1260 of facade x150–2048).
- Arches: five, narrow, tall; count inferred from column clusters.
- Pavilion projection 0.5 m; enough to cast a shadow line at this sun
  angle but not exaggerated.
- Left feature kept as a tall arch on plaster (curved-bay interpretation
  deferred — flat arch chosen for the blockout).
- No claim of exact reconstruction; proportions are landmark-derived
  estimates.

## What to judge

Which silhouette matches `exterior-02.jpg`: a compact rooftop pavilion
(A) or a taller central brick block rising through the FF zone (B)?
Once chosen, the same correction applies to `build_mithila_v3_1.py`
(one targeted edit, not a rebuild).
