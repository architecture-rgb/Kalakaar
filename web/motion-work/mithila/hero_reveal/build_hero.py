#!/usr/bin/env python3
"""Assemble the Mithila hero video v2 frame sequence.

Timeline (24 fps, 960x600):
  f0-107   : approved V3.8.1 render masters f_0001-f_0108
             (assembly completes ~f84, then ~1 s completed hold)
  f108-131 : 1.0 s cross-dissolve, completed render -> exterior-06 photo
             (photo at 100% scale, smoothstep alpha)
  f132-263 : 5.5 s cinematic camera move on the photo
             (zoom 1.00 -> 1.06, subtle horizontal drift, smootherstep)
  f264-299 : 1.5 s clean final hold

Output: frames/f_XXXX.png (300 frames) + review/*.png stills.
Does not modify any approved source or deployed asset.
"""

import shutil
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent
MOTION = ROOT.parent
RENDER_FRAMES = MOTION / "renders_v3_8_1" / "anim_hero"
PHOTO = (
    MOTION.parent.parent
    / "public/images/projects/mithila-torana/exterior-06.jpg"
)
OUT_FRAMES = ROOT / "frames"
OUT_REVIEW = ROOT / "review"

W, H = 960, 600
FPS = 24

# --- timeline ---
N_RENDER = 108          # frames 0..107  -> masters f_0001..f_0108
N_DISSOLVE = 24         # frames 108..131
N_MOVE = 132            # frames 132..263
N_HOLD = 36             # frames 264..299
TOTAL = N_RENDER + N_DISSOLVE + N_MOVE + N_HOLD  # 300 -> 12.5 s

# photo crop: source 2048x1152 -> 16:10 window
SRC = Image.open(PHOTO).convert("RGB")
sw, sh = SRC.size
crop_w = round(sh * W / H)          # 1843
crop_x0 = (sw - crop_w) // 2         # centred
crop_box = (crop_x0, 0, crop_x0 + crop_w, sh)
BASE = SRC.crop(crop_box)           # 1843x1152, exactly 16:10

# photo at 100% scale, pre-resized once for the dissolve
PHOTO_Z1 = BASE.resize((W, H), Image.LANCZOS)

RENDER_LAST = Image.open(RENDER_FRAMES / "f_0108.png").convert("RGB")


def smootherstep(t: float) -> float:
    t = min(max(t, 0.0), 1.0)
    return t * t * t * (t * (t * 6 - 15) + 10)


def photo_frame(progress: float) -> Image.Image:
    """Ken Burns frame: zoom 1.0->1.06 + horizontal drift, eased."""
    s = smootherstep(progress)
    z = 1.0 + 0.06 * s
    cw = BASE.width / z
    ch = BASE.height / z
    # drift: -14 -> +14 source px across the move (~+-7 output px)
    cx = BASE.width / 2 + (-14.0 + 28.0 * s)
    cy = BASE.height / 2
    left = min(max(cx - cw / 2, 0.0), BASE.width - cw)
    top = min(max(cy - ch / 2, 0.0), BASE.height - ch)
    return BASE.crop(
        (int(left), int(top), int(left + cw), int(top + ch))
    ).resize((W, H), Image.LANCZOS)


def blend(a: Image.Image, b: Image.Image, alpha: float) -> Image.Image:
    """alpha=0 -> a, alpha=1 -> b."""
    return Image.blend(a, b, alpha)


def save(img: Image.Image, idx: int) -> None:
    img.save(OUT_FRAMES / f"f_{idx:04d}.png", optimize=True)


def main() -> None:
    OUT_FRAMES.mkdir(parents=True, exist_ok=True)
    OUT_REVIEW.mkdir(parents=True, exist_ok=True)

    # 1) approved render masters
    for i in range(N_RENDER):
        src = RENDER_FRAMES / f"f_{i + 1:04d}.png"
        shutil.copyfile(src, OUT_FRAMES / f"f_{i:04d}.png")

    # 2) cross-dissolve: completed render -> photo at 100%
    for j in range(N_DISSOLVE):
        alpha = smootherstep(j / (N_DISSOLVE - 1))
        save(blend(RENDER_LAST, PHOTO_Z1, alpha), N_RENDER + j)

    # 3) camera move on the photograph
    for j in range(N_MOVE):
        save(photo_frame(j / (N_MOVE - 1)), N_RENDER + N_DISSOLVE + j)

    # 4) final hold
    final = photo_frame(1.0)
    for j in range(N_HOLD):
        save(final, N_RENDER + N_DISSOLVE + N_MOVE + j)

    # review stills
    stills = {
        "01_assembly_complete.png": 96,    # mid completed-hold of render
        "02_transition_midpoint.png": 120,  # centre of dissolve
        "03_first_photo_frame.png": 132,
        "04_move_midpoint.png": 197,
        "05_final_frame.png": TOTAL - 1,
    }
    for name, idx in stills.items():
        shutil.copyfile(OUT_FRAMES / f"f_{idx:04d}.png", OUT_REVIEW / name)

    print(f"wrote {TOTAL} frames @ {FPS} fps -> {OUT_FRAMES}")


if __name__ == "__main__":
    main()
