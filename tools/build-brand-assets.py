#!/usr/bin/env python3
"""
Derives the web-ready brand assets from the two source logos.

    python tools/build-brand-assets.py

Sources (leave these alone — they are the masters):
    assets/img/bae_logo.png
    assets/img/more_worlds_await_logo.png

Outputs into assets/img/brand/:
    bae-logo.png / .webp        hero + nav + footer wordmark
    slogan.png   / .webp        "more worlds await."
    favicon-32.png              browser tab
    favicon-180.png             iOS home screen

The masters carry a lot of transparent padding and sit at ~1.8k px wide, which
is far more than the page ever displays. Each output is trimmed to its alpha
bounding box, resized to 2x its largest on-page size, and written in greyscale
+ alpha (the artwork is a single flat colour, so the RGB channels are waste).
"""

import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "assets", "img")
OUT = os.path.join(SRC, "brand")

INK = (8, 6, 11, 255)


def trimmed(name):
    im = Image.open(os.path.join(SRC, name)).convert("RGBA")
    box = im.getbbox()
    return im.crop(box) if box else im


def to_width(im, width):
    h = max(1, round(im.height * width / im.width))
    return im.resize((width, h), Image.LANCZOS)


def save_pair(im, stem):
    """Greyscale+alpha PNG fallback plus the WebP every modern browser takes."""
    la = im.convert("LA")
    png = os.path.join(OUT, stem + ".png")
    webp = os.path.join(OUT, stem + ".webp")
    la.save(png, "PNG", optimize=True)
    im.save(webp, "WEBP", quality=90, method=6)
    return png, webp


def rounded_icon(glyph, size, radius_ratio=0.22):
    """Glyph centred on the brand ink, with rounded corners."""
    from PIL import ImageDraw

    pad = round(size * 0.14)
    inner = size - pad * 2
    g = glyph.copy()
    g.thumbnail((inner, inner), Image.LANCZOS)

    icon = Image.new("RGBA", (size, size), INK)
    icon.paste(g, ((size - g.width) // 2, (size - g.height) // 2), g)

    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).rounded_rectangle(
        [0, 0, size - 1, size - 1], radius=round(size * radius_ratio), fill=255
    )
    icon.putalpha(mask)
    return icon


def main():
    os.makedirs(OUT, exist_ok=True)

    logo = trimmed("bae_logo.png")
    slogan = trimmed("more_worlds_await_logo.png")

    # 2x the largest size either ever renders at on the page
    results = []
    results.append(save_pair(to_width(logo, 1240), "bae-logo"))
    results.append(save_pair(to_width(slogan, 880), "slogan"))

    # favicon: the "b" alone — the full lowercase wordmark is illegible at 32px
    b_glyph = logo.crop((0, 0, round(logo.width * 0.31), logo.height))
    b_glyph = b_glyph.crop(b_glyph.getbbox())
    for px in (32, 180):
        path = os.path.join(OUT, "favicon-%d.png" % px)
        rounded_icon(b_glyph, px).save(path, "PNG", optimize=True)
        results.append((path, None))

    print("source   bae_logo.png              %s" % (logo.size,))
    print("source   more_worlds_await_logo    %s" % (slogan.size,))
    for png, webp in results:
        for p in (png, webp):
            if p:
                print("  wrote %-46s %7.1f KB" % (
                    os.path.relpath(p, ROOT).replace("\\", "/"),
                    os.path.getsize(p) / 1024))


if __name__ == "__main__":
    main()
