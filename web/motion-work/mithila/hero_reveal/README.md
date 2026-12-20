# Mithila hero v2 — assembly hold → photo reveal → cinematic move

**Status: preview rendered — awaiting client review. NOT integrated.**
Deployed asset `web/public/images/projects/mithila-torana/mithila-hero.mp4`
is untouched (still the approved V3.8.1 render loop).

## Audit findings (Phase 1)

- Deployed video = `renders_v3_8_1/mithila_hero.mp4` (byte size identical,
  960×600, 24 fps, H.264/yuv420p, 5.0 s, no audio, faststart).
- Scene source: `mithila_scene_v3_7_1.blend` (unmodified).
- Assembly audit: per-frame diff of the 120 PNG masters shows all motion
  ends by ~f83; f84–f120 are bit-identical holds of the completed dusk
  building. The 3D build already reaches a fully completed state — the
  missing piece was the reveal into the real photograph, not more
  assembly. No Blender re-render was needed or done.
- Target photo: `web/public/images/projects/mithila-torana/exterior-06.jpg`
  (2048×1152, real project photograph — used as-is, only centre-cropped
  to 16:10 and resized; no generative editing).

## Timeline (300 frames @ 24 fps = 12.5 s, 960×600)

| frames   | time      | content                                            |
|----------|-----------|----------------------------------------------------|
| 0–107    | 0–4.5 s   | approved masters f_0001–f_0108 (assembly + ~1 s hold)|
| 108–131  | 4.5–5.5 s | 1.0 s cross-dissolve, completed render → photo @100% |
| 132–263  | 5.5–11.0 s| Ken Burns: zoom 1.00→1.06, ±14 px drift, smootherstep |
| 264–299  | 11.0–12.5 s| clean final hold (bit-identical frames)           |

- Dissolve alpha uses smootherstep (zero velocity at both ends).
- Camera move uses smootherstep for zoom and drift — no sudden
  acceleration; ends at rest into the hold.
- No loop reset: video ends holding the final photo frame; the existing
  hero-video.tsx behaviour (play once, hold last frame, pause off-screen,
  reduced-motion poster) is unchanged and compatible.

## Files

- `build_hero.py` — regenerates the whole frame sequence.
- `frames/f_0000.png`–`f_0299.png` — 300 PNG masters.
- `mithila-hero-v2.mp4` — H.264, CRF 21, 1.80 MB (quality candidate).
- `mithila-hero-v2-crf23.mp4` — same timeline, CRF 23, 1.39 MB (smaller).
- `review/0*.png` — PNG stills: assembly hold, dissolve midpoint,
  first photo frame, move midpoint, final frame.
- `review/video/*.png` — same moments extracted from the encoded MP4.

## To integrate (after approval)

Copy the chosen MP4 over
`web/public/images/projects/mithila-torana/mithila-hero.mp4` and
(optionally) regenerate `mithila-hero-poster.jpg` from `f_0299.png` so
reduced-motion users see the same final photograph. No component changes
required.

## v3 — directional wipe reveal (current candidate)

v2's 1 s full-frame cross-dissolve produced double-exposure ghosting
because the render and photo have different camera angles. v3 replaces
it with a soft-edged vertical wipe: a 56 px feathered mask edge sweeps
left→right over 20 frames (0.83 s, smootherstep-eased). The photo is
revealed progressively; the render stays fully concealed behind the
mask — no silhouette overlap. Verified: <0.4% of sampled pixels sit in
the feather band during the wipe, everything else is pure render or
pure photo.

Timeline (296 frames @24fps = 12.33 s): render f0–107 → wipe f108–127 →
Ken Burns f128–259 (unchanged easing) → final hold f260–295.

- `build_hero_wipe.py` — regenerates `frames_wipe/` + `review_wipe/`.
- `mithila-hero-v3.mp4` — CRF 21, 1.66 MB.
- `mithila-hero-v3-crf23.mp4` — CRF 23, 1.28 MB.
- Both: h264/yuv420p, 960×600, 24 fps, faststart, no audio.
- v2 candidates left untouched for comparison.

## v4 — KICON brand-signature ending (preview candidates)

v3 sequence preserved bit-exact through f234. From f235 (~0.85 s before
end) KICON fades in over the still-moving photograph with a slight
scale-up (smootherstep), settling by f274 into the final hold.

KICON.jpeg (1600×1600, white line-art on black) is cropped to the mark
(1348×648), black background dropped via luminance→alpha, tinted
charcoal #343630 — no rectangular box. Two treatments:

- **A** `mithila-hero-v4-a.mp4` — 520px wide, centred-left (cx 262,
  cy 250), opacity 0.90. House stays clear on the right.
- **B** `mithila-hero-v4-b.mp4` — 360px wide, low-left (cx 310,
  cy 420), opacity 0.55. Smaller, subtler integration.

Both: 296 frames @24fps = 12.33s, h264/yuv420p, faststart, no audio,
CRF21 (A: 1.73 MB, B: 1.70 MB). Frames f0–f234 are hardlinks to the
approved v3 PNGs; only f235–f295 are recomposited.
`build_hero_v4.py` regenerates both; stills in `review_v4/` +
`review_v4/video/`. Production video NOT replaced — awaiting review.

## v5 — KICON brand reveal ending (preview candidates)

v4 overlay treatments discarded per client direction. v5 uses the
actual `web/public/KICON.jpeg` verbatim — full image incl. its black
field, no cropping of the mark, no tinting, no transparency tricks.

Frames f0–f259 are the approved v3 sequence (hardlinks). f260–f359
(~4.2s) is the new ending: the exterior-06 photo blurs
(Gaussian 0→13/8), desaturates and dims while KICON fades in centred
and runs one continuous eased zoom (smootherstep, no velocity
reversal) through the final hold.

- **A** `mithila-hero-v5-a.mp4` — house fades to 55% brightness /
  35% saturation / 13px blur; KICON ~full-height (base 575px,
  zoom .72→1.05). 15.0s, 2.02MB.
- **B** `mithila-hero-v5-b.mp4` — house stays more present (70% /
  50% / 8px); KICON smaller (base 470px, zoom .80→1.02), emerges more
  gradually. 15.0s, 2.03MB.

Both h264/yuv420p 960×600 24fps faststart no-audio CRF21.
`build_hero_v5.py` regenerates; stills in `review_v5/` +
`review_v5/video/`. Production NOT replaced — awaiting review.

## v5c — revised KICON reveal (centred hero element)

v5a/b were too large (near full-bleed). v5c: approved v3 through f259;
f260–f359 the house stays full-frame with a *gradual* blur ramp
(0→8px), brightness →0.82, contrast →0.90 — recognisable throughout.
Actual `web/public/KICON.jpeg` fades in centred as a contained
rectangle: final width 510px = **53.1% of frame** (height 87.5%),
scale 0.90→1.00 then gentle continuous zoom to ~1.03.

- `mithila-hero-v5c.mp4` — 360f @24fps = 15.0s, h264/yuv420p,
  faststart, no audio, CRF21, 2.02MB.
- `build_hero_v5c.py` regenerates `frames_v5c/` + `review_v5c/`
  (reveal_early/middle/final PNGs + video/ grabs).
- v3/v4/v5a/v5b untouched; production NOT replaced.

## v5c — APPROVED & IN PRODUCTION (2026-12-20)

Client approved `mithila-hero-v5c.mp4`. Promoted to
`web/public/images/projects/mithila-torana/mithila-hero.mp4`;
`mithila-hero-poster.jpg` regenerated from `frames_v5c/f_0359.png`
(centred KICON over blurred house — matches the video ending).
`hero-video.tsx` unchanged. Verified on prod build :3000 desktop +
mobile: plays once to 15.0s end, holds final frame, poster loads,
0 console errors. Previous candidates (v2/v3/v4/v5a/v5b) preserved.
