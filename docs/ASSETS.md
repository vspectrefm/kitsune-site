# Asset guide

Every image slot on the site, with its size, format and where it shows up. Paths and sizes go in `js/config.js`. The site never crops art, so the aspect ratios below are recommendations for layout, not hard limits.

**Shared art direction:** a modern Japanese neighborhood with an old shrine in it. Palette is warm ivory paper (#FBF5E9), persimmon red seals and thread (#D6512A), deep teal from Kohaku's robe (#1D5A56), dusk indigo from the apartment scenes (#1D2343), and lantern gold (#F2B65A) as an accent. Clean, contemporary illustration. No heavy paper textures, and no fake ancient scroll look.

---

## 1. Supplied art (use the approved files exactly)

Use these as delivered: no repainting, re-lettering or substitutes.

| Slot | Config key | Folder | Suggested size | Notes |
|---|---|---|---|---|
| Kohaku poster (hero key art) | `hero.poster` | `assets/poster/` | about 1200 × 1800 (2:3), up to 1600 wide | Loads eagerly. Set `posterHasLettering` to match the file. |
| Prologue webtoon | `prologue.panels[]` | `assets/prologue/` | 800–1080 px wide, strips any height | Reading order. Split very tall strips into chunks of about 3000 px or less so they load faster. Ends at the knock. |
| Cast art × 7 | `cast.kohaku` … `cast.shigeru` | `assets/cast/` | portrait 3:4 or 2:3, about 900 px wide | Approved cast art or the character's alternate poster. Kohaku shows up to 520 px wide, the others up to 420 px. |
| Alternate covers | `covers[]` | `assets/covers/` | match the main poster (2:3) | Keep the title artwork as-is. Thumbnails sit in a grid and open larger. |

Fill in `width` and `height` with the real pixel size, and write `alt` from what the image actually shows.

---

## 2. Optional ornament art (yours to generate)

These are extras for the user to make. Each one replaces a drawn fallback that already looks finished, so add them in any order. Put files in `assets/ornaments/` and set the matching `ornaments.<key>` entry. Decorative images keep `alt: ""`.

None of these should show later story reveals or scene CGs, or establish a look for the player character. Keep any figures to the cast as already shown on the poster and cast art, or leave people out entirely.

### `streetBanner`: the neighborhood at golden hour
- **Where:** full-width banner under "The neighborhood" heading, above Kohaku's feature.
- **Size:** 2400 × 900 (8:3). JPEG/WebP, under 400 KB.
- **Brief:** A quiet residential street in a modern Japanese neighborhood at late-afternoon golden hour. Low apartment blocks, vending machines, overhead power lines, a bicycle by a wall. At the end of the street, stone steps lead up to a small old shrine with a persimmon-red torii, half hidden by maple trees turning red. Warm ivory light, teal shadows, a few maple leaves drifting. No people, or only distant tiny silhouettes. Wide cinematic framing with clear sky at the top. No text.

### `duskScene`: the apartment window at dusk
- **Where:** behind the "What you're playing" section on the right (faded on mobile). Replaces the CSS window.
- **Size:** 1200 × 1600 (3:4). PNG with transparency, or JPEG with a dark indigo edge (#1D2343) so it blends.
- **Brief:** Looking out of a small apartment window at dusk. Indigo sky fading to persimmon at the horizon, rooftops and a distant shrine silhouette, one or two paper lanterns glowing gold. On the sill: a folded paper fox and a stamped document with a red seal, its text unreadable. Soft, cosy, a little romantic. No people, no readable text.

### `sumiSprite`: Sumi, the paper fox familiar
- **Where:** the poke-able fox in Sumi's cast entry (shown at 56 px, so supply at 4×).
- **Size:** 256 × 256, transparent PNG or WebP.
- **Brief:** A small origami paper fox in ivory paper with crisp fold lines, a hint of deep teal on the inner folds, tiny persimmon-red eyes, and a curious, slightly smug head tilt. Simple, iconic silhouette that reads at small sizes. Centered, with no shadow or a very soft contact shadow.
- If it should match Sumi's approved design, base it on the official art.

### `mapleSprig`: hero corner sprig
- **Where:** top-right corner of the hero, behind the copy. Replaces the faint SVG leaves.
- **Size:** 900 × 900, transparent PNG.
- **Brief:** A single Japanese maple branch entering from the top-right corner, five to seven leaves from persimmon red to amber, one leaf mid-fall. Delicate brush-and-ink edges with flat colour fills. The lower-left half of the canvas stays empty.

### Attempt spot art: the four case notes
- **Where:** the "Case notes · attempts on file" strip under the hero, on dusk indigo. Shown at 84 px tall.
- **Size:** 320 × 320 each, transparent PNG. Light-coloured line art (ivory or pale teal #BFE3DC with gold accents) so it reads on indigo.
- **Keys and briefs:**
  - `attemptTrain`: a commuter train at a platform with a "delayed" clock, simple spot illustration.
  - `attemptTicket`: one paper ticket with a torn stub, a second ticket peeking behind it.
  - `attemptUmbrella`: an open umbrella in the rain, sized for two, with a small persimmon seal on the handle.
  - `attemptDoor`: an apartment door with warm light under it and a small paper fox at the doorstep.
- Keep all four in one matching style: same line weight, same palette.

---

## 3. Drawn ornaments already in the site (no files needed)

These are vector or CSS ornaments: seals (縁, 狐, 否), photo-mount corners, tape strips, wave dividers, the red thread, falling maple leaves, foxfire wisps, lanterns, the dusk skyline, and the fallback fox plate. Change their colours in `:root` at the top of `css/style.css`.

## 4. Sharing image (optional)

For link previews, add a 1200 × 630 image (for example `assets/og.jpg`, ideally cropped from the approved poster) and add this line to `<head>` in `index.html`:

```html
<meta property="og:image" content="https://YOUR-DOMAIN/assets/og.jpg">
```
