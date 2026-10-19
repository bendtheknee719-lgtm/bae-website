# BAE — More Worlds Await

A single-page landing site for BAE, an AI-generated viral entertainment brand.
Plain HTML, CSS and vanilla JS. No build step, no frameworks, no animation
libraries. Drop the folder on any static host and it works.

```
index.html
_headers                       Cloudflare Pages caching + security headers
robots.txt / sitemap.xml
assets/
  css/style.css                all styling + art direction
  js/content.js                ← the only file you normally need to edit
  js/main.js                   behaviour (collage motion, reveals, rails, cursor)
  img/bae_logo.png             ← logo master (don't edit, don't link directly)
  img/more_worlds_await_logo.png   ← slogan master
  img/brand/                   web-ready derivatives, built from the masters
  img/og-image.png             social sharing preview (generated)
  img/videos/                  card thumbnails   (source/ = drop folder)
  video/                       card hover clips  (source/ = drop folder)
tools/
  build-brand-assets.py        masters → assets/img/brand/
  import-videos.py             raw uploads → web-ready cards
  make-og-image.py             regenerates the OG image
```

---

## ⚠️ Before this goes live

Brand, links, contact details and all 13 videos are live:

| What | Value |
|---|---|
| Wordmark + slogan | real artwork, in the hero, nav and footer |
| TikTok | [@itsbaeai](https://www.tiktok.com/@itsbaeai) |
| Instagram | [@its.bae.ok](https://www.instagram.com/its.bae.ok) |
| Email | thebaestation@proton.me |
| Domain | https://baestation.com/ |
| Video cards | real thumbnails + muted hover previews, from your uploads |

**Two blanks are left, both in `assets/js/content.js`:**

1. **Titles.** Every card reads `TRANSMISSION 01` … `13`. Rename them to
   whatever the videos are actually called.
2. **Post links.** Each slot's `url` is empty. Paste the TikTok/Instagram link
   and the card becomes clickable; without one it still plays its preview on
   hover.

The numbering is fixed per source file, so you can reorder cards or move them
between the two shelves without the names shuffling:

| Title | Source file | Treatment |
|---|---|---|
| `TRANSMISSION 01`–`06` | `vertical 1`–`6` | already 9:16, shown full-bleed |
| `TRANSMISSION 07`–`13` | `landscape 1`–`7` | fitted whole on a blurred backdrop |

If a handle or the domain ever changes, it appears in three places: the
`social` / `email` block in `assets/js/content.js`, the static fallback markup
in `index.html`, and the JSON-LD block at the bottom of `<head>`.

---

## Brand assets

`assets/img/bae_logo.png` and `assets/img/more_worlds_await_logo.png` are the
masters. **Nothing on the page links to them directly** — they're ~1.8k px wide
and 300–380 KB each, far too heavy for a hero. The page uses the derivatives in
`assets/img/brand/`, built by:

```bash
python tools/build-brand-assets.py
```

That trims the transparent padding, resizes to 2× the largest on-page size, and
writes a WebP (served to everyone) plus a greyscale+alpha PNG fallback:

| File | Used for | Size |
|---|---|---|
| `bae-logo.webp` / `.png` | hero, nav, footer wordmark | 47 KB / 114 KB |
| `slogan.webp` / `.png` | hero + footer slogan | 21 KB / 34 KB |
| `favicon-32.png` | browser tab | 1 KB |
| `favicon-180.png` | iOS home screen | 9 KB |

The favicon is the `b` alone — the full lowercase wordmark is unreadable at
32 px. If you replace either master, re-run the script and then
`python tools/make-og-image.py`, which builds the social card from the masters
too.

The artwork is flat near-white on transparency, so it only works on the dark
sections. The hero wordmark gets its cyan/magenta glitch from CSS `drop-shadow`
filters riding the PNG's own alpha channel — no extra image variants needed.

---

## Updating the videos

Everything is driven by `assets/js/content.js`. A slot looks like this:

```js
{
  title : 'REMIX TAPES',                 // caption on the card
  tag   : 'VOL. 01',                     // small label, top-left
  motif : 'burst',                       // generated artwork shape
  c1    : '#FF2D7E',                     // duotone colour 1
  c2    : '#7A4DFF',                     // duotone colour 2

  poster: 'assets/img/videos/01.jpg',    // optional real thumbnail (9:16)
  video : 'assets/video/01.mp4',         // optional muted hover preview (9:16)
  url   : 'https://www.tiktok.com/@…/video/123'   // optional link to the post
}
```

- **`poster`** replaces the generated art with a real still. Use 9:16, around
  405×720. It is lazy-loaded.
- **`video`** turns the card into a hover preview. The `<video>` element is only
  created the first time someone hovers or tabs to the card, so nothing
  downloads on page load. Keep clips short, muted and under ~2 MB. If the file
  fails to load the card silently falls back to its still.
- **`url`** makes the card a link to the real post (rails only — the hero
  collage is decorative and deliberately not clickable).

### The quick way: drop files and run one command

You don't have to resize anything by hand. Put the originals in the two drop
folders and run the importer:

```bash
python tools/import-videos.py
```

| Drop here | What you get |
|---|---|
| `assets/video/source/` | muted 9:16 preview at `assets/video/<name>.mp4` (540×960, ≤6s, no audio) **plus** a poster frame at `assets/img/videos/<name>.jpg` (405×720) |
| `assets/img/videos/source/` | poster only |

It prints a ready-to-paste block for `content.js` with the paths already
filled in — you just add the post link and a title. Originals are never
modified, and anything already converted is skipped unless you pass `--force`.

**It handles orientation for you.** A source already near 9:16 gets a centre
crop, which costs it nothing. Anything wider is fitted *whole* onto a blurred,
darkened blow-up of itself — the treatment TikTok and Reels give landscape
uploads — because centre-cropping a 1920×1080 frame to 9:16 would throw away
68% of the width. It also runs `cropdetect` first, so letterbox bars baked into
an export get trimmed rather than becoming blurred black padding.

Options: `--seconds N` (preview length, default 6), `--at N` (which second to
grab the poster from, default 1), `--force`.

Needs `ffmpeg` and `ffprobe` on PATH — already installed on this machine.

### Three lists feed three places:

- `hero` → the hero collage (first 10 entries used)
- `tiktok` → the TikTok shelf
- `instagram` → the Instagram shelf

Motif options: `burst` `spiral` `eye` `bolt` `orbit` `tv` `ring` `drip` `grid`.

### Why no live TikTok/Instagram feed?

Neither platform offers a public feed API that works from a static page — TikTok's
Display API and Instagram's Basic Display replacement both need a server, an app
review and OAuth tokens that expire. The curated shelf is the maintainable
alternative: it loads instantly, never breaks when a token lapses, and takes
about a minute to update. If a server becomes available later, the rails are the
only thing that needs rewiring.

---

## The hero collage

Art direction (position, size, rotation, depth, float speed) lives in
`style.css`, keyed by slot number — `content.js` only supplies what's *on* the
cards. So you can reorder or rewrite the content without touching the
composition.

Three breakpoints, three compositions:

- **phones** — 4 cards in the corners, dimmed and slightly blurred, no cursor
  parallax. The wordmark and primary CTA stay dominant.
- **≥760px** — 6 cards.
- **≥1100px** — the full 10-card arrangement with near / mid / far depth layers.

Motion: cards drift on a long loop, respond to the cursor and to scroll
(parallax scaled by each card's depth), and one card at random gets a short
glitch burst every few seconds. A radial scrim sits between the collage and the
type so the headline never loses contrast.

To move a card, edit its `[data-slot="n"]` rule in the relevant media query:

```css
.hero__stage [data-slot="3"]{ --x:20%; --y:15%; --rot:-14deg;
                              --w:clamp(104px,10.5vw,166px);
                              --depth:.62; --dur:12s; --op:.8 }
```

`--depth` drives both the parallax amount and how far "back" the card reads.

---

## Accessibility & performance notes

- `prefers-reduced-motion: reduce` disables every animation — drift, parallax,
  marquee, glitch, reveals, smooth scrolling and hover video previews. All
  content stays fully visible and readable.
- Without JavaScript the page still renders completely: headline, copy, CTAs,
  channel panels and every link work. Only the generated cards are missing.
- No images load above the fold — the collage is CSS gradients and inline SVG,
  so the hero paints immediately.
- Lower sections use `content-visibility: auto`; thumbnails use `loading="lazy"`.
- The custom cursor only appears for fine pointers, and the play affordance is
  always visible on touch.
- Heading order is H1 → H2 → H3 → H4; the decorative collage is `aria-hidden`
  and contributes no headings.
- Fonts (Anton, Space Grotesk, Space Mono) come from Google Fonts. If you'd
  rather self-host, download them into `assets/fonts/` and swap the `<link>` in
  `index.html` for an `@font-face` block.

---

## Regenerating the social preview image

`assets/img/og-image.png` (1200×630) is generated, not hand-drawn:

```bash
python tools/make-og-image.py
```

Needs Pillow (`pip install pillow`). Edit the colours, cards or copy at the
bottom of the script and re-run.

---

## Local preview

Any static server works:

```bash
python -m http.server 5173
```

Then open <http://localhost:5173>.

---

## Deploying to Cloudflare Pages

It's a static folder, so there's no build step:

- **Build command:** leave empty
- **Build output directory:** `/` (the repo root)
- **Custom domain:** `baestation.com` — already set in the `canonical`, `og:url`
  and `og:image` tags, which must be absolute for social previews to work.

`_headers` is picked up automatically by Pages and sets the security headers
plus per-folder caching. CSS and JS revalidate after 5 minutes so a content
swap goes live quickly; images and video cache for a week. **After replacing a
thumbnail or clip, purge the Cloudflare cache** (or rename the file) or visitors
may keep the old one for up to a week.

Nothing on the page needs a server, cookies or analytics, so there's no consent
banner and nothing to configure in Workers.
