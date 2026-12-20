#!/usr/bin/env python3
"""Assemble the Mithila hero video v3 — directional wipe reveal.

Same approved content as v2, but the 1 s cross-dissolve is replaced by a
soft-edged directional wipe: a vertical mask edge sweeps left->right,
fully revealing exterior-06.jpg while the completed 3D render stays
hidden behind it. No double exposure / silhouette ghosting.

Timeline (24 fps, 960x600, 296 frames = 12.33 s):
  f0-107    : approved V3.8.1 render masters f_0001-f_0108
              (assembly completes ~f84, then ~1 s completed hold)
  f108-127  : 0.83 s soft wipe, render -> photo @100% scale
  f128-259  : 5.5 s Ken Burns on the photo (zoom 1.00->1.06 + drift)
  f260-295  : 1.5 s clean final hold

Output: frames_wipe/f_XXXX.png + review_wipe/*.png.
Does not modify v2 candidates or any approved source.
"""

import shutil
from pathlib import Path

from PIL import Image

from build_hero import (
    MOTION,
    N_HOLD,
    N_MOVE,
    N_RENDER,
    OUT_FRAMES as V2_FRAMES,
    PHOTO_Z1,
    RENDER_FRAMES,
    RENDER_LAST,
    W,
    H,
    photo_frame,
    smootherstep,
)

ROOT = Path(__file__).resolve().parent
OUT_FRAMES = ROOT / "frames_wipe"
OUT_REVIEW = ROOT / "review_wipe"

N_WIPE = 20                # 0.83 s @24fps
FEATHER = 56               # px soft edge width
TOTAL = N_RENDER + N_WIPE + N_MOVE + N_HOLD  # 296


def wipe_mask(alpha_edge_x: float) -> Image.Image:
    """Column mask: 255 = photo visible (left of edge), 0 = render."""
    col = Image.new("L", (W, 1))
    px = col.load()
    for x in range(W):
        t = (alpha_edge_x - x) / FEATHER + 0.5
        t = min(max(t, 0.0), 1.0)
        a = smootherstep(t)
        px[x, 0] = int(a * 255 + 0.5)
    return col.resize((W, H), Image.NEAREST)


def save(img: Image.Image, idx: int) -> None:
    img.save(OUT_FRAMES / f"f_{idx:04d}.png", optimize=True)


def main() -> None:
    OUT_FRAMES.mkdir(parents=True, exist_ok=True)
    OUT_REVIEW.mkdir(parents=True, exist_ok=True)

    # 1) approved render masters (identical to v2)
    for i in range(N_RENDER):
        src = RENDER_FRAMES / f"f_{i + 1:04d}.png"
        shutil.copyfile(src, OUT_FRAMES / f"f_{i:04d}.png")

    # 2) directional wipe: edge sweeps -F/2 -> W+F/2, eased
    for j in range(N_WIPE):
        p = smootherstep(j / (N_WIPE - 1))
        edge_x = -FEATHER / 2 + (W + FEATHER) * p
        mask = wipe_mask(edge_x)
        save(Image.composite(PHOTO_Z1, RENDER_LAST, mask), N_RENDER + j)

    # 3) Ken Burns camera move (identical easing to v2)
    for j in range(N_MOVE):
        save(photo_frame(j / (N_MOVE - 1)), N_RENDER + N_WIPE + j)

    # 4) final hold
    final = photo_frame(1.0)
    for j in range(N_HOLD):
        save(final, N_RENDER + N_WIPE + N_MOVE + j)

    stills = {
        "01_assembly_complete.png": 96,
        "02_wipe_early.png": 112,
        "03_wipe_midpoint.png": 118,
        "04_first_photo_frame.png": N_RENDER + N_WIPE,  # 128
        "05_move_midpoint.png": N_RENDER + N_WIPE + N_MOVE // 2,  # 194
        "06_final_frame.png": TOTAL - 1,
    }
    for name, idx in stills.items():
        shutil.copyfile(OUT_FRAMES / f"f_{idx:04d}.png", OUT_REVIEW / name)

    print(f"wrote {TOTAL} frames @ 24fps -> {OUT_FRAMES}")


if __name__ == "__main__":
    main()
