# Hush-a-Bye Rhymes

A cozy, whimsical landing page for a children's nursery rhyme audiobook —
plain HTML/CSS/JS, no build step, no external dependencies (no fonts,
analytics, ads, or JS libraries).

## Structure

```
index.html        The page (edit book title, tagline, cover art here)
css/style.css      All styling
js/player.js       Custom audio player logic + the TRACKS list
audio/*.mp3         Your nursery rhyme / lullaby audio files
.nojekyll           Tells GitHub Pages not to run Jekyll on this repo
```

## Customizing

- **Title / tagline / cover art**: edit the `<!-- EDIT: ... -->` marked
  spots in `index.html`. The cover is an inline SVG illustration by
  default — swap it for a real image by replacing the `<svg class="cover-art">`
  block with `<img src="images/cover.jpg" alt="...">` and dropping your
  image into `images/`.
- **Track list / titles**: edit the `TRACKS` array at the top of
  `js/player.js`. Each entry is `{ file: "name.mp3", title: "Display Name" }`
  and must match a filename in `audio/`.
- **Colors**: tweak the CSS custom properties at the top of `css/style.css`
  (`:root { --night-deep, --gold, ... }`).

## Running locally

Just open `index.html` in a browser, or serve the folder so `fetch`-like
relative paths behave identically to production, e.g.:

```
npx serve .
# or
python -m http.server 8000
```

## Deploying to GitHub Pages

1. Push this folder to a GitHub repository (root of the repo, or a
   `docs/` folder — either works).
2. In the repo, go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Pick your branch (e.g. `main`) and the folder (`/root` or `/docs`),
   then **Save**.
5. GitHub will publish the site at
   `https://<your-username>.github.io/<repo-name>/` within a minute or two.

No CI, no build step — the static files are served as-is.

## Notes

- Audio files use `preload="metadata"` so the browser only fetches enough
  of each MP3 to know its duration up front, not the whole file — good for
  mobile data and the larger tracks (e.g. `Lullaby.mp3` is ~19 MB).
- Only one track plays at a time; starting a new one pauses the last.
- Respects `prefers-reduced-motion` (disables the drifting clouds/twinkle
  animation) and iPhone safe-area insets (notch/home-indicator).
