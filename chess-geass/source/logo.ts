// The extension's logo: our king, drawn by hand and broader than on the board so it holds at 16 px. Nothing of the show's own marks.
// Two drawings: the full one from 32 px up, and one set on the pixels for 16.
import { TONE as C } from './tones.ts';

type P = [number, number]; // distance from the middle line, height from the top
const half = (mid: number, pts: P[], side: 1 | -1) => pts.map(([x, y]) => `${mid + side * x} ${y}`).join('L');
const whole = (mid: number, pts: P[]) => `M${half(mid, pts, 1)}L${half(mid, [...pts].reverse(), -1)}Z`;
const right = (mid: number, pts: P[]) => `M${mid} ${pts[0][1]}L${half(mid, pts, 1)}L${mid} ${pts.at(-1)![1]}Z`;

// in drawing order, the last lies on top
const BIG: Record<string, P[]> = {
  body: [[13, 62], [11, 76], [15, 90], [25, 100], [31, 102], [33, 105], [33, 114]],
  prongs: [[29, 26], [21, 47], [5, 47], [7, 38]],
  cup: [[21, 46], [28, 62], [27, 67], [0, 67]],
  gem: [[0, 11], [15, 31], [7, 48]],
};
// 16 px is placed by hand: each row is [from the top, from the middle, to] in whole pixels, so nothing is blurred
const SMALL = [[1, 0, 1], [2, 0, 1], [3, 0, 2], [3, 4, 5], [4, 0, 2], [4, 3, 5], [5, 0, 4], [6, 0, 3], [7, 0, 4], [8, 0, 2], [9, 0, 2], [10, 0, 2], [11, 0, 3], [13, 0, 5], [14, 0, 5]];

export function logo(size: number) {
  if (size === 16) {
    const rows = (side: 1 | -1) => SMALL.map(([y, a, b]) => `M${8 + side * a} ${y}H${8 + side * b}v1H${8 + side * a}z`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><rect width="16" height="16" rx="3" fill="${C.red}"/><path fill="${C.w.lit}" d="${rows(-1)}"/><path fill="#cfcac3" d="${rows(1)}"/></svg>`;
  }
  const king = Object.entries(BIG).map(([k, pts]) => k === 'prongs'
    ? `<path fill="${C.w.lit}" d="M${half(64, pts, -1)}Z"/><path fill="${C.w.shade}" d="M${half(64, pts, 1)}Z"/>`
    : `<path fill="${C.w.lit}" d="${whole(64, pts)}"/><path fill="${C.w.shade}" d="${right(64, pts)}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 128 128"><rect width="128" height="128" rx="26" fill="${C.frame}"/><rect x="5" y="5" width="118" height="118" rx="21" fill="${C.red}"/>${king}<path fill="none" stroke="${C.line.lip}" stroke-width="3.5" stroke-linejoin="round" d="M36 67.5h56M33 102h62M43 46.5h42M57 48L49 31M71 48L79 31"/></svg>`;
}
