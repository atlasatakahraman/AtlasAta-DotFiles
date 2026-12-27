// Draws the pictures again, after a change to a model, a colour or the logo. Prints an address to open in a browser (it needs WebGL), saves what the page
// draws there, and stops by itself. Answers this computer only, and takes only the pictures it knows.
import { DROP } from './board.ts';
import { front } from './front.ts';
import { logo } from './logo.ts';

const built = await Bun.build({ entrypoints: [import.meta.dir + '/draw.js'], target: 'browser' });
if (!built.success) throw new AggregateError(built.logs);
const js = await built.outputs[0].text();
const data = { icons: Object.fromEntries([16, 32, 48, 128].map((s) => [s, logo(s)])), front: { bp: front('b', 'p'), wk: front('w', 'k'), wn: front('w', 'n') }, drop: DROP };
const place = (name: string) => /^(seat|lean|above)-[wb][prnbqk]\.webp$/.test(name) ? `${import.meta.dir}/sprites/${name}` : /^(icon-(16|32|48|128)\.png|view-(front|seat|lean|above)\.webp)$/.test(name) ? `${import.meta.dir}/../extension/${name}` : null;

let saved = 0;
const server = Bun.serve({ hostname: '127.0.0.1', port: 4793, async fetch(req) {
  const { pathname, origin } = new URL(req.url), name = pathname.slice(1), file = place(name);
  if (req.method === 'POST') {
    if (req.headers.get('origin') !== origin) return new Response('not this page', { status: 403 });
    if (name === 'done') { console.log(`${saved} pictures saved. Now build: bun run theme:build`); setTimeout(() => server.stop(), 100); return new Response('ok'); }
    if (!file) return new Response('no such picture', { status: 404 });
    await Bun.write(file, await req.arrayBuffer()); saved++; return new Response('ok');
  }
  if (name === '') return new Response('<!doctype html><meta charset="utf-8"><title>Drawing</title><body style="background:#93493f"><script type="module" src="/draw.js"></script>', { headers: { 'content-type': 'text/html' } });
  if (name === 'draw.js') return new Response(js, { headers: { 'content-type': 'text/javascript' } });
  if (name === 'data') return Response.json(data);
  return file ? new Response(Bun.file(file)) : new Response('no', { status: 404 });
} });
console.log(`Open ${server.url} in a browser.`);
