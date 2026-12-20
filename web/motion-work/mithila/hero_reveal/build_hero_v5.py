#!/usr/bin/env python3
"""Assemble Mithila hero v5 — KICON brand reveal ending.

Frames f0-f259 are the approved v3 sequence (assembly -> directional
wipe -> Ken Burns on exterior-06), hardlinked untouched. From f260 the
house photograph softly blurs/desaturates/dims while the actual
`web/public/KICON.jpeg` (1600x1600, black field, white mark — used
verbatim, no cropping of the mark, no tinting) fades in centred and
zooms forward with one continuous eased zoom through the final hold.

Ending: 100 frames @24fps (~4.2s) -> 360 frames total = 15.0s.

  A  house fades further; KICON large (~full-height card), zoom .72->1.05
  B  house stays more visible; KICON smaller, gentler emergence

Outputs: frames_v5a|b/, mithila-hero-v5-a.mp4, mithila-hero-v5-b.mp4,
review_v5/ stills.
"""

import os
import shutil
from pathlib import Path

from PIL import Image, ImageEnhance, ImageFilter

ROOT = Path(__file__).resolve().parent
BASE_FRAMES = ROOT / "frames_wipe"
KICON = ROOT.parents[2] / "public" / "KICON.jpeg"
# ROOT = web/motion-work/mithila/hero_reveal -> parents[2] = web

W, H = 960, 600
N_BASE = 260            # f0..259 approved v3
N_END = 100             # f260..359 brand reveal
TOTAL = N_BASE + N_END  # 360 -> 15.0s

BG = Image.open(BASE_FRAMES / "f_0259.png").convert("RGB")  # final photo state
KICON_IMG = Image.open(KICON).convert("RGB")

TREATMENTS = {
    "a": dict(base_h=575, z0=0.72, z1=1.05,
              blur=13.0, bright=0.55, sat=0.35, fade_span=0.55),
    "b": dict(base_h=470, z0=0.80, z1=1.02,
              blur=8.0, bright=0.70, sat=0.50, fade_span=0.65),
}


def smootherstep(t: float) -> float:
    t = min(max(t, 0.0), 1.0)
    return t * t * t * (t * (t * 6 - 15) + 10)


def bg_frame(p: float, cfg: dict) -> Image.Image:
    "Our house photo softened: blur ramps over first 70%, grade to 75%."""
    sb = smootherstep(min(p / 0.70, 1.0))
    sg = smootherstep(min(p / 0.75, 1.0))
    im = BG.filter(ImageFilter.GaussianBlur(cfg["blur"] * sb))
    im = ImageEnhance.Color(im).enhance(1.0 - (1.0 - cfg["sat"]) * sg)
    im = ImageEnhance.Brightness(im).enhance(1.0 - (1.0 - cfg["bright"]) * sg)
    return im


def icon_tile(p: float, cfg: dict) -> tuple[Image.Image, int, int]:
    """KICON at continuous eased zoom, centred; returns tile+offset."""
    s = smootherstep(p)
    z = cfg["z0"] + (cfg["z1"] - cfg["z0"]) * s
    size = int(round(cfg["base_h"] * z))
    tile = KICON_IMG.resize((size, size), Image.LANCZOS).convert("RGBA")
    alpha = smootherstep(min(p / cfg["fade_span"], 1.0))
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


def build(tag: str, cfg: dict) -> Path:
    out = ROOT / f"frames_v5{tag}"
    out.mkdir(exist_ok=True)
    for i in range(N_BASE):
        clone(BASE_FRAMES / f"f_{i:04d}.png", out / f"f_{i:04d}.png")
    for j in range(N_END):
        p = j / (N_END - 1)
        frame = bg_frame(p, cfg).convert("RGBA")
        tile, x, y = icon_tile(p, cfg)
        frame.alpha_composite(tile, (x, y))
        frame.convert("RGB").save(out / f"f_{N_BASE + j:04d}.png", optimize=True)
    return out


def main() -> None:
    review = ROOT / "review_v5"
    review.mkdir(exist_ok=True)
    stills_idx = {
        "transition_early": 270,
        "transition_mid": 300,
        "icon_settled": 335,
        "final_frame": TOTAL - 1,
    }
    for tag, cfg in TREATMENTS.items():
        frames = build(tag, cfg)
        for name, idx in stills_idx.items():
            shutil.copyfile(frames / f"f_{idx:04d}.png", review / f"{tag}_{name}.png")
        print(f"v5{tag}: {TOTAL} frames -> {frames}")


if __name__ == "__main__":
    main()
