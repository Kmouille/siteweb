# Image optimisation (future step, not done yet)

The unreferenced images are already deleted (Git history keeps them). What remains is making the 20 or so images the
site really uses lighter. Estimate (Pillow, quality 80): the home page goes from about 7.4 MB of images to about 0.2 MB.

Rule: same crop, same ratio, same look. Only weight and pixel size change.

## 1. Images to produce

Displayed widths are about half the column on desktop. Export at 2x for sharp screens.

| Source | Used by | Output | Target |
| --- | --- | --- | --- |
| `images/photos/Bio.jpg` (2935x4403, 2 MB) | home, desktop | `Bio.webp`, 1000 px wide | under 100 KB |
| `images/photos/bio2.jpg` (2935x2933, 1.1 MB) | home, mobile (`<source max-width:600px>`) | `bio2.webp`, 800 px wide | under 60 KB |
| `RC-pochette-2em.png` (1400x1400, 2.6 MB) | home player, `/epk` | `.webp`, 700 px | under 100 KB |
| `RC-pochette-1er.png` (3000x3000, 1.8 MB) | `/musique`, `/epk` | `.webp`, 700 px | under 60 KB |
| `miniatureyt.png`, `miniatureyt2.png` (2.3 MB for the second) | home videos | `.webp`, 640 px | under 30 KB each |
| `RC-E`, `RC-photo-bio`, `RC-G`, `RC-A`, `RC-B`, `RC-L` (0.7 to 1.1 MB each) | `/epk` carousel, list in `content/photos.json` | `.webp`, 1600 px | under 200 KB each |
| `spotify.png` (3072x766) | `/musique` | `.webp` or SVG, 400 px wide | under 15 KB |

Keep `RC-photo-bio-new.jpg` and `RC-pochette-1er.png` as JPEG or PNG: they are the Open Graph preview images
(`og:image`) and Facebook and WhatsApp do not read WebP reliably. If you resize them, update the absolute URLs in the
`<head>` of `index.html`, `epk.html` and `musique.html`.

Ready-made WebP versions of some of these existed in the old `Test-Site` repo and in this repository's history
(`git log --diff-filter=D --name-only -- 'images/photos/*.webp'`). Compare them with the PNG in use before reusing one.

### Conversion script (Python, one-off)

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

Also add `width` and `height` to every `<img>` (no layout jump). Below the fold use `loading="lazy"`; the hero image stays eager.
Files to edit: `index.html`, `epk.html`, `musique.html`, `content/photos.json`, `content/player.json` (cover).

## 3. Checks

- [ ] Home, desktop and mobile width: hero, cover and thumbnails look the same.
- [ ] `/epk`: all 6 carousel slides, both covers.
- [ ] `/musique`: cover and 7 platform logos.
- [ ] DevTools, Network tab, filter "Img": under 1 MB on the home page.
- [ ] `node --test test/` (checks that the files listed in the JSON exist).

## 4. Rules for new images

- 1600 px wide at most, WebP or JPEG, under 300 KB. A cover: 700 px, under 100 KB.
- File names in lowercase, no spaces, no accents (`rc-live-2026.webp`).
- One copy of each file, one folder per use.
