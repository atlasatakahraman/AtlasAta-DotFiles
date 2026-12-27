// Writes ../extension/theme.css, the one stylesheet the browser loads.
import { sheet, view } from './board.ts';
import { page } from './page.ts';

const ROOT = 'html:root:root:root:root';
// Leaning over is the start view, so it has no condition: it already holds before view.js has read the stored choice.
// The other three carry one more attribute in their selector, so they win over it.
const views = await Promise.all(['lean', 'front', 'seat', 'above'].map((name) => view(name, name === 'lean' ? ROOT : `${ROOT}[data-geass=${name}]`)));
const themed = [sheet, ...views, page].join('\n'); // the page comes last: it goes over the table and panel colours of the sheet

// The menu can turn the theme off: view.js then writes data-geass=off, and no rule matches. :where() adds no weight, so the order between rules stays as it is.
const css = themed.replaceAll('html:root:root:root', 'html:where(:not([data-geass=off])):root:root:root');

// Nothing in it may be fetched from anywhere (%23 is a picture pointing at its own gradient).
const outside = css.match(/url\((?!["']?data:|%23)[^)]*\)|@import/g);
if (outside) throw new Error(`fetches something: ${outside}`);
await Bun.write(import.meta.dir + '/../extension/theme.css', css);
console.log(`theme.css ${(css.length / 1e6).toFixed(2)} MB`);
