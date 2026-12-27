// The whole-site part of the theme: page.css (written by hand) plus the board and pieces for every place that reads chess.com's own theme variables.
import { dark, seams, uri } from './board.ts';
import { front } from './front.ts';
import { TONE as C } from './tones.ts';

const R = 'html:root:root:root:root';

// the eight by eight squares alone, for boards without room for the frame
const squares = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="800" height="800"><path fill="${C.red}" d="M0 0h800v800H0z"/><path fill="${C.coal}" d="${dark}"/><path d="${seams}" fill="none" stroke="${C.line.seam}" stroke-width="3"/></svg>`;

const men = ['w', 'b'].flatMap((s) => [...'prnbqk'].map((t) => {
  const svg: string = front(s as 'w' | 'b', t), cut = svg.replace(/viewBox="[^"]*"/, 'viewBox="0 0 100 100" width="100" height="100"');
  if (cut === svg) throw new Error('no viewBox to cut');
  return `--theme-piece-set-${s}${t}: ${uri(cut)} !important;`;
}));

// /play shows a stand-in made of pictures. It gets the framed board, and the start position from the chosen view's own pictures: one layer per piece on a box
// of 12 by 12 squares around the board, nearest row first, because the first layer lies on top
const back = 'rnbqkbnr', layers: string[] = [];
for (let y = 7; y >= 0; y--) if (y < 2 || y > 5) for (let x = 0; x < 8; x++) {
  const man = (y > 3 ? 'w' : 'b') + (y === 0 || y === 7 ? back[x] : 'p');
  layers.push(`var(--geass-${man}) ${+(((x + 1.7) / 10.4) * 100).toFixed(3)}% calc((${y} + .85 + var(--drop)) / 9.8 * 100%) / 13.3333% 18.3333% no-repeat`);
}
const STAND = `${R} body.board-layout #board.board`;

export const page = `${await Bun.file(import.meta.dir + '/page.css').text()}
${R} { --theme-board-style-image: ${uri(squares)} !important; --theme-board-style-coordinate-color-light: #dfd4c2 !important; --theme-board-style-coordinate-color-dark: #dfd4c2 !important; ${men.join(' ')} }
${STAND} { background: none !important; position: relative; isolation: isolate; }
${STAND}::before { content: ''; position: absolute; z-index: -1; left: calc(var(--fw) * -100%); right: calc(var(--fw) * -100%); top: calc(var(--fw) * -100%); bottom: calc((var(--fw) + var(--front) * .125) * -100%); background: var(--geass-board) 0 0 / 100% 100%; box-shadow: 0 0 1.6rem .3rem #1c0b06b3; }
${STAND}::after { content: ''; position: absolute; z-index: 2; inset: -25%; pointer-events: none; background: ${layers.join(', ')}; }
${STAND} > * { background: none !important; }
${STAND} svg, ${STAND} .coordinates { display: none; }
`;
