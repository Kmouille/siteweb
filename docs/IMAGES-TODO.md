# Image clean-up and optimisation (future step, not done yet)

Images are untouched for now. This file is the recipe for later. Estimates come from `docs/AUDIT.md`
section 4 (Pillow, quality 80): home page images go from about 7.4 MB to about 0.2 MB.

Rule: same crop, same ratio, same look. Only weight and pixel size change.

## 0. Before starting

- Work on a branch. Commit each sub-step separately so it can be reverted.
- Keep the original files outside the repo (Drive, NAS) before deleting anything: the repo history keeps them
  too (`.git` is 189 MB), but a plain copy is easier to find.
- Bring `../data` content into this repo first (concerts, `music/`, cover), see AUDIT section 6. Until then the home
  page cover is loaded from `https://rosacanine.github.io/data/images/photos/RC-pochette-2em.png`.

## 1. Images to produce (new files, originals kept next to them until checked)

Displayed widths are about half the column on desktop. Export at 2x for sharp screens.

| Source | Used by | Output | Target |
| --- | --- | --- | --- |
| `images/photos/Bio.jpg` (2935x4403) | home, desktop | `Bio.webp`, 1000 px wide | under 100 KB |
| `images/photos/bio2.jpg` (2935x2933) | home, mobile (`<source max-width:600px>`) | `bio2.webp`, 800 px wide | under 60 KB |
| `RC-pochette-2em.png` (1400x1400) | home player, `/epk` | `RC-pochette-2em.webp`, 700 px | under 100 KB |
| `RC-pochette-1er.png` (1.8 MB) | `/musique`, `/epk` | existing `RC-pochette-1er.webp` (3000 px, 55 KB) or a 700 px export | under 60 KB |
| `miniatureyt.png` (1161x653) | home video 1 | `miniatureyt.webp`, 640 px | under 30 KB |
| `miniatureyt2.png` (2560x1360) | home video 2 | `miniatureyt2.webp`, 640 px | under 30 KB |
| `RC-G.png`, `RC-B.png` | `/epk` carousel | `.webp`, 1600 px | under 200 KB |
| `spotify.png` (3072x766) | `/musique` | `.webp` or SVG, 400 px wide | under 15 KB |

Already present and identical to `Test-Site`, reusable after a visual comparison with the PNG in use:
`RC-A.webp`, `RC-E.webp`, `RC-L.webp`, `RC-photo-bio.webp`, `RC-pochette-1er.webp`.

Do not use `RC-photo-bio-new.webp` for the home hero: it is a square crop (1332x1332), not the same picture as
`Bio.jpg` (portrait).

### Conversion command (Python, one-off)

```python
# python3 convert.py   (needs: pip install pillow)
from PIL import Image
jobs = [  # (source, output, width, quality)
    ("images/photos/Bio.jpg", "images/photos/Bio.webp", 1000, 80),
    ("images/photos/bio2.jpg", "images/photos/bio2.webp", 800, 80),
    # add the other rows of the table above
]
for source, output, width, quality in jobs:
    image = Image.open(source).convert("RGB")
    height = round(image.height * width / image.width)
    image.resize((width, height), Image.LANCZOS).save(output, "WEBP", quality=quality, method=6)
```

Alternative without Python: `cwebp -q 80 -resize 1000 0 Bio.jpg -o Bio.webp` (package `webp`).

## 2. Switching the pages

Keep a fallback so nothing breaks on an old browser:

```html
<picture>
  <source media="(max-width: 600px)" srcset="images/photos/bio2.webp" type="image/webp">
  <source srcset="images/photos/Bio.webp" type="image/webp">
  <source media="(max-width: 600px)" srcset="images/photos/bio2.jpg">
  <img src="images/photos/Bio.jpg" alt="Portrait du groupe Rosacanine" class="hero-img" width="1000" height="1500">
</picture>
```

Also add `width` and `height` to every `<img>` (no layout jump) and `loading="lazy"` below the fold. The hero image
stays eager and can get `fetchpriority="high"`.

Files to edit: `index.html`, `epk.html`, `musique.html`, `js/carroussel.js` (array of 6 paths).

## 3. Checks before deleting the originals

- [ ] Home, desktop and mobile width: hero, cover and thumbnails look the same (compare side by side).
- [ ] `/epk`: all 6 carousel slides, both covers.
- [ ] `/musique`: cover and 7 platform logos.
- [ ] DevTools, Network tab, filter "Img": total under 1 MB on the home page.
- [ ] Lighthouse (Chrome DevTools) before and after, note the score.

## 4. Deleting what no page uses (67 files, 42.4 MB)

Delete only after step 3 passes. Verify with a search before each delete, for example
`grep -rn "RC-C.png" --include=*.html --include=*.js --include=*.css .`

- `images/photos/jpeg/` (whole folder, 22.7 MB of duplicate PNGs)
- Unused photos: `RC-C, D, F, J, K, M, N, O, P, Q, R, S, T, U, fleur`, `bio3.png`, `rosa2.png`
  (keep the `.webp` copies that the new `<picture>` tags use)
- **Keep** `RC-photo-bio-new.jpg` (1332x1332) and `RC-pochette-1er.png`: since step 5 they are the Open Graph
  preview images (`og:image`) on `/`, `/epk` and `/musique`. If you convert them, update the absolute URLs in the
  `<head>` of those pages (Facebook and WhatsApp do not read WebP reliably, so keep a JPEG or PNG)
- `images/fonds/` (`drap.jpg`, `lacet.jpg`)
- `images/logo/fleur.png` and `fleur.png.2024_01_24_13_57_48.0.svg` (editor backup name)
- Unused logos and icons: `logo-bc`, `logo-boutique`, `logo-rosacanine`, `logo-soundcloud`, `icons/tache2.svg`,
  `icons/tache3.svg`, `icons/tiret.svg`, `icons/now-playing.svg`
- All `.DS_Store`, plus a `.gitignore` containing `.DS_Store`
- The originals replaced by a WebP, once the fallback is no longer wanted (optional, keep the fallback by default)

## 5. Rules for new images from now on

- Maximum 1600 px wide, WebP or JPEG, under 300 KB. A cover: 700 px, under 100 KB.
- File names: lowercase, no spaces, no accents (`rc-live-2026.webp`).
- One folder per use, no copy of the same file in two folders.
