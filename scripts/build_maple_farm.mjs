#!/usr/bin/env node
// Costruisce maple-farm/ dal videogioco «Maple Farm» (cartella upload/ del progetto).
// I sorgenti del progetto non cambiano: le differenze della versione del sito
// stanno qui e il build si ferma se un pezzo atteso non c'e' piu'.
//
// Uso: node scripts/build_maple_farm.mjs "/Volumes/SSD 2TB/videogioco inglese/upload"
// Servono cwebp, ffmpeg, Python 3 con NumPy, fontTools e brotli.
//
// Differenze dal progetto:
// - testa SEO (maple-farm-head.html), <h1>, <noscript> e testo statico (maple-farm-info.html);
// - nel menu, il ritorno alla home e la voce «Che cos'è Maple Farm»;
// - il timer di gioco facoltativo del sito (maple-farm-pausa.js), che vale per tutti i giochi;
// - «Meno animazioni» del sito (js/shared/movimento.js) ferma i movimenti anche qui;
// - sul telefono testo da 12 px in su e pulsanti da 44x44 px;
// - contrasto dei pulsanti verdi e nomi accessibili uguali al testo visibile;
// - immagini in WebP (da 7,6 a 2,2 MB) e font in WOFF2;
// - effetti sonori sintetizzati da suoni_maple_farm.py: quelli del progetto sono di
//   Epidemic Sound e la licenza per un gioco sul web non risulta verificata;
// - nella guida per adulti niente riferimento al D.M. 221/2025: il confronto con le
//   nuove Indicazioni non e' ancora stato fatto.
// og-image.png e' una schermata del gioco e non la tocca il build.
import { readFile, writeFile, copyFile, mkdir, readdir, rm } from 'node:fs/promises';
import { execFile, execFileSync } from 'node:child_process';
import path from 'node:path';
import { promisify } from 'node:util';

const [srcArg] = process.argv.slice(2);
if (!srcArg) {
  console.error('Uso: node scripts/build_maple_farm.mjs <cartella upload del progetto>');
  process.exit(1);
}
const SRC = path.resolve(srcArg);
const QUI = import.meta.dirname;
const OUT = path.join(QUI, '..', 'maple-farm');
const leggi = (f) => readFile(path.join(SRC, f), 'utf8');
const scrivi = (f, t) => writeFile(path.join(OUT, f), t);

// Sostituisce un pezzo che deve comparire una volta sola.
const cambia = (src, da, a) => {
  if (src.split(da).length !== 2) throw new Error('sorgente cambiata, atteso una volta: ' + da);
  return src.replace(da, () => a);
};

for (const d of ['art', 'audio', 'sounds']) {
  await rm(path.join(OUT, d), { recursive: true, force: true });
  await mkdir(path.join(OUT, d), { recursive: true });
}

// Pagina
const testa = (await readFile(path.join(QUI, 'maple-farm-head.html'), 'utf8')).trim();
const info = (await readFile(path.join(QUI, 'maple-farm-info.html'), 'utf8')).trim();
let html = await leggi('index.html');
html = cambia(html, '<title>Maple Farm • L’inglese in fattoria</title>', testa);
html = cambia(html, '  <canvas id="world" tabindex="0"', '  <h1 class="solo-lettori">Maple Farm: l’inglese in fattoria</h1>\n  <canvas id="world" role="application" tabindex="0"');
html = cambia(html, ' id="profile" aria-label="Scegli classe"', ' id="profile"');
html = cambia(html, '<span id="grade"></span></span>', '<span id="grade"></span><span class="solo-lettori">Scegli classe</span></span>');
html = cambia(html, ' class="frame" aria-label="Apri missione"', ' class="frame"');
html = cambia(html, '</main>', `  <section id="info" hidden>\n${info}\n  </section>
  <noscript><div class="senza-js"><h2>Maple Farm</h2><p>Per giocare serve JavaScript: attivalo nel browser e ricarica la pagina.</p>\n${info}\n</div></noscript>\n</main>`);
html = cambia(html, '<dialog id="panel" aria-labelledby="heading"><div class="paper"></div></dialog>', `<dialog id="panel" aria-labelledby="heading"><div class="paper"></div></dialog>
<dialog id="pausa" aria-labelledby="titoloPausa"><h2 id="titoloPausa">Pausa dal gioco</h2><p></p><a class="btn prime" href="/">Vai alla home</a></dialog>`);
html = cambia(html, '<script src="game.js"></script>', '<script src="/js/shared/movimento.js"></script>\n<script src="/js/shared/timer-gioco.js"></script>\n<script src="pausa.js"></script>\n<script src="game.js"></script>');
await scrivi('index.html', html.endsWith('\n') ? html : html + '\n');

// Stile
let css = await leggi('style.css');
css = cambia(css, "url('art/Fredoka.ttf') format('truetype')", "url('art/fredoka.woff2') format('woff2')");
// Testo chiaro sul verde dei pulsanti: da 4,2:1 a oltre 4,5:1.
css = cambia(css, '.prime{background:#4f873f', '.prime{background:#457938');
await scrivi('style.css', css.trimEnd() + `
/* Versione di La Scuola Amica */
.solo-lettori{position:absolute;width:1px!important;min-width:0!important;height:1px;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.senza-js{position:absolute;inset:0;z-index:5;overflow:auto;padding:1.5rem;background:#fff0c8;user-select:text;-webkit-user-select:text}
a.btn{text-decoration:none;color:inherit}
#pausa{width:min(26em,92vw);padding:1.2em;border:.17rem solid #522819;border-radius:.87rem;background:#ffedc3;color:var(--ink);font-size:clamp(16px,1.06rem,24px)}
#pausa::backdrop{background:#23170ed9}
#pausa h2{margin:0;font-size:1.48em}
a.btn.prime{color:#fffde8}
.paper p a,.senza-js a{color:#244c2a;font-weight:600}
.paper a:focus-visible{outline:3px solid #244eaa;outline-offset:2px}
.paper ul{margin:.4em 0;padding-left:1.2em;line-height:1.37}
/* Anello di focus a due colori: si vede sul prato, sul legno e sulla carta. */
button:focus-visible,a.btn:focus-visible,input:focus-visible{outline:3px solid #fffbe0;outline-offset:3px;box-shadow:0 0 0 3px #3b1f12!important}
canvas:focus-visible{outline:3px solid #fffbe0;outline-offset:-6px}
@media(min-width:341px) and (max-width:760px){
 small,.meter{font-size:max(12px,.85em)}.tool small{font-size:12px;letter-spacing:-.02em}
 #settings,#map,#help,.close,.pill{min-width:44px;min-height:44px}.btn,.row{min-height:max(44px,2.7em)}
}
`);

// Script
const script = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]).filter((f) => !f.startsWith('/') && f !== 'pausa.js');
await copyFile(path.join(QUI, 'maple-farm-pausa.js'), path.join(OUT, 'pausa.js'));
for (const f of script) {
  let js = await leggi(f);
  if (f === 'world.js') {
    js = cambia(js, "{farm:'art/farm.png',items:'art/items.png',props:'art/props.png',friends:'art/friends.png'}[k]", "'art/'+k+'.webp'");
  }
  if (f === 'state.js') {
    // Il gioco ricorda i propri «Movimenti ridotti»: la scelta del sito vale a ogni
    // apertura, e dal menu si possono riaccendere per la partita in corso.
    js = cambia(js, ' if(loaded && [2,3,4,5].includes(loaded.grade) && loaded.farms)data=loaded;', " if(loaded && [2,3,4,5].includes(loaded.grade) && loaded.farms)data=loaded;\n if(localStorage.getItem('scuolaAmica_motion_v1')==='reduce')data.motion=false;");
  }
  if (f === 'game.js') {
    js = cambia(js, "+fs+btn('Guida per adulti',forAdults)", "+fs+btn('Guida per adulti',forAdults)+btn('Che cos’è Maple Farm',about)+'<a class=\"btn\" href=\"/\">Torna a La Scuola Amica</a>'");
    js = cambia(js, 'function forAdults(){', "function about(){\n show('Che cos’è Maple Farm',byId('info').innerHTML+btn('Menu',menu),'sprout')\n}\nfunction forAdults(){");
    // Nome accessibile uguale al testo visibile (WCAG 2.5.3).
    js = cambia(js, " byId('profile').setAttribute('aria-label','Classe '+data.grade+'ª. Scegli classe');\n", '');
    js = cambia(js, " byId('objective').setAttribute('aria-label',m[1]+'. '+S.progress+' di '+m[5]+(done?'. Ritira il premio':''));\n", '');
    js = cambia(js, "'<span>'+money(S.coins)+'</span><span>'+icon('star')+S.stars+'</span>'", "'<span>'+money(S.coins)+'<span class=\"solo-lettori\"> monete</span></span><span>'+icon('star')+S.stars+'<span class=\"solo-lettori\"> stelle</span></span>'");
    js = cambia(js, " byId('wallet').setAttribute('aria-label',S.coins+' monete, '+S.stars+' stelle. Apri i progressi');\n", '');
    js = cambia(js, `aria-pressed="'+on+'" aria-label="'+label+'">'`, `aria-pressed="'+on+'" data-nome="'+label+'">'`);
    js = cambia(js, "b.getAttribute('aria-label')", 'b.dataset.nome');
    const riga = js.match(/<p class="subtle">Riferimento didattico · D\.M\. 221\/2025.*?<\/p>/g);
    if (riga?.length !== 1) throw new Error('game.js: riferimento didattico cambiato');
    js = js.replace(riga[0], () => '<p class="subtle">La ripartizione per classe è una proposta del gioco.</p>');
  }
  await scrivi(f, js.trimEnd() + '\n');
}

// Immagini, font, voci e suoni
const esegui = promisify(execFile);
await Promise.all(['farm', 'props', 'items', 'friends'].map((f) =>
  esegui('cwebp', ['-quiet', '-q', '94', '-alpha_q', '100', '-m', '6', path.join(SRC, 'art', f + '.png'), '-o', path.join(OUT, 'art', f + '.webp')])));
execFileSync('python3', ['-c', 'import sys;from fontTools.ttLib import TTFont;f=TTFont(sys.argv[1],recalcTimestamp=False);f.flavor="woff2";f.save(sys.argv[2])',
  path.join(SRC, 'art/Fredoka.ttf'), path.join(OUT, 'art/fredoka.woff2')]);
await scrivi('LICENSE.txt', 'Fredoka\n' + (await leggi('art/OFL.txt')));
const voci = (await readdir(path.join(SRC, 'audio'))).filter((f) => /^[^.].*\.mp3$/.test(f));
for (const f of voci) await copyFile(path.join(SRC, 'audio', f), path.join(OUT, 'audio', f));
await copyFile(path.join(SRC, 'sounds/music-01.mp3'), path.join(OUT, 'sounds/music-01.mp3'));
execFileSync('python3', [path.join(QUI, 'suoni_maple_farm.py'), path.join(OUT, 'sounds')], { stdio: 'inherit' });

// Ogni suono e ogni voce nominati dagli indici devono esserci, e viceversa.
for (const [indice, cartella] of [['sound-pack.js', 'sounds'], ['voice-pack.js', 'audio']]) {
  const nominati = new Set([...(await leggi(indice)).matchAll(new RegExp(cartella + '/([^"]+\\.mp3)', 'g'))].map((m) => m[1]));
  const presenti = new Set((await readdir(path.join(OUT, cartella))).filter((f) => !f.startsWith('.')));
  const diversi = [...nominati].filter((f) => !presenti.has(f)).concat([...presenti].filter((f) => !nominati.has(f)));
  if (diversi.length) throw new Error(indice + ' e ' + cartella + '/ non coincidono: ' + diversi.join(', '));
  console.log(cartella + ': ' + presenti.size + ' file');
}
console.log('maple-farm/ pronta, ' + script.length + ' script');
