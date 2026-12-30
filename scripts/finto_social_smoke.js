#!/usr/bin/env node
'use strict';

// Il finto social (/finto-social), giocato davvero nel browser.
// - Ogni episodio parte e arriva alla fine, sia con la prima sia con l'ultima
//   scelta di ogni scena. Le strade una per una le percorre check_finto_social.js.
// - Su ogni schermata: le regole di layout di lib/qa_regole.js e axe WCAG 2.2
//   AA; nessun errore JS o in console, nessun file mancante, nessuna richiesta
//   verso altri host.
// - Bandierina, prove, profilo, aiuto vero e tasto Esc; il focus segue la scena.
// - Doppio tocco, «salta al contenuto», foto da chiedere prima, uscita e ritorno
//   nella stessa scena, effetto delle scelte nel riepilogo.
// - A episodio finito il browser ha salvato solo l'elenco dei finiti.
// - Timer dei genitori in pausa: l'episodio non parte.
//
// Uso: node scripts/finto_social_smoke.js [--solo id-episodio]   (E2E_BASE_URL come run_e2e.sh)

const fs = require('fs');
const path = require('path');
const playwright = require('playwright');

// QA_BROWSER=webkit gioca gli stessi episodi nel motore di Safari.
const MOTORE = process.env.QA_BROWSER || 'chromium';
if (!['chromium', 'webkit'].includes(MOTORE)) throw new Error(`QA_BROWSER sconosciuto: ${MOTORE}`);
const { controlla } = require('./lib/qa_regole.js');

const BASE = (process.env.E2E_BASE_URL || 'http://127.0.0.1:4173').replace(/\/+$/, '');
const AXE = require.resolve('axe-core/axe.min.js');
const i = process.argv.indexOf('--solo');
const SOLO = i > 0 ? process.argv[i + 1] : '';
const CHIAVE = 'scuolaAmica_finto_social_v1';
const problemi = new Set();

const EPISODI = ['bambini', 'ragazzi', 'genitori', 'nonni'].flatMap((p) =>
  JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'js', 'finto-social', `${p}.json`), 'utf8')).episodi.map((e) => ({ percorso: p, id: e.id })))
  .filter((e) => !SOLO || e.id === SOLO);
const ATTESA = 500; // poco piu' di ATTESA_MS in js/finto-social.js
// La prima scena di un episodio con una foto da chiedere, per la prova del repost.
const EPISODI_CON_PERSONE = ['bambini', 'ragazzi', 'genitori', 'nonni'].flatMap((p) =>
  JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'js', 'finto-social', `${p}.json`), 'utf8')).episodi.flatMap((e) => {
    const s = e.scene[e.inizio];
    const post = (s.post || []).findIndex((x, n) => x.persone && !(s.scelte || []).some((c) => c.su === n && c.icona === 'repost'));
    return post < 0 ? [] : [{ percorso: p, id: e.id, post }];
  }));

async function apri(browser, opzioni, hash, prima) {
  const context = await browser.newContext({ serviceWorkers: 'block', reducedMotion: 'reduce', ...opzioni });
  const page = await context.newPage();
  const host = new URL(BASE).host;
  page.on('pageerror', (e) => problemi.add(`${hash}: errore JS ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') problemi.add(`${hash}: console ${m.text()}`); });
  page.on('response', (r) => { if (r.status() >= 400) problemi.add(`${hash}: HTTP ${r.status()} ${r.url()}`); });
  page.on('request', (r) => { if (/^http/.test(r.url()) && new URL(r.url()).host !== host) problemi.add(`${hash}: richiesta esterna ${r.url()}`); });
  if (prima) await page.addInitScript(prima);
  await page.goto(`${BASE}/finto-social.html${opzioni.query || ''}${hash}`, { waitUntil: 'networkidle' });
  await page.addScriptTag({ path: AXE });
  return { context, page };
}

async function esamina(page, dove) {
  for (const p of await page.evaluate(controlla, { escludi: ['.skip-link', '.c-casa'] } /* .c-casa: le finestre disegnate del cortile, vuote per scelta */)) problemi.add(`${dove}: ${p.regola} ${p.dove} ${p.dettaglio}`);
  // Niente deve uscire dalla cornice del telefono, ne' una foto dal suo fumetto.
  const fuori = await page.evaluate(() => [['.c-telefono', '*'], ['.c-fumetto', '*']].flatMap(([dentro, cosa]) =>
    [...document.querySelectorAll(dentro)].flatMap((c) => {
      const r = c.getBoundingClientRect();
      return [...c.querySelectorAll(cosa)].filter((n) => {
        const q = n.getBoundingClientRect();
        return q.width > 1 && (q.right > r.right + 1 || q.left < r.left - 1);
      }).slice(0, 1).map((n) => `${n.className.baseVal ?? n.className ?? ''} <${n.localName}> esce da ${dentro}`);
    })));
  fuori.forEach((f) => problemi.add(`${dove}: ${f}`));
  const axe = await page.evaluate(async () => (await window.axe.run(document, {
    runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }, resultTypes: ['violations']
  })).violations.map((v) => ({ id: v.id, nodi: v.nodes.filter((n) => v.id !== 'target-size'
    // Un pulsante passato a meta' sotto la barra fissa e' solo lo scorrimento di quel momento.
    || !n.any.some((c) => c.data && c.data.messageKey === 'partiallyObscured' && c.relatedNodes.every((r) => document.querySelector(r.target.join(' ')).closest('.c-barra')))) }))
    .filter((v) => v.nodi.length).map((v) => `${v.id} ${v.nodi[0].target.join(' ')}`));
  axe.forEach((v) => problemi.add(`${dove}: axe ${v}`));
}

const scena = (page) => page.locator('.c-telefono .c-titolo-scena').innerText();

async function gioca(browser, episodio, modo) {
  const nome = `${episodio.id} ${modo.nome}`;
  const { context, page } = await apri(browser, modo, `#${episodio.percorso}/${episodio.id}`);
  let passi = 0;
  try {
    await page.waitForSelector('.c-titolo-scena');
    while (!(await page.locator('.c-scena-fine').count())) {
      passi += 1;
      if (passi > 40) throw new Error('piu\' di 40 scene: la strada non finisce');
      await esamina(page, `${nome} «${await scena(page)}»`);
      const scelte = page.locator('.c-scena > .c-scelte .c-scelta');
      await page.waitForTimeout(ATTESA);
      await (modo.ultima ? scelte.last() : scelte.first()).click();
    }
    await esamina(page, `${nome} fine`);
    const salvato = await page.evaluate(() => JSON.stringify(Object.entries(localStorage).filter(([k]) => /finto_social/i.test(k))));
    if (salvato !== JSON.stringify([[CHIAVE, JSON.stringify([episodio.id])]])) problemi.add(`${nome}: nel browser resta ${salvato}`);
  } catch (e) {
    problemi.add(`${nome}: ${e.message.split('\n')[0]}`);
  } finally {
    await context.close();
  }
  return passi;
}

async function comandi(browser) {
  const { context, page } = await apri(browser, { viewport: { width: 390, height: 844 } }, '#bambini/foto-di-leo');
  const focus = () => page.evaluate(() => document.activeElement.className);
  if (await page.evaluate(() => document.activeElement.id) !== 'socialTitolo') problemi.add('il focus non arriva al titolo dell\'episodio');
  await page.locator('.skip-link').focus();
  await page.keyboard.press('Enter');
  if (await page.evaluate(() => `${location.hash} ${document.activeElement.id}`) !== '#bambini/foto-di-leo contenuto-principale') problemi.add('«Vai al contenuto» esce dall\'episodio o non sposta il focus');
  await page.waitForTimeout(ATTESA);
  await page.locator('.c-post .c-bandierina').first().click();
  if (await page.locator('#socialBandierine').innerText() !== '1 bandierina') problemi.add('la bandierina non si conta');
  await page.getByRole('button', { name: 'Altro sul post di Leo' }).first().click();
  await esamina(page, 'finestra del post');
  await page.getByRole('button', { name: 'Salva la prova' }).click();
  if (await page.locator('#socialProve').innerText() !== 'Prove (1)') problemi.add('la prova non si salva');
  const aiuto = page.locator('.c-barra .c-aiuto');
  await aiuto.click();
  if (!(await page.locator('dialog.c-finestra[open] a[href="tel:19696"]').count())) problemi.add('nell\'aiuto manca l\'1.96.96');
  await esamina(page, 'finestra di aiuto');
  await page.keyboard.press('Escape');
  if (await page.locator('dialog.c-finestra[open]').count()) problemi.add('Esc non chiude la finestra');
  if (!/c-aiuto/.test(await focus())) problemi.add('chiusa la finestra il focus non torna al pulsante');

  // Due tocchi in fretta sulla stessa scelta: il secondo non deve scegliere nella scena dopo.
  const titoli = [await scena(page)];
  await page.locator('.c-scena > .c-scelte .c-scelta').first().dblclick();
  titoli.push(await scena(page));
  await page.waitForTimeout(ATTESA);
  await page.locator('.c-scena > .c-scelte .c-scelta').first().click();
  titoli.push(await scena(page));
  if (new Set(titoli).size !== 3) problemi.add(`il doppio tocco salta una scena: ${titoli.join(' > ')}`);
  await page.getByRole('button', { name: 'Rileggi la scena prima' }).click();
  if (await page.locator('dialog .c-titolo-scena').innerText() !== titoli[1]) problemi.add('«Rileggi la scena prima» mostra un\'altra scena');
  await esamina(page, 'scena prima');
  await page.keyboard.press('Escape');

  // Si esce e si rientra: stessa scena, stesse prove.
  await page.getByRole('button', { name: 'Esci dall\'episodio' }).click();
  await page.getByRole('link', { name: /Da riprendere/ }).click();
  await page.waitForSelector('.c-titolo-scena');
  if (await scena(page) !== titoli[2] || await page.locator('#socialProve').innerText() !== 'Prove (1)') problemi.add('rientrando l\'episodio non riparte da dove era');
  await context.close();

  // Un cuore alla foto di Giada: il riepilogo dice che effetto le ha fatto.
  const giada = await apri(browser, { viewport: { width: 390, height: 844 } }, '#bambini/dopo-la-partita');
  await giada.page.waitForSelector('.c-titolo-scena');
  for (let n = 0; n < 40 && !(await giada.page.locator('.c-scena-fine').count()); n++) {
    await giada.page.waitForTimeout(ATTESA);
    const cuore = giada.page.locator('.c-scena > .c-scelte').getByRole('button', { name: /cuore$/ });
    await ((await cuore.count()) ? cuore : giada.page.locator('.c-scena > .c-scelte .c-scelta')).first().click();
  }
  if (!/Giada ha letto il tuo nome/.test(await giada.page.locator('.c-effetti').innerText())) problemi.add('il riepilogo non dice che effetto ha avuto il cuore');
  await giada.context.close();

  // Una scelta sbagliata pesa sugli indizi della sua scena, non su quelli gia' riconosciuti.
  const conto = await apri(browser, { viewport: { width: 390, height: 844 } }, '#ragazzi/account-chiuso');
  await conto.page.waitForSelector('.c-titolo-scena');
  for (let n = 0; n < 40 && !(await conto.page.locator('.c-scena-fine').count()); n++) {
    await conto.page.waitForTimeout(ATTESA);
    const scelta = conto.page.locator('.c-scena > .c-scelte').getByRole('button', { name: /^(Guardo nelle impostazioni|Gli mando il codice)/ });
    await ((await scelta.count()) ? scelta : conto.page.locator('.c-scena > .c-scelte .c-scelta')).first().click();
  }
  const stati = await conto.page.locator('.c-stato').allInnerTexts();
  if (stati[0] !== 'Hai scelto bene' || stati[1] !== 'Guardalo adesso') problemi.add(`il riepilogo confonde gli indizi di scene diverse: ${stati.join(', ')}`);
  await conto.context.close();

  // Ripostare una foto con una persona: prima si chiede.
  const foto = EPISODI_CON_PERSONE[0];
  const chiede = await apri(browser, { viewport: { width: 390, height: 844 } }, `#${foto.percorso}/${foto.id}`);
  await chiede.page.waitForSelector('.c-titolo-scena');
  await chiede.page.waitForTimeout(ATTESA);
  await chiede.page.locator('.c-post').nth(foto.post).getByRole('button', { name: 'Riposta' }).click();
  if (!(await chiede.page.getByRole('button', { name: 'Prima glielo chiedo' }).count())) problemi.add('una foto con una persona si riposta senza domande');
  await esamina(chiede.page, 'finestra prima di ripostare');
  await chiede.context.close();

  const pausa = () => {
    const ora = Date.now();
    localStorage.setItem('scuolaAmica_play_timer_v1', '1');
    localStorage.setItem('scuolaAmica_play_window_v1', JSON.stringify({ startedAt: ora - 2400000, expiresAt: ora - 600000, cooldownUntil: ora + 1800000 }));
  };
  const fermo = await apri(browser, { viewport: { width: 390, height: 844 } }, '#bambini/foto-di-leo', pausa);
  await fermo.page.waitForSelector('#modalPromptShared.open', { timeout: 5000 }).catch(() => problemi.add('in pausa non compare l\'avviso'));
  if (await fermo.page.locator('.c-telefono').count()) problemi.add('in pausa l\'episodio parte lo stesso');
  await fermo.context.close();
}

async function main() {
  const browser = await playwright[MOTORE].launch();
  const MODI = [
    { nome: '360', viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true },
    { nome: '1280', viewport: { width: 1280, height: 800 }, ultima: true },
    { nome: 'okabe-768', viewport: { width: 768, height: 1024 }, query: '?palette=okabe-ito', ultima: true }
  ];
  let scene = 0;
  const ingresso = (h, m) => async () => {
    const { context, page } = await apri(browser, m, h);
    await esamina(page, `ingresso ${h} ${m.nome}`);
    await context.close();
  };
  const coda = [
    ...(SOLO ? [] : [() => comandi(browser), ...['', '#bambini', '#ragazzi', '#genitori', '#nonni'].flatMap((h) => MODI.map((m) => ingresso(h, m)))]),
    ...EPISODI.flatMap((e) => MODI.map((m) => async () => { const passi = await gioca(browser, e, m); scene += passi; }))
  ];
  try {
    await Promise.all(Array.from({ length: 8 }, async () => { while (coda.length) await coda.shift()(); }));
  } finally {
    await browser.close();
  }
  if (problemi.size) {
    problemi.forEach((p) => process.stdout.write(`[FAIL] finto-social: ${p}\n`));
    process.exit(1);
  }
  process.stdout.write(`[OK] finto-social: ${EPISODI.length} episodi giocati in 3 modi, ${scene} schermate controllate\n`);
}

main().catch((e) => {
  process.stderr.write(`[FAIL] finto-social: ${e.message}\n`);
  process.exit(1);
});
