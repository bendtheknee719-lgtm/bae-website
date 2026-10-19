#!/usr/bin/env python3
"""
Turns raw BAE uploads into web-ready cards.

    1. Drop the original files in:
           assets/video/source/      clips  (.mp4 .mov .m4v .webm)
           assets/img/videos/source/ stills (.jpg .jpeg .png .webp)

    2. Run:
           python tools/import-videos.py

    3. Paste the printed block into assets/js/content.js

For every clip it writes a muted 9:16 hover preview and a matching poster
frame. For every still it writes a 9:16 poster. Originals are never touched.

    assets/video/<name>.mp4        540x960, no audio, <= 6s, faststart
    assets/img/videos/<name>.jpg   405x720

Requires ffmpeg and ffprobe on PATH.

Options:
    --seconds N    max preview length (default 6)
    --at N         poster frame timestamp in seconds (default 1.0)
    --force        rebuild outputs that already exist
"""

import argparse
import json
import os
import re
import shutil
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VID_SRC = os.path.join(ROOT, "assets", "video", "source")
IMG_SRC = os.path.join(ROOT, "assets", "img", "videos", "source")
VID_OUT = os.path.join(ROOT, "assets", "video")
IMG_OUT = os.path.join(ROOT, "assets", "img", "videos")

VIDEO_EXT = {".mp4", ".mov", ".m4v", ".webm", ".mkv"}
IMAGE_EXT = {".jpg", ".jpeg", ".png", ".webp"}

# A source that is already 9:16-ish gets a centre crop, which costs it almost
# nothing. Anything wider -- 16:9, 4:3 -- would lose most of the frame that
# way (a 1920x1080 centre crop keeps just 32% of the width), so it is fitted
# whole onto a blurred, enlarged copy of itself instead: the same treatment
# TikTok and Reels give a landscape upload.
PORTRAIT_MAX_RATIO = 0.75

PALETTE = [
    ("#FF2D7E", "#7A4DFF", "burst"),
    ("#19E7FF", "#0B3B8C", "eye"),
    ("#CCFF00", "#1B4D00", "bolt"),
    ("#FF7A1A", "#7A1AFF", "tv"),
    ("#FF2D7E", "#19E7FF", "ring"),
    ("#CCFF00", "#FF2D7E", "spiral"),
    ("#7A4DFF", "#19E7FF", "drip"),
    ("#19E7FF", "#CCFF00", "orbit"),
    ("#FF7A1A", "#FF2D7E", "grid"),
]


def need(tool):
    if shutil.which(tool) is None:
        sys.exit("error: %s is not on PATH -- install ffmpeg and try again" % tool)


def slugify(name):
    s = re.sub(r"[^a-z0-9]+", "-", os.path.splitext(name)[0].lower()).strip("-")
    return s or "clip"


def titleise(slug):
    return slug.replace("-", " ").upper()


def run(cmd):
    p = subprocess.run(cmd, capture_output=True, text=True)
    if p.returncode != 0:
        tail = (p.stderr or "").strip().splitlines()[-3:]
        raise RuntimeError("\n    ".join(["ffmpeg failed:"] + tail))


def duration(path):
    p = subprocess.run(
        ["ffprobe", "-v", "quiet", "-print_format", "json", "-show_format", path],
        capture_output=True, text=True,
    )
    try:
        return float(json.loads(p.stdout)["format"]["duration"])
    except Exception:
        return 0.0


def dimensions(path):
    p = subprocess.run(
        ["ffprobe", "-v", "quiet", "-select_streams", "v:0",
         "-show_entries", "stream=width,height", "-of", "csv=p=0:s=x", path],
        capture_output=True, text=True,
    )
    try:
        w, h = p.stdout.strip().split("x")[:2]
        return int(w), int(h)
    except Exception:
        return 0, 0


_BARS_CACHE = {}


def detect_bars(src, at=1.0):
    """
    Finds letterbox bars that are baked into the file.

    Several of these exports are a 2.39:1 frame sitting inside a 16:9 file.
    Without this the blurred backdrop is a blow-up of the black bars, which
    reads as a broken thumbnail rather than a designed one.

    Returns (w, h, x, y) to crop to, or None when there is nothing to trim.
    """
    if src in _BARS_CACHE:
        return _BARS_CACHE[src]
    _BARS_CACHE[src] = result = _detect_bars(src, at)
    return result


def _detect_bars(src, at):
    p = subprocess.run(
        ["ffmpeg", "-v", "info", "-ss", str(at), "-i", src, "-frames:v", "25",
         "-vf", "cropdetect=24:2:0", "-f", "null", "-"],
        capture_output=True, text=True,
    )
    found = re.findall(r"crop=(\d+):(\d+):(\d+):(\d+)", p.stderr or "")
    if not found:
        return None
    w, h, x, y = (int(v) for v in found[-1])
    sw, sh = dimensions(src)
    if not (sw and sh) or w <= 0 or h <= 0:
        return None
    if w >= sw * 0.98 and h >= sh * 0.98:
        return None                       # nothing worth trimming
    if w < sw * 0.3 or h < sh * 0.3:
        return None                       # implausible, leave the frame alone
    return (w, h, x, y)


def video_filter(src, w, h, fps=None):
    """Returns the (ffmpeg flag, filter string) that fills a w x h card."""
    tail = (",fps=%d" % fps) if fps else ""

    bars = detect_bars(src)
    pre = ("crop=%d:%d:%d:%d," % bars) if bars else ""
    sw, sh = (bars[0], bars[1]) if bars else dimensions(src)

    # already near 9:16 once the bars are gone -> a centre crop costs nothing
    if sw and sh and (sw / sh) <= PORTRAIT_MAX_RATIO:
        return ("-vf",
                pre + r"crop=min(iw\,ih*9/16):min(ih\,iw*16/9)"
                ",scale=%d:%d:flags=lanczos%s" % (w, h, tail))

    # whole frame centred on a blurred, darkened blow-up of itself
    sigma = max(8, round(w / 28))
    return ("-filter_complex",
            "[0:v]%ssplit=2[bg][fg];"
            "[bg]scale=%d:%d:force_original_aspect_ratio=increase,"
            "crop=%d:%d,gblur=sigma=%d,eq=brightness=-0.14:saturation=1.25[bgb];"
            "[fg]scale=%d:-2:flags=lanczos[fgs];"
            "[bgb][fgs]overlay=(W-w)/2:(H-h)/2%s"
            % (pre, w, h, w, h, sigma, w, tail))


def make_preview(src, dst, seconds):
    flag, filt = video_filter(src, 540, 960, fps=24)
    run(["ffmpeg", "-y", "-i", src, "-t", str(seconds), "-an",
         flag, filt,
         "-c:v", "libx264", "-profile:v", "main", "-crf", "30",
         "-preset", "slow", "-pix_fmt", "yuv420p",
         "-movflags", "+faststart", dst])


def make_poster_from_video(src, dst, at):
    at = min(at, max(0.0, duration(src) - 0.1))
    flag, filt = video_filter(src, 405, 720)
    run(["ffmpeg", "-y", "-ss", str(at), "-i", src, "-frames:v", "1",
         flag, filt, "-q:v", "4", dst])


def make_poster_from_image(src, dst):
    flag, filt = video_filter(src, 405, 720)
    run(["ffmpeg", "-y", "-i", src, "-frames:v", "1", flag, filt, "-q:v", "4", dst])


def kb(path):
    return os.path.getsize(path) / 1024


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--seconds", type=float, default=6)
    ap.add_argument("--at", type=float, default=1.0)
    ap.add_argument("--force", action="store_true")
    args = ap.parse_args()

    need("ffmpeg")
    need("ffprobe")
    for d in (VID_SRC, IMG_SRC, VID_OUT, IMG_OUT):
        os.makedirs(d, exist_ok=True)

    jobs = []
    for f in sorted(os.listdir(VID_SRC)):
        if os.path.splitext(f)[1].lower() in VIDEO_EXT:
            jobs.append(("video", os.path.join(VID_SRC, f), slugify(f)))
    for f in sorted(os.listdir(IMG_SRC)):
        if os.path.splitext(f)[1].lower() in IMAGE_EXT:
            jobs.append(("image", os.path.join(IMG_SRC, f), slugify(f)))

    if not jobs:
        print("Nothing to do. Drop files in:")
        print("   " + os.path.relpath(VID_SRC, ROOT).replace("\\", "/") + "   clips")
        print("   " + os.path.relpath(IMG_SRC, ROOT).replace("\\", "/") + "   stills")
        return

    entries = []
    for i, (kind, src, slug) in enumerate(jobs):
        poster = os.path.join(IMG_OUT, slug + ".jpg")
        preview = os.path.join(VID_OUT, slug + ".mp4")
        c1, c2, motif = PALETTE[i % len(PALETTE)]
        print("* %-28s" % os.path.basename(src), end="", flush=True)

        try:
            if kind == "video":
                if args.force or not os.path.exists(preview):
                    make_preview(src, preview, args.seconds)
                if args.force or not os.path.exists(poster):
                    make_poster_from_video(src, poster, args.at)
                print(" -> %s.mp4 (%.0f KB) + %s.jpg (%.0f KB)"
                      % (slug, kb(preview), slug, kb(poster)))
                video_line = "\n    video : 'assets/video/%s.mp4'," % slug
            else:
                if args.force or not os.path.exists(poster):
                    make_poster_from_image(src, poster)
                print(" -> %s.jpg (%.0f KB)" % (slug, kb(poster)))
                video_line = ""
        except RuntimeError as e:
            print(" -> SKIPPED\n    %s" % e)
            continue

        # the trailing comment must not end the entry, or the comma that
        # joins entries together ends up swallowed by the `//`
        entries.append(
            "  { title : '%s',\n"
            "    tag   : 'NEW',\n"
            "    motif : '%s', c1: '%s', c2: '%s',\n"
            "    poster: 'assets/img/videos/%s.jpg',%s\n"
            "    url   : ''          // <-- paste the post link\n"
            "  }"
            % (titleise(slug), motif, c1, c2, slug, video_line)
        )

    if not entries:
        return

    print("\n" + "=" * 72)
    print("Paste into assets/js/content.js -- into the `tiktok`, `instagram`")
    print("or `hero` list, replacing the placeholder slots:")
    print("=" * 72 + "\n")
    print(",\n".join(entries))
    print("\nThen reload the page. Cards with a poster or video lose the")
    print('"placeholder" label automatically.')


if __name__ == "__main__":
    main()
