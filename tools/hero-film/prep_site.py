"""Warp the Meera Mansion site photo so it lines up with the render (study-left.jpg).

Run from the repo root:  python3 tools/hero-film/prep_site.py
Writes tools/hero-film/build/meera-site-aligned.jpg (1920x1080, same pixel space as the render).
"""
import os, sys
import numpy as np
from PIL import Image

ROOT = sys.argv[1] if len(sys.argv) > 1 else "."
OUT = sys.argv[2] if len(sys.argv) > 2 else "tools/hero-film/build/meera-site-aligned.jpg"
SRC = os.path.join(ROOT, "web/public/images/projects/meera-mansion/study-right.jpg")

PAD_TOP, PAD_LEFT, PAD_RIGHT = 140, 90, 90
# Output pixel -> padded-source pixel (PIL PERSPECTIVE coefficients).
COEFFS = (0.4840804481, 0.02858969253, -12.6030985, -0.125691275, 0.6167016004, 249.7451561, -0.0001955641287, 6.330300741e-05)

a = np.asarray(Image.open(SRC).convert("RGB"))
a = np.pad(a, ((PAD_TOP, 0), (0, 0), (0, 0)), mode="edge")        # extend the sky upward
a = np.pad(a, ((0, 0), (PAD_LEFT, PAD_RIGHT), (0, 0)), mode="reflect")
img = Image.fromarray(a).transform((1920, 1080), Image.PERSPECTIVE, COEFFS, Image.BICUBIC)
os.makedirs(os.path.dirname(OUT), exist_ok=True)
img.save(OUT, quality=92)
print("wrote", OUT, img.size)
