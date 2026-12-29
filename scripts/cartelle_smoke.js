#!/usr/bin/env node
'use strict';

// Pagine in cartella (atlanti 3D, cartine, Maple Farm) a 390x844:
// - «Meno animazioni» del pannello Info vale anche li' (js/shared/movimento.js):
//   con la scelta salvata, e senza preferenza di sistema, matchMedia e i fogli
//   di stile si comportano come con prefers-reduced-motion;
// - atlanti 3D e Maple Farm: testo da 12 px in su e comandi da 44x44 px, contando
//   l'area di tocco allargata da ::after. Esclusi i nodi aria-hidden (la N delle
//   bussole) e i puntini delle cime dell'Everest, che aprono la stessa scheda
//   della loro etichetta;
// - atlanti 3D: il ritorno al sito si vede e porta alla home.
//
// Uso: node scripts/cartelle_smoke.js   (E2E_BASE_URL come run_e2e.sh; QA_BROWSER=webkit)

const playwright = require('playwright');
const CARTELLE = require('./lib/cartelle.js');
const { assesta } = require('./lib/assesta.js');

const MOTORE = process.env.QA_BROWSER || 'chromium';
if (!['chromium', 'webkit'].includes(MOTORE)) throw new Error(`QA_BROWSER sconosciuto: ${MOTORE}`);
const BASE = (process.env.E2E_BASE_URL || 'http://127.0.0.1:4173').replace(/\/+$/, '');
const CARTINE = ['italia-interattiva', 'piemonte-interattivo'];

function misure() {
  const problemi = [];
  for (const el of document.querySelectorAll('body *')) {
    if (el.closest('[aria-hidden="true"], noscript, .solo-lettori') || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    const nome = `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}.${el.getAttribute('class') || ''} «${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 25)}»`;
    const px = parseFloat(window.getComputedStyle(el).fontSize);
    if (px < 11.99 && [...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim())) problemi.push(`testo da ${px} px: ${nome}`);
    if (!el.matches('a[href], button, select, input:not([type=range])') || el.matches('.pin > .dot') || el.closest('p, li')) continue;
    const tocco = window.getComputedStyle(el, '::after');
    const piu = tocco.position === 'absolute' && tocco.content !== 'none' ? tocco : null;
    const largo = Math.max(r.width, piu ? parseFloat(piu.width) : 0);
    const alto = Math.max(r.height, piu ? parseFloat(piu.height) : 0);
    // Le etichette corte sul modello («Archi») possono essere piu' strette.
    if ((!piu && largo < 43.5) || alto < 43.5) problemi.push(`comando da ${Math.round(largo)}x${Math.round(alto)} px: ${nome}`);
  }
  return problemi;
}

async function prova(browser, cartella) {
  const errori = [];
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block', reducedMotion: 'no-preference' });
  await context.addInitScript(() => localStorage.setItem('scuolaAmica_motion_v1', 'reduce'));
  const page = await context.newPage();
  page.on('pageerror', (e) => errori.push(`errore JavaScript: ${e.message.split('\n')[0]}`));
  await page.goto(`${BASE}/${cartella}/`, { waitUntil: 'networkidle' });
  await assesta(page);
  const moto = await page.evaluate(() => ({
    js: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    css: [...document.styleSheets].flatMap((s) => [...s.cssRules]).filter((r) => r.media && r.media.mediaText.includes('prefers-reduced-motion')).length
  }));
  if (!moto.js) errori.push('«Meno animazioni» ignorata da matchMedia');
  if (moto.css) errori.push(`«Meno animazioni» ignorata da ${moto.css} regole CSS`);
  if (!CARTINE.includes(cartella)) {
    errori.push(...await page.evaluate(misure));
    if (cartella !== 'maple-farm') {
      const casa = page.getByRole('link', { name: 'Torna a La Scuola Amica' });
      if (!await casa.isVisible()) errori.push('manca il ritorno al sito');
      else {
        await casa.click();
        await page.waitForURL(`${BASE}/`, { timeout: 5000 }).catch(() => errori.push('il ritorno al sito non porta alla home'));
      }
    }
  }
  await context.close();
  return errori.map((e) => `/${cartella}/: ${e}`);
}

async function main() {
  const browser = await playwright[MOTORE].launch();
  const coda = [...CARTELLE];
  const errori = [];
  try {
    // Tre alla volta: le pagine 3D senza GPU sono lente.
    await Promise.all([0, 1, 2].map(async () => {
      for (let c = coda.shift(); c; c = coda.shift()) errori.push(...await prova(browser, c));
    }));
  } finally {
    await browser.close();
  }
  errori.forEach((e) => process.stdout.write(`  - ${e}\n`));
  process.stdout.write(`${errori.length ? '[FAIL]' : '[OK]'} pagine in cartella: ${CARTELLE.length} pagine, «Meno animazioni», ritorno al sito, testi e comandi sul telefono\n`);
  return errori.length ? 1 : 0;
}

main().then((code) => process.exit(code)).catch((err) => {
  console.error('[KO]', err.message);
  process.exit(1);
});
