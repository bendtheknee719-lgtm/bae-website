#!/usr/bin/env python3
"""
Generates assets/img/og-image.png — the 1200x630 social sharing preview.

Run it again any time the branding changes:

    python tools/make-og-image.py

Requires Pillow (`pip install pillow`). Uses Impact / Arial Black if present,
and falls back to whatever bold face the system has.
"""

import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H = 1200, 630
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "img", "og-image.png")

INK = (8, 6, 11)
PAPER = (245, 241, 230)
LIME = (204, 255, 0)
MAGENTA = (255, 45, 126)
CYAN = (25, 231, 255)
VIOLET = (122, 77, 255)
ORANGE = (255, 122, 26)

DISPLAY_FONTS = ["impact.ttf", "ariblk.ttf", "arialbd.ttf", "DejaVuSans-Bold.ttf"]
BODY_FONTS = ["arial.ttf", "segoeui.ttf", "DejaVuSans.ttf"]
FONT_DIRS = ["C:/Windows/Fonts", "/usr/share/fonts/truetype/dejavu", "/Library/Fonts"]


def load_font(names, size):
    for name in names:
        for d in FONT_DIRS:
            path = os.path.join(d, name)
            if os.path.exists(path):
                try:
                    return ImageFont.truetype(path, size)
                except OSError:
                    pass
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    return ImageFont.load_default()


def radial(size, center, radius, colour, strength=1.0):
    """Soft radial glow, built small and upscaled so it stays cheap."""
    sw, sh = 120, int(120 * size[1] / size[0])
    layer = Image.new("L", (sw, sh), 0)
    px = layer.load()
    cx, cy = center[0] * sw, center[1] * sh
    rx = radius * sw
    for y in range(sh):
        for x in range(sw):
            d = (((x - cx) ** 2) + ((y - cy) * (sw / sh)) ** 2) ** 0.5
            v = max(0.0, 1.0 - d / rx)
            px[x, y] = int(255 * (v ** 2) * strength)
    layer = layer.resize(size, Image.BICUBIC)
    glow = Image.new("RGB", size, colour)
    return glow, layer


def linear_gradient(size, c1, c2, horizontal=False):
    small = Image.new("RGB", (2, 2))
    d = ImageDraw.Draw(small)
    if horizontal:
        d.rectangle([0, 0, 0, 1], fill=c1)
        d.rectangle([1, 0, 1, 1], fill=c2)
    else:
        d.rectangle([0, 0, 1, 0], fill=c1)
        d.rectangle([0, 1, 1, 1], fill=c2)
    return small.resize(size, Image.BICUBIC)


def brand_art(name, width):
    """Load one of the master logos, trim its padding and scale it to width."""
    im = Image.open(os.path.join(ROOT, "assets", "img", name)).convert("RGBA")
    box = im.getbbox()
    if box:
        im = im.crop(box)
    return im.resize((width, max(1, round(im.height * width / im.width))), Image.LANCZOS)


def tint(im, colour, alpha=255):
    """Recolour artwork through its own alpha channel."""
    layer = Image.new("RGBA", im.size, colour + (0,))
    a = im.getchannel("A")
    if alpha != 255:
        a = a.point(lambda v: v * alpha // 255)
    layer.putalpha(a)
    return layer


def make_card(w, h, c1, c2, angle, label):
    """One poster card: duotone artwork, halftone, scanlines, caption bar."""
    card = linear_gradient((w, h), c1, c2).convert("RGBA")
    d = ImageDraw.Draw(card)

    # corner wash
    wash, mask = radial((w, h), (0.2, 0.1), 0.85, c1, 0.9)
    card.paste(wash, (0, 0), mask)

    # halftone dots, fading in toward the bottom of the card
    for y in range(0, h, 7):
        for x in range(0, w, 7):
            t = y / h
            if t > 0.25:
                d.ellipse([x, y, x + 2, y + 2], fill=(0, 0, 0, int(30 + 70 * t)))

    # scanlines
    for y in range(0, h, 4):
        d.line([(0, y), (w, y)], fill=(0, 0, 0, 34))

    # caption bar
    d.rectangle([0, int(h * 0.74), w, h], fill=(6, 4, 10, 205))
    f_tag = load_font(BODY_FONTS, max(9, int(h * 0.035)))
    f_ttl = load_font(DISPLAY_FONTS, max(12, int(h * 0.062)))
    d.text((9, int(h * 0.79)), "PLACEHOLDER", font=f_tag, fill=LIME)
    d.text((9, int(h * 0.845)), label, font=f_ttl, fill=PAPER)

    # rounded mask + border
    mask = Image.new("L", (w, h), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, w - 1, h - 1], radius=12, fill=255)
    card.putalpha(mask)
    ImageDraw.Draw(card).rounded_rectangle(
        [0, 0, w - 1, h - 1], radius=12, outline=(245, 241, 230, 70), width=2
    )

    return card.rotate(angle, expand=True, resample=Image.BICUBIC)


def main():
    img = Image.new("RGB", (W, H), INK)

    # background glows
    for center, radius, colour, strength in [
        ((0.16, 0.12), 0.75, VIOLET, 0.55),
        ((0.86, 0.18), 0.65, CYAN, 0.38),
        ((0.5, 1.05), 0.9, MAGENTA, 0.5),
    ]:
        glow, mask = radial((W, H), center, radius, colour, strength)
        img.paste(glow, (0, 0), mask)

    d = ImageDraw.Draw(img, "RGBA")

    # faint grid
    for x in range(0, W, 68):
        d.line([(x, 0), (x, H)], fill=(245, 241, 230, 16))
    for y in range(0, H, 68):
        d.line([(0, y), (W, y)], fill=(245, 241, 230, 16))

    # poster collage
    cards = [
        (-60, 150, 148, 263, MAGENTA, VIOLET, -9, "REMIX TAPES"),
        (55, 392, 120, 213, CYAN, (11, 59, 140), 8, "EP. 07"),
        (168, 36, 96, 171, LIME, (27, 77, 0), -14, "BAIT"),
        (1010, 120, 152, 270, CYAN, MAGENTA, 7, "FAN SERVICE"),
        (925, 400, 118, 210, ORANGE, VIOLET, -8, "CUT 12"),
        (1118, 30, 94, 167, LIME, MAGENTA, 12, "VIRAL"),
    ]
    for x, y, w, h, c1, c2, ang, label in cards:
        card = make_card(w, h, c1, c2, ang, label)
        shadow = Image.new("RGBA", card.size, (0, 0, 0, 0))
        shadow.paste((0, 0, 0, 150), (0, 0), card.split()[3])
        shadow = shadow.filter(ImageFilter.GaussianBlur(14))
        img.paste(shadow, (x - 6, y + 14), shadow)
        img.paste(card, (x, y), card)

    # centre scrim so the wordmark always wins
    scrim, mask = radial((W, H), (0.5, 0.48), 0.52, INK, 1.0)
    img.paste(scrim, (0, 0), mask.point(lambda v: int(v * 0.96)))

    # real wordmark, with the same chromatic split the page animates
    logo = brand_art("bae_logo.png", 580)
    lx, ly = (W - logo.width) // 2, 120
    for offset, colour in (((-8, 5), CYAN), ((8, -5), MAGENTA)):
        ghost = tint(logo, colour, 165)
        img.paste(ghost, (lx + offset[0], ly + offset[1]), ghost)
    img.paste(logo, (lx, ly), logo)

    # slogan
    slogan = brand_art("more_worlds_await_logo.png", 380)
    img.paste(slogan, ((W - slogan.width) // 2, ly + logo.height + 22), slogan)

    # sub line
    f_sub = load_font(BODY_FONTS, 25)
    sub = "AI-generated mashups  \u00b7  TikTok & Instagram"
    d.text(((W - d.textlength(sub, font=f_sub)) / 2, 548), sub, font=f_sub, fill=(167, 159, 180))

    # bottom accent bar
    bar = linear_gradient((W, 10), LIME, MAGENTA, horizontal=True)
    img.paste(bar, (0, H - 10))

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    img.save(OUT, "PNG", optimize=True)
    print("wrote", OUT, img.size)


if __name__ == "__main__":
    main()
