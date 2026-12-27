// The front view as a true flat set: hand-placed outlines on a 100 unit square, taken from the same measured profiles
// as pieces.js. Paint and lines only. A darker tone is used only for a part that lies behind another, never for rounding.
import { CatmullRomCurve3, SplineCurve, Vector2, Vector3 } from 'three';
import { TONE } from './tones.ts';

const n = (v: number) => +v.toFixed(2);
type P = [number, number];
// Every piece: width of the foot, then where each measured height lands. Only the plain shaft is shortened, so heads and feet keep their shape.
const FIT: Record<string, { foot: number; r: number; at: P[] }> = {
  p: { foot: 42, r: 0.204, at: [[0, 0], [0.08, 8], [0.43, 31], [0.55, 43], [0.735, 62]] },
  r: { foot: 46, r: 0.204, at: [[0, 0], [0.08, 8], [0.192, 17], [0.855, 57], [0.955, 69]] },
  n: { foot: 46, r: 0.206, at: [[0, 0], [0.08, 8], [0.17, 14], [0.76, 48], [1.063, 78]] },
  b: { foot: 44, r: 0.204, at: [[0, 0], [0.08, 8], [0.605, 30], [0.815, 48], [0.89, 55], [1.18, 82]] },
  q: { foot: 50, r: 0.27, at: [[0, 0], [0.08, 8], [0.9, 37], [0.925, 39], [1.155, 57], [1.485, 87]] },
  k: { foot: 50, r: 0.27, at: [[0, 0], [0.08, 8], [0.9, 38], [1.15, 57], [1.6, 91]] },
};
const TONES = { w: { paint: '#f8f7f3', behind: '#bdb7af', line: '#6d6a65', rim: '#8f8a83' }, b: { paint: '#343843', behind: '#1f2128', line: '#121318', rim: '#4b4e5a' } };

export function front(side: 'w' | 'b', type: string) {
  const { foot, r, at } = FIT[type], sx = foot / 2 / r, tall = at.at(-1)![1], c = TONES[side];
  const h = (y: number) => { const i = Math.max(1, at.findIndex(([a]) => y <= a)), [a, A] = at[i - 1], [b, B] = at[i]; return A + ((y - a) / (b - a)) * (B - A); };
  const xy = ([x, y]: P) => `${n(50 + x * sx)} ${n(50 + tall / 2 - h(y))}`; // centred in the square, like any flat set
  const poly = (pts: P[], close = true) => `M${pts.map(xy).join('L')}${close ? 'Z' : ''}`;
  const run = (pts: P[]) => (pts.length < 3 ? pts : new SplineCurve(pts.map(([x, y]) => new Vector2(x, y))).getPoints(16).map((p) => [p.x, p.y] as P));
  const both = (pts: P[]) => poly([...pts, ...pts.map(([x, y]) => [-x, y] as P).reverse()]); // a turned part, from the side
  const across = (x: number, y: number) => poly([[-x, y], [x, y]], false);
  const step: P[] = [[r * 0.985, 0], [r, 0.012], [r, 0.036], [r * 0.95, 0.056], [r * 0.83, 0.062], [r * 0.8, 0.078]];
  const shape: string[] = [], behind: string[] = [], over: string[] = [], lines: string[] = [across(r * 0.9, 0.06)];
  if (type === 'p') {
    shape.push(both([...step, ...run([[r * 0.8, 0.078], [0.118, 0.13], [0.072, 0.21], [0.06, 0.285], [0.074, 0.36], [0.112, 0.43]]), ...run([[0.112, 0.43], [0.131, 0.452], [0.136, 0.47], [0.129, 0.487]]), [0.09, 0.52], [0.066, 0.54], [0.066, 0.556], [0.08, 0.562], [0.08, 0.728], [0.074, 0.735]]));
    lines.push(across(0.115, 0.436), across(0.07, 0.552));
  }
  if (type === 'r') {
    shape.push(both([...step, ...run([[r * 0.8, 0.078], [0.14, 0.1], [0.118, 0.13], [0.118, 0.155], [0.14, 0.192]])]), poly([[-0.188, 0.19], [0.188, 0.19], [0.188, 0.955], [0.062, 0.955], [0.062, 0.855], [-0.062, 0.855], [-0.062, 0.955], [-0.188, 0.955]]));
    lines.push(across(0.188, 0.19), across(0.188, 0.8));
  }
  if (type === 'n') {
    const cut = [[0.17, -0.172, 0.17], [0.2, -0.194, 0.192], [0.29, -0.202, 0.2], [0.4, -0.192, 0.184], [0.5, -0.182, 0.146], [0.6, -0.188, 0.1], [0.7, -0.204, 0.062], [0.8, -0.211, 0.04], [0.88, -0.192, 0.02], [0.935, -0.16, 0]];
    const s = new CatmullRomCurve3(cut.map(([y, b, f]) => new Vector3(b, y, f)), false, 'catmullrom', 0.5).getPoints(40);
    shape.push(both([...step, ...run([[r * 0.8, 0.078], [0.135, 0.095], [0.108, 0.125], [0.1, 0.17]])]), poly([...s.map((p) => [p.z, p.y] as P), ...s.reverse().map((p) => [p.x, p.y] as P)]));
    const E: P = [-0.04, 1.063], W: P = [0.173, 0.967], K: P = [-0.172, 0.905], J: P = [-0.03, 0.765], J2: P = [0.085, 0.788], I: P = [0.16, 0.905], T: P = [0.252, 0.828], N: P = [0.262, 0.775], H: P = [0.215, 0.757], C: P = [0.05, 0.965], Q: P = [-0.15, 0.985];
    over.push(poly([Q, E, C, W, I, T, N, H, J2, J, K]));
    lines.push(across(0.165, 0.172), poly([K, J, J2, H], false), poly([K, E], false), poly([C, I], false));
  }
  if (type === 'b') {
    shape.push(both([...step, ...run([[r * 0.8, 0.078], [0.115, 0.14], [0.066, 0.26], [0.056, 0.42], [0.06, 0.62]])]));
    behind.push(poly([[-0.06, 0.605], [0, 0.765], [0.06, 0.605]]));
    over.push(poly([[-0.127, 0.605], [-0.052, 0.605], [0, 0.755], [0.052, 0.605], [0.127, 0.605], [0.14, 0.815], [-0.14, 0.815]]), both([[0.14, 0.815], [0.153, 0.832], [0.143, 0.856], [0.1, 0.872], [0.05, 0.89]]), both(run([[0.05, 0.888], [0.078, 0.94], [0.088, 1.01], [0.08, 1.09], [0.052, 1.155], [0, 1.18]])));
    lines.push(across(0.146, 0.817), across(0.055, 0.888), poly([[-0.052, 0.605], [0, 0.755], [0.052, 0.605]], false));
  }
  if (type === 'q') {
    for (const s of [-1, 1]) behind.push(poly([[s * 0.066, 1.4], [s * 0.112, 1.485], [s * 0.108, 1.39]]));
    behind.push(poly([[-0.1, 1.425], [-0.05, 1.444], [0.05, 1.444], [0.1, 1.425], [0.268, 0.985], [-0.268, 0.985]]));
    shape.push(both([...step, ...run([[r * 0.8, 0.078], [0.165, 0.14], [0.11, 0.27], [0.092, 0.45], [0.092, 0.6], [0.11, 0.74], [0.178, 0.9]]), [0.184, 0.908], [0.182, 0.922]]));
    over.push(both([...run([[0.088, 0.922], [0.094, 0.99], [0.115, 1.07], [0.15, 1.14]]), [0.155, 1.147], [0.153, 1.157]]), both(run([[0.05, 1.155], [0.061, 1.21], [0.083, 1.29], [0.09, 1.345], [0.077, 1.4], [0.045, 1.432], [0, 1.44]])));
    lines.push(across(0.18, 0.905), across(0.182, 0.922), across(0.153, 1.157), poly([[-0.268, 0.985], [-0.095, 0.985]], false), poly([[0.268, 0.985], [0.095, 0.985]], false), poly(run([[0.05, 1.155], [0.061, 1.21], [0.083, 1.29], [0.09, 1.345], [0.077, 1.4], [0.045, 1.432], [0, 1.44]]), false), poly(run([[-0.05, 1.155], [-0.061, 1.21], [-0.083, 1.29], [-0.09, 1.345], [-0.077, 1.4], [-0.045, 1.432], [0, 1.44]]), false));
  }
  if (type === 'k') {
    for (const s of [-1, 1]) behind.push(poly([[s * 0.03, 1.3], [s * 0.075, 1.15], [s * 0.22, 1.385]]));
    shape.push(both([...step, ...run([[r * 0.8, 0.078], [0.165, 0.14], [0.107, 0.27], [0.083, 0.46], [0.086, 0.66], [0.13, 0.9]])]));
    over.push(both([[0.05, 1.15], [0.125, 1.34], [0, 1.6]]), both([[0.215, 0.9], [0.228, 0.908], [0.23, 0.925], ...run([[0.23, 0.925], [0.215, 1.03], [0.178, 1.14]]), [0.17, 1.152]]));
    lines.push(across(0.215, 0.902), across(0.172, 1.15), poly([[0, 1.15], [0, 1.6]], false), poly([[-0.125, 1.34], [0, 1.31], [0.125, 1.34]], false), poly([[-0.05, 1.15], [-0.125, 1.34]], false), poly([[0.05, 1.15], [0.125, 1.34]], false));
  }
  const all = [...behind, ...shape, ...over].join(''), W = 2.1;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-30 -115 160 220"><defs>${side === 'w' ? '<filter id="g" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="5"/></filter><filter id="f" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="20"/></filter>' : ''}<clipPath id="c"><path d="${all}"/></clipPath></defs>${side === 'w' ? `<g fill="#fffbf2"><path filter="url(#f)" opacity=".125" d="${all}"/><path filter="url(#g)" opacity=".385" d="${all}"/></g>` : ''}<path d="${all}" fill="${c.rim}" stroke="${c.rim}" stroke-width="3" stroke-linejoin="round"/><path d="${behind.join('')}" fill="${c.behind}"/><path d="${shape.join('')}" fill="${c.paint}"/><path d="${over.join('')}" fill="${c.paint}"/><path clip-path="url(#c)" d="${lines.join('')}" fill="none" stroke="${c.line}" stroke-width="${W}" stroke-linejoin="round"/></svg>`;
}
