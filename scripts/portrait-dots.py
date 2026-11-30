"""
Builds the hero portrait assets from assets/portrait.jpg.

  public/hero/portrait-dots.png   Luminance (L) + subject mask (A) at the dot
                                  grid resolution. The hero reads it at
                                  runtime: every opaque pixel is one particle.
  public/hero/portrait-still.webp The same dots rendered flat, shown on slow
                                  devices, with reduced motion, and until
                                  WebGL is ready.

Run: python3 scripts/portrait-dots.py   (needs Pillow + numpy)
"""

from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets" / "portrait.jpg"
OUT = ROOT / "public" / "hero"
TARGET = 90_000  # particles; the grid is sized so the subject covers at least this many
FADE = 0.16  # bottom share of the image that fades out (cut-off shoulders)
FLOOR = 0.16  # brightness of the darkest dots (hair, shirt) so they still read
PAPER = (223, 228, 214)  # --paper, oklch(0.9 0.016 130)


def subject_mask(rgb: np.ndarray) -> np.ndarray:
    """Flood-fill the near-white backdrop from the top and side edges."""
    h, w, _ = rgb.shape
    lo = rgb.min(axis=2).astype(int)
    spread = rgb.max(axis=2).astype(int) - lo
    bg_like = (lo > 175) & (spread < 40)
    seen = np.zeros((h, w), bool)
    q = deque()
    for x in range(w):
        q.append((0, x))
    for y in range(h):
        q.append((y, 0))
        q.append((y, w - 1))
    while q:
        y, x = q.popleft()
        if y < 0 or y >= h or x < 0 or x >= w or seen[y, x] or not bg_like[y, x]:
            continue
        seen[y, x] = True
        q.extend(((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)))
    return ~seen


def build(scale: float):
    src = Image.open(SRC).convert("RGB")
    w = round(src.width * scale)
    h = round(src.height * scale)
    rgb = np.asarray(src.resize((w, h), Image.LANCZOS))
    mask = subject_mask(rgb)
    lum = (rgb @ np.array([0.2126, 0.7152, 0.0722])) / 255.0
    # Stretch the subject's tones (a gamma above 1 keeps shading in the skin), then lift the shadows to a visible floor.
    vals = lum[mask]
    lo, hi = np.percentile(vals, 1), np.percentile(vals, 99.8)
    lum = np.clip((lum - lo) / (hi - lo), 0, 1) ** 1.7
    bright = FLOOR + (1 - FLOOR) * lum
    fade = np.clip((1 - np.arange(h) / h) / FADE, 0, 1)[:, None] ** 1.5
    bright = bright * fade
    mask &= bright > 0.02
    return w, h, bright, mask


# Smallest grid whose subject holds at least TARGET dots.
scale = 0.2
while True:
    w, h, bright, mask = build(scale)
    if mask.sum() >= TARGET:
        break
    scale += 0.005
print(f"grid {w}x{h}, subject dots {mask.sum()}")

OUT.mkdir(parents=True, exist_ok=True)
L = (bright * 255).round().astype(np.uint8)
A = np.where(mask, 255, 0).astype(np.uint8)
Image.fromarray(np.dstack([L, A]), "LA").save(OUT / "portrait-dots.png", optimize=True)

# Flat render: one round dot per subject pixel, like the live version at rest.
S = 4  # px per grid cell in the still
sub = (np.arange(S) + 0.5) / S - 0.5
dist = np.hypot(sub[:, None], sub[None, :])  # distance of each sub-pixel from the cell centre
radius = 0.5 * (0.6 + 0.4 * bright)  # in cells; brighter dots are larger, never overlapping
cover = np.clip((radius[:, :, None, None] - dist) * S + 0.5, 0, 1)  # anti-aliased disc
alpha = cover * (bright * mask)[:, :, None, None]
alpha = alpha.transpose(0, 2, 1, 3).reshape(h * S, w * S)
rgba = np.zeros((h * S, w * S, 4), np.uint8)
rgba[..., :3] = PAPER
rgba[..., 3] = (alpha * 255).round().astype(np.uint8)
Image.fromarray(rgba, "RGBA").save(OUT / "portrait-still.webp", quality=80, method=6)
print("wrote", OUT / "portrait-dots.png", OUT / "portrait-still.webp")
