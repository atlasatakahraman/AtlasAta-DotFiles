# Chess Geass

A look for [chess.com](https://www.chess.com), after the chess match in *Code Geass* where Schneizel plays: a red and
charcoal board in a wooden frame, sharp drawn pieces, and a dark wood table for the rest of the site. It is a browser
extension for Chromium browsers (used in Vivaldi).

**Fan-made.** It has no link to chess.com or to the makers of Code Geass. Every piece, the board and the logo are
original drawings; no picture, logo or model from the show is included.

## Load it

Nothing has to be built or installed.

1. Open `vivaldi://extensions` (or `chrome://extensions`) and turn on **Developer mode**.
2. Press **Load unpacked** and pick the folder `chess-geass/extension`.
3. Switch off any other chess.com style, such as one in Stylus: two at once clash.

The full look needs chess.com's dark mode. In its light mode only the boards and pieces change.

After an update, press the reload button on the extension's card, then refresh the open chess.com tabs.

## Use it

The button in the toolbar opens a small menu: the theme on or off, and four views.

| View | What it is |
|---|---|
| Front | Flat pieces, seen from the front |
| Your seat | Shaded, from a player's chair |
| Leaning over | Shaded, from higher up. The start view |
| From above | Straight down |

A choice applies at once in every open chess.com tab, and is kept in this browser only.

## What it can see

- One stylesheet does all the work. One small script, `view.js`, puts the chosen view on the page as a single word and
  reads nothing from it. It never looks at a position and never helps with a move.
- It runs on `https://www.chess.com/*` only and has one permission, `storage`, for the chosen view.
- It sends no request: every picture is inside `theme.css`. There is no telemetry and no update check.

**Fair play:** ask chess.com's support before using any extension in rated games. Their rules ban tools that analyse a
position and say nothing about looks.

## Build it again

Only after changing something in `source/`. It needs [bun](https://bun.sh).

```sh
cd chess-geass/source
bun install
bun run theme:build   # writes extension/theme.css
bun run theme:draw    # draws the pictures again: open the address it prints, then build
```

| File | Holds |
|---|---|
| `tones.ts` | every colour of the board and the pieces |
| `board.ts` | the framed board, the marks and effects, the four views |
| `page.css`, `page.ts` | the rest of the site, small boards, the stand-in board on `/play` |
| `front.ts` | the flat pieces of the Front view |
| `pieces.js` | the pieces as solids, for the three shaded views |
| `draw.js`, `draw.ts` | the pen that turns the solids into drawings, and saves them to `sprites/` |
| `logo.ts` | the logo |

`theme.css` and the pictures are built files, but they are committed, so that loading the extension needs no tools.
chess.com can rename its parts at any time; the theme then falls back to chess.com's own look in places until it is fixed.

## Licence

**GPL-3.0-only**, like the rest of this repository: [LICENSE](../LICENSE). Two parts keep their own:

- **Hanken Grotesk**, the menu's font: SIL Open Font License 1.1, [OFL.txt](extension/OFL.txt).
- **three.js**, only used to draw the pictures and never part of the extension: MIT.
