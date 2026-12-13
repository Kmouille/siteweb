# Backlog

Ideas and postponed work. Done items are removed. Context is in `docs/AUDIT.md`.

## Player
- **Album switcher for visitors.** `content/player.json` already accepts several albums; the page only shows the one named
  in `active`. Add a small selector (tabs or buttons under the cover) that rebuilds cover and tracklist. Needs the MP3s of
  the second EP ("D'un trait") in `media/music/`.
- **MP3 at 320 kbps** if the WAV masters are found (current files are 160 kbps).

## Content editing
- **Pages CMS** (`.pages.yml`) with forms for `concerts.json`, `bio.json` and `player.json`. Each editor needs a GitHub
  account with write access.
- Home bio still says "un nouvel EP est annoncé" although "Une place" is out.
- `/musique` lists only "D'un trait", not "Une place".

## Images
- Optional: a "Photos HD" download list on `/epk` using the files in `images/hd/` (press kits usually offer one).
- The 2nd carousel photo (16:9) is stretched to the 4:3 slide height (already so before the image work). Choose `object-fit: cover` (crop) or `contain` (bars).

## Repositories and deployment
- Archive `data`, `ep` and `Test-Site` on GitHub and unpublish their Pages (nothing in this repository depends on them).
- Preview environment (Netlify or Cloudflare Pages) and a protected `main` branch with pull requests.

## Legal and privacy
- Legal notice page (needs the publisher details).
- Google Analytics has no consent banner (accepted risk for now).

## Press kit
- Real `RC_Presentation.pdf` and `RC_plan_scene_fiche_tech.pdf` at the site root (both links on `/epk` give a 404 until then).
- Decide whether the home page should link to `/epk` (no page links to it today).
- `/epk` has four `h1`; fixing the levels needs CSS changes.

## CSS and code
- Optional GitHub Action running `node --test test/` on each push.
