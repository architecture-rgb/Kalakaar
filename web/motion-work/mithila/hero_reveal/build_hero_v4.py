#!/usr/bin/env python3
"""Assemble Mithila hero v4 — KICON brand-signature ending.

Base frames are the approved v3 wipe sequence (frames_wipe/f_*.png),
copied untouched for f0..ICON_START-1. From ICON_START the exterior-06
photograph keeps its exact Ken Burns move; KICON is composited on top
with a cinematic fade-in + slight scale-up, settling into the final
hold. Two treatments:

  A  large charcoal mark on the left half, house unobstructed right
  B  smaller, fainter mark integrated low-left

KICON.jpeg is 1600x1600 white line-art on black; we take the icon's
luminance as alpha and tint it charcoal #343630 — no rectangular
background, no sticker box.

Outputs: frames_v4a|b/, mithila-hero-v4-a.mp4, mithila-hero-v4-b.mp4,
review_v4/ stills.
"""

import os
import shutil
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent
BASE_FRAMES = ROOT / "frames_wipe"
KICON = ROOT.parents[3] / "assets" / "KICON.jpeg"

W, H = 960, 600
TOTAL = 296
ICON_START = 235          # fade begins ~0.85 s before video end
ICON_END = 274            # settled from here through the hold
CHARCOAL = (52, 54, 48)   # #343630

# icon source crop (bbox of mark + padding, black surround dropped)
ICON_BOX = (116, 392, 1464, 1040)   # ~1348x648

TREATMENTS = {
    "a": dict(width=520, cx=262, cy=250, opacity=0.90, scale_from=0.94),
    "b": dict(width=360, cx=310, cy=420, opacity=0.55, scale_from=0.96),
}


def smootherstep(t: float) -> float:
    t = min(max(t, 0.0), 1.0)
    return t * t * t * (t * (t * 6 - 15) + 10)


def icon_rgba(width: int, p: float, opacity: float, scale_from: float) -> Image.Image:
    """Charcoal-tinted icon at eased progress p (0..1)."""
    src = Image.open(KICON).convert("L").crop(ICON_BOX)
    s = scale_from + (1.0 - scale_from) * p
    iw = max(2, int(width * s))
    ih = max(2, int(iw * src.height / src.width))
    small = src.resize((iw, ih), Image.LANCZOS)
    # alpha = icon luminance (floor/scale cleans JPEG noise in black bg)
    alpha = small.point(
        lambda v: 0 if v < 20 else min(255, int((v - 18) * 1.25 * opacity))
    )
    rgba = Image.new("RGBA", (iw, ih), CHARCOAL + (0,))
    rgba.putalpha(alpha)
    return rgba


def clone(src: Path, dst: Path) -> None:
    try:
        os.link(src, dst)
    except OSError:
        shutil.copyfile(src, dst)


def build(tag: str, cfg: dict) -> Path:
    out = ROOT / f"frames_v4{tag}"
    out.mkdir(exist_ok=True)
    for i in range(TOTAL):
        dst = out / f"f_{i:04d}.png"
        if i < ICON_START:
            clone(BASE_FRAMES / f"f_{i:04d}.png", dst)
            continue
        p = smootherstep((i - ICON_START) / (ICON_END - ICON_START))
        base = Image.open(BASE_FRAMES / f"f_{i:04d}.png").convert("RGBA")
        ic = icon_rgba(cfg["width"], p, cfg["opacity"], cfg["scale_from"])
        # centre icon on (cx, cy), clamped inside frame
        x = int(round(cfg["cx"] - ic.width / 2))
        y = int(round(cfg["cy"] - ic.height / 2))
        bleed = ic.width // 4
        x = min(max(x, -bleed), W - ic.width + bleed)
        y = min(max(y, 0), H - ic.height)
        base.alpha_composite(ic, (x, y))
        base.convert("RGB").save(dst, optimize=True)
    return out


def main() -> None:
    review = ROOT / "review_v4"
    review.mkdir(exist_ok=True)
    for tag, cfg in TREATMENTS.items():
        frames = build(tag, cfg)
        # stills: mid-fade, settled, final
        for name, idx in {
            f"{tag}_icon_midfade.png": ICON_START + 20,
            f"{tag}_icon_settled.png": ICON_END,
            f"{tag}_final_frame.png": TOTAL - 1,
        }.items():
            shutil.copyfile(frames / f"f_{idx:04d}.png", review / name)
        print(f"v4{tag}: {TOTAL} frames -> {frames}")


if __name__ == "__main__":
    main()
