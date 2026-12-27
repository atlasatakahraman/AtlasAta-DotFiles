// Runs in a browser, started by draw.ts. Draws every picture of the extension and hands it back to be saved:
// the shaded pieces of three views, the icons, and one small scene per view for the menu.
import * as THREE from 'three';
import { geometry } from './pieces.js';
import { TONE } from './tones.ts';

// A picture is 1.6 squares wide and 2.2 high: the middle of the piece's foot is always 1.65 from the top.
const BOX = { left: 0.3, top: 1.15, w: 1.6, h: 2.2, foot: 1.65 };
// height angle, size, how far a knight is turned. The front view is drawn flat, in front.ts
const VIEWS = { seat: [28, 0.88, 1.15], lean: [57, 1.04, 1.15], above: [89.9, 1.36, 1.15] };
const BIG = 960, OUT = 320, FAR = 20; // pixels per square while drawing, and in the saved picture. FAR is the camera's distance

const gl = new THREE.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true });
gl.setPixelRatio(1); gl.setSize(BIG * BOX.w, BIG * BOX.h, false); gl.setClearColor(0, 0);
const color = (v) => ({ value: new THREE.Color(v) }), num = (value) => ({ value });

// Flat paint in two tones with a hard edge, and a third where the light is strongest (the sheen of the black pieces).
const paint = (t) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { sheen: color(t.sheen), lit: color(t.lit), shade: color(t.shade), sun: num(new THREE.Vector3(-7, 12, 5)) }, vertexShader: 'varying vec3 n; void main(){ n = normalMatrix * normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec3 n; uniform vec3 sheen, lit, shade, sun;
void main(){ vec3 m = normalize(gl_FrontFacing ? n : -n); float d = dot(m, normalize((viewMatrix * vec4(sun, 0.)).xyz)), w = fwidth(d) * .75 + 1e-4; gl_FragColor = vec4(mix(mix(shade, lit, smoothstep(-w, w, d - .26)), sheen, smoothstep(-w, w, d - .86)), 1.);
#include <colorspace_fragment>
}` });
// What the pen sees at each point: is there a piece, which region of it, how far away.
const seen = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: 'attribute float region; flat varying float r; varying float z; void main(){ r = region; vec4 p = modelViewMatrix * vec4(position, 1.); z = -p.z; gl_Position = projectionMatrix * p; }', fragmentShader: 'flat varying float r; varying float z; void main(){ gl_FragColor = vec4(1., r, 0., z); }' });

const pass = (fragmentShader, uniforms, extra = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader, uniforms, ...extra })), s = new THREE.Scene(); m.frustumCulled = false; s.add(m); return { scene: s, u: m.material.uniforms }; };
const k = BIG / 100, OUTER = 1.15 * k, INNER = 1.4 * k, SOFT = 0.8 * k * 0.7; // widths of the contour, of a line inside, and of its soft edge
const R = Math.ceil(Math.max(OUTER, INNER * 0.5 + SOFT) * 1.5 + 1) + 1; // how far the pen looks around a point
const sharp = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter };
const ids = new THREE.WebGLRenderTarget(BIG * BOX.w, BIG * BOX.h, { ...sharp, type: THREE.HalfFloatType }), tiles = new THREE.WebGLRenderTarget(Math.ceil(ids.width / R), Math.ceil(ids.height / R), { ...sharp, depthBuffer: false });
// First a small picture that says which tiles hold any edge at all, so the pen skips the rest (most of the picture).
const scan = pass(`uniform sampler2D ids; const int R = ${R};
void main(){ ivec2 from = ivec2(gl_FragCoord.xy) * R, last = textureSize(ids, 0) - 1; float hit = 0.;
  for (int y = 0; y < R && hit < .5; y++) for (int x = 0; x < R; x++) { ivec2 p = min(from + ivec2(x, y), last); vec2 a = texelFetch(ids, p, 0).rg; if (a != texelFetch(ids, min(p + ivec2(1, 0), last), 0).rg || a != texelFetch(ids, min(p + ivec2(0, 1), last), 0).rg) { hit = 1.; break; } }
  gl_FragColor = vec4(hit); }`, { ids: num(ids.texture) });
// Black gets a contour just outside its shape, white has none. A line inside sits on the seam of two regions, wide and soft like a brush.
const pen = pass(`uniform sampler2D ids, tiles; uniform float outer, inner, soft, reach; uniform vec3 tone; uniform bool black; const int R = ${R};
float grow(float z){ return .3 + .7 * reach / z; } // near things get a little more ink than far ones
void main(){ ivec2 p = ivec2(gl_FragCoord.xy), last = textureSize(ids, 0) - 1, tile = p / R, end = textureSize(tiles, 0) - 1; float near = 0.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) near += texelFetch(tiles, clamp(tile + ivec2(x, y), ivec2(0), end), 0).r; if (near < .5) discard;
  vec4 me = texelFetch(ids, p, 0); bool man = me.r > .5; float ink = 0., rest = 99., part = 99.;
  for (int y = -R; y <= R; y++) for (int x = -R; x <= R; x++) { float d = length(vec2(x, y)); if (d < .5 || d > float(R)) continue; vec4 o = texelFetch(ids, clamp(p + ivec2(x, y), ivec2(0), last), 0);
    if (o.r != me.r) { if (man) rest = min(rest, d); else if (black) ink = max(ink, outer * grow(o.a) + 1. - d); }
    else if (man && o.g != me.g) part = min(part, d); }
  // a sliver of black too thin to paint is filled, not drawn twice
  if (man) { float g = grow(me.a), w = inner * g * .5, s = soft * g; ink = part + rest - 1. < inner && black ? 1. : smoothstep(w + s, w - s, part - .5); }
  if (ink <= .02) discard; gl_FragColor = vec4(tone, min(ink, 1.));
#include <colorspace_fragment>
}`, { ids: num(ids.texture), tiles: num(tiles.texture), outer: num(OUTER), inner: num(INNER), soft: num(SOFT), reach: num(FAR), tone: color('#000'), black: num(false) }, { transparent: true });

const paper = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; return [c, x]; };
function piece(side, type, view) {
  const [angle, size, turn] = VIEWS[view], e = (angle * Math.PI) / 180, scene = new THREE.Scene(), eye = new THREE.Camera();
  const man = new THREE.Mesh(geometry(type), paint(TONE[side])); scene.add(man);
  man.rotation.y = -Math.PI / 2 + (type === 'n' ? turn : 0); man.scale.setScalar(size);
  const cam = new THREE.OrthographicCamera(-BOX.w / 2, BOX.w / 2, BOX.foot, BOX.foot - BOX.h, 0.1, 60); // looks at the middle of the foot, so height never moves a piece
  cam.position.set(0, Math.sin(e) * FAR, Math.cos(e) * FAR); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(true);
  gl.setRenderTarget(null); gl.render(scene, cam);
  scene.overrideMaterial = seen; gl.setRenderTarget(ids); gl.render(scene, cam);
  gl.setRenderTarget(tiles); gl.render(scan.scene, eye);
  pen.u.tone.value.set(TONE[side].line); pen.u.black.value = side === 'b';
  gl.autoClear = false; gl.setRenderTarget(null); gl.render(pen.scene, eye); gl.autoClear = true;

  const [half, hx] = paper(gl.domElement.width / 3, gl.domElement.height / 3); hx.drawImage(gl.domElement, 0, 0, half.width, half.height);
  const [c, x] = paper(OUT * BOX.w, OUT * BOX.h), [m, mx] = paper(c.width, c.height); mx.drawImage(half, 0, 0); mx.globalCompositeOperation = 'source-in';
  const flat = (tone) => { mx.fillStyle = tone; mx.fillRect(0, 0, m.width, m.height); };
  if (side === 'w') { flat('#fffbf2'); for (const [spread, a] of [[0.24, 0.125], [0.05, 0.385]]) { x.filter = `blur(${spread * OUT}px)`; x.globalAlpha = a; x.drawImage(m, 0, 0); } x.filter = 'none'; } // the glow
  // a thin rim that disappears on the squares (as bright as the glow, or as the charcoal), and parts a piece from one of its own colour behind it
  flat(side === 'w' ? '#8f8a83' : '#4b4e5a'); x.globalAlpha = 0.3;
  for (let i = 0; i < 24; i++) x.drawImage(m, Math.cos((i * Math.PI) / 12) * OUT * 0.016, Math.sin((i * Math.PI) / 12) * OUT * 0.016);
  x.globalAlpha = 1; x.drawImage(half, 0, 0); return c;
}

const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const svg = (text) => load('data:image/svg+xml,' + encodeURIComponent(text));
const save = async (canvas, name, type, quality) => {
  document.body.append(canvas);
  const { ok } = await fetch('/' + name, { method: 'POST', body: await new Promise((r) => canvas.toBlob(r, type, quality)) });
  if (!ok) throw new Error('not saved: ' + name);
};
const { icons, front, drop } = await (await fetch('/data')).json(); // from draw.ts: the icons and four flat pieces as SVG, and where the feet stand

for (const view in VIEWS) for (const s of 'wb') for (const t of 'prnbqk') await save(piece(s, t, view), `${view}-${s}${t}.webp`, 'image/webp', 0.92);
for (const [size, text] of Object.entries(icons)) { const [c, x] = paper(size, size); x.drawImage(await svg(text), 0, 0, size, size); await save(c, `icon-${size}.png`, 'image/png'); }
// The menu's scenes: three squares wide, at three times their size on screen. Back row first, so the nearer piece lies on top.
const W = 408, H = 276, S = 136, TOP = H - 2 * S, MEN = [['bp', 0, 0], ['bp', 2, 0], ['wk', 1, 1], ['wn', 2, 1]];
for (const view in drop) {
  const [c, x] = paper(W, H);
  for (let r = -1; r < 2; r++) for (let f = 0; f < 3; f++) { x.fillStyle = (r + f) % 2 ? TONE.red : TONE.coal; x.fillRect(f * S, TOP + r * S, S, S); }
  x.fillStyle = TONE.line.seam; for (const p of [S, 2 * S]) x.fillRect(p - 2, 0, 4, H); for (const p of [TOP, TOP + S]) x.fillRect(0, p - 2, W, 4);
  for (const [man, f, r] of MEN) x.drawImage(view === 'front' ? await svg(front[man]) : await load(`/${view}-${man}.webp`), (f - BOX.left) * S, TOP + (r + drop[view] - BOX.top) * S, BOX.w * S, BOX.h * S);
  await save(c, `view-${view}.webp`, 'image/webp', 0.86);
}
document.title = 'All drawn'; await fetch('/done', { method: 'POST' });
