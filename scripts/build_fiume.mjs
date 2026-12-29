#!/usr/bin/env node
// Costruisce fiume-dalla-montagna-al-mare/ dal progetto «Il viaggio del fiume»
// (card 3D di geografia, 3ª, in Three.js), con la stessa architettura di cellula-umana/.
// Il build originale (build.mjs del progetto) fa un solo index.html con script,
// CSS, font e poster in linea: qui gli stessi pezzi diventano file separati, cosi'
// la pagina regge script-src 'self' senza 'unsafe-inline'.
//
// Uso: node scripts/build_fiume.mjs "/Volumes/SSD 2TB/fiume dalla montagna al mare"
// Nel progetto sorgente serve prima `npm ci` (three e Inter vengono da li').
import { build } from 'esbuild';
import { readFile, writeFile, copyFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { pulsanteRotazione } from './lib/pulsante_rotazione.mjs';
import { atlanteSito, righeLegenda } from './lib/atlante_sito.mjs';

const SRC = path.resolve(process.argv[2] || '../../fiume dalla montagna al mare');
const DST = path.resolve('fiume-dalla-montagna-al-mare');
const rotazione = pulsanteRotazione('Gira il plastico', 'Pausa: ferma il plastico');
const sito = atlanteSito('fiume-dalla-montagna-al-mare');
const read = (f) => readFile(path.join(SRC, f), 'utf8');
const lib = (name) => path.join(SRC, 'node_modules', name);

// generateUUID di three usa Math.random e CodeQL la segnala (js/insecure-randomness,
// gravita' alta, blocca il merge): stessi quattro interi a 32 bit, ma da crypto.
const MATH_RANDOM_UUID = /const d([0-3]) = Math\.random\(\) \* 0xffffffff \| 0;/g;
const uuidSicuro = {
  name: 'uuid-sicuro',
  setup(b) {
    b.onLoad({ filter: /three[\\/]build[\\/]three\.core\.js$/ }, async (args) => {
      const src = await readFile(args.path, 'utf8');
      const trovate = src.match(MATH_RANDOM_UUID) || [];
      if (trovate.length !== 4) throw new Error('three.core.js: generateUUID cambiata, attese 4 righe con Math.random, trovate ' + trovate.length);
      const contents = src
        .replace('const d0 = Math.random() * 0xffffffff | 0;', 'const _rnd = crypto.getRandomValues(new Int32Array(4));\n\tconst d0 = _rnd[0];')
        .replace(MATH_RANDOM_UUID, (_, n) => 'const d' + n + ' = _rnd[' + n + '];');
      return { contents, loader: 'js' };
    });
  },
};

// og-image.png e' fatta a mano dal poster del progetto: non cancellare la cartella.
await mkdir(DST, { recursive: true });

await build({
  entryPoints: [path.join(SRC, 'src/app.js')],
  absWorkingDir: SRC,
  bundle: true,
  loader: { '.webp': 'file' },
  assetNames: '[name]',
  publicPath: './',
  format: 'iife',
  target: 'es2020',
  minify: true,
  legalComments: 'none',
  outfile: path.join(DST, 'app.js'),
  plugins: [uuidSicuro, rotazione.plugin, righeLegenda],
});
const app = await readFile(path.join(DST, 'app.js'), 'utf8');
if (/uuid=\w+\(\)/.test(app) && !app.includes('getRandomValues')) throw new Error('app.js: generateUUID di three non sostituita');

const css = rotazione.css(await read('src/styles.css')).replace('data:font/woff2;base64,FONT_DATA', 'inter.woff2');
if (css.includes('FONT_DATA')) throw new Error('styles.css: segnaposto del font non sostituito');
await writeFile(path.join(DST, 'style.css'), sito.css(css));
await copyFile(path.join(lib('@fontsource-variable/inter'), 'files/inter-latin-wght-normal.woff2'), path.join(DST, 'inter.woff2'));

const [threeLic, interLic] = await Promise.all([
  readFile(path.join(lib('three'), 'LICENSE'), 'utf8'),
  readFile(path.join(lib('@fontsource-variable/inter'), 'LICENSE'), 'utf8'),
]);
await writeFile(path.join(DST, 'LICENSE.txt'), 'Three.js\n' + threeLic + '\nInter\n' + interLic);

// Testo statico per i motori di ricerca: senza clic la pagina avrebbe solo i
// nomi dei pulsanti. Va nel pannello nascosto (#body), che l'app sostituisce
// alla prima apertura: stesso schema della guida nascosta di /italia-interattiva/.
const { parts, tours } = await import(pathToFileURL(path.join(SRC, 'src/contents.js')).href);
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const statico = [
  '<h2>Il viaggio del fiume, dalla montagna al mare</h2>',
  '<p>Un plastico in 3D da girare e ingrandire: un fiume nasce sotto un ghiacciaio e attraversa montagna, collina e pianura fino al mare. Con «Segui la goccia» si viaggia insieme a una goccia d’acqua; con «Taglio» il plastico si apre e mostra la valle e la pianura in sezione. Ogni luogo ha una scheda scritta per la terza classe della primaria.</p>',
  '<h3>Le schede</h3>',
  '<dl>' + Object.values(parts).map((p) => '<dt>' + esc(p.name) + '</dt><dd>' + esc(p.intro) + '</dd>').join('') + '</dl>',
  '<h3>Percorsi guidati</h3>',
  '<ul>' + tours.map((t) => '<li>' + esc(t.name) + ': ' + esc(t.desc) + '</li>').join('') + '</ul>',
  '<p>Alla fine c’è un quiz di sei domande con le spiegazioni. Altre pagine su <a href="/">La Scuola Amica</a>: il <a href="/geografia">quiz di geografia</a> e la <a href="/cellula-umana/">cellula umana in 3D</a>.</p>',
].join('\n');
if (Object.keys(parts).length !== 18) throw new Error('contents.js: attese 18 schede, trovate ' + Object.keys(parts).length);

const head = await readFile(path.resolve('scripts/fiume-dalla-montagna-al-mare-head.html'), 'utf8');
let html = rotazione.html(await read('src/template.html'));
html = html
  .replace(/<title>[\s\S]*?<\/title>\n/, '')
  .replace(/<link rel="icon"[^>]*>\n/, '')
  .replace('<style>/*CSS*/</style>', () => head.trim() + '\n<link rel="stylesheet" href="style.css">')
  .replace('<script>/*JS*/</script>', '<script src="app.js"></script>')
  .replace('<div id="body"></div>', () => '<div id="body">\n' + statico + '\n</div>')
  .replace('<!-- CREDITS -->', '<!-- Licenze di Three.js e Inter in LICENSE.txt -->');
for (const resto of ['/*CSS*/', '/*JS*/', 'CREDITS -->', '<div id="body"></div>']) {
  if (html.includes(resto)) throw new Error('template.html: segnaposto non sostituito: ' + resto);
}
await writeFile(path.join(DST, 'index.html'), sito.html(html));
console.log('fiume-dalla-montagna-al-mare/ costruita da ' + SRC);
