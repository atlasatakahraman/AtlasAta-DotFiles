// The stylesheet for chess.com's own flat board, in the Schneizel match's style: one shared sheet, plus the frame and the piece pictures of each view.
import { front as flat } from './front.ts';
import { TONE as C } from './tones.ts';

const n = (v: number) => +v.toFixed(2), rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lit = (h: string, k: number) => '#' + rgb(h).map((v) => Math.min(255, Math.round(v * k)).toString(16).padStart(2, '0')).join('');
export const uri = (svg: string) => `url("data:image/svg+xml,${svg.replaceAll("\n", "").replaceAll('"', "'").replace(/[%#<>]/g, encodeURIComponent)}")`;

// the eight by eight squares and the lines between them, as paths
let dark = '', seams = '';
for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if ((x + y) % 2) dark += `M${x * 100} ${y * 100}h100v100h-100z`;
for (let i = 1; i < 8; i++) seams += `M${i * 100} 0v800M0 ${i * 100}h800`;
export { dark, seams };

// 100 units are one square. F is the width of the frame (the scene has 76, a thinner one was chosen), `front` is the board's thickness seen from the seat
const LIP = 7, BAND = 5, F = 42;
function board(flipped: boolean, front: number) {
  const END = 800 + F, mid = (LIP + F - BAND) / 2, type = 19, down = type * 0.35; // names sit in the middle of the gold band. capitals and numbers are 0.7 of the type size tall
  const soft = (d: string, c: string, w = 1.8) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w * 2.1}" opacity=".35"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
  // each side of the frame is brightest in its middle
  const stops = (h: string) => Array.from({ length: 21 }, (_, i) => { const t = (i / 20 - 0.5) * 9.52; return `<stop offset="${n(i / 20)}" stop-color="${lit(h, 0.9 + 0.08 * Math.exp((-t * t) / 9) + 0.15 * Math.exp((-t * t) / 0.9))}"/>`; }).join('');
  const line = (id: string, h: string, down: boolean) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${down ? 0 : -F}" y1="${down ? -F : 0}" x2="${down ? 0 : END}" y2="${down ? END : 0}">${stops(h)}</linearGradient>`;
  const side = (a: number, b: number) => `M${-a} ${-a}H${800 + a}L${800 + b} ${-b}H${-b}ZM${-a} ${800 + a}H${800 + a}L${800 + b} ${800 + b}H${-b}Z`; // top and bottom, mitred
  const turn = (a: number, b: number) => `M${-a} ${-a}V${800 + a}L${-b} ${800 + b}V${-b}ZM${800 + a} ${-a}V${800 + a}L${800 + b} ${800 + b}V${-b}Z`;
  const files = flipped ? 'HGFEDCBA' : 'ABCDEFGH', names = [...files].map((c, i) => `<text x="${i * 100 + 50}" y="${n(800 + mid + down)}">${c}</text><text x="${-mid}" y="${n(i * 100 + 50 + down)}">${flipped ? i + 1 : 8 - i}</text>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-F} ${-F} ${END + F} ${END + F + front}"><defs>${line('h', C.frame, false)}${line('v', C.frame, true)}${line('i', C.bevel, false)}${line('w', C.bevel, true)}<radialGradient id="d" gradientUnits="userSpaceOnUse" cx="400" cy="400" r="600"><stop offset=".33" stop-opacity="0"/><stop offset=".67" stop-opacity=".065"/><stop offset="1" stop-opacity=".13"/></radialGradient></defs>
${front ? `<path fill="${C.side}" d="M${-F} ${END}H${END}V${END + front}H${-F}Z"/>` : ''}<path fill="${C.red}" d="M0 0h800v800H0z"/><path fill="${C.coal}" d="${dark}"/><path fill="url(#d)" d="M0 0h800v800H0z"/>${soft(seams, C.line.seam)}
<path fill="${C.lip}" fill-rule="evenodd" d="M${-LIP} ${-LIP}H${800 + LIP}V${800 + LIP}H${-LIP}ZM0 0V800H800V0Z"/>
<path fill="url(#h)" d="${side(LIP, F - BAND)}"/><path fill="url(#v)" d="${turn(LIP, F - BAND)}"/><path fill="url(#i)" d="${side(F - BAND, F)}"/><path fill="url(#w)" d="${turn(F - BAND, F)}"/>
${soft(`M0 0H800V800H0ZM${-LIP} ${-LIP}H${800 + LIP}V${800 + LIP}H${-LIP}Z`, C.line.lip)}${soft(`M${BAND - F} ${BAND - F}H${END - BAND}V${END - BAND}H${BAND - F}ZM${-LIP} ${-LIP}L${-F} ${-F}M${800 + LIP} ${-LIP}L${END} ${-F}M${-LIP} ${800 + LIP}L${-F} ${END}M${800 + LIP} ${800 + LIP}L${END} ${END}`, C.line.frame, 1.5)}
<path fill="none" stroke="${C.line.edge}" stroke-width="2.4" d="M${1.2 - F} ${1.2 - F}H${END - 1.2}V${END + front - 1.2}H${1.2 - F}Z${front ? `M${-F} ${END}H${END}` : ''}"/><g font-family="system-ui,sans-serif" font-weight="700" font-size="${type}" text-anchor="middle" fill="${C.name}">${names}</g></svg>`;
}

const ranks = [1, 2, 3, 4, 5, 6, 7, 8], at = (r: number) => ranks.map((f) => `.square-${f}${r}`).join(',');
const B = 'html:root:root:root:root body wc-chess-board',
  // The colour of a mark comes from the board chosen in the account, so it can be any. Known by its strength instead (a right-click mark is stronger), less the
  // colours that judge a move: brilliant, great, inaccuracy, mistake, miss, blunder. TOLD: a puzzle's hint, its right move, and a premove
  JUDGED = ['38, 194, 163', '116, 155, 191', '247, 198, 49', '255, 164, 89', '255, 119, 105', '250, 65, 45'], TOLD = ['27, 172, 166', '172, 206, 89', '244, 42, 50'], MARK = `[style*="opacity: 0.5"]:not(${[...JUDGED, ...TOLD].map((c) => `[style*="${c}"]`).join(',')})`;
const FLY = 'html:root:root:root:root .piece-capture-flight .flying-piece'; // a taken piece on its way to the player's row, outside the board
const S = `.highlight${MARK}`, each = (f: (sq: string) => string) => ranks.flatMap((r) => ranks.map((c) => f(`.square-${c}${r}`))).join(',');
// The last move and the picked square carry the same colour, and their order changes from page to page. The playful style names the picked one (growing-circle).
// Without that name chess.com's own hidden hover square rests on it, so that one is painted. With it the hover square may still stand on an older square.
// Move hints show only while a piece is picked.
// Speed: :has() asks only for classes, because dragging writes the piece's style on every frame, and nothing here compares squares, except the small lift.
const IDLE = `${B}:has(> :is(.hint, .capture-hint):not(.removing)):not(:has(> .piece.dragging))`;
const UNNAMED = `${IDLE}:not(:has(> .growing-circle))`, same = (mark: string) => `:is(${each((sq) => `${mark}${sq} ~ .piece${sq}`)})::before`;
const LIFTED = `${IDLE} > ${same('.growing-circle')}, ${UNNAMED} > ${same('.hover-square')}`;
// effects that show a copy in place of the piece stand in its row. a taken piece is not one of them: it slides away under the others
const COPY = (r: number, z: number, side: string) => `${B}${side} > .vfx:has(.element):not(.vfx-piece-capture):is(${at(r)}) { z-index: ${z}; }`;
const TAKE = uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M50 5L95 50L50 95L5 50Z" fill="${C.hint}" fill-opacity=".2" stroke="${C.hint}" stroke-width="6"/></svg>`); // a piece that can be taken: the move hint's diamond, large and open

export const sheet = `
${B} { background: none !important; isolation: isolate; border-radius: 0 !important; }
${B}::before { content: ''; position: absolute; z-index: -1; left: calc(var(--fw) * -100%); right: calc(var(--fw) * -100%); top: calc(var(--fw) * -100%); bottom: calc((var(--fw) + var(--front) * .125) * -100%); background: var(--geass-board) 0 0 / 100% 100%; box-shadow: 0 0 1.6rem .3rem #1c0b06b3; pointer-events: none; }
${B}.flipped::before { background-image: var(--geass-board-flipped); }
${B} svg.coordinates { display: none; }
${B} > :not(.piece, .highlight, .hint, .capture-hint, .hover-square, .element-pool, .vfx, .playful-drag-trail, .below-piece) { z-index: 20; }
${B} > :is(.vfx, .playful-drag-trail, .hover-square, .below-piece) { z-index: 0; } /* chess.com draws its effects over the marks and under the pieces */
${B} > .vfx-promotion-sparkles { z-index: 20; }
/* chess.com hands an element's own picture on to the effects it starts, so the picture stays set and only its size is nothing */
${B} :is(.piece, .vfx .element) { background: var(--man) 0 0 / 0 0 no-repeat !important; overflow: visible !important; }
${FLY} { background-size: 0 0 !important; overflow: visible; }
${FLY}::before { content: ''; position: absolute; left: -30%; top: calc((var(--drop) - 1.15) * 100%); width: 160%; height: 220%; background: inherit; background-position: 0 0; background-size: 100% 100% !important; }
${B} .vfx:not(.vfx-piece-throw) .element { position: relative; }
${B} :is(.piece, .vfx .element)::before { content: ''; position: absolute; left: -30%; top: calc((var(--drop) - 1.15) * 100%); width: 160%; height: 220%; background: var(--man) 0 0 / 100% 100% no-repeat; pointer-events: none; transition: translate .14s ease-out, scale .14s ease-out; transform-origin: 50% 50%; }
${['w', 'b'].flatMap((s) => [...'prnbqk'].map((t) => `${B} :is(.piece, .promotion-piece, .element).${s}${t} { --man: var(--geass-${s}${t}); }`)).join('\n')}
${B} .promotion-piece { background: var(--man) 50% 48% / 125% auto no-repeat !important; }
${ranks.map((r) => `${B} .piece:is(${at(r)}) { z-index: ${9 - r}; } ${B}.flipped .piece:is(${at(r)}) { z-index: ${r}; } ${COPY(r, 9 - r, '')} ${COPY(r, r, '.flipped')}`).join('\n')}
${B} .piece:is(.moving, .piece-in-front) { z-index: 29; }
${B} .piece.dragging { z-index: 30; }
${B} .piece.dragging::before { translate: 0 -5%; scale: 1.06; }
${LIFTED} { translate: 0 -4%; }
${B} .promotion-window { z-index: 40 !important; } /* the pawn waits under it as a dragged piece, and would take the click meant for the queen */
${B} .promotion-window:not(.dynamic), ${B} .promotion-window.dynamic::before { background: ${C.frame} !important; }
${B} .promotion-window .promotion-pieces { background: none !important; }
${B} .promotion-window .close-button { background: ${C.bevel} !important; color: ${C.name} !important; }
${B} ${S} { background-color: ${C.last} !important; opacity: 1 !important; box-sizing: border-box; padding: .15rem; background-clip: content-box; animation: geass-in .22s ease-out; }
${B} > ${S}.growing-circle { background-color: ${C.sel} !important; }
${UNNAMED} > .hover-square { visibility: visible !important; box-sizing: border-box; padding: .15rem; background: ${C.sel} content-box; }
${UNNAMED} > .hover-square > svg { display: none; }
${UNNAMED} > .hover-square::after { content: none; }
${B} .highlight:is(${JUDGED.map((c) => `[style*="${c}"]`).join(',')}) { opacity: .88 !important; } /* at half strength blue turns purple on our red, and a blunder disappears */
${B} .highlight[style*="255, 170, 0"] { background-color: #d96a1e !important; opacity: .9 !important; }
${B} .highlight[style*="172, 206, 89"] { background-color: #93a646 !important; opacity: .95 !important; }
${B} .highlight[style*="244, 42, 50"] { background-color: #d8303c !important; opacity: .9 !important; }
${B} .highlight[style*="27, 172, 166"] { background-color: ${C.hint} !important; opacity: .92 !important; }
${B} .hover-square rect { stroke: ${C.hint}; stroke-opacity: .85; }
${B} .highlight[style*="82, 176, 220"] { background-color: ${C.hint} !important; }
${B} .hint { background: ${C.hint} !important; opacity: 1; border-radius: 0; padding: 0; clip-path: polygon(50% 35%, 65% 50%, 50% 65%, 35% 50%); animation: geass-in .16s ease-out; }
${B} .capture-hint { border: 0 !important; border-radius: 0; opacity: 1; background: ${TAKE} 0 0 / 100% 100% no-repeat; animation: geass-in .16s ease-out; }
${B} :is(.hint, .capture-hint) .circle { visibility: hidden; } /* the playful style draws its own dark ring inside */
${B} :is(.hint, .capture-hint).removing { opacity: 0; transition: opacity .12s; }
${B} .highlight.growing-circle::after { display: none; }
${B} .vfx-square-pop .square { background: var(--theme-board-style-image) var(--file) var(--rank) / 800% auto !important; }
${B}.flipped .vfx-square-pop .square { background-position: calc(100% - var(--file)) calc(100% - var(--rank)) !important; }
${B} .vfx-square-pop .landing-highlight { inset: .15rem; background-color: ${C.last} !important; opacity: 1 !important; }
${B} .vfx-ripple .ripple-circle[style*="#fff"] { --ripple-color: ${C.hint} !important; }
${B} .move-trail--playful stop[stop-color="#fff"] { stop-color: ${C.hint}; }
${B} :is(.square-pop--check .color-overlay, .illegal-move-tap-overlay) { background-color: ${C.check}; } /* chess.com's own mark for a king in check, only its red is brighter than our squares */
${B} .vfx-landing-dust :is(.dust-particle, pattern rect) { fill: ${C.cream}; }
${B} .arrow { stroke: none !important; }
${B} .arrow[style*="255, 170, 0"] { fill: #e6bf5c !important; opacity: .92 !important; }
@keyframes geass-in { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { ${B} :is(.highlight, .hint, .capture-hint), ${B} :is(.piece, .element)::before { animation: none !important; transition: none !important; } }

html:root:root:root:root { --front: .15; --fw: .095; --drop: 0; }
html:root:root:root.dark-mode {
  --theme-background-image: none !important; --theme-background-color: ${C.table} !important;
  --color-bg-opaque: #2a1813 !important; --color-bg-opaque-lighter: #3d251d !important; --color-bg-surface: #2a1813 !important; --color-bg-panel: #2a1813ee !important; --color-bg-toaster: #3d251d !important; }
html:root:root:root.dark-mode body { background: radial-gradient(ellipse 75% 85% at 38% 50%, ${lit(C.table, 1.02)} 25%, ${lit(C.table, 0.9)} 65%, ${lit(C.table, 0.74)} 100%) fixed !important; }
html:root:root:root.dark-mode body::before { content: '' !important; display: block; position: fixed; inset: .9rem; z-index: -1; border: .2rem solid ${C.gold}; box-shadow: 0 0 0 .2rem ${C.rim}, inset 0 0 0 .2rem ${C.rim}, 0 0 0 2rem ${lit(C.rim, 0.9)}; background: none !important; pointer-events: none; }
html:root:root:root:root body.board-layout { --gf: calc((100vh - 12.8rem) * var(--fw) / (1 + 2 * var(--fw) + var(--front) * .125)); --gutterBoardToTopPlayer: calc(var(--gf) + .8rem) !important; --gutterBoardToBottomPlayer: calc(var(--gf) * (1 + var(--front) * .125 / var(--fw)) + .8rem) !important; --gutterLeftOfBoard: calc(var(--gf) + 1.2rem) !important; --boardControlsWidth: calc(var(--gf) + 2.4rem) !important; }
/* in theatre mode chess.com moves the player boxes left by the gutter beside the board, which the frame made wider */
@media (min-width: 60em) { html:root:root:root:root body.theatre-mode .board-layout-player { margin-inline-start: calc(var(--gf) + .2rem); } }
@media (max-width: 59.99em) { html:root:root:root:root body.board-layout { --gf: calc(100vw * var(--fw) / (1 + 2 * var(--fw))); --bodyBoardGutterX: calc(var(--gf) + 1rem) !important; --layoutPlayerWidth: var(--boardWidth) !important; --gutterLeftOfBoard: 0rem !important; --boardControlsWidth: 0rem !important; } html:root:root:root:root #board-layout-main { margin-right: 0 !important; } html:root:root:root:root .board-layout-chessboard { margin-left: 0 !important; margin-right: 0 !important; } }
html:root:root:root.dark-mode [class*="cc-button-primary"] { --cc-bg-color: linear-gradient(180deg, #b23a3f, #93262f) !important; --cc-bg-color-hover: linear-gradient(180deg, #c2474c, #a32f38) !important; --cc-bg-box-shadow: inset 0 .1rem 0 0 #e6bf5c66, inset 0 -.1rem 0 0 #64161d, inset 0 .2rem .4rem 0 #e08a7a55, 0 .1rem .2rem 0 #0003 !important; --cc-button-v7-face: linear-gradient(180deg, #b23a3f, #93262f) !important; --cc-button-v7-edge: #64161d80 !important; --cc-button-v7-hover: #e08a7a55 !important; }
html:root:root:root.dark-mode .node-highlight-content.selected { background-color: #93262f !important; color: #f8f7f3 !important; } /* a rating colour cannot be read on the red. its icon stands beside the move */
`;

// how far below the middle of the square the feet stand. set by eye on the real board, one value for all pieces of a view
export const DROP: Record<string, number> = { front: 0, seat: 0.3, lean: 0.16, above: 0 };
const picture = async (view: string, man: string) => `url(data:image/webp;base64,${Buffer.from(await Bun.file(`${import.meta.dir}/sprites/${view}-${man}.webp`).arrayBuffer()).toString('base64')})`;
// two rules: where the pieces stand and their pictures, then the framed board. `root` is the selector they hang on
export async function view(name: string, root: string) {
  const men = await Promise.all(['w', 'b'].flatMap((s) => [...'prnbqk'].map(async (t) => `--geass-${s}${t}: ${name === 'front' ? uri(flat(s as 'w' | 'b', t)) : await picture(name, s + t)};`)));
  const front = name === 'seat' || name === 'lean' ? 15 : 0;
  return `${root} { --front: ${front / 100}; --drop: ${DROP[name]}; ${men.join(' ')} }
${root} { --fw: ${F / 800}; --geass-board: ${uri(board(false, front))}; --geass-board-flipped: ${uri(board(true, front))}; }`;
}
