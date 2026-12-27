// The show's chess set as solids, modelled by hand and measured from photos of the official replica (shapes only).
import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

const soup = (tris) => tris.flat(2);
// Closed parts are turned so every face looks outwards, whatever order their points were written in.
const outward = (tris) => {
  const volume = tris.reduce((sum, [a, b, c]) => sum + a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]), 0);
  return volume < 0 ? tris.map(([a, b, c]) => [a, c, b]) : tris;
};
const strip = (rows, closed) => { // rows of points joined into quads
  const out = [];
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1], b = rows[i], n = a.length;
    for (let j = 0; j < (closed ? n : n - 1); j++) { const k = (j + 1) % n; out.push([a[j], b[j], b[k]], [a[j], b[k], a[k]]); }
  }
  return out;
};
const smooth = (pts, n = 18) => new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(n).map((p) => [Math.max(p.x, 0), p.y]);
// A turned shape. Each run is smooth inside itself, a new run starts a hard edge.
const turn = (...runs) => runs.flatMap((run) => {
  const pts = run.length > 2 ? smooth(run) : run;
  return strip(pts.map(([r, y]) => Array.from({ length: 64 }, (_, i) => { const a = (i / 64) * 2 * Math.PI; return [Math.sin(a) * r, y, Math.cos(a) * r]; })), true).map(([a, b, c]) => [a, c, b]);
});
// A wall that follows a closed cross section around the axis, from angle a0 to a1 (0 is the front).
const wall = (section, a0, a1, n) => {
  const rows = Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return section(a).map(([r, y]) => [Math.sin(a) * r, y, Math.cos(a) * r]); });
  const cap = (r, f) => (f ? [[r[0], r[1], r[2]], [r[0], r[2], r[3]]] : [[r[0], r[2], r[1]], [r[0], r[3], r[2]]]);
  const full = Math.abs(a1 - a0 - 2 * Math.PI) < 1e-6;
  return outward([...strip(rows, true).map(([a, b, c]) => [a, c, b]), ...(full ? [] : [...cap(rows[0], true), ...cap(rows.at(-1), false)])]);
};
const hull = (a, b) => { // two matching outlines joined and closed at both ends
  const out = strip([a, b], true).map(([p, q, r]) => [p, r, q]);
  for (let i = 1; i < a.length - 1; i++) out.push([a[0], a[i + 1], a[i]], [b[0], b[i], b[i + 1]]);
  return outward(out);
};
// The same for a solid whose faces can all be seen from one inner point.
const away = (tris, [x, y, z]) => tris.map(([a, b, c]) => {
  const u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  return n[0] * (a[0] - x) + n[1] * (a[1] - y) + n[2] * (a[2] - z) < 0 ? [a, c, b] : [a, b, c];
});
const spike = (base, tip) => hull(base, base.map(() => tip));
const box = (x0, x1, y0, y1, z0, z1) => { const f = (y) => [[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]]; return hull(f(y0), f(y1)); };

// Sizes: 1 is one square of the board, y is up, the front faces +x.
// Every foot is a flat disc with a rounded lip and a second, lower step.
const foot = (r, neck) => [[[0, 0], [r * 0.985, 0]], [[r * 0.985, 0], [r, 0.012], [r, 0.036], [r * 0.95, 0.056]], [[r * 0.95, 0.056], [r * 0.83, 0.062]], [[r * 0.83, 0.062], [r * 0.8, 0.078], ...neck]];
const fan = (p) => p.slice(2).map((_, i) => [p[0], p[i + 1], p[i + 2]]);
const mirror = (tris) => [...tris, ...tris.map((t) => [t[0], t[2], t[1]].map(([x, y, z]) => [x, y, -z]))];

// Regions for the ink: a line is drawn only where two regions meet, so these numbers decide every inner line.
const tag = (id, tris) => { tris.forEach((t) => { t.region = typeof id === 'function' ? id(t) : id; }); return tris; };
const mid = (t, i) => (t[0][i] + t[1][i] + t[2][i]) / 3;
const bands = (...tops) => (t) => { const i = tops.findIndex((y) => mid(t, 1) < y); return 1 + (i < 0 ? tops.length : i); }; // 1 is the lip of the foot
const plane = (t) => { const [a, b, c] = t, u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1, m = n.map((v) => v / l), d = m[0] * a[0] + m[1] * a[1] + m[2] * a[2]; return 20 + (Math.abs(Math.round(m[0] * 7) * 131 + Math.round(m[1] * 7) * 37 + Math.round(m[2] * 7) * 59 + Math.round(d * 60) * 17) % 230); }; // every flat face its own region

const BUILD = {
  p: () => tag(bands(0.0625, 0.553, 0.7345), turn(...foot(0.204, [[0.118, 0.13], [0.072, 0.21], [0.06, 0.285], [0.074, 0.36], [0.112, 0.43]]), [[0.112, 0.43], [0.131, 0.452], [0.136, 0.47], [0.129, 0.487]], [[0.129, 0.487], [0.09, 0.52], [0.062, 0.54]], [[0.062, 0.54], [0.062, 0.556]], [[0.062, 0.556], [0.072, 0.556]], [[0.072, 0.556], [0.077, 0.564], [0.077, 0.726], [0.071, 0.735]], [[0.071, 0.735], [0, 0.735]])),
  r: () => [...tag(bands(0.0625), turn(...foot(0.204, [[0.14, 0.1], [0.118, 0.13], [0.118, 0.155], [0.14, 0.192]]))), ...tag(plane, [...box(-0.188, 0.188, 0.19, 0.855, -0.188, 0.188),
    ...[[-0.188, -0.062], [0.062, 0.188]].flatMap(([a, b]) => [[-0.188, -0.062], [0.062, 0.188]].flatMap(([c, d]) => box(a, b, 0.855, 0.955, c, d)))])],
  n: () => {
    // slices of the body: height, back edge, front edge, half width
    const cut = [[0.165, -0.1, 0.1, 0.1], [0.172, -0.172, 0.17, 0.172], [0.2, -0.194, 0.192, 0.196], [0.29, -0.202, 0.2, 0.203], [0.4, -0.192, 0.184, 0.19], [0.5, -0.182, 0.146, 0.166], [0.6, -0.188, 0.1, 0.143], [0.7, -0.204, 0.062, 0.122], [0.8, -0.211, 0.04, 0.094], [0.88, -0.192, 0.02, 0.066], [0.935, -0.16, 0.0, 0.05], [0.965, -0.125, -0.02, 0.034], [0.975, -0.08, -0.04, 0.012]];
    const spline = new THREE.CatmullRomCurve3(cut.slice(1).map(([y, b, f]) => new THREE.Vector3(b, y, f)), false, 'catmullrom', 0.5).getPoints(44), wide = new THREE.CatmullRomCurve3(cut.slice(1).map(([y, , , w]) => new THREE.Vector3(w, y, 0)), false, 'catmullrom', 0.5).getPoints(44);
    const rows = [cut[0], ...spline.map((p, i) => [p.y, p.x, p.z, wide[i].x])].map(([y, b, f, w]) => Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * 2 * Math.PI; return [(b + f) / 2 + Math.cos(a) * ((f - b) / 2), y, Math.sin(a) * w * (1 - 0.3 * Math.max(0, Math.cos(a)) * Math.max(0, 1 - Math.abs(y - 0.58) / 0.3))]; })); // the chest is narrower than the back
    // corners of the head: ear, brow, back, jaw, throat, eye, nose top, nose tip, chin, dip between the ears, poll
    const E = [-0.04, 1.063, 0.118], W = [0.173, 0.967, 0.079], K = [-0.172, 0.905, 0.095], J = [-0.03, 0.765, 0.115], J2 = [0.085, 0.788, 0.088], I = [0.16, 0.905, 0.066], T = [0.252, 0.828, 0.034], N = [0.262, 0.775, 0.028], H = [0.215, 0.757, 0.03], C = [0.05, 0.965, 0], P = [-0.15, 0.985, 0];
    const m = ([x, y, z]) => [x, y, -z], across = (a, b) => [[a, m(a), m(b)], [a, m(b), b]];
    return [...tag(bands(0.0625), turn(...foot(0.206, [[0.135, 0.095], [0.108, 0.125], [0.1, 0.17]]))), ...tag(3, strip(rows, true).map(([a, b, c]) => [a, b, c])),
      ...[[(t) => (mid(t, 2) > 0 ? 4 : 5), mirror([[I, T, N], [I, N, H], [I, H, J2], [I, J2, J], [I, J, K], [I, K, E], [I, E, W]])], // the two cheeks
        [6, [...mirror([[C, W, E], [C, E, P]]), [C, m(W), W]]], // the top, between ears and brows
        [7, [...across(W, I), ...across(I, T)]], [8, [...across(T, N), ...across(N, H)]], // the bridge and the tip of the nose
        [3, [...mirror([[K, P, E]]), [K, m(K), P], ...across(J, K), ...across(J2, J), ...across(H, J2)]]].flatMap(([id, tris]) => tag(id, away(tris, [0.02, 0.87, 0])))];
  },
  b: () => {
    // the hood is open in an upside-down V, front and back
    const open = (a) => { const d = Math.abs(Math.atan2(Math.sin(2 * (a - Math.PI / 2)), Math.cos(2 * (a - Math.PI / 2)))) / 2; return 0.605 + 0.15 * Math.max(0, 1 - d / 0.42); };
    return [...tag((t) => (mid(t, 1) < 0.0625 ? 1 : mid(t, 1) < 0.8145 && Math.hypot(mid(t, 0), mid(t, 2)) < 0.12 ? 2 : mid(t, 1) < 0.889 ? 3 : 4), turn(...foot(0.204, [[0.115, 0.14], [0.066, 0.26], [0.054, 0.42], [0.062, 0.8]]), [[0.14, 0.815], [0.152, 0.825], [0.153, 0.842], [0.143, 0.856]], [[0.143, 0.856], [0.1, 0.872], [0.05, 0.89]], [[0, 0.815], [0.14, 0.815]], [[0.05, 0.888], [0.078, 0.94], [0.088, 1.01], [0.08, 1.09], [0.052, 1.155], [0, 1.18]])),
      ...tag((t) => (Math.hypot(mid(t, 0), mid(t, 2)) < 0.108 ? 6 : 5), wall((a) => [[0.127 + 0.013 * ((open(a) - 0.605) / 0.21), open(a)], [0.14, 0.815], [0.105, 0.815], [0.1, open(a)]], 0, 2 * Math.PI, 192))];
  },
  q: () => {
    // front is +x, so the veil runs behind, from one side of the face to the other
    const from = Math.PI / 2 + 1.77, to = Math.PI / 2 + 2 * Math.PI - 1.77;
    const top = 1.425, low = 0.985;
    return [...tag(bands(0.0625, 0.919, 1.156), turn(...foot(0.27, [[0.165, 0.14], [0.11, 0.27], [0.092, 0.45], [0.092, 0.6], [0.11, 0.74], [0.178, 0.9]]), [[0.178, 0.9], [0.184, 0.908], [0.182, 0.918]], [[0.182, 0.918], [0.09, 0.925]], [[0.088, 0.92], [0.094, 0.99], [0.115, 1.07], [0.15, 1.14]], [[0.15, 1.14], [0.155, 1.147], [0.153, 1.155]], [[0.153, 1.155], [0.05, 1.16]], [[0.052, 1.15], [0.061, 1.21], [0.083, 1.29], [0.09, 1.345], [0.077, 1.4], [0.045, 1.432], [0, 1.44]])),
      ...tag(9, [...wall((a) => [[0.1, top], [0.268, low], [0.25, low], [0.082, top - 0.01]], from, to, 96),
      ...turn([[0, 1.444], [0.05, 1.438], [0.1, 1.422], [0.082, 1.4]]),
      ...[-1, 1].flatMap((s) => spike([[0.03, 1.415, s * 0.075], [-0.035, 1.42, s * 0.07], [-0.03, 1.4, s * 0.103], [0.02, 1.395, s * 0.103]], [0, 1.485, s * 0.112]))])];
  },
  k: () => {
    const gem = (y, r) => [[0, y, r], [r, y, 0], [0, y, -r], [-r, y, 0]];
    return [...tag(bands(0.0625, 0.9005, 1.1505), turn(...foot(0.27, [[0.165, 0.14], [0.107, 0.27], [0.083, 0.46], [0.086, 0.66], [0.13, 0.9]]), [[0.13, 0.9], [0.215, 0.9]], [[0.215, 0.9], [0.228, 0.908], [0.23, 0.925]], [[0.23, 0.925], [0.215, 1.03], [0.178, 1.14]], [[0.178, 1.14], [0.17, 1.15]], [[0.17, 1.15], [0, 1.152]])),
      ...tag(5, hull(gem(1.15, 0.05), gem(1.34, 0.125))), ...tag(plane, spike(gem(1.34, 0.125), [0, 1.6, 0])), // the stone's low half and each low shard are one shape each
      ...[-1, 1].flatMap((s) => tag(6 + s, spike([[0.128, 1.3, s * 0.045], [0, 1.15, s * 0.075], [-0.128, 1.3, s * 0.045]], [0, 1.385, s * 0.22])))];
  },
};

export function geometry(type) {
  const g = new THREE.BufferGeometry(), tris = BUILD[type]();
  g.setAttribute('position', new THREE.Float32BufferAttribute(soup(tris), 3));
  const body = toCreasedNormals(g, 0.55); body.setAttribute('region', new THREE.Float32BufferAttribute(tris.flatMap((t) => [t.region, t.region, t.region]), 1)); // same order as the triangles
  return body;
}
