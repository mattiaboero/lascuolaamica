#!/usr/bin/env node
'use strict';

// Contrasto WCAG 2.2 AA di ogni testo visibile: 4,5:1, oppure 3:1 per testo
// da 24 px, o da 18,66 px con peso 700 o piu'. Pagine: /, /premi, le otto
// materie nella schermata iniziale, con la prima domanda a video e dopo la
// risposta (fino a una sbagliata), e le altre pagine del sito (ALTRE) al
// caricamento, ognuna con la palette standard e con ?palette=okabe-ito (solo
// standard per /link e /404), a 1280x800 e a 375x667, ogni giro in un
// contesto nuovo. Esclusi i controlli disattivati (WCAG 1.4.3).
//
// Per ogni elemento con testo proprio (nodi di testo figli diretti), anche
// sotto aria-hidden="true" se si vede, esclusi: testo senza lettere ne' cifre,
// elementi nascosti visivamente (clip o clip-path sotto 2x2 px, .sr-only,
// .visually-hidden) e opacita' effettiva sotto 0,1. Colore del testo con l'opacita' di tutti gli
// antenati; sfondo = primo antenato con sfondo opaco (gli strati
// semitrasparenti sopra si fondono), e se e' un gradiente ogni suo colore;
// per un elemento fixed senza sfondo, gli sfondi di cio' che ha sotto.
// Vale il contrasto peggiore. I colori passano da un canvas 1x1, cosi'
// rgb(), color(srgb ...) e oklch() arrivano tutti in sRGB a 8 bit.
//
// Oltre al testo nel DOM misura: il testo di ::before e ::after (con lettere
// o cifre come testo, un simbolo come ✓ o ✕ a 3:1); valore e segnaposto dei
// campi, e il loro bordo quando lo sfondo del campo non stacca da quello
// attorno (3:1); a 1280, l'anello di focus (outline) di ogni elemento che si
// raggiunge con Tab, contro cio' che ha sotto (3:1, WCAG 1.4.11).
//
// Su /premi controlla anche che l'hero abbia la stessa struttura nelle due
// palette: pannello con gradiente, stessi padding, raggio e larghezza, titolo
// bianco.
//
// Uso: node scripts/check_contrasti.js

const http = require('http');
const fs = require('fs');
const path = require('path');
const { fileServito } = require('./lib/percorso_sicuro.js');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };
const MATERIE = ['matematica', 'italiano', 'inglese', 'storia', 'geografia', 'scienze', 'civica', 'problemi'];
// Il finto social disegna percorsi ed episodi dall'hash: uno per tinta, piu' il feed e la chat.
const FINTO_SOCIAL = ['/finto-social#bambini/dopo-la-partita', '/finto-social#ragazzi/il-provino', '/finto-social#genitori', '/finto-social#nonni/vota-la-ballerina'];
const ALTRE = ['/faq', '/per-genitori', '/per-insegnanti', '/privacy', '/cookie', '/accessibilita', '/supporta', '/chi-siamo',
  '/ai-info', '/guida-compiti', '/tabelline', '/tabellina-del-27', '/bosco', '/breakout', '/sistema-solare', '/gioco-tabelline', '/finto-social', ...FINTO_SOCIAL, '/storia-di-torino', '/link', '/404'];
const CARTELLE = require('./lib/cartelle.js').map((d) => `/${d}/`);
const { assesta } = require('./lib/assesta.js');
const TUTTE = ['/', '/premi', ...MATERIE.map((m) => `/${m}`), ...ALTRE, ...CARTELLE];
// --solo /everest/,/faq: soltanto quelle pagine.
const SOLO = process.argv.includes('--solo') ? process.argv[process.argv.indexOf('--solo') + 1].split(',') : null;
const PAGINE = TUTTE.filter((p) => !SOLO || SOLO.includes(p));
// /link, /404 e le pagine in cartella non caricano palette-okabe.css: solo palette standard.
const SOLO_STANDARD = ['/link', '/404', ...CARTELLE];
const PALETTE = ['standard', 'okabe-ito'];
const LARGHEZZE = [{ width: 1280, height: 800 }, { width: 375, height: 667 }];

// URL puliti come su Cloudflare: /premi -> premi.html.
function serve() {
  const server = http.createServer((req, res) => {
    const trovato = fileServito(ROOT, req.url.replace(/\/(?=[?#]|$)/, '/index.html')) || fileServito(ROOT, `${req.url.split(/[?#]/)[0]}.html`);
    if (!trovato) {
      res.writeHead(404);
      res.end();
      return;
    }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(trovato.file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    fs.createReadStream(trovato.file).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

// Gira nella pagina: un elemento per testo, con il rapporto peggiore.
function misuraTesti(modo) {
  const cv = document.createElement('canvas');
  cv.width = 1;
  cv.height = 1;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  const rgba = (s) => {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = 'rgba(0, 0, 0, 0)';
    ctx.fillStyle = s;
    ctx.fillRect(0, 0, 1, 1);
    const d = ctx.getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2], d[3] / 255];
  };
  const COLORE = /(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\([^()]*\)|transparent|#[0-9a-f]{3,8}\b/gi;
  const LETTERE = /[\p{L}\p{N}]/u;
  // clip: rect(...) o clip-path: inset(...) che lasciano meno di 2x2 px.
  const lato = (v, tot) => (v.endsWith('%') ? (parseFloat(v) / 100) * tot : parseFloat(v) || 0);
  const ritagliato = (n) => {
    const cs = window.getComputedStyle(n);
    const r = n.getBoundingClientRect();
    const rect = cs.clip.match(/^rect\((.*)\)$/);
    if (rect) {
      const [t, de, b, s] = rect[1].split(/[\s,]+/).map((v) => (v === 'auto' ? null : parseFloat(v)));
      const w = (de === null ? r.width : de) - (s || 0);
      const h = (b === null ? r.height : b) - (t || 0);
      if (w < 2 || h < 2) return true;
    }
    const inset = cs.clipPath.match(/^inset\(([^)]*?)(?:\s+round\s.*)?\)$/);
    if (inset) {
      const v = inset[1].trim().split(/\s+/);
      const [t, de, b, s] = [v[0], v[1] || v[0], v[2] || v[0], v[3] || v[1] || v[0]];
      if (r.width - lato(de, r.width) - lato(s, r.width) < 2 || r.height - lato(t, r.height) - lato(b, r.height) < 2) return true;
    }
    return false;
  };
  const nascosto = (el) => {
    if (el.closest('.sr-only, .visually-hidden')) return true;
    for (let n = el; n; n = n.parentElement) if (ritagliato(n)) return true;
    return false;
  };
  const fondi = (fg, bg) => [0, 1, 2].map((i) => fg[i] * fg[3] + bg[i] * (1 - fg[3])).concat(1);
  const lum = (c) => {
    const [r, g, b] = c.slice(0, 3).map((v) => {
      const s = v / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const rapporto = (a, b) => {
    const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
    return (l1 + 0.05) / (l2 + 0.05);
  };

  // Divide alle virgole fuori dalle parentesi: strati di background-image o
  // argomenti di un gradiente.
  const dividi = (s) => {
    const parti = [];
    let livello = 0;
    let inizio = 0;
    [...s].forEach((ch, i) => {
      if (ch === '(') livello += 1;
      else if (ch === ')') livello -= 1;
      else if (ch === ',' && livello === 0) {
        parti.push(s.slice(inizio, i).trim());
        inizio = i + 1;
      }
    });
    parti.push(s.slice(inizio).trim());
    return parti;
  };
  // Colori dei gradienti di uno sfondo. In un radial-gradient gli stop che
  // finiscono entro 3 px dall'inizio sono puntini decorativi (le stelle della
  // scheda Sistema Solare): non stanno dietro il testo e non contano.
  const coloriGradienti = (img) => dividi(img).filter((s) => /gradient\(/.test(s)).flatMap((s) => {
    if (!/^(?:repeating-)?radial-gradient\(/.test(s)) return s.match(COLORE) || [];
    return dividi(s.slice(s.indexOf('(') + 1, s.lastIndexOf(')'))).flatMap((stop) => {
      const colore = stop.match(COLORE);
      if (!colore) return [];
      const fine = stop.replace(COLORE, '').trim().split(/\s+/).pop();
      return /^[\d.]+px$/.test(fine || '') && parseFloat(fine) <= 3 ? [] : [colore[0]];
    });
  });

  // Colori dello sfondo sotto il nodo, gia' opachi.
  const sfondo = (n) => {
    if (!n) return [[255, 255, 255, 1]];
    const cs = window.getComputedStyle(n);
    const c = rgba(cs.backgroundColor);
    const grad = coloriGradienti(cs.backgroundImage).map(rgba);
    if (!grad.length && c[3] === 0) return sfondo(n.parentElement);
    let sotto = null;
    if (c[3] === 1) sotto = [c];
    else if (c[3] > 0) sotto = sfondo(n.parentElement).map((b) => fondi(c, b));
    if (!grad.length) return sotto;
    if (grad.every((g) => g[3] === 1)) return grad;
    const base = sotto || sfondo(n.parentElement);
    return grad.flatMap((g) => base.map((b) => fondi(g, b)));
  };

  // Un elemento fixed senza sfondo proprio (la scritta grande dell'esito) non
  // sta sopra il suo antenato nel DOM ma sopra cio' che c'e' sotto a schermo:
  // si guarda una griglia di 5x3 punti del suo riquadro e vale il peggiore.
  const sottoFisso = (el) => {
    const r = el.getBoundingClientRect();
    const colori = [];
    for (let i = 0; i < 5; i += 1) {
      for (let j = 0; j < 3; j += 1) {
        const x = r.left + 1 + ((r.width - 2) * i) / 4;
        const y = r.top + 1 + ((r.height - 2) * j) / 2;
        if (x < 0 || y < 0 || x >= window.innerWidth || y >= window.innerHeight) continue;
        const n = document.elementsFromPoint(x, y).find((m) => m !== el && !el.contains(m));
        // Fuori da body si vede lo sfondo di body, propagato alla pagina.
        colori.push(...sfondo(n === document.documentElement ? document.body : n || null));
      }
    }
    return colori.length ? colori : sfondo(el);
  };

  const passo = (n) => {
    if (n.id) return `${n.tagName.toLowerCase()}#${n.id}`;
    return n.tagName.toLowerCase() + [...n.classList].slice(0, 2).map((c) => `.${c}`).join('');
  };
  const selettore = (el) => {
    const parti = [];
    for (let n = el, i = 0; n && n.nodeType === 1 && i < 3; n = n.parentElement, i += 1) {
      parti.unshift(passo(n));
      if (n.id) break;
    }
    return parti.join(' > ');
  };

  // modo 'focus': solo l'anello dell'elemento col focus da tastiera. Deve
  // staccare 3:1 da cio' che ha sotto (WCAG 1.4.11): con outline-offset
  // negativo sta dentro l'elemento, altrimenti sopra il genitore. Un secondo
  // anello pieno fatto con box-shadow conta come l'outline. Senza outline
  // proprio (anello del browser, solo box-shadow o bordo) non si misura.
  if (modo === 'focus') {
    const el = document.activeElement;
    if (!el || el === document.body || !el.matches(':focus-visible')) return null;
    const cs = window.getComputedStyle(el);
    // outline-style auto e' l'anello del browser, a due colori: il colore
    // calcolato non e' quello disegnato, quindi non si misura.
    if (/^(none|auto)$/.test(cs.outlineStyle) || parseFloat(cs.outlineWidth) === 0) return { selettore: selettore(el), senza: true };
    const c = rgba(cs.outlineColor);
    const fuori = sfondo(el.parentElement);
    const sotto = parseFloat(cs.outlineOffset) < 0 ? sfondo(el) : fuori;
    const contro = (col, bgs) => Math.min(...bgs.map((b) => rapporto(fondi(col, b), b)));
    // Anello a due colori: un box-shadow pieno senza sfocatura (0 0 0 Npx)
    // attorno all'elemento. Basta che uno dei due anelli stacchi 3:1.
    const anelli = cs.boxShadow === 'none' ? [] : dividi(cs.boxShadow).flatMap((strato) => {
      const colore = strato.match(COLORE);
      const n = strato.replace(COLORE, '').trim().split(/\s+/);
      if (!colore || n.includes('inset') || n.length < 4 || n.slice(0, 3).some((v) => parseFloat(v) !== 0) || parseFloat(n[3]) < 2) return [];
      const col = rgba(colore[0]);
      return col[3] === 1 ? [contro(col, fuori)] : [];
    });
    return { selettore: selettore(el), tipo: 'focus', testo: 'anello di focus', rapporto: Math.max(contro(c, sotto), ...anelli), soglia: 3 };
  }

  const testi = [];
  document.querySelectorAll('body *').forEach((el) => {
    const proprio = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').replace(/\s+/g, ' ').trim();
    // ℹ e simili sono lettere per Unicode ma qui emoji: via i pittogrammi.
    if (!LETTERE.test(proprio.replace(/\p{Extended_Pictographic}/gu, ''))) return;
    if (!el.checkVisibility({ checkVisibilityCSS: true }) || nascosto(el)) return;
    // WCAG 1.4.3: i controlli disattivati sono esclusi (Bosco prima di iniziare).
    // Disattivati esclusi (WCAG 1.4.3), tranne le risposte giusta e sbagliata
    // dopo la scelta: sono disattivate ma portano l'esito e vanno lette.
    if (el.closest(':disabled, [aria-disabled="true"]') && !el.closest('.answer-btn.correct, .answer-btn.wrong')) return;
    let opacita = 1;
    for (let n = el; n; n = n.parentElement) opacita *= parseFloat(window.getComputedStyle(n).opacity);
    if (opacita < 0.1) return;
    const cs = window.getComputedStyle(el);
    const colore = rgba(el instanceof window.SVGElement && cs.fill.startsWith('rgb') ? cs.fill : cs.color);
    colore[3] *= opacita;
    const fs = parseFloat(cs.fontSize);
    const grande = fs >= 24 || (fs >= 18.66 && parseInt(cs.fontWeight, 10) >= 700);
    const fisso = cs.position === 'fixed' && rgba(cs.backgroundColor)[3] === 0 && cs.backgroundImage === 'none';
    const peggiore = Math.min(...(fisso ? sottoFisso(el) : sfondo(el)).map((bg) => rapporto(fondi(colore, bg), bg)));
    testi.push({ selettore: selettore(el), testo: proprio.slice(0, 30), rapporto: peggiore, soglia: grande ? 3 : 4.5 });
  });

  // Opacita' di tutti gli antenati, per pseudo-elementi e campi.
  const opacitaDi = (el) => {
    let o = 1;
    for (let n = el; n; n = n.parentElement) o *= parseFloat(window.getComputedStyle(n).opacity);
    return o;
  };
  const visibile = (el) => el.checkVisibility({ checkVisibilityCSS: true }) && !nascosto(el)
    && !el.closest(':disabled, [aria-disabled="true"]') && opacitaDi(el) >= 0.1;
  const misura = (el, cs, testo, sfondi, soglia) => {
    const colore = rgba(cs.color);
    colore[3] *= opacitaDi(el);
    const fs = parseFloat(cs.fontSize);
    const grande = fs >= 24 || (fs >= 18.66 && parseInt(cs.fontWeight, 10) >= 700);
    testi.push({ selettore: selettore(el), tipo: testo.split(' ')[0], testo, rapporto: Math.min(...sfondi.map((bg) => rapporto(fondi(colore, bg), bg))), soglia: soglia || (grande ? 3 : 4.5) });
  };

  // Testo in ::before e ::after (non e' un nodo del DOM). Con lettere o cifre
  // vale la soglia del testo; un simbolo che porta un esito (✓, ✕, +, -) e'
  // un oggetto grafico: 3:1 (WCAG 1.4.11). Emoji escluse: hanno i loro colori.
  document.querySelectorAll('body *').forEach((el) => {
    ['::before', '::after'].forEach((pseudo) => {
      const cs = window.getComputedStyle(el, pseudo);
      if (cs.display === 'none' || cs.visibility !== 'visible') return;
      const stringhe = cs.content.split('/')[0].match(/"(?:[^"\\]|\\.)*"/g);
      if (!stringhe) return;
      const testo = stringhe.map((t) => JSON.parse(t)).join('').replace(/\p{Extended_Pictographic}/gu, '').trim();
      if (!testo || !visibile(el)) return;
      const bg = rgba(cs.backgroundColor);
      const sfondi = bg[3] === 1 ? [bg] : sfondo(el).map((b) => (bg[3] > 0 ? fondi(bg, b) : b));
      misura(el, cs, `${pseudo} ${testo.slice(0, 26)}`, sfondi, LETTERE.test(testo) ? 0 : 3);
    });
  });

  // Valore e segnaposto dei campi: il testo digitato non e' un nodo figlio.
  // Se lo sfondo del campo si confonde con quello attorno (sotto 3:1), il
  // bordo deve staccare almeno 3:1 (WCAG 1.4.11).
  document.querySelectorAll('input, textarea, select').forEach((el) => {
    if (/^(hidden|checkbox|radio|range|color|file|button|submit|reset|image)$/.test(el.type) || !visibile(el)) return;
    const sfondi = sfondo(el);
    misura(el, window.getComputedStyle(el), 'valore del campo', sfondi);
    if (el.placeholder) misura(el, window.getComputedStyle(el, '::placeholder'), `segnaposto ${el.placeholder.slice(0, 20)}`, sfondi);
    const attorno = sfondo(el.parentElement);
    if (Math.min(...sfondi.flatMap((a) => attorno.map((b) => rapporto(a, b)))) >= 3) return;
    const cs = window.getComputedStyle(el);
    const bordi = ['Top', 'Right', 'Bottom', 'Left'].filter((l) => parseFloat(cs[`border${l}Width`]) > 0 && cs[`border${l}Style`] !== 'none');
    const peggiore = bordi.length ? Math.min(...bordi.flatMap((l) => {
      const c = rgba(cs[`border${l}Color`]);
      return attorno.map((b) => rapporto(fondi(c, b), b));
    })) : 1;
    testi.push({ selettore: selettore(el), tipo: 'bordo', testo: 'bordo del campo', rapporto: peggiore, soglia: 3 });
  });
  return testi;
}


async function giro(browser, base, pagina, palette, viewport) {
  const context = await browser.newContext({ viewport, serviceWorkers: 'block' });
  // Voce italiana locale finta: il pulsante Ascolta compare su ogni macchina.
  await context.addInitScript(() => {
    if (!window.speechSynthesis) return;
    const vere = window.speechSynthesis.getVoices.bind(window.speechSynthesis);
    const finta = { name: 'Test it', lang: 'it-IT', localService: true, default: true, voiceURI: 'test-it' };
    window.speechSynthesis.getVoices = () => [...vere(), finta];
  });
  const page = await context.newPage();
  try {
    const [indirizzo, hash = ''] = pagina.split(/(?=#)/);
    await page.goto(`${base}${indirizzo}${palette === 'okabe-ito' ? '?palette=okabe-ito' : ''}${hash}`, { waitUntil: 'networkidle', timeout: 60000 });
    if (palette === 'okabe-ito') {
      await page.waitForFunction(() => document.documentElement.dataset.palette === 'okabe-ito'
        && [...document.styleSheets].some((s) => s.href && s.href.includes('palette-okabe.css')), null, { timeout: 10000 });
    }
    // Transizioni finite (le animazioni infinite restano).
    const ferma = async () => {
      await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'
        || a.effect.getComputedTiming().iterations === Infinity), null, { timeout: 5000 }).catch(() => {});
      await page.waitForTimeout(300);
    };
    if (CARTELLE.includes(pagina)) await assesta(page);
    const misure = [];
    if (MATERIE.includes(pagina.slice(1))) {
      // Schermata iniziale (classi, ambiti, altre materie): fino alla 4.35.1
      // si misurava solo dopo «Inizia!».
      await ferma();
      misure.push(...await page.evaluate(misuraTesti));
      await page.locator('#screenStart [data-action="start-game"]').click({ timeout: 30000 });
      if (await page.locator('#screenLevels.active').count()) {
        await page.locator('#levelsRoot button:not([disabled])').first().click({ timeout: 30000 });
      }
      await page.waitForFunction(() => {
        const q = document.getElementById('qText');
        return !!(q && q.textContent.trim() && q.checkVisibility());
      }, null, { timeout: 30000 });
    }
    await ferma();
    misure.push(...await page.evaluate(misuraTesti));
    // Anelli di focus: Tab fino a 40 volte (solo a 1280, uguali a 375), finche'
    // il focus non torna su un elemento gia' visto.
    let senzaOutline = 0;
    if (viewport.width === 1280) {
      const visti = new Set();
      for (let i = 0; i < 40; i += 1) {
        await page.keyboard.press('Tab');
        // Colore dell'outline e ombre passano con una transizione: si misura
        // a transizione finita.
        await page.evaluate(() => Promise.all((document.activeElement || document.body).getAnimations()
          .filter((a) => a instanceof window.CSSTransition).map((a) => a.finished.catch(() => {}))));
        const f = await page.evaluate(misuraTesti, 'focus');
        if (!f) continue;
        const chiave = await page.evaluate(() => {
          const el = document.activeElement;
          return `${el.tagName}#${el.id}.${el.className}@${Math.round(el.getBoundingClientRect().top + window.scrollY)}`;
        });
        if (visti.has(chiave)) break;
        visti.add(chiave);
        if (f.senza) senzaOutline += 1;
        else misure.push(f);
      }
      await page.evaluate(() => document.activeElement && document.activeElement.blur());
    }
    // Pagine materia: anche dopo la risposta (giusta e sbagliata colorate,
    // spiegazione). Fino alla 4.27.28 si misurava solo la domanda: l'esito in
    // Okabe-Ito, con testo bianco su grigio, non lo vedeva nessuno.
    if (MATERIE.includes(pagina.slice(1))) {
      for (let i = 0; i < 6; i += 1) {
        await page.locator('#answers .answer-btn').first().click();
        await page.locator('#qNext').waitFor({ state: 'visible', timeout: 5000 });
        await page.waitForTimeout(400);
        misure.push(...await page.evaluate(misuraTesti));
        if (await page.locator('#answers .answer-btn.wrong').count()) break;
        await page.locator('#qNext').click();
        await page.waitForFunction(() => !document.querySelector('#answers .answer-btn:disabled'), null, { timeout: 5000 }).catch(() => {});
      }
    }
    const struttura = pagina === '/premi' ? await page.evaluate(() => {
      const hero = window.getComputedStyle(document.querySelector('header.rewards-hero'));
      return {
        'background-image': hero.backgroundImage,
        'padding-top': hero.paddingTop,
        'border-top-left-radius': hero.borderTopLeftRadius,
        'max-width': hero.maxWidth,
        'h1#mainTitle color': window.getComputedStyle(document.getElementById('mainTitle')).color,
      };
    }) : null;
    return { misure, struttura, senzaOutline };
  } finally {
    await context.close();
  }
}

async function main() {
  const server = await serve();
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  const errori = [];
  let testi = 0;
  let giri = 0;
  const senza = [];
  const strutture = {};
  try {
    for (const pagina of PAGINE) {
      for (const palette of SOLO_STANDARD.includes(pagina) ? ['standard'] : PALETTE) {
        for (const viewport of LARGHEZZE) {
          giri += 1;
          try {
            const { misure, struttura, senzaOutline } = await giro(browser, base, pagina, palette, viewport);
            if (struttura) strutture[`${viewport.width} ${palette}`] = struttura;
            testi += misure.length;
            if (senzaOutline) senza.push(`${pagina} ${palette}: ${senzaOutline}`);
            // Una riga per selettore: il caso peggiore e quante volte si ripete.
            const casi = new Map();
            misure.filter((m) => m.rapporto < m.soglia).forEach((m) => {
              const chiave = `${m.selettore} ${m.tipo || ''}`;
              const caso = casi.get(chiave);
              if (!caso) casi.set(chiave, { ...m, volte: 1 });
              else casi.set(chiave, { ...(m.rapporto < caso.rapporto ? m : caso), volte: caso.volte + 1 });
            });
            casi.forEach((m) => {
              errori.push(`ERRORE contrasto: ${pagina} ${palette} ${viewport.width} ${m.selettore} "${m.testo}" ${m.rapporto.toFixed(2)}:1 (minimo ${m.soglia})${m.volte > 1 ? ` (x${m.volte})` : ''}`);
            });
          } catch (err) {
            errori.push(`ERRORE giro: ${pagina} ${palette} ${viewport.width} ${err.message.split('\n')[0]}`);
          }
        }
      }
    }
  } finally {
    await browser.close();
    server.close();
  }
  // /premi: hero uguale nelle due palette, a ogni larghezza.
  for (const { width } of LARGHEZZE) {
    const std = strutture[`${width} standard`];
    const oka = strutture[`${width} okabe-ito`];
    if (!std || !oka) continue;
    for (const prop of Object.keys(std)) {
      const ok = prop === 'background-image' ? std[prop] !== 'none' && oka[prop] !== 'none'
        : prop === 'h1#mainTitle color' ? std[prop] === 'rgb(255, 255, 255)' && oka[prop] === 'rgb(255, 255, 255)'
          : std[prop] === oka[prop];
      if (!ok) {
        process.stdout.write(`ERRORE struttura: /premi ${prop}: standard ${std[prop]}, okabe-ito ${oka[prop]}\n`);
        process.exit(1);
      }
    }
  }
  if (errori.length) {
    errori.forEach((e) => process.stdout.write(`${e}\n`));
    process.exit(1);
  }
  if (senza.length) process.stdout.write(`Focus senza outline proprio (anello del browser o box-shadow, non misurati): ${senza.join(', ')}\n`);
  process.stdout.write(`OK contrasti: ${testi} misure in ${giri} giri\n`);
}

main().catch((err) => {
  process.stderr.write(`${err.stack || err}\n`);
  process.exit(1);
});
