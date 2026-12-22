#!/usr/bin/env node
// Costruisce colosseo/, piramide-di-cheope/ e il-fiore/ dagli atlanti 3D in Three.js.
// Il build originale (build.mjs di ciascun progetto) fa un solo file HTML con
// script, CSS, font e immagini in linea: qui gli stessi pezzi diventano file
// separati, cosi' la pagina regge script-src 'self' e font-src 'self'.
// Stessa architettura di cellula-umana/ (scripts/build_cellula_umana.mjs).
//
// Uso:
//   node scripts/build_atlante_3d.mjs colosseo "/Volumes/SSD 2TB/COLOSSEO"
//   NODE_PATH="/Volumes/SSD 2TB/COLOSSEO/node_modules" \
//     node scripts/build_atlante_3d.mjs piramide "/Volumes/SSD 2TB/PIRAMIDE"
//   node scripts/build_atlante_3d.mjs fiore "/Volumes/SSD 2TB/FIORI/Sorgenti"
// Il progetto della piramide non ha node_modules: usa three 0.185.1, la stessa
// versione del Colosseo, quindi basta NODE_PATH. Per il fiore serve prima
// `npm install` nella cartella Sorgenti (three 0.186.1, Nunito e Fredoka).
import { build } from 'esbuild';
import { readFile, writeFile, copyFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const [quale, srcArg] = process.argv.slice(2);
if (!['colosseo', 'piramide', 'fiore'].includes(quale) || !srcArg) {
  console.error('Uso: node scripts/build_atlante_3d.mjs colosseo|piramide|fiore <cartella del progetto>');
  process.exit(1);
}
const SRC = path.resolve(srcArg);
const read = (f) => readFile(path.join(SRC, f), 'utf8');
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const nodePaths = [path.join(SRC, 'node_modules'), ...(process.env.NODE_PATH || '').split(path.delimiter).filter(Boolean)];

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

const PROGETTI = {
  colosseo: {
    dst: 'colosseo',
    attese: 29,
    async css() {
      const css = (await read('src/style.css')) + '\n' + (await read('src/quiz.css'));
      const lib = path.join(SRC, 'node_modules/@fontsource-variable/inter');
      await copyFile(path.join(lib, 'files/inter-latin-wght-normal.woff2'), path.join(this.out, 'inter.woff2'));
      return css.replace("url('data:font/woff2;base64,FONTDATA')", "url('inter.woff2')");
    },
    async licenze() {
      const three = await readFile(path.join(SRC, 'node_modules/three/LICENSE'), 'utf8');
      const inter = await readFile(path.join(SRC, 'node_modules/@fontsource-variable/inter/LICENSE'), 'utf8');
      return 'Three.js\n' + three + '\nInter\n' + inter;
    },
    async statico() {
      const { items, timeline } = await import(pathToFileURL(path.join(SRC, 'src/guide.js')).href);
      if (items.length !== this.attese) throw new Error('guide.js: attese ' + this.attese + ' schede, trovate ' + items.length);
      return [
        '<h2>Il Colosseo in 3D</h2>',
        '<p>Una ricostruzione in 3D dell’Anfiteatro Flavio all’inizio del II secolo d.C., da ruotare e ingrandire. Quattro viste: l’esterno con il velario, la cavea con i posti degli spettatori, la sezione che apre metà dell’edificio e gli ipogei con le macchine di scena. È una ricostruzione divulgativa: statue, colori e alcune aperture sono ipotesi.</p>',
        '<h3>Le schede</h3>',
        '<dl>' + items.map((x) => '<dt>' + esc(x.title) + '</dt><dd>' + esc(x.lead) + '</dd>').join('') + '</dl>',
        '<h3>Cronologia</h3>',
        '<ul>' + timeline.map(([quando, titolo]) => '<li>' + esc(quando) + ': ' + esc(titolo) + '</li>').join('') + '</ul>',
        '<p>C’è anche un quiz con tre livelli, Base, Intermedio e Avanzato, e le spiegazioni dopo ogni risposta. Altre pagine su <a href="/">La Scuola Amica</a>: il <a href="/storia">quiz di storia</a> e la <a href="/piramide-di-cheope/">piramide di Cheope in 3D</a>.</p>',
      ].join('\n');
    },
  },
  piramide: {
    dst: 'piramide-di-cheope',
    attese: 31,
    async css() {
      let css = await read('src/style.css');
      const font = [...css.matchAll(/@@(.+?)@@/g)].map((m) => m[1]);
      for (const f of font) await copyFile(path.join(SRC, 'assets', f), path.join(this.out, f));
      css = css.replace(/url\(data:font\/\w+;base64,@@(.+?)@@\)/g, (_, f) => 'url(' + f + ')');
      if (font.length !== 3) throw new Error('style.css: attesi 3 font, trovati ' + font.length);
      return css;
    },
    async licenze() {
      const pezzi = await Promise.all(['three', 'LibreBaskerville', 'Inter'].map((n) => read('assets/' + n + '-LICENSE.txt')));
      return pezzi.join('\n');
    },
    async statico() {
      const { items } = await import(pathToFileURL(path.join(SRC, 'src/catalog.js')).href);
      if (items.length !== this.attese) throw new Error('catalog.js: attese ' + this.attese + ' schede, trovate ' + items.length);
      return [
        '<h2>La piramide di Cheope in 3D</h2>',
        '<p>Una ricostruzione in 3D della Grande Piramide di Giza come poteva apparire nel XXVI secolo a.C., con il rivestimento in calcare bianco. Quattro viste: l’esterno, la sezione con i passaggi e le camere, il complesso funerario con le tombe vicine e il confronto con altre otto piramidi alla stessa scala. Un cursore toglie il rivestimento e mostra il nucleo a gradoni.</p>',
        '<h3>Le schede</h3>',
        '<dl>' + items.map((x) => '<dt>' + esc(x.title) + '</dt><dd>' + esc(x.body.split('\n\n')[0]) + '</dd>').join('') + '</dl>',
        '<p>La visita guidata ha 13 tappe, dalla piramide alle tombe delle regine. Altre pagine su <a href="/">La Scuola Amica</a>: il <a href="/storia">quiz di storia</a> e il <a href="/colosseo/">Colosseo in 3D</a>.</p>',
      ].join('\n');
    },
  },
  fiore: {
    dst: 'il-fiore',
    attese: 16,
    // Il fiore non ha un pannello vuoto per il testo statico: va nella finestra
    // (chiusa) che l'app riempie a ogni apertura.
    contenitore: '<div id="modalContent"></div>',
    // La guida chiude con il libro di scienze e gli appunti da cui e' nato il
    // progetto e con quattro link esterni: sul sito la sezione non c'e'.
    plugins: [{
      name: 'guida-senza-fonti',
      setup(b) {
        b.onLoad({ filter: /[\\/]src[\\/]app\.js$/ }, async (args) => {
          const src = await readFile(args.path, 'utf8');
          const sezione = /\n<h3>Da dove viene la lezione<\/h3>[\s\S]*?<\/ul>/;
          const trovata = src.match(sezione)?.[0] || '';
          if (!trovata.includes('libro di scienze') || (trovata.match(/<li>/g) || []).length !== 4) {
            throw new Error('src/app.js: sezione «Da dove viene la lezione» cambiata');
          }
          return { contents: src.replace(sezione, ''), loader: 'js' };
        });
      },
    }],
    async css() {
      // Stessi font e stesso sfondo a rametti di build.mjs del progetto, ma con file veri.
      const sprigs = (await read('build.mjs')).match(/const sprigs='(<svg[^']+)'/)?.[1];
      if (!sprigs) throw new Error('build.mjs: sfondo a rametti (sprigs) non trovato');
      const pesi = [['Nunito', 600], ['Nunito', 700], ['Nunito', 800], ['Nunito', 900], ['Fredoka', 500], ['Fredoka', 600]];
      const face = [];
      for (const [famiglia, peso] of pesi) {
        const nome = famiglia.toLowerCase() + '-' + peso + '.woff2';
        await copyFile(path.join(SRC, 'node_modules/@fontsource', famiglia.toLowerCase(), 'files', famiglia.toLowerCase() + '-latin-' + peso + '-normal.woff2'), path.join(this.out, nome));
        face.push('@font-face{font-family:' + famiglia + ';font-weight:' + peso + ';font-display:swap;src:url(' + nome + ') format("woff2")}');
      }
      const css = await read('src/style.css');
      if (!css.includes('/*FONTS*/')) throw new Error('style.css: segnaposto /*FONTS*/ non trovato');
      return css.replace('/*FONTS*/', () => face.join('') + ':root{--sprigs:url("data:image/svg+xml,' + encodeURIComponent(sprigs) + '")}');
    },
    async licenze() {
      const pezzi = await Promise.all(['three', '@fontsource/nunito', '@fontsource/fredoka'].map((n) => readFile(path.join(SRC, 'node_modules', n, 'LICENSE'), 'utf8')));
      return 'Three.js\n' + pezzi[0] + '\nNunito\n' + pezzi[1] + '\nFredoka\n' + pezzi[2];
    },
    async statico() {
      const { parts, cycle } = await import(pathToFileURL(path.join(SRC, 'src/data.js')).href);
      const schede = Object.values(parts);
      if (schede.length !== this.attese) throw new Error('data.js: attese ' + this.attese + ' schede, trovate ' + schede.length);
      const testo = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, '$1');
      return [
        '<h2>Il fiore in 3D</h2>',
        '<p>Un fiore in 3D da ruotare e ingrandire, per scoprire le sue parti e come nasce un nuovo seme. Tre viste: il fiore intero, la sezione che apre l’ovario e mostra gli ovuli, e il fiore scomposto con le parti separate. Il modello è un esempio generale: il polline e alcune parti interne sono ingranditi per vederli meglio.</p>',
        '<h3>Le parti del fiore</h3>',
        '<dl>' + schede.map(([nome, , corpo]) => '<dt>' + esc(nome) + '</dt><dd>' + testo(corpo) + '</dd>').join('') + '</dl>',
        '<h3>Il ciclo di vita</h3>',
        '<ul>' + cycle.map(([titolo, corpo]) => '<li>' + esc(titolo) + ': ' + testo(corpo) + '</li>').join('') + '</ul>',
        '<p>Nel ripasso ci sono nove domande, senza punteggio e senza tempo. Altre pagine su <a href="/">La Scuola Amica</a>: il <a href="/scienze">quiz di scienze</a> e la <a href="/cellula-umana/">cellula umana in 3D</a>.</p>',
      ].join('\n');
    },
  },
};

const p = PROGETTI[quale];
p.out = path.resolve(p.dst);
// og-image.png e' fatta a mano dall'anteprima del progetto: non cancellare la cartella.
await mkdir(p.out, { recursive: true });

await build({
  entryPoints: [path.join(SRC, 'src/app.js')],
  absWorkingDir: SRC,
  nodePaths,
  bundle: true,
  loader: { '.jpg': 'file' },
  assetNames: '[name]',
  publicPath: './',
  format: 'iife',
  target: 'es2020',
  minify: true,
  legalComments: 'none',
  outfile: path.join(p.out, 'app.js'),
  plugins: [uuidSicuro, ...(p.plugins || [])],
});
const app = await readFile(path.join(p.out, 'app.js'), 'utf8');
if (!app.includes('getRandomValues(new Int32Array(4))')) throw new Error('app.js: generateUUID di three non sostituita');

const css = await p.css();
if (/FONTDATA|@@|data:font/.test(css)) throw new Error('style.css: font in linea non sostituito');
await writeFile(path.join(p.out, 'style.css'), css);
await writeFile(path.join(p.out, 'LICENSE.txt'), await p.licenze());

// Testo statico per i motori di ricerca: senza clic la pagina avrebbe solo i
// nomi dei pulsanti. Va nel pannello nascosto (#content), che l'app sostituisce
// alla prima apertura: stesso schema di cellula-umana/.
const statico = await p.statico();
const contenitore = p.contenitore || '<div id="content"></div>';
const head = await readFile(path.resolve('scripts/' + p.dst + '-head.html'), 'utf8');
let html = await read('src/index.html');
html = html
  .replace(/<title>[\s\S]*?<\/title>\n/, '')
  .replace('<style>/*STYLE*/</style>', () => head.trim() + '\n<link rel="stylesheet" href="style.css">')
  .replace('<script>/*APP*/</script>', '<script src="app.js"></script>')
  .replace(contenitore, () => contenitore.replace('</div>', '\n' + statico + '\n</div>'))
  .replace('</body>', '<!-- Licenze in LICENSE.txt -->\n</body>')
  // Il pulsante della guida diceva «Guida e fonti»: le fonti non ci sono piu'.
  .replaceAll('"Guida e fonti"', '"Guida"');
for (const resto of ['/*STYLE*/', '/*APP*/', contenitore, '<title>Il Colosseo ·', '<title>Piramide di Cheope ·', '<title>Il fiore •']) {
  if (html.includes(resto)) throw new Error('index.html: segnaposto non sostituito: ' + resto);
}
await writeFile(path.join(p.out, 'index.html'), html);
console.log(p.dst + '/ costruita da ' + SRC);
