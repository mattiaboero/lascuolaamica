#!/usr/bin/env node
// Costruisce cellula-umana/ dal progetto «Cellula umana» (atlante 3D in Three.js).
// Il build originale (build.mjs del progetto) fa un solo index.html con script,
// CSS, font e poster in linea: qui gli stessi pezzi diventano file separati, cosi'
// la pagina regge script-src 'self' senza 'unsafe-inline'.
//
// Uso: node scripts/build_cellula_umana.mjs "/Volumes/SSD 2TB/cellula umana"
// Nel progetto sorgente serve prima `npm ci` (three e Inter vengono da li').
import { build } from 'esbuild';
import { readFile, writeFile, copyFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

const SRC = path.resolve(process.argv[2] || '../../cellula umana');
const DST = path.resolve('cellula-umana');
const read = (f) => readFile(path.join(SRC, f), 'utf8');
const lib = (name) => path.join(SRC, 'node_modules', name);

// og-image.png e' fatta a mano da Anteprima.png del progetto: non cancellare la cartella.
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
});

const css = (await read('src/styles.css')).replace('data:font/woff2;base64,FONT_DATA', 'inter.woff2');
if (css.includes('FONT_DATA')) throw new Error('styles.css: segnaposto del font non sostituito');
await writeFile(path.join(DST, 'style.css'), css);
await copyFile(path.join(lib('@fontsource-variable/inter'), 'files/inter-latin-wght-normal.woff2'), path.join(DST, 'inter.woff2'));

const [threeLic, interLic] = await Promise.all([
  readFile(path.join(lib('three'), 'LICENSE'), 'utf8'),
  readFile(path.join(lib('@fontsource-variable/inter'), 'LICENSE'), 'utf8'),
]);
await writeFile(path.join(DST, 'LICENSE.txt'), 'Three.js\n' + threeLic + '\nInter\n' + interLic);

const head = await readFile(path.resolve('scripts/cellula-umana-head.html'), 'utf8');
let html = await read('src/template.html');
html = html
  .replace(/<title>[\s\S]*?<\/title>\n/, '')
  .replace(/<link rel="icon"[^>]*>\n/, '')
  .replace('<style>/*CSS*/</style>', () => head.trim() + '\n<link rel="stylesheet" href="style.css">')
  .replace('<script>/*JS*/</script>', '<script src="app.js"></script>')
  .replace('<!-- CREDITS -->', '<!-- Licenze di Three.js e Inter in LICENSE.txt -->');
for (const resto of ['/*CSS*/', '/*JS*/', 'CREDITS -->']) {
  if (html.includes(resto)) throw new Error('template.html: segnaposto non sostituito: ' + resto);
}
await writeFile(path.join(DST, 'index.html'), html);
console.log('cellula-umana/ costruita da ' + SRC);
