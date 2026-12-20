#!/usr/bin/env python3
"""Mithila hero v5c — revised KICON reveal (centred hero element).

v5a/v5b made KICON too large (near full-bleed). v5c keeps the approved
v3 sequence through f259, then:

  - house photo stays full-frame, blur ramps gradually (0 -> ~8px),
    brightness -> ~0.82 and contrast -> ~0.9; stays recognisable.
  - actual `web/public/KICON.jpeg` (black field + full lockup,
    verbatim) fades in centred as a contained rectangle,
    final width ~54% of frame (520px of 960), original aspect kept.
  - scale 0.90 -> 1.00 of final size, then a very gentle continuous
    zoom to ~1.035 through the hold. Single eased motion, no jumps.

Ending: f260-f359 (100 frames, ~4.2s) -> 360 frames = 15.0s total.
Output: frames_v5c/, mithila-hero-v5c.mp4, review_v5c/ stills.
"""

import os
import shutil
from pathlib import Path

from PIL import Image, ImageEnhance, ImageFilter

ROOT = Path(__file__).resolve().parent
BASE_FRAMES = ROOT / "frames_wipe"
KICON = ROOT.parents[2] / "public" / "KICON.jpeg"

W, H = 960, 600
N_BASE = 260
N_END = 100
TOTAL = N_BASE + N_END  # 360 -> 15.0s

BG = Image.open(BASE_FRAMES / "f_0259.png").convert("RGB")
KICON_IMG = Image.open(KICON).convert("RGB")

FINAL_W = 510            # 53.1% of 960px frame width
BLUR_MAX = 8.0
BRIGHT = 0.82
CONTRAST = 0.90
FADE = (0.10, 0.55)      # p-range of fade-in
SCALE_MAIN = (0.0, 0.60)   # p-range: 0.90 -> 1.00
SCALE_DRIFT = (0.60, 1.0)  # p-range: 1.00 -> 1.035


def smootherstep(t: float) -> float:
    t = min(max(t, 0.0), 1.0)
    return t * t * t * (t * (t * 6 - 15) + 10)


def ramp(p: float, span: tuple[float, float]) -> float:
    a, b = span
    return smootherstep(min(max((p - a) / (b - a), 0.0), 1.0))


def bg_frame(p: float) -> Image.Image:
    sb = ramp(p, (0.0, 0.70))
    sg = ramp(p, (0.0, 0.75))
    im = BG.filter(ImageFilter.GaussianBlur(BLUR_MAX * sb))
    im = ImageEnhance.Brightness(im).enhance(1.0 - (1.0 - BRIGHT) * sg)
    im = ImageEnhance.Contrast(im).enhance(1.0 - (1.0 - CONTRAST) * sg)
    return im


def icon_tile(p: float):
    s1 = ramp(p, SCALE_MAIN)          # 0 -> 1 over first 60%
    s2 = ramp(p, SCALE_DRIFT)         # 0 -> 1 over last 40%
    scale = 0.90 + 0.10 * s1 + 0.030 * s2
    size = int(round(FINAL_W * scale))
    tile = KICON_IMG.resize((size, size), Image.LANCZOS).convert("RGBA")
    alpha = ramp(p, FADE)
    if alpha < 1.0:
        tile.putalpha(tile.getchannel("A").point(lambda v: int(v * alpha)))
    return tile, (W - size) // 2, (H - size) // 2


def clone(src: Path, dst: Path) -> None:
    if dst.exists():
        return
    try:
        os.link(src, dst)
    except OSError:
        shutil.copyfile(src, dst)


def main() -> None:
    out = ROOT / "frames_v5c"
    out.mkdir(exist_ok=True)
    review = ROOT / "review_v5c"
    review.mkdir(exist_ok=True)

    for i in range(N_BASE):
        clone(BASE_FRAMES / f"f_{i:04d}.png", out / f"f_{i:04d}.png")
    for j in range(N_END):
        p = j / (N_END - 1)
        frame = bg_frame(p).convert("RGBA")
        tile, x, y = icon_tile(p)
        frame.alpha_composite(tile, (x, y))
        frame.convert("RGB").save(out / f"f_{N_BASE + j:04d}.png", optimize=True)

    for name, idx in {
        "reveal_early.png": 268,
        "reveal_middle.png": 310,
        "reveal_final.png": TOTAL - 1,
    }.items():
        shutil.copyfile(out / f"f_{idx:04d}.png", review / name)
    print(f"v5c: {TOTAL} frames -> {out}")


if __name__ == "__main__":
    main()
