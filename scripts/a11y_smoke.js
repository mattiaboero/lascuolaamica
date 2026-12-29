#!/usr/bin/env node
'use strict';

// Accessibilita' automatica (WCAG 2.2 AA con axe-core) e titoli senza emoji.
// - axe su tutte le pagine (delle 25 tabellina-del-N solo la 27: escono
//   dallo stesso modello, scripts/build_tabelline_pagine.py) piu' la partita
//   di /matematica e le pagine in cartella (3D, cartine, Maple Farm; cellula,
//   fiume ed Everest anche con la rotazione accesa), a 320px (zoom al 400%) e a 1280px,
//   in tema chiaro e scuro (le cartelle non hanno un tema scuro: solo chiaro):
//   zero violazioni. A 320 escono difetti che a 412 non si vedono (tabelle
//   scorrevoli senza Tab, pulsanti scalati del gioco di Nina: 4.27.32).
// - Su tutte le pagine pubbliche nessun H1 ha emoji nel nome accessibile
//   (le emoji stanno in <span aria-hidden="true">).
// axe non vede tutto (il contrasto sui gradienti lo misura
// npm run check:contrast): conta come controllo minimo, non come verifica.
//
// Uso: node scripts/a11y_smoke.js   (E2E_BASE_URL come run_e2e.sh)
//      QA_BROWSER=webkit: stessi controlli nel motore di Safari.

const fs = require('fs');
const path = require('path');
const playwright = require('playwright');
const CARTELLE = require('./lib/cartelle.js');
const { assesta } = require('./lib/assesta.js');
const MOTORE = process.env.QA_BROWSER || 'chromium';
if (!['chromium', 'webkit'].includes(MOTORE)) throw new Error(`QA_BROWSER sconosciuto: ${MOTORE}`);

const BASE = (process.env.E2E_BASE_URL || 'http://127.0.0.1:4173').replace(/\/+$/, '');
const AXE = require.resolve('axe-core/axe.min.js');
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const EMOJI = /\p{Extended_Pictographic}/u;

const ROOT = path.join(__dirname, '..');
const PAGINE = fs.readdirSync(ROOT).filter((f) => f.endsWith('.html')).sort();
const LARGHEZZE = [{ width: 320, height: 640 }, { width: 1280, height: 800 }];

const PROVE = [
  ...PAGINE.filter((f) => !/^tabellina-del-/.test(f) || f === 'tabellina-del-27.html').map((f) => ({ nome: f, url: `/${f}` })),
  ...CARTELLE.map((d) => ({ nome: `/${d}/`, url: `/${d}/`, soloChiaro: true })),
  // Il pulsante della rotazione cambia testo da acceso: il nome deve seguirlo.
  // Con le etichette in moto la distanza fra i bersagli non si misura.
  // Senza aria-pressed: con un nome che cambia direbbe «Ferma, premuto».
  ...[['cellula-umana', '#spin'], ['fiume-dalla-montagna-al-mare', '#spin'], ['everest', '#hold', '#rotate']].map(([d, ...pulsanti]) => ({
    nome: `/${d}/ (rotazione accesa)`,
    url: `/${d}/`,
    soloChiaro: true,
    inMoto: true,
    prima: async (page) => {
      for (const pulsante of pulsanti) {
        const p = page.locator(pulsante);
        const nome = await p.getAttribute('aria-label');
        // #hold (Pausa, Riprendi) compare solo dopo 30 secondi: clic senza vederlo.
        if (pulsante === '#hold') await p.dispatchEvent('click');
        else await p.click();
        if (await p.getAttribute('aria-label') === nome) throw new Error(`/${d}/: ${pulsante} non cambia nome`);
        const premuto = await p.getAttribute('aria-pressed');
        if (premuto !== null) throw new Error(`/${d}/: ${pulsante} ha aria-pressed="${premuto}"`);
      }
    }
  })),
  {
    nome: '/matematica (partita)',
    url: '/matematica.html',
    prima: async (page) => {
      await page.locator('#screenStart [data-action="start-game"]').click();
      await page.waitForSelector('#screenGame.active');
      await page.locator('#answers .answer-btn').first().click();
      await page.waitForTimeout(300);
    }
  }
];

// Gli elementi sticky («Inizia!» delle materie) tornano nel flusso prima di
// axe: galleggiano sopra il contenuto per scelta e scorrendo lo lasciano
// libero. Sopra le classi 4ª e 5ª di /inglese a 320px axe li contava come
// bersagli coperti (target-size) solo su Linux, per pochi pixel di testo in
// piu': un esito legato ai font, non alla pagina. Che «Inizia!» non copra mai
// il focus lo controlla scripts/inizia_smoke.js. Uno sticky occupa gia' il
// suo posto nel flusso: con static il resto della pagina non si sposta.
async function axe(page, inMoto) {
  await page.evaluate(() => {
    for (const el of document.querySelectorAll('body *')) {
      if (window.getComputedStyle(el).position === 'sticky') el.style.position = 'static';
    }
  });
  await page.addScriptTag({ path: AXE });
  return page.evaluate(async ({ tags, rules }) => {
    const r = await window.axe.run(document, { runOnly: { type: 'tag', values: tags }, rules, resultTypes: ['violations'] });
    return r.violations.map((v) => ({ id: v.id, impatto: v.impact, nodi: v.nodes.slice(0, 3).map((n) => n.target.join(' ')) }));
  }, { tags: TAGS, rules: inMoto ? { 'target-size': { enabled: false } } : {} });
}

async function main() {
  const browser = await playwright[MOTORE].launch();
  const errori = [];
  let fatti = 0;
  try {
    const giri = LARGHEZZE.flatMap((viewport) => ['light', 'dark'].flatMap((tema) => PROVE
      .filter((prova) => tema === 'light' || !prova.soloChiaro).map((prova) => ({ viewport, tema, prova }))));
    fatti = giri.length;
    // Tre alla volta: le pagine 3D senza GPU sono lente.
    await Promise.all([0, 1, 2].map(async () => {
      for (let g = giri.shift(); g; g = giri.shift()) {
        const { viewport, tema, prova } = g;
        const context = await browser.newContext({ viewport, colorScheme: tema, serviceWorkers: 'block', reducedMotion: 'reduce' });
        const page = await context.newPage();
        await page.goto(`${BASE}${prova.url}`, { waitUntil: 'networkidle' });
        if (prova.soloChiaro) await assesta(page);
        if (prova.prima) await prova.prima(page);
        const violazioni = await axe(page, prova.inMoto);
        violazioni.forEach((v) => errori.push(`${prova.nome} ${viewport.width}px (${tema}): ${v.id} [${v.impatto}] ${v.nodi.join(' | ')}`));
        await context.close();
      }
    }));

    // H1 di tutte le pagine pubbliche (radice del repo, *.html).
    const context = await browser.newContext({ serviceWorkers: 'block' });
    const page = await context.newPage();
    for (const f of PAGINE) {
      await page.goto(`${BASE}/${f}`, { waitUntil: 'domcontentloaded' });
      const titoli = await page.getByRole('heading', { level: 1 }).evaluateAll((els) => els.map((e) => e.id || e.className));
      for (let i = 0; i < titoli.length; i++) {
        const snap = await page.getByRole('heading', { level: 1 }).nth(i).ariaSnapshot();
        if (EMOJI.test(snap)) errori.push(`${f}: H1 con emoji nel nome accessibile (${snap.trim()})`);
      }
    }
    await context.close();
  } finally {
    await browser.close();
  }
  process.stdout.write(`${errori.length ? '[FAIL]' : '[OK]'} accessibilita' (${MOTORE}): axe WCAG 2.2 AA su ${PROVE.length} viste, ${fatti} giri fra larghezze e temi, H1 senza emoji\n`);
  errori.forEach((e) => process.stdout.write(`  - ${e}\n`));
  return errori.length ? 1 : 0;
}

main().then((code) => process.exit(code)).catch((err) => {
  console.error('[KO]', err.message);
  process.exit(1);
});
