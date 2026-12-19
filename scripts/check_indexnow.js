#!/usr/bin/env node
'use strict';

// scripts/indexnow.js senza rete, con una sitemap di prova: filtro per data
// (--since), sitemap intera (--all), zero URL (esce con 0 e lo dice), data
// sbagliata rifiutata, "oggi" in ora italiana. Il CLI si prova solo con --dry
// --senza-verifica o con zero URL: nessuna richiesta parte. Le verifiche
// prima dell'invio (deploy completo, URL indicizzabili) passano da main() con
// una fetch simulata e una pausa che non aspetta.
//
// Uso: node scripts/check_indexnow.js

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync, spawnSync } = require('child_process');
const { daSegnalare, cambiati, oggiRoma, versioneLocale, versioneServita, motivoEsclusione, ENDPOINT, TENTATIVI, main } = require('./indexnow');

const SITEMAP = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://lascuolaamica.it/</loc>
    <lastmod>2026-09-30</lastmod>
  </url>
  <url>
    <loc>https://lascuolaamica.it/matematica</loc>
    <lastmod>2026-10-23</lastmod>
  </url>
  <url>
    <loc>https://lascuolaamica.it/tabelline</loc>
    <lastmod>2026-10-24</lastmod>
  </url>
</urlset>
`;

const tutti = ['https://lascuolaamica.it/', 'https://lascuolaamica.it/matematica', 'https://lascuolaamica.it/tabelline'];

// Filtro per data: lastmod >= since, estremo compreso.
assert.deepStrictEqual(daSegnalare(SITEMAP, { since: '2026-10-24' }), ['https://lascuolaamica.it/tabelline']);
assert.deepStrictEqual(daSegnalare(SITEMAP, { since: '2026-10-23' }), tutti.slice(1));
assert.deepStrictEqual(daSegnalare(SITEMAP, { since: '2026-01-01' }), tutti);
// --all: tutta la sitemap, qualunque data.
assert.deepStrictEqual(daSegnalare(SITEMAP, { since: '2099-01-01', all: true }), tutti);
// Zero URL.
assert.deepStrictEqual(daSegnalare(SITEMAP, { since: '2026-10-25' }), []);
// Data sbagliata e sitemap vuota: errore, non un invio a caso.
assert.throws(() => daSegnalare(SITEMAP, { since: '24/10/2026' }), /AAAA-MM-GG/);
assert.throws(() => daSegnalare('<urlset></urlset>', { since: '2026-10-24' }), /non contiene URL/);
// Oggi in ora italiana: alle 23:30 UTC del 24 a Roma e' gia' il 25.
assert.strictEqual(oggiRoma(new Date('2026-10-24T23:30:00Z')), '2026-10-25');
assert.strictEqual(oggiRoma(new Date('2026-10-24T21:30:00Z')), '2026-10-24');

// CLI: zero URL esce con 0 e lo dice; --dry stampa senza inviare.
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'indexnow-'));
const file = path.join(dir, 'sitemap.xml');
fs.writeFileSync(file, SITEMAP);
const cli = (...a) => execFileSync(process.execPath, [path.join(__dirname, 'indexnow.js'), '--sitemap', file, ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
assert.match(cli('--since', '2026-10-25'), /Niente da segnalare/);
const dry = cli('--dry', '--senza-verifica', '--since', '2026-10-24');
assert.match(dry, /\[DRY\] 1 URL \(lastmod dal 2026-10-24\)/);
assert.match(dry, /tabelline/);
assert.doesNotMatch(dry, /matematica/);
assert.match(cli('--dry', '--senza-verifica', '--all'), /\[DRY\] 3 URL \(tutta la sitemap\)/);
// --senza-verifica avvisa su stderr.
const avviso = spawnSync(process.execPath, [path.join(__dirname, 'indexnow.js'), '--sitemap', file, '--dry', '--senza-verifica', '--all'], { encoding: 'utf8' });
assert.strictEqual(avviso.status, 0);
assert.match(avviso.stderr, /--senza-verifica: NON controllo/);

// Verifiche prima dell'invio, con fetch simulata. versioni: la versione
// servita a ogni tentativo (l'ultima si ripete); pagine: la risposta per URL.
const LOCALE = versioneLocale();
const pagina = (url, extra = '') => ({ html: `<html><head>${extra}<link rel="canonical" href="${url}"></head></html>` });
const sane = Object.fromEntries(tutti.map((u) => [u, pagina(u)]));
function finta({ versioni = [LOCALE], pagine = sane } = {}) {
  const f = async (url, init = {}) => {
    f.chiamate.push({ url, init });
    if (url === ENDPOINT) return { status: 200, statusText: 'OK', text: async () => '' };
    if (url.startsWith('https://lascuolaamica.it/app-version.js?')) {
      const v = versioni[Math.min(f.versione++, versioni.length - 1)];
      return { status: 200, url, text: async () => `(function(e){"use strict";const i="${v}",c=1})(self);` };
    }
    const p = pagine[url] || { status: 404, headers: { 'x-robots-tag': 'noindex, nofollow' } };
    return {
      status: p.status ?? 200,
      url: p.finale || url,
      headers: { get: (k) => (p.headers || {})[k.toLowerCase()] ?? null },
      text: async () => p.html ?? ''
    };
  };
  f.chiamate = [];
  f.versione = 0;
  return f;
}
const inviati = (f) => f.chiamate.filter((c) => c.url === ENDPOINT).map((c) => JSON.parse(c.init.body).urlList);
const versioniChieste = (f) => f.chiamate.filter((c) => c.url.includes('app-version.js'));

// Esegue main() raccogliendo l'output invece di stamparlo.
async function esegui(argv, f) {
  const righe = [];
  const pause = [];
  const orig = { log: console.log, error: console.error, warn: console.warn };
  console.log = console.error = console.warn = (...a) => righe.push(a.join(' '));
  try {
    const code = await main(['--sitemap', file, '--all', ...argv], { fetch: f, pausa: async (ms) => pause.push(ms) });
    return { code, out: righe.join('\n'), pause };
  } finally {
    Object.assign(console, orig);
  }
}

(async () => {
  assert.strictEqual(versioneServita('const i="4.31.0",c=`x`'), '4.31.0');

  // Motivi di esclusione, uno per caso.
  const u = tutti[1];
  const motivo = (p) => motivoEsclusione(u, finta({ pagine: { [u]: p } }));
  assert.strictEqual(await motivo(pagina(u)), null);
  assert.match(await motivo({ status: 404 }), /HTTP 404/);
  assert.match(await motivo({ ...pagina(u), headers: { 'x-robots-tag': 'noindex' } }), /X-Robots-Tag: noindex/);
  assert.match(await motivo(pagina(u, '<meta content="noindex,follow" name="robots">')), /meta robots noindex/);
  assert.strictEqual(await motivo(pagina(u, '<meta name="robots" content="index,follow">')), null);
  assert.match(await motivo(pagina(u, '<meta name="robots" content="index"><meta name="BingBot" content="noindex">')), /meta BingBot noindex/);
  assert.strictEqual(await motivo(pagina(u, '<meta name="googlebot" content="noindex">')), null);
  assert.match(await motivo({ ...pagina(tutti[0]), finale: tutti[0] }), /reindirizza a https:\/\/lascuolaamica.it\/$/);
  assert.match(await motivo(pagina(tutti[0])), /canonical diverso/);
  assert.match(await motivo({ html: '<html></html>' }), /canonical assente/);
  // Errore di rete: escluso, non un crash.
  assert.match(await motivoEsclusione(u, async () => { throw new Error('ECONNRESET'); }), /errore di rete: ECONNRESET/);

  // Produzione indietro due volte, poi allineata: aspetta 2 x 30 s e invia.
  let f = finta({ versioni: ['4.0.0', '4.0.0', LOCALE] });
  let r = await esegui([], f);
  assert.strictEqual(r.code, 0, r.out);
  assert.deepStrictEqual(r.pause, [30000, 30000]);
  assert.match(r.out, /Tentativo 1\/31: in produzione 4\.0\.0/);
  assert.deepStrictEqual(inviati(f), [tutti]);
  // Anti-cache: parametro diverso e cache no-store.
  assert.ok(versioniChieste(f).every((c) => /\?nocache=\d+$/.test(c.url) && c.init.cache === 'no-store'));

  // Produzione mai allineata: 31 tentativi in 15 minuti, uscita 1, niente inviato.
  f = finta({ versioni: ['4.0.0'] });
  r = await esegui([], f);
  assert.strictEqual(r.code, 1);
  assert.strictEqual(versioniChieste(f).length, TENTATIVI);
  assert.strictEqual(r.pause.length, TENTATIVI - 1);
  assert.strictEqual(r.pause.reduce((a, b) => a + b, 0), 15 * 60 * 1000);
  assert.match(r.out, /non serve ancora la .*Nessun URL inviato/);
  assert.deepStrictEqual(inviati(f), []);
  assert.ok(!f.chiamate.some((c) => tutti.includes(c.url)), 'senza deploy non si controllano nemmeno le pagine');

  // Un URL 404: escluso con il motivo, gli altri inviati, uscita 1.
  f = finta({ pagine: { ...sane, [tutti[2]]: { status: 404 } } });
  r = await esegui([], f);
  assert.strictEqual(r.code, 1);
  assert.deepStrictEqual(inviati(f), [tutti.slice(0, 2)]);
  assert.match(r.out, /tabelline \(HTTP 404\)/);

  // noindex nell'header, noindex nel meta, redirect altrove: nessuno passa, niente inviato.
  f = finta({
    pagine: {
      [tutti[0]]: { ...pagina(tutti[0]), headers: { 'x-robots-tag': 'noindex, nofollow' } },
      [tutti[1]]: pagina(tutti[1], '<meta name="robots" content="noindex">'),
      [tutti[2]]: { ...pagina(tutti[0]), finale: tutti[0] }
    }
  });
  r = await esegui([], f);
  assert.strictEqual(r.code, 1);
  assert.deepStrictEqual(inviati(f), []);
  assert.match(r.out, /X-Robots-Tag: noindex/);
  assert.match(r.out, /meta robots noindex/);
  assert.match(r.out, /reindirizza a/);
  assert.match(r.out, /Nessun URL valido: non invio niente/);

  // --dry: verifiche fatte, risultato stampato, niente inviato.
  f = finta({ pagine: { ...sane, [tutti[2]]: { status: 404 } } });
  r = await esegui(['--dry'], f);
  assert.strictEqual(r.code, 1);
  assert.strictEqual(versioniChieste(f).length, 1);
  assert.match(r.out, /\[DRY\] 2 URL/);
  assert.deepStrictEqual(inviati(f), []);

  // --senza-verifica: produzione indietro e pagine 404, invia lo stesso con l'avviso.
  f = finta({ versioni: ['4.0.0'], pagine: {} });
  r = await esegui(['--senza-verifica'], f);
  assert.strictEqual(r.code, 0);
  assert.match(r.out, /--senza-verifica: NON controllo/);
  assert.strictEqual(versioniChieste(f).length, 0);
  assert.deepStrictEqual(inviati(f), [tutti]);

  fs.rmSync(dir, { recursive: true, force: true });

// --da-commit: gli URL il cui lastmod differisce fra due sitemap.
const conDate = (d) => SITEMAP.replace('2026-09-30', d[0]).replace('2026-10-23', d[1]).replace('2026-10-24', d[2]);
assert.deepStrictEqual(cambiati(SITEMAP, SITEMAP), []);
assert.deepStrictEqual(cambiati(SITEMAP, conDate(['2026-09-30', '2026-10-25', '2026-10-24'])), ['https://lascuolaamica.it/matematica']);
assert.deepStrictEqual(cambiati(SITEMAP, conDate(['2026-10-25', '2026-10-25', '2026-10-25'])), tutti);
// CLI: HEAD contro HEAD non cambia niente, nessuna richiesta parte.
assert.strictEqual(execFileSync(process.execPath, [path.join(__dirname, 'indexnow.js'), '--da-commit', 'HEAD'], { encoding: 'utf8' }), 'IndexNow: 0 URL\n');

  console.log('[OK] indexnow: filtro per data, --all, zero URL, --dry, oggi in ora italiana, --da-commit, attesa del deploy, verifiche sugli URL, --senza-verifica');
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
