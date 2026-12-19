# Audit history, 2026-12-13

Short record of the first audit and what came out of it. Open work is in `docs/BACKLOG.md`.
Everything below was measured on the repository and the live site at that date.

## How the site runs
- Content is served by **GitHub Pages** from `main` (built-in "pages build and deployment", no workflow file).
- **IONOS holds only the domain and DNS** (name servers `ns10xx.ui-dns.*`). Check that no unused IONOS hosting package is billed.
- Nothing is built: plain HTML, CSS and JavaScript. No npm dependency.

## What the audit found, and what was done

| Finding | Result |
| --- | --- |
| Home page loaded concerts, MP3s and cover from a second repo (`data`) | Merged: `content/`, `media/music/`, `images/` |
| Concerts moved from upcoming to past by hand | Automatic, from the visitor's date (`content/concerts.json`) |
| Bio copied in three places | `content/bio.json`, one text per block |
| Unclosed `<div>`, stray tags, YouTube click race | Fixed |
| Bootstrap 3.3.7, jQuery 3.3.1, Font Awesome, ionicons | Removed |
| Google Fonts requested from Google | Oswald self-hosted in `fonts/` |
| No headings, no `robots.txt`, one-URL sitemap, no canonical or Open Graph | Added, with `MusicGroup` and `MusicEvent` structured data |
| 8 CSS files with duplicated mobile copies | `base.css`, `fonts.css`, `home.css` (after `/epk` and `/musique` were merged into the home page) |
| 72 images never referenced (about 42 MB), legacy icons | Deleted (Git history keeps them) |
| Images loaded at first display: 7.3 MB (home), 10.1 MB (`/epk`) | WebP at display size, lazy loading, sizes set: 0.2 MB and 0.6 MB (see `docs/IMAGES.md`) |
| Three pages (home, `/epk`, `/musique`) | One page: carousel and platform links moved to the home page, the two other pages replaced by redirects to the home page |
| Carousel highlighted the wrong dot on narrow screens and on touch | Fixed (width read live, no sticky hover) |
| Native audio bar, no keyboard use, hard-coded track list | Own controls, list in `content/player.json` |
| `/presentation` page: broken PDF, no link to it | Removed |

## Decisions taken
- Keep Google Analytics. The missing consent banner is a known legal risk (CNIL asks for consent for GA4).
- Keep the own audio player (best quality, no third party). The MP3s are 160 kbps; re-export at 320 kbps if the WAV masters are found.
- Edit content with JSON files now, Pages CMS later.
- No SoundCloud or Bandcamp embed (their look cannot match the site, and they add tracking).
- Archive the siblings `data`, `ep` and `Test-Site` on GitHub. Nothing in this repository depends on them any more.

## Third-party code still loaded
| Item | Note |
| --- | --- |
| Google Analytics `gtag.js` | served by Google, always current |
| YouTube IFrame API | loaded only on first hover or click on a video |

Tooling needs only Node 20 or later (tests, `node --test test/`) and Python 3.7 or later (`serve.py`).
