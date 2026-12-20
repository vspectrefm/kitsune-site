# I Accidentally Married a Kitsune: companion site

A static, mobile-first companion to the OoC story by Spectre FM. Plain HTML, CSS and JavaScript. No build step, accounts, backend, cookies or tracking, and no third-party requests (fonts are self-hosted).

The site is a companion, not a replacement: the main action is always **Play on OoC**.

## Folder layout

```
index.html          all page copy (hero, cast, "What you're playing")
js/config.js        ← the only file you need to edit: OoC link + every asset path
js/main.js          fills in art from the config, runs the effects
css/style.css       look and feel
fonts/              Shippori Mincho, Zen Kaku Gothic New, Klee One (SIL OFL)
assets/
  poster/           Kohaku's key-art poster
  prologue/         vertical intro webtoon, in reading order
  cast/             cast art or alternate posters, one per character
  covers/           alternate covers (optional gallery)
  ornaments/        optional extra art (banner, dusk scene, spot art, Sumi sprite)
docs/ASSETS.md      sizes, formats and art briefs for every image slot
.nojekyll           lets GitHub Pages serve the folder as-is
```

## Dropping in content

Everything goes through **`js/config.js`**. Anything left as `""` or an empty list is hidden gracefully, so the site can go live with only some of the art.

1. **OoC link.** Set `oocUrl` to the full `https://` story URL. Every Play button (nav, hero, end of the prologue, "What you're playing") stays hidden until this is set.
2. **Poster.** Put the file in `assets/poster/`, set `hero.poster`, `width` and `height`, and write an `alt` describing what the poster shows.
   - If the title is already lettered on the poster, keep `posterHasLettering: true`. The exact title stays in the HTML for screen readers and search, but isn't drawn over the art.
   - If the poster has no lettering, set it to `false` and the typeset title appears beside it.
   - With no poster, the hero shows a drawn fox-and-seal plate with the typeset title.
3. **Prologue webtoon.** Put the strips in `assets/prologue/`, list them in reading order under `prologue.panels`, and give each one `width`/`height`. Images run full width in one column and are never cropped. Set `gap` to `0` for seamless strips.
   - **Replace `prologue.transcript`** with the comic's actual text. The lines that ship are a beat outline built from the brief, as a placeholder.
   - The comic should end at the knock. The site adds the "knock knock" beat and the Play button after it.
   - With no panels, the prologue section, its nav link and the "Read the prologue" button all hide.
4. **Cast art.** Fill in `cast.<name>.src` with approved cast art or the character's alternate poster, plus `width`, `height` and an accurate `alt`. Kohaku gets the large feature. Everyone else is an individual case-file entry that alternates left and right. A character with no art gets a seal with their initial instead of an empty frame.
5. **Alternate covers (optional).** Add entries to `covers` with `src`, `width`, `height`, `character` and `alt`. They show as a normal grid that you can see without clicking through, and each one opens a larger keyboard-friendly viewer (arrow keys, Esc). Leave the list empty to hide the section. Don't add the full scene CG archive here.
6. **Ornaments (optional).** See `docs/ASSETS.md`. Every ornament has a drawn fallback, so they're pure upgrades.

Image formats: WebP or AVIF with a JPEG/PNG fallback is ideal. Plain JPEG/PNG works fine too. Art below the hero lazy-loads automatically.

## Editing copy

All visible text lives in `index.html`: the intro, cast blurbs, "What you're playing" and the Sumi margin notes. Sumi's poke lines are in `config.js` (`sumiLines`). Keep the hero title exactly **I Accidentally Married a Kitsune**.

## Effects and accessibility

- Falling maple leaves (hero canvas), a red thread that draws down the margin as you scroll, a header progress bar, stamps that press onto cards as they scroll in, Sumi's notes that write themselves in, foxfire wisps and swaying lanterns in the dusk section, a poster tilt that follows the pointer, seals you can click to stamp, and a paper fox you can poke.
- All motion stops when the visitor's system asks for reduced motion. There's also a **Reduce motion** toggle in the footer, remembered per browser.
- Semantic landmarks, a skip link, visible focus rings, real `<button>`s for every interactive bit, AA contrast on body text, and decorative art hidden from screen readers.
- Without JavaScript all copy still reads. Art and Play buttons need JS because they come from the config.

## Previewing and hosting

Open the folder through any static server, for example:

```
cd kitsune-site
python3 -m http.server 8000
# then visit http://localhost:8000
```

Double-clicking `index.html` mostly works, but browsers block the self-hosted fonts over `file://`, so use a server to see the real typography.

To host, upload the whole folder to GitHub Pages, Netlify, Cloudflare Pages, itch.io (HTML project), or any web host. It works from a sub-path with no configuration.

## Credits

Fonts: Shippori Mincho, Zen Kaku Gothic New and Klee One, all under the SIL Open Font License (see `fonts/LICENSE-OFL.txt`).
