# Darshini & Pavan — Wedding Invite Website

Static, single-page wedding invitation. No build step, no framework. Deployed via GitHub Pages
from repo `garvityag/darshini-pavan-invite` (branch `main`, root folder).

## Files
- `index.html` — page structure (Hero, Countdown, Story, Events, Venue, RSVP, Footer)
- `style.css` — design tokens at top (`:root`), all styling
- `script.js` — **all content lives in `CONFIG` and `EVENTS`** at the top. Edit there, not in HTML.
- `assets/images/` — photos, `og-cover.jpg` (1200×630) for WhatsApp/link previews

## Design direction (owner is an Art Director — respect these)
- Palette: ivory `#FBF7F0`, cream `#F3EBDD`, maroon `#6E1F2A`, gold `#B8893B`, ink `#2B2420`
- Type: Cormorant Garamond (display/serif), Inter 300 (body)
- Elegant, minimal, lots of whitespace. Traditional Indian warmth without clutter.
- **No outlined pill/badge tags** — they feel AI-generated. Labels use small-caps letter-spaced `.eyebrow` style.
- Buttons are underline-style or solid maroon, never rounded pills.
- Mobile-first: most guests open this on WhatsApp on phones.

## TODO (fill with real details)
- [ ] Wedding date + time → `CONFIG.weddingDateISO` and `CONFIG.dateDisplay`
- [ ] City, venue name, address, Google Maps link
- [ ] Events list (dates/times/places/dress codes) — add/remove as needed
- [ ] Our Story text in `index.html`
- [ ] RSVP WhatsApp number → `CONFIG.rsvpWhatsApp`
- [ ] Photos → drop in `assets/images/`, list in `CONFIG.photos` (first = large couple photo). Gallery hides when empty.
- [x] `assets/images/og-cover.jpg` (typographic, 1200×630). Swap for a photo crop later if wanted:
      `convert photo.jpg -resize 1200x630^ -gravity center -extent 1200x630 -quality 85 assets/images/og-cover.jpg`
- [x] Add-to-calendar — per event via `start`/`end` (ISO, +05:30) in `EVENTS`; hidden until set
- [x] Background music toggle — set `CONFIG.musicSrc` (e.g. `assets/audio/song.mp3`); hidden until set
- [ ] Optional: Hindi/English toggle

## Deploy
```
git init && git add . && git commit -m "Initial invite"
git branch -M main
git remote add origin https://github.com/garvityag/darshini-pavan-invite.git
git push -u origin main
```
Then GitHub → Settings → Pages → Source: `main` / root. Live at
`https://garvityag.github.io/darshini-pavan-invite/`
