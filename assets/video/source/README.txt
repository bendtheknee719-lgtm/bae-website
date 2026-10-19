Drop the original BAE clips here (.mp4 .mov .m4v .webm), then run:

    python tools/import-videos.py

Originals stay untouched. The script writes a muted 9:16 hover preview to
assets/video/ and a matching poster frame to assets/img/videos/, then prints
the block to paste into assets/js/content.js.
