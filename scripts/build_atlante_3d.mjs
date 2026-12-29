#!/usr/bin/env node
// Costruisce colosseo/, piramide-di-cheope/, il-fiore/, tour-eiffel/ ed everest/ dagli
// atlanti 3D in Three.js.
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
//   node scripts/build_atlante_3d.mjs everest "/Volumes/SSD 2TB/EVEREST"
//   NODE_PATH="/Volumes/SSD 2TB/EVEREST/node_modules" \
//     node scripts/build_atlante_3d.mjs eiffel "/Volumes/SSD 2TB/TOUR EIFFEL WEB"
// Everest vuole `npm install` nella sua cartella; la Tour Eiffel non ha
// node_modules e usa lo stesso three 0.185.1 di Everest. Per le anteprime
// delle immagini della Tour Eiffel serve ImageMagick (`magick`).
import { build } from 'esbuild';
import { deflateSync, inflateSync } from 'node:zlib';
import { readFile, writeFile, copyFile, mkdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { atlanteSito } from './lib/atlante_sito.mjs';
import { comprimi, espandi } from './lib/rilievo_everest.mjs';

const [quale, srcArg] = process.argv.slice(2);
if (!['colosseo', 'piramide', 'fiore', 'eiffel', 'everest'].includes(quale) || !srcArg) {
  console.error('Uso: node scripts/build_atlante_3d.mjs colosseo|piramide|fiore|eiffel|everest <cartella del progetto>');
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

// Sostituisce un pezzo di sorgente che deve comparire una volta sola: se il
// progetto cambia, il build si ferma invece di pubblicare una pagina rotta.
const cambia = (src, da, a) => {
  if (src.split(da).length !== 2) throw new Error('sorgente cambiata, atteso una volta: ' + da);
  return src.replace(da, () => a);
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
    async html() {
      // aria-label su un <div> senza ruolo non vale (WCAG 4.1.2).
      return cambia(await read('src/index.html'), '<div id="marks" aria-label=', '<div id="marks" role="group" aria-label=');
    },
    async css() {
      let css = await read('src/style.css');
      const font = [...css.matchAll(/@@(.+?)@@/g)].map((m) => m[1]);
      // I due TTF di Libre Baskerville diventano WOFF2: da 301 a 109 KB, stessi glifi.
      const woff2 = (f) => f.replace('.ttf', '.woff2');
      for (const f of font) {
        const da = path.join(SRC, 'assets', f), a = path.join(this.out, woff2(f));
        if (f === woff2(f)) await copyFile(da, a);
        else execFileSync('python3', ['-c', 'import sys;from fontTools.ttLib import TTFont;f=TTFont(sys.argv[1],recalcTimestamp=False);f.flavor="woff2";f.save(sys.argv[2])', da, a]);
      }
      css = css.replace(/url\(data:font\/\w+;base64,@@(.+?)@@\)/g, (_, f) => 'url(' + woff2(f) + ')');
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
    // Ascolta usa la stessa voce del sito (js/shared/voce.js): solo voci
    // installate, e senza il pulsante non si vede. Il progetto ripiega sulla
    // prima voce italiana, anche di rete.
    plugins: [{
      name: 'app-per-il-sito',
      setup(b) {
        b.onLoad({ filter: /[\\/]src[\\/]app\.js$/ }, async (args) => {
          const src = await readFile(args.path, 'utf8');
          const sezione = /\n<h3>Da dove viene la lezione<\/h3>[\s\S]*?<\/ul>/;
          const trovata = src.match(sezione)?.[0] || '';
          if (!trovata.includes('libro di scienze') || (trovata.match(/<li>/g) || []).length !== 4) {
            throw new Error('src/app.js: sezione «Da dove viene la lezione» cambiata');
          }
          let app = src.replace(sezione, '');
          app = 'import ' + JSON.stringify(path.resolve('js/shared/voce.js')) + ';\n' + app;
          app = cambia(app, 'const speech=window.speechSynthesis;\naudio.hidden=!speech||!window.SpeechSynthesisUtterance;', `const voce=window.SA.shVoce({debugWarn(){}}),speech=voce.speech;
const mostraAscolta=()=>{audio.hidden=!voce.localVoice('it')};
mostraAscolta();speech?.addEventListener('voiceschanged',mostraAscolta);`);
          const lettura = /const u=new SpeechSynthesisUtterance\(text\);[\s\S]*?try\{speech\.speak\(u\)\}catch\(e\)\{u\.onerror\(\)\}/;
          if (!lettura.test(app)) throw new Error('src/app.js: lettura ad alta voce cambiata');
          app = app.replace(lettura, () => `const u={};
 if(!voce.speakLocal(text,{rate:.94,onend:()=>{if(speaking===u)stopReading()}})){mostraAscolta();return}
 speaking=u;setIcon(audio,'stop','Interrompi la lettura');audio.setAttribute('aria-pressed','true')`);
          // Anche <body> ha data-tab: aria-pressed solo sulle schede.
          app = cambia(app, "for(const el of all('[data-tab]'))el.setAttribute(", "for(const el of all('button[data-tab]'))el.setAttribute(");
          return { contents: app, loader: 'js' };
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
  eiffel: {
    dst: 'tour-eiffel',
    attese: 21,
    contenitore: '<div id="dialogbody"></div>',
    // I sorgenti non sono moduli: sono pezzi incollati nella pagina accanto a una
    // copia intera di Three.js. Qui diventano un modulo che importa solo le classi
    // usate (T.Nome), cosi' esbuild scarta il resto.
    async entrata() {
      const [model, scene, app] = await Promise.all(['model', 'scene', 'app'].map((n) => read('sorgenti/' + n + '.js')));
      const classi = [...new Set([...(model + scene).matchAll(/\bT\.([A-Z]\w*)/g)].map((m) => m[1]))].filter((n) => n !== 'OrbitControls');
      const data = { images: {}, thumbs: {}, poster: 'anteprima.jpg' };
      for (const nome of ['parts', 'names', 'history', 'archivio']) data[nome] = JSON.parse(await read('sorgenti/' + nome + '.json'));
      await mkdir(path.join(this.out, 'archivio'), { recursive: true });
      for (const { id } of data.archivio) {
        const jpg = path.join(SRC, 'sorgenti/archivio', id + '.jpg');
        data.images[id] = 'archivio/' + id + '.jpg';
        data.thumbs[id] = 'archivio/' + id + '-800.webp';
        await copyFile(jpg, path.join(this.out, data.images[id]));
        execFileSync('magick', [jpg, '-resize', '800x>', '-strip', '-quality', '78', path.join(this.out, data.thumbs[id])]);
      }
      await copyFile(path.join(SRC, 'sorgenti/lib/anteprima.jpg'), path.join(this.out, 'anteprima.jpg'));
      // Le tavole intere pesano fino a 1,4 MB: si scaricano solo aprendo il
      // documento, schede e archivio usano le anteprime.
      let codice = cambia(app, `src="'+data.images[id]+'">'+icon('expand')`, `src="'+data.thumbs[id]+'">'+icon('expand')`);
      codice = cambia(codice, `src="'+data.images[d.id]+'"`, `src="'+data.thumbs[d.id]+'"`);
      codice = cambia(codice, 'apri il file in un browser', 'apri la pagina in un browser');
      return [
        'import {' + classi.join(',') + "} from 'three';",
        "import {OrbitControls} from 'three/addons/controls/OrbitControls.js';",
        'const THREE={' + classi.join(',') + ',OrbitControls};',
        'const data=' + JSON.stringify(data) + ';',
        model, scene, codice,
      ].join('\n');
    },
    async html() {
      let html = await read('sorgenti/index.template.html');
      html = html
        .replace(/<style>[\s\S]*?<\/style>/, '<style>/*STYLE*/</style>')
        .replace(/<script>%%THREE%%<\/script>\n<script>[\s\S]*?<\/script>/, '<script>/*APP*/</script>');
      html = cambia(html, '<main id="stage" aria-label="Tour Eiffel, ricostruzione del 1889">', '<main id="stage" aria-label="Tour Eiffel, ricostruzione del 1889">\n<h1 class="sr">Tour Eiffel in 3D</h1>');
      // Il nome accessibile contiene tutto il testo visibile (WCAG 2.5.3).
      html = cambia(html, 'id="brand" aria-label="Tour Eiffel, torna all’inizio"', 'id="brand" aria-label="Parigi · 1889 Tour Eiffel, torna all’inizio"');
      html = cambia(html, '1889</span><span class="logo">', '1889</span> <span class="logo">');
      return cambia(html, '<script>/*APP*/</script>', '<noscript>Per esplorare la Tour Eiffel attiva JavaScript nel browser.</noscript>\n<script>/*APP*/</script>');
    },
    async css() {
      await copyFile(path.join(SRC, 'sorgenti/lib/inter.woff2'), path.join(this.out, 'inter.woff2'));
      return '@font-face{font-family:Inter;src:url(inter.woff2) format("woff2");font-weight:100 900;font-display:swap}\n' + (await read('sorgenti/style.css'))
        // P03 e' alta e stretta: il ritaglio al centro mostrava solo il cielo.
        + '\n[data-img=P03] img{object-position:50% 100%}\n';
    },
    async licenze() {
      const [three, inter] = await Promise.all(['THREE', 'INTER'].map((n) => read('sorgenti/lib/' + n + '-LICENSE.txt')));
      return 'Three.js\n' + three + '\nInter\n' + inter;
    },
    async statico() {
      const [schede, storia] = (await Promise.all(['parts', 'history'].map((n) => read('sorgenti/' + n + '.json')))).map((t) => JSON.parse(t));
      if (schede.length !== this.attese) throw new Error('parts.json: attese ' + this.attese + ' schede, trovate ' + schede.length);
      return [
        '<h2>La Tour Eiffel in 3D</h2>',
        '<p>La Tour Eiffel com’era nel 1889, all’Esposizione universale di Parigi, da ruotare e ingrandire. Ogni parte ha una scheda, dai basamenti alla bandiera, e il pulsante «Isola» la mostra da sola. L’archivio raccoglie fotografie del cantiere e tavole del progetto. È una ricostruzione didattica: profili e decorazioni sono semplificati.</p>',
        '<h3>Le strutture</h3>',
        '<dl>' + schede.map((x) => '<dt>' + esc(x.title) + '</dt><dd>' + esc(x.body) + '</dd>').join('') + '</dl>',
        '<h3>Storia della torre</h3>',
        '<ul>' + storia.map((x) => '<li>' + esc(x.year) + ': ' + esc(x.title) + '</li>').join('') + '</ul>',
        '<p>Altre pagine su <a href="/">La Scuola Amica</a>: il <a href="/storia">quiz di storia</a> e il <a href="/colosseo/">Colosseo in 3D</a>.</p>',
      ].join('\n');
    },
  },
  everest: {
    dst: 'everest',
    attese: 32,
    contenitore: '<div id="inside"></div>',
    // Nel progetto il rilievo compresso (4,6 MB) sta in base64 dentro la pagina:
    // qui sono due file con i soli nodi della mesh (lib/rilievo_everest.mjs), 1,1 MB
    // e 0,5 MB per il telefono, e build() aspetta quello che serve. L'estensione
    // .bin li fa salvare offline da sw.js: se cambiano, vanno rinominati.
    plugins: [{
      name: 'rilievo-a-parte',
      setup(b) {
        b.onLoad({ filter: /[\\/]src[\\/]app\.js$/ }, async (args) => {
          let src = await readFile(args.path, 'utf8');
          src = cambia(src, `function build(){
 const data=atob($('#alt').textContent.trim());$('#alt').remove();
 const bytes=new Uint8Array(data.length);
 for(let i=0;i<bytes.length;i++)bytes[i]=data.charCodeAt(i);
 decode(bytes);`, `async function build(){
 const leggero=mobile(),risposta=await fetch(leggero?'rilievo-leggero.bin':'rilievo.bin');
 if(!risposta.ok)throw new Error('rilievo: '+risposta.status);
 decode(new Uint8Array(await risposta.arrayBuffer()),leggero);`);
          src = cambia(src, 'low=mobile()||', 'low=leggero||');
          src = cambia(src, 'requestAnimationFrame(()=>{try{build()}catch(e){fallback(e)}});', 'requestAnimationFrame(()=>build().catch(fallback));');
          return { contents: src, loader: 'js' };
        });
        b.onLoad({ filter: /[\\/]src[\\/]massif\.js$/ }, async (args) => {
          let src = await readFile(args.path, 'utf8');
          src = 'import {espandi} from ' + JSON.stringify(path.resolve('scripts/lib/rilievo_everest.mjs')) + ';\n' + src;
          src = cambia(src, `export function decode(bytes){
  const decoded=unzlibSync(bytes);
  alt=new Int16Array(decoded.buffer,decoded.byteOffset,count);
  light=decoded.subarray(count*2);
  for(let i=0;i<count;i+=w) for(let j=1;j<w;j++)alt[i+j]+=alt[i+j-1];
}`, `const nodi=(a,b,low)=>knots(a,b,low).filter(v=>v>=a&&v<=b).map(v=>Math.round((v-a)*q));
export function decode(bytes,low){
  ({alt,light}=espandi(unzlibSync(bytes),nodi(-13,11,low),nodi(-20,9,low),w,h));
}`);
          return { contents: src, loader: 'js' };
        });
        // Il nome dei due pulsanti cambia gia' con il testo («Ruota» e «Ferma»,
        // «Pausa» e «Riprendi»): con aria-pressed in piu' direbbe «Ferma la
        // rotazione, premuto».
        b.onLoad({ filter: /[\\/]src[\\/]automatico\.js$/ }, async (args) => {
          let src = await readFile(args.path, 'utf8');
          src = cambia(src, "rotate.setAttribute('aria-pressed',String(orbit));", "rotate.classList.toggle('on',orbit);");
          src = cambia(src, "  hold.setAttribute('aria-pressed',String(held));\n", '');
          return { contents: src, loader: 'js' };
        });
      },
    }],
    // Riduce il rilievo del progetto ai nodi letti da terrain(), con la stessa
    // knots() del sorgente, e controlla che ogni nodo torni uguale.
    async rilievo() {
      const src = await read('src/massif.js');
      const knots = src.match(/function knots\(a,b,low\)\{[\s\S]*?return ans;\n\}/)?.[0];
      const misure = src.match(/const w=(\d+),h=(\d+),q=(\d+),/)?.slice(1).map(Number);
      if (!knots || !misure) throw new Error('massif.js: griglia del rilievo cambiata');
      const [w, h, q] = misure, n = w * h;
      const nodi = new Function('q', knots + 'return (a,b,low)=>knots(a,b,low).filter(v=>v>=a&&v<=b).map(v=>Math.round((v-a)*q))')(q);
      const dati = inflateSync(await readFile(path.join(SRC, 'dati/rilievo.z')));
      const alt = new Int16Array(dati.buffer.slice(dati.byteOffset, dati.byteOffset + n * 2)), light = dati.subarray(n * 2);
      for (let i = 0; i < n; i += w) for (let j = 1; j < w; j++) alt[i + j] += alt[i + j - 1];
      for (const [file, low] of [['rilievo.bin', false], ['rilievo-leggero.bin', true]]) {
        const xs = nodi(-13, 11, low), zs = nodi(-20, 9, low);
        const bin = deflateSync(comprimi(alt, light, xs, zs, w), { level: 9 });
        const prova = espandi(inflateSync(bin), xs, zs, w, h);
        for (const z of zs) for (const x of xs) {
          const k = z * w + x;
          if (prova.alt[k] !== alt[k] || prova.light[k] !== light[k]) throw new Error(file + ': nodo diverso ' + x + ',' + z);
        }
        await writeFile(path.join(this.out, file), bin);
        console.log(file + ': ' + xs.length + 'x' + zs.length + ' nodi, ' + Math.round(bin.length / 1000) + ' KB');
      }
    },
    async html() {
      let html = await read('src/index.html');
      html = cambia(html, '<style>/*CSS*/</style>', '<style>/*STYLE*/</style>');
      // Il pulsante mostra «Luoghi 32»: il nome accessibile lo contiene (WCAG 2.5.3).
      html = cambia(html, 'id="list" aria-label="Tutti i luoghi"', 'id="list" aria-label="Luoghi ' + this.attese + ', apri l’elenco"');
      // aria-label su un <div> senza ruolo non vale (WCAG 4.1.2).
      html = cambia(html, '<div id="pins" aria-label=', '<div id="pins" role="group" aria-label=');
      for (const id of ['rotate', 'hold']) html = cambia(html, 'id="' + id + '" aria-pressed="false"', 'id="' + id + '"');
      html = cambia(html, '<script type="application/octet-stream" id="alt">@DEM@</script>\n', '');
      return cambia(html, '<script>/*JS*/</script>', '<script>/*APP*/</script>');
    },
    async css() {
      await this.rilievo();
      for (const f of ['inter.woff2', 'riserva.jpg']) await copyFile(path.join(SRC, 'dati', f), path.join(this.out, f));
      let css = cambia(await read('src/style.css'), 'url(data:font/woff2;base64,@FONT@)', 'url(inter.woff2)');
      for (const resto of ['{', ' [data-i]{']) css = cambia(css, '#rotate[aria-pressed=true]' + resto, '#rotate.on' + resto);
      return cambia(css, 'url(data:image/jpeg;base64,@PHOTO@)', 'url(riserva.jpg)');
    },
    async licenze() {
      const [three, inter, fflate] = await Promise.all(['three', 'Inter', 'fflate'].map((n) => read('dati/' + n + '-LICENSE.txt')));
      return 'Three.js\n' + three + '\nInter\n' + inter + '\nfflate\n' + fflate;
    },
    async statico() {
      const [luoghi, letture] = (await Promise.all(['luoghi', 'letture'].map((n) => read(n + '.json')))).map((t) => JSON.parse(t));
      if (luoghi.length !== this.attese) throw new Error('luoghi.json: attesi ' + this.attese + ' luoghi, trovati ' + luoghi.length);
      const quota = (n) => n.toLocaleString('it-IT', { useGrouping: 'always' }) + ' m';
      return [
        '<h2>L’Everest in 3D</h2>',
        '<p>Il massiccio dell’Everest in 3D, fra Nepal e Tibet, da ruotare e ingrandire. La visita guidata passa per 12 luoghi. Le due vie verso la vetta partono dal campo base sud, con 13 tappe, e dal campo base nord, con 10. Il rilievo è una ricostruzione didattica: le quote delle schede vengono dalle fonti, la forma del terreno fra un luogo e l’altro è calcolata.</p>',
        '<h3>I luoghi</h3>',
        '<dl>' + luoghi.map((x) => '<dt>' + esc(x.name) + ', ' + quota(x.alt) + '</dt><dd>' + esc(x.description) + '</dd>').join('') + '</dl>',
        '<h3>Approfondimenti</h3>',
        letture.map((x) => '<h4>' + esc(x.title) + '</h4>' + x.paragraphs.map((t) => '<p>' + esc(t) + '</p>').join('')).join('\n'),
        '<p>Altre pagine su <a href="/">La Scuola Amica</a>: il <a href="/geografia">quiz di geografia</a> e il <a href="/fiume-dalla-montagna-al-mare/">viaggio del fiume in 3D</a>.</p>',
      ].join('\n');
    },
  },
};

const p = PROGETTI[quale];
const sito = atlanteSito(p.dst);
p.out = path.resolve(p.dst);
// og-image.png e' fatta a mano dall'anteprima del progetto: non cancellare la cartella.
await mkdir(p.out, { recursive: true });

await build({
  ...(p.entrata
    ? { stdin: { contents: await p.entrata(), resolveDir: SRC, sourcefile: 'entrata.js' } }
    : { entryPoints: [path.join(SRC, 'src/app.js')] }),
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
if (/FONTDATA|@@|@FONT@|@PHOTO@|data:font/.test(css)) throw new Error('style.css: font in linea non sostituito');
await writeFile(path.join(p.out, 'style.css'), sito.css(css));
await writeFile(path.join(p.out, 'LICENSE.txt'), await p.licenze());

// Testo statico per i motori di ricerca: senza clic la pagina avrebbe solo i
// nomi dei pulsanti. Va nel pannello nascosto (#content), che l'app sostituisce
// alla prima apertura: stesso schema di cellula-umana/.
const statico = await p.statico();
const contenitore = p.contenitore || '<div id="content"></div>';
const head = await readFile(path.resolve('scripts/' + p.dst + '-head.html'), 'utf8');
let html = p.html ? await p.html() : await read('src/index.html');
html = html
  .replace(/<title>[\s\S]*?<\/title>\n/, '')
  .replace('<style>/*STYLE*/</style>', () => head.trim() + '\n<link rel="stylesheet" href="style.css">')
  .replace('<script>/*APP*/</script>', '<script src="app.js"></script>')
  .replace(contenitore, () => contenitore.replace('</div>', '\n' + statico + '\n</div>'))
  .replace('</body>', '<!-- Licenze in LICENSE.txt -->\n</body>')
  // Il pulsante della guida diceva «Guida e fonti»: le fonti non ci sono piu'.
  .replaceAll('"Guida e fonti"', '"Guida"');
for (const resto of ['/*STYLE*/', '/*APP*/', contenitore, '<title>Il Colosseo ·', '<title>Piramide di Cheope ·', '<title>Il fiore •', '<title>Tour Eiffel ·', '<title>Everest ·', '%%', '@DEM@']) {
  if (html.includes(resto)) throw new Error('index.html: segnaposto non sostituito: ' + resto);
}
await writeFile(path.join(p.out, 'index.html'), sito.html(html));
console.log(p.dst + '/ costruita da ' + SRC);
