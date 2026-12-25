// Baut aus src/ und lib/ eine einzige Datei: node build.mjs
import { readFileSync as r, writeFileSync, readdirSync } from 'node:fs';
const d = new URL('.', import.meta.url), R = p => r(new URL(p, d), 'utf8'), b = p => r(new URL('lib/' + p, d)).toString('base64');
const f = (n, w, p) => `@font-face{font-family:"${n}";font-weight:${w};font-display:block;src:url(data:font/woff2;base64,${b(p)}) format("woff2")}`;
const app = readdirSync(new URL('src/', d)).filter(n => n.endsWith('.js')).sort().map(n => R('src/' + n)).join('\n');
const html = R('src/seite.html')
  .replace('/*SCHRIFT*/', () => f('Caveat', 500, 'caveat-latin-500-normal.woff2') + f('Caveat', 700, 'caveat-latin-700-normal.woff2') + f('Berkshire Swash', 400, 'berkshire-swash-latin-400-normal.woff2'))
  .replace('/*THREE*/', () => R('lib/three-lib.min.js').replace(/<\/script/g, '<\\/script')).replace('/*APP*/', () => app);
for (const n of ['Weihnachtskarte.html', 'index.html']) writeFileSync(new URL(n, d), html); // index.html ist die Startseite für GitHub Pages
 console.log('Weihnachtskarte.html', (html.length / 1024 | 0) + ' KB');
