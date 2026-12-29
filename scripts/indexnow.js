#!/usr/bin/env node
// IndexNow: segnala a Bing (e ai motori che condividono il protocollo) gli URL
// cambiati, invece di aspettare il prossimo crawl. Voce 19 dell'audit
// dell'11/09/2026.
//
// Il protocollo chiede di segnalare solo gli URL aggiunti, modificati o tolti:
// mandare ogni volta tutta la sitemap faceva registrare a Bing centinaia di
// URL "cambiati" che non lo erano. La data di ogni pagina e' il <lastmod> della
// sitemap (scripts/generate_sitemap.py: la piu' recente fra l'HTML e le sue
// dipendenze proprie), l'unica fonte.
//
//   npm run indexnow                          pagine con lastmod da oggi (ora italiana)
//   npm run indexnow -- --since 2026-10-23    pagine con lastmod da quella data
//   npm run indexnow -- --all                 tutta la sitemap (casi eccezionali:
//                                             migrazione, cambio di dominio)
//   npm run indexnow -- --dry                 stampa soltanto, non invia
//   npm run indexnow -- --da-commit <sha>     pagine il cui lastmod in sitemap.xml
//                                             differisce fra <sha> e HEAD
//   npm run indexnow -- --senza-verifica      salta le verifiche qui sotto (casi
//                                             eccezionali, con avviso)
//
// Prima di inviare (anche con --dry) lo script verifica la produzione:
// 1. https://lascuolaamica.it/app-version.js deve servire la APP_VERSION del
//    repo; se no riprova ogni 30 s per 15 minuti, poi esce con 1 senza inviare.
//    Il 19/12/2026 IndexNow e' partito 9 minuti prima del deploy della 4.31.0:
//    Bing ha letto la 404 di /cellula-umana/ (noindex da _headers) e l'ha
//    segnata come non indicizzabile.
// 2. ogni URL deve rispondere 200 senza redirect verso altro, senza noindex
//    (header X-Robots-Tag, meta robots o bingbot) e con canonical uguale all'URL. Gli
//    URL che non passano restano fuori: si inviano gli altri e si esce con 1.
//
// Dopo il deploy: --since con il primo giorno di lavoro della release (il
// lastmod e' la data in cui la pagina e' cambiata nel branch, non quella del
// merge). Se non c'e' niente da segnalare esce con 0 e lo dice.
//
// La chiave e' il nome del file <chiave>.txt nella radice, che deve essere
// pubblicato: il motore lo rilegge per verificare che il sito sia nostro.

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const HOST = 'lascuolaamica.it';
const ENDPOINT = 'https://api.indexnow.org/IndexNow';
const DATA_RE = /^\d{4}-\d{2}-\d{2}$/;
const INTERVALLO_MS = 30 * 1000;
const TENTATIVI = 31; // subito, poi ogni 30 s per 15 minuti

function findKey() {
  const file = fs.readdirSync(ROOT).find((f) => /^[0-9a-f]{32}\.txt$/.test(f));
  if (!file) throw new Error('Nessun file <chiave>.txt di IndexNow nella radice.');
  const key = path.basename(file, '.txt');
  const content = fs.readFileSync(path.join(ROOT, file), 'utf8').trim();
  if (content !== key) throw new Error(`${file} deve contenere esattamente la chiave.`);
  return key;
}

// Oggi in Italia, AAAA-MM-GG.
function oggiRoma(adesso = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome' }).format(adesso);
}

// [{ loc, lastmod }] dalla sitemap.
function voci(xml) {
  return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => ({
    loc: (m[1].match(/<loc>([^<]+)<\/loc>/) || [])[1],
    lastmod: (m[1].match(/<lastmod>([^<]+)<\/lastmod>/) || [])[1] || ''
  })).filter((v) => v.loc);
}

// Gli URL da segnalare: tutti con all, altrimenti lastmod >= since.
function daSegnalare(xml, { since, all }) {
  const elenco = voci(xml);
  if (elenco.length === 0) throw new Error('la sitemap non contiene URL.');
  if (all) return elenco.map((v) => v.loc);
  if (!DATA_RE.test(since)) throw new Error(`--since vuole una data AAAA-MM-GG, non «${since}».`);
  return elenco.filter((v) => v.lastmod.slice(0, 10) >= since).map((v) => v.loc);
}

// Gli URL di dopo il cui lastmod differisce da prima (pagine nuove comprese).
function cambiati(prima, dopo) {
  const vecchi = new Map(voci(prima).map((v) => [v.loc, v.lastmod]));
  return voci(dopo).filter((v) => vecchi.get(v.loc) !== v.lastmod).map((v) => v.loc);
}

function sitemapAlCommit(rev) {
  return execFileSync('git', ['show', `${rev}:sitemap.xml`], { cwd: ROOT, encoding: 'utf8' });
}

function opzioni(argv) {
  const i = argv.indexOf('--since');
  const s = argv.indexOf('--sitemap');
  const c = argv.indexOf('--da-commit');
  return {
    dry: argv.includes('--dry'),
    senzaVerifica: argv.includes('--senza-verifica'),
    all: argv.includes('--all'),
    daCommit: c >= 0 ? argv[c + 1] || '' : null,
    since: i >= 0 ? argv[i + 1] || '' : oggiRoma(),
    sitemap: s >= 0 ? argv[s + 1] : path.join(ROOT, 'sitemap.xml')
  };
}

// La APP_VERSION scritta in app-version.js (sorgente del repo).
function versioneLocale() {
  const testo = fs.readFileSync(path.join(ROOT, 'app-version.js'), 'utf8');
  const m = testo.match(/APP_VERSION\s*=\s*['"](\d+\.\d+\.\d+)['"]/);
  if (!m) throw new Error('APP_VERSION non trovata in app-version.js.');
  return m[1];
}

// In produzione app-version.js e' minificato e il nome APP_VERSION sparisce:
// la versione e' la prima stringa X.Y.Z fra virgolette.
function versioneServita(testo) {
  const m = testo.match(/['"`](\d+\.\d+\.\d+)['"`]/);
  return m ? m[1] : null;
}

const pausaVera = (ms) => new Promise((r) => setTimeout(r, ms));

// true quando la produzione serve la versione locale, false allo scadere.
async function attendiDeploy({ fetch, pausa }) {
  const attesa = versioneLocale();
  for (let n = 1; n <= TENTATIVI; n++) {
    let trovata;
    try {
      const res = await fetch(`https://${HOST}/app-version.js?nocache=${Date.now()}`, { cache: 'no-store' });
      trovata = res.status === 200 ? versioneServita(await res.text()) || 'nessuna versione nel file' : `HTTP ${res.status}`;
    } catch (err) {
      trovata = `errore di rete: ${err.message}`;
    }
    if (trovata === attesa) {
      console.log(`[OK] La produzione serve la ${attesa} (tentativo ${n}).`);
      return true;
    }
    console.log(`[..] Tentativo ${n}/${TENTATIVI}: in produzione ${trovata}, attesa ${attesa}.`);
    if (n < TENTATIVI) await pausa(INTERVALLO_MS);
  }
  console.error(`[KO] Dopo 15 minuti la produzione non serve ancora la ${attesa}: il deploy non e' completo. Nessun URL inviato.`);
  return false;
}

function attributo(tag, nome) {
  const m = tag.match(new RegExp(`\\b${nome}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
  return m ? (m[1] ?? m[2] ?? m[3]) : null;
}

// null se l'URL si puo' segnalare, altrimenti il motivo.
async function motivoEsclusione(url, fetch) {
  let res;
  try {
    res = await fetch(url, { redirect: 'follow', cache: 'no-store' });
  } catch (err) {
    return `errore di rete: ${err.message}`;
  }
  if (res.url && res.url !== url) return `reindirizza a ${res.url}`;
  if (res.status !== 200) return `HTTP ${res.status}`;
  const robots = res.headers.get('x-robots-tag') || '';
  if (/noindex/i.test(robots)) return `X-Robots-Tag: ${robots}`;
  const html = await res.text();
  const tags = html.match(/<(?:meta|link)\b[^>]*>/gi) || [];
  // bingbot: Bing rispetta anche il meta rivolto solo a lui.
  const meta = tags.find((t) => /^<meta/i.test(t) && /^(robots|bingbot)$/i.test(attributo(t, 'name') || '') && /noindex/i.test(attributo(t, 'content') || ''));
  if (meta) return `meta ${attributo(meta, 'name')} noindex: ${meta}`;
  const link = tags.find((t) => /^<link/i.test(t) && /(^|\s)canonical(\s|$)/i.test(attributo(t, 'rel') || ''));
  const canonical = link && attributo(link, 'href');
  if (!canonical) return 'canonical assente';
  if (canonical !== url) return `canonical diverso: ${canonical}`;
  return null;
}

// Gli URL validi; stampa gli esclusi con il motivo.
async function verificaUrl(urlList, fetch) {
  const validi = [];
  const esclusi = [];
  for (const url of urlList) {
    const motivo = await motivoEsclusione(url, fetch);
    if (motivo) esclusi.push({ url, motivo });
    else validi.push(url);
  }
  console.log(`[OK] ${validi.length} URL su ${urlList.length} passano le verifiche.`);
  if (esclusi.length) {
    console.error(`[KO] ${esclusi.length} URL esclusi:`);
    esclusi.forEach((e) => console.error(`  ${e.url} (${e.motivo})`));
  }
  return { validi, esclusi };
}

async function main(argv = process.argv.slice(2), dip = {}) {
  const opz = opzioni(argv);
  const deps = { fetch: dip.fetch || globalThis.fetch, pausa: dip.pausa || pausaVera, ...opz };
  if (opz.daCommit !== null) {
    if (!opz.daCommit) throw new Error('--da-commit vuole uno sha.');
    const urlList = cambiati(sitemapAlCommit(opz.daCommit), sitemapAlCommit('HEAD'));
    if (urlList.length === 0) {
      console.log('IndexNow: 0 URL');
      return 0;
    }
    return invia(urlList, `lastmod cambiato da ${opz.daCommit}`, deps, true);
  }
  const urlList = daSegnalare(fs.readFileSync(opz.sitemap, 'utf8'), opz);
  const criterio = opz.all ? 'tutta la sitemap' : `lastmod dal ${opz.since}`;
  if (urlList.length === 0) {
    console.log(`[OK] Niente da segnalare: nessuna pagina con ${criterio}.`);
    return 0;
  }
  return invia(urlList, criterio, deps, false);
}

// perUrl: una riga per URL con lo stato HTTP (la richiesta resta una sola).
async function invia(tutti, criterio, { dry, senzaVerifica, fetch, pausa }, perUrl) {
  const key = findKey();
  let urlList = tutti;
  let esito = 0;
  if (senzaVerifica) {
    console.warn('[!!] --senza-verifica: NON controllo che il deploy sia completo ne\' che gli URL siano indicizzabili. Se la produzione non serve ancora la release, Bing leggera\' pagine vecchie o 404.');
  } else {
    if (!(await attendiDeploy({ fetch, pausa }))) return 1;
    const { validi, esclusi } = await verificaUrl(tutti, fetch);
    urlList = validi;
    if (esclusi.length) esito = 1;
    if (validi.length === 0) {
      console.error('[KO] Nessun URL valido: non invio niente.');
      return 1;
    }
  }
  if (dry) {
    console.log(`[DRY] ${urlList.length} URL (${criterio}), chiave ${key}`);
    urlList.forEach((u) => console.log('  ' + u));
    return esito;
  }

  const body = { host: HOST, key, keyLocation: `https://${HOST}/${key}.txt`, urlList };
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(body)
  });
  // 200 = accettato, 202 = accettato ma chiave ancora da verificare.
  if (res.status !== 200 && res.status !== 202) {
    console.error(`[KO] IndexNow ha risposto ${res.status} ${res.statusText}`);
    console.error(await res.text());
    return 1;
  }
  if (perUrl) urlList.forEach((u) => console.log(`${u} HTTP ${res.status}`));
  console.log(`[OK] IndexNow: ${urlList.length} URL segnalati, ${criterio} (HTTP ${res.status}).`);
  return esito;
}

module.exports = { daSegnalare, cambiati, oggiRoma, voci, opzioni, versioneLocale, versioneServita, motivoEsclusione, ENDPOINT, TENTATIVI, main };

if (require.main === module) {
  main().then((code) => process.exit(code)).catch((err) => {
    console.error('[KO]', err.message);
    process.exit(1);
  });
}
