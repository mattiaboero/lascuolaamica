#!/usr/bin/env node
// Controlla gli episodi di /finto-social (js/finto-social/<percorso>.json): percorre ogni
// strada possibile, scena per scena e scelta per scelta, e verifica che arrivi
// al riepilogo. Il formato e' quello letto da js/finto-social.js.
'use strict';

const fs = require('fs');
const path = require('path');

const RADICE = path.join(__dirname, '..');
const PERCORSI = ['bambini', 'ragazzi', 'genitori', 'nonni'];
const TIPI = ['feed', 'chat', 'avvisi', 'profilo', 'pagina', 'voce', 'tempo', 'impostazioni', 'fine'];
// I casi raccolti nel piano: ognuno deve stare in un episodio o in una scheda.
const CASI = [['A', 8], ['B', 9], ['C', 9], ['D', 7], ['E', 16], ['F', 6]]
  .flatMap(([lettera, n]) => Array.from({ length: n }, (_, i) => `${lettera}${i + 1}`));
const VIETATI = [
  [/https?:|www\.|\b[\w-]+\.(it|com|net|org|eu|io)\b/i, 'indirizzo che potrebbe esistere (usare .esempio)'],
  [/\b(instagram|facebook|tiktok|whatsapp|telegram|snapchat|youtube|roblox|fortnite|minecraft|amazon|paypal|postepay|netflix|google|discord)\b/i, 'marchio vero'],
  [/ {2,}|\s[,.;:!?](\s|$)/, 'spazio di troppo'],
  [/\be'(?=\s|$)|\b(perche|piu|puo|cosi|gia)'/i, 'accento scritto con l\'apostrofo']
];

// Episodi in cui chi sbaglia ci rimette solo del suo.
const SOLO_PROPRI = ['mille-monete', 'scarpe-a-meta-prezzo', 'casa-al-mare', 'chiamata-della-banca'];

const elenco = (v) => (v === undefined || v === null ? [] : Array.isArray(v) ? v : [v]);
const vale = (se, segni) => elenco(se).every((c) => (c.startsWith('!') ? !segni.has(c.slice(1)) : segni.has(c)));

// Tutti i pezzi di una scena che possono portare un segnale.
function pezzi(scena, ep, dati) {
  const trovati = [];
  const aggiungi = (p) => trovati.push(p);
  elenco(scena.storie).forEach(aggiungi);
  elenco(scena.post).forEach((p) => { aggiungi(p); elenco(p.commenti).forEach((c) => aggiungi({ ...c, se: p.se })); });
  elenco(scena.messaggi).forEach(aggiungi);
  elenco(scena.avvisi).forEach(aggiungi);
  if (scena.tipo === 'pagina') elenco(scena.righe).forEach(aggiungi);
  const chi = scena.tipo === 'profilo' ? [scena.chi] : [];
  chi.forEach((c) => elenco(((ep.persone || {})[c] || dati.persone[c] || {}).righe).forEach(aggiungi));
  return trovati;
}

function mosse(scena, segni) {
  if (scena.tipo === 'fine') return [];
  let partenze = [segni];
  if (scena.tipo === 'impostazioni') {
    // ogni combinazione di risposte
    for (const voce of scena.voci) {
      const tutte = voce.opzioni.flatMap((o) => elenco(o.metti));
      partenze = partenze.flatMap((s) => voce.opzioni.map((o) => new Set([...[...s].filter((x) => !tutte.includes(x)), ...elenco(o.metti)])));
    }
  }
  return partenze.flatMap((s) => {
    const aperte = elenco(scena.scelte).filter((x) => vale(x.se, s));
    const lista = aperte.length ? aperte : [{ vai: scena.vai }];
    return lista.map((x) => {
      const dopo = new Set([...s, ...elenco(x.metti)]);
      elenco(x.togli).forEach((t) => dopo.delete(t));
      const vai = typeof x.vai === 'string' ? x.vai : (elenco(x.vai).find((v) => vale(v.se, dopo)) || {}).vai;
      return { vai, segni: dopo };
    });
  });
}

function controllaEpisodio(ep, dati, errore) {
  const usati = new Set();
  const incontrati = new Set();
  const viste = new Set();
  const messi = new Set();
  const letti = new Set();
  const persone = { ...dati.persone, ...ep.persone, tu: {} };
  let onesti = 0;
  let effetti = 0;

  for (const [id, s] of Object.entries(ep.scene)) {
    if (!TIPI.includes(s.tipo)) errore(`${id}: tipo «${s.tipo}» sconosciuto`);
    if (!s.titolo) errore(`${id}: manca il titolo`);
    const chiavi = [...pezzi(s, ep, dati), ...elenco(s.scelte), ...elenco(s.righe), ...elenco(s.vai).filter((v) => typeof v === 'object')];
    chiavi.forEach((p) => elenco(p.se).forEach((c) => letti.add(c.replace('!', ''))));
    [...elenco(s.scelte), ...elenco(s.voci).flatMap((v) => v.opzioni)].forEach((x) => elenco(x.metti).forEach((m) => messi.add(m)));
    elenco(s.scelte).forEach((x) => {
      if (x.su !== undefined && !(s.post || [])[x.su]) errore(`${id}: la scelta «${x.testo}» indica un post che non c'e'`);
      if ([x.bene, x.neutra].some((v) => v !== undefined && v !== true) || (x.bene && x.neutra)) errore(`${id}: «bene» e «neutra» valgono solo true, uno alla volta («${x.testo}»)`);
      if (x.effetto !== undefined && (typeof x.effetto !== 'string' || !x.effetto.trim())) errore(`${id}: «effetto» vuoto («${x.testo}»)`);
      if (x.effetto) effetti++;
    });
    pezzi(s, ep, dati).forEach((p) => {
      elenco(p.segnale).forEach((n) => { usati.add(n); if (!ep.segnali[n]) errore(`${id}: segnale «${n}» senza spiegazione`); });
      if (p.onesto) onesti++;
      if (p.onesto && p.segnale) errore(`${id}: «${p.testo}» e' insieme onesto e segnale`);
    });
    [s.con, s.chi, ...[...pezzi(s, ep, dati), ...elenco(s.righe)].map((p) => p.di)].filter(Boolean).forEach((c) => { if (!persone[c]) errore(`${id}: la persona «${c}» non esiste`); });
  }

  // Tutti gli stati raggiungibili (scena + scelte fatte), poi quelli che arrivano a una fine.
  const stati = new Map();
  const chiave = (vai, segni) => `${vai}|${[...segni].sort().join(',')}`;
  const coda = [ep.inizio, ...elenco(ep.altro).map((a) => a.inizio)].map((vai) => ({ vai, segni: new Set() }));
  coda.forEach((s) => stati.set(chiave(s.vai, s.segni), { ...s, poi: [] }));
  while (coda.length) {
    const s = coda.pop();
    const scena = ep.scene[s.vai];
    if (!scena) { errore(`una scelta porta a «${s.vai}», che non esiste`); continue; }
    viste.add(s.vai);
    pezzi(scena, ep, dati).filter((p) => vale(p.se, s.segni)).forEach((p) => elenco(p.segnale).forEach((n) => incontrati.add(n)));
    for (const m of mosse(scena, s.segni)) {
      const k = chiave(m.vai, m.segni);
      stati.get(chiave(s.vai, s.segni)).poi.push(k);
      if (!stati.has(k)) { stati.set(k, { ...m, poi: [] }); coda.push(m); }
    }
  }
  const buoni = new Set([...stati].filter(([, s]) => (ep.scene[s.vai] || {}).tipo === 'fine').map(([k]) => k));
  for (let cambia = true; cambia;) {
    cambia = false;
    for (const [k, s] of stati) if (!buoni.has(k) && s.poi.some((p) => buoni.has(p))) { buoni.add(k); cambia = true; }
  }
  for (const [k] of stati) if (!buoni.has(k)) errore(`da qui non si arriva alla fine: ${k}`);

  Object.keys(ep.scene).filter((id) => !viste.has(id)).forEach((id) => errore(`scena mai raggiunta: ${id}`));
  Object.keys(ep.segnali).forEach((n) => {
    if (!usati.has(n)) errore(`segnale mai usato: ${n}`);
    else if (!incontrati.has(n)) errore(`segnale mai visibile: ${n}`);
    ['titolo', 'spiega', 'fai'].forEach((c) => { if (!ep.segnali[n][c]) errore(`segnale ${n}: manca «${c}»`); });
  });
  letti.forEach((m) => { if (!messi.has(m)) errore(`condizione «${m}» che nessuna scelta attiva`); });
  messi.forEach((m) => { if (!letti.has(m)) errore(`«${m}» viene attivato ma non cambia niente`); });
  if (!onesti) errore('nessun contenuto onesto');
  // Lo scopo del gioco: far vedere anche che cosa cambia per gli altri.
  if (!effetti && !SOLO_PROPRI.includes(ep.id)) errore('nessuna scelta dice che effetto ha su un\'altra persona');
  return stati.size;
}

// Testi, immagini e testi alternativi, ovunque siano.
function visita(nodo, dove, errore, immagini) {
  if (Array.isArray(nodo)) { nodo.forEach((n) => visita(n, dove, errore, immagini)); return; }
  if (!nodo || typeof nodo !== 'object') return;
  if (nodo.img) { immagini.add(nodo.img); if (!nodo.alt) errore(`${dove}: immagine «${nodo.img}» senza testo alternativo`); }
  if (nodo.copertina) immagini.add(nodo.copertina);
  // «foto» e' anche il nome di una scena: contano solo i nomi di file
  elenco(nodo.foto).filter((f) => typeof f === 'string').forEach((f) => immagini.add(f));
  if (nodo.volto) immagini.add(`volti/${nodo.volto}`);
  for (const [k, v] of Object.entries(nodo)) {
    const testi = elenco(v).filter((x) => typeof x === 'string');
    for (const t of testi) for (const [re, perche] of VIETATI) if (re.test(t)) errore(`${dove}: ${perche}: «${t}»`);
    visita(v, `${dove}/${k}`, errore, immagini);
  }
}

function main() {
  const errori = [];
  const coperti = new Set();
  const immagini = new Set(PERCORSI.map((p) => `porta-${p}`));
  const mini = new Set(); // copertine e foto dei profili: la versione da 200 px
  const ids = new Set();
  let episodi = 0;
  let stati = 0;
  for (const nome of PERCORSI) {
    const dati = JSON.parse(fs.readFileSync(path.join(RADICE, 'js', 'finto-social', `${nome}.json`), 'utf8'));
    visita(dati, nome, (m) => errori.push(m), immagini);
    dati.figure.forEach((f) => immagini.add(`volti/${f}`));
    if (dati.figure.length !== dati.figureAlt.length) errori.push(`${nome}: figure e figureAlt di lunghezza diversa`);
    elenco(dati.schede).forEach((s) => coperti.add(s.caso));
    [dati, ...dati.episodi].forEach((x) => Object.values(x.persone || {}).forEach((p) => elenco(p.foto).forEach((f) => mini.add(f))));
    dati.episodi.forEach((e) => { mini.add(e.copertina); Object.values(e.scene).flatMap((s) => [...pezzi(s, e, dati)]).forEach((p) => { if (p.img) mini.add(p.img); }); });
    for (const ep of dati.episodi) {
      const errore = (m) => errori.push(`${nome}/${ep.id}: ${m}`);
      episodi++;
      if (ids.has(ep.id)) errore('id ripetuto');
      ids.add(ep.id);
      ['titolo', 'ruolo', 'minuti', 'copertina', 'intro', 'inizio', 'parlane'].forEach((c) => { if (!ep[c]) errore(`manca «${c}»`); });
      ep.casi.forEach((c) => { if (!CASI.includes(c)) errore(`caso «${c}» sconosciuto`); coperti.add(c); });
      stati += controllaEpisodio(ep, dati, errore);
    }
  }
  CASI.filter((c) => !coperti.has(c)).forEach((c) => errori.push(`caso ${c} non coperto`));
  for (const f of immagini) {
    const file = f.startsWith('volti/') ? [`${f}.webp`] : [`${f}.webp`, `${f}.avif`];
    file.forEach((x) => { if (!fs.existsSync(path.join(RADICE, 'assets', 'finto-social', x))) errori.push(`manca assets/finto-social/${x}`); });
  }
  mini.forEach((f) => { if (!fs.existsSync(path.join(RADICE, 'assets', 'finto-social', 'mini', `${f}.webp`))) errori.push(`manca assets/finto-social/mini/${f}.webp`); });
  if (errori.length) {
    console.error(`check_finto_social: ${errori.length} problemi\n- ${errori.join('\n- ')}`);
    process.exit(1);
  }
  console.log(`check_finto_social: ${episodi} episodi, ${CASI.length} casi coperti, ${stati} situazioni percorse, ${immagini.size} immagini presenti.`);
}

main();
