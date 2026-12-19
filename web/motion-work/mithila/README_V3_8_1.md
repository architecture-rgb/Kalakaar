# Mithila Torana — V3.8.1 final hold / loop polish

**Status: complete — awaiting final approval.** Timeline extended to
120 frames; frames 85–120 hold the exact completed state of frame 84.
Source scene `mithila_scene_v3_7_1.blend` **not modified** — the hold was
achieved by rendering frames 85–120 with `frame_start=85, frame_end=120`
in memory only; the .blend file is byte-identical.

## Hold verification (before rendering)

- Audited all 1001 animation f-curves + material node curves:
  **max keyframe = f83, zero f-curve modifiers** → every channel holds
  its last keyed value; nothing moves or changes after f84.
- No explicit hold keys were needed — constant extrapolation already
  produces the required freeze. Rendered f84 vs f120:
  **max pixel diff = 0, bit-identical** for both cameras.
- Hold section f110–f120 vs f120: max pixel diff = 0 (perfectly static).

## Frames 1–84 integrity

Frames 1–84 are **literal file copies** of the approved V3.8 PNG masters
(`renders_v3_8/anim_*/f_0001–0084.png`) — pixel-identical by construction,
not re-rendered.

## Deliverables (`renders_v3_8_1/`)

- `mithila_hero.mp4` — CamHeroFront, 120f @24fps (5.0 s), H.264/yuv420p,
  CRF 20, faststart
- `mithila_front.mp4` — CamF, same specs
- `anim_hero/`, `anim_front/` — 120 PNG frames each (masters)
- `contact_sheet_hero.jpg`, `contact_sheet_front.jpg` — 12 frames each
  spanning assembly → hold
- `loop_preview_hero.mp4`, `loop_preview_front.mp4` — f109–120 hold +
  f1–12 restart, for judging the loop reset
- `README_V3_8_1.md`

## Loop-reset assessment (f120 → f1)

- Mean absolute difference ≈ **44/255 (~17 %)** — completed dusk
  building vs empty daylight site.
- This is a **hard cut**, and it is visually noticeable: the eye expects
  either a continuation or a designed transition. For a homepage loop
  it is acceptable if the hold is long enough to register the finished
  image (here ~1.5 s of hold); the reset itself reads as "the render
  restarted", which is standard for assembly loops but not seamless.
- No crossfade or reverse was added, per instructions. If the reset
  proves distracting in situ, options are: (a) shorten hold, (b) end
  the clip before the loop point and let the page control playback, or
  (c) a designed dip-to-colour — all website-side decisions, none made.

## Notes

- V3.8 renders and all earlier versions/backups preserved untouched.
- No website code modified; videos not integrated.
