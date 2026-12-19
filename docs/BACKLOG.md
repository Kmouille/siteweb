# Backlog

Ideas and postponed work. Done items are removed. Context is in `docs/AUDIT.md`.

## Player
- **Album switcher for visitors.** `content/player.json` already accepts several albums; the page only shows the one named
  in `active`. Add a small selector (tabs or buttons under the cover) that rebuilds cover and tracklist.
- **Real "D'un trait" MP3s.** `content/player.json` has a placeholder "D'un trait" album (cover in place) that reuses the
  five "Une place" MP3s. Replace the `file` entries with the real tracks, in `media/music/`.
- **MP3 at 320 kbps** if the WAV masters are found (current files are 160 kbps).

## Content editing
- **Pages CMS** (`.pages.yml`) with forms for `concerts.json`, `bio.json` and `player.json`. Each editor needs a GitHub
  account with write access.
- Home bio still says "un nouvel EP est annoncé" although "Une place" is out.

## Images
- Optional: a "Photos HD" download list using the files in `images/hd/` (press kits usually offer one).

## Repositories and deployment
- Preview environment (Netlify or Cloudflare Pages) and a protected `main` branch with pull requests.

## Legal and privacy
- Legal notice page (needs the publisher details).
- Google Analytics has no consent banner (accepted risk for now).

## Press kit
- If a press kit comes back: `RC_Presentation.pdf` and `RC_plan_scene_fiche_tech.pdf` never existed in the repository.
- `epk.html` and `musique.html` are only redirects to the home page. Delete them once no external link uses `/epk` or `/musique`.

## CSS and code
- Optional GitHub Action running `node --test test/` on each push.
