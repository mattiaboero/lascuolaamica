#!/usr/bin/env node
// Controlli sulle domande attive.
//   node scripts/check_domande.js revisione     ogni domanda attiva ha l'impronta del testo verificato
//   node scripts/check_domande.js leggibilita   lunghezza di enunciati e opzioni adatta alla classe

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DIR = path.join(__dirname, '..', 'json');
const VERIFICATE = path.join(__dirname, 'data', 'domande-verificate.json');

const MAX_ENUNCIATO = { 1: 20, 2: 20, 3: 25, 4: 30, 5: 30 };
const MAX_BRANO = 45;
const BRANO = /\b(Leggi|Read)\b[^:]{0,40}:/i;
// Opzioni in serie: sotto SERIE_MIN domande per materia e classe non si giudica.
const SERIE_MIN = 20;
const SERIE_QUOTA = 0.4;

const leggi = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const parole = (s) => String(s || '').trim().split(/\s+/).filter(Boolean).length;

const attive = fs.readdirSync(DIR)
  .filter((n) => n.endsWith('.json') && n !== 'index.json' && n !== 'changelog.json')
  .flatMap((n) => leggi(path.join(DIR, n)).questions)
  .filter((q) => q.active !== false);

function impronta(q) {
  const testo = JSON.stringify([q.class, q.question, q.options, q.answerIndex, q.explanation]);
  return crypto.createHash('sha1').update(testo).digest('hex').slice(0, 12);
}

function sforamenti(q) {
  const fuori = [];
  const maxEnunciato = BRANO.test(q.question) ? MAX_BRANO : MAX_ENUNCIATO[q.class];
  const n = parole(q.question);
  if (n > maxEnunciato) fuori.push(`enunciato di ${n} parole (massimo ${maxEnunciato} in ${q.class}ª)`);
  const maxOpzione = q.class <= 3 ? 8 : 12;
  q.options.forEach((o) => {
    if (parole(o) > maxOpzione) fuori.push(`opzione di ${parole(o)} parole (massimo ${maxOpzione}): «${o}»`);
  });
  // Sotto le 4 parole il confronto non dice niente: «100» contro «5» non e'
  // un indizio.
  const giusta = parole(q.options[q.answerIndex]);
  const altre = q.options.filter((_, i) => i !== q.answerIndex).map(parole);
  const media = altre.reduce((a, b) => a + b, 0) / altre.length;
  if (giusta >= 4 && giusta > 2 * media) {
    fuori.push(`la risposta giusta ha ${giusta} parole, i distrattori in media ${media.toFixed(1)}`);
  }
  return fuori;
}

function fine(messaggio) {
  console.error(`[ERROR] ${messaggio}`);
  process.exit(1);
}

function revisione() {
  const verificate = leggi(VERIFICATE);
  const sospese = attive.filter((q) => verificate[q.id] !== impronta(q)).map((q) => q.id);
  const errori = [];
  if (sospese.length) errori.push(`${sospese.length} domande attive con un testo non verificato: ${sospese.slice(0, 10).join(', ')}`);
  const serie = opzioniInSerie(attive);
  if (serie.length) errori.push(`opzioni in serie, si indovina senza fare il conto:\n  ${serie.join('\n  ')}`);
  if (errori.length) fine(errori.join('\n'));
  console.log(`revisione: ${attive.length} domande attive, tutte verificate.`);
}

// Quattro numeri consecutivi come opzioni, con la giusta quasi sempre sul piu'
// grande o sul piu' piccolo: si indovina senza fare il conto. Una
// domanda sola puo' essere legittima («Quanti lati ha un quadrato?»): conta la
// quota per materia e classe.
function opzioniInSerie(domande) {
  const numero = (s) => {
    const m = String(s).trim().match(/^(\d{1,3}(?:\.\d{3})+|\d+)(?:\s?[^\d\s,.][^\d]*)?$/);
    return m ? Number(m[1].replace(/\./g, '')) : null;
  };
  const gruppi = {};
  for (const q of domande) {
    const n = q.options.map(numero);
    if (n.some((x) => x === null)) continue;
    const s = n.toSorted((a, b) => a - b);
    if (s[1] - s[0] !== 1 || s[2] - s[1] !== 1 || s[3] - s[2] !== 1) continue;
    const g = gruppi[`${q.subject} ${q.class}ª`] = gruppi[`${q.subject} ${q.class}ª`] || { tot: 0, max: 0, min: 0 };
    g.tot += 1;
    if (n[q.answerIndex] === s[3]) g.max += 1;
    if (n[q.answerIndex] === s[0]) g.min += 1;
  }
  const fuori = [];
  for (const [nome, g] of Object.entries(gruppi)) {
    if (g.tot < SERIE_MIN) continue;
    if (g.max / g.tot > SERIE_QUOTA) fuori.push(`${nome}: in ${g.max} domande su ${g.tot} con opzioni consecutive la giusta e' il numero piu' grande`);
    if (g.min / g.tot > SERIE_QUOTA) fuori.push(`${nome}: in ${g.min} domande su ${g.tot} con opzioni consecutive la giusta e' il numero piu' piccolo`);
  }
  return fuori;
}

function leggibilita() {
  const fuori = attive.flatMap((q) => sforamenti(q).map((s) => `[${q.id}] ${s}`));
  if (fuori.length) fine(`domande fuori misura:\n  ${fuori.join('\n  ')}`);
  console.log('leggibilita: nessuna domanda fuori misura.');
}

const comandi = { revisione, leggibilita };
const comando = process.argv[2];
if (!Object.hasOwn(comandi, comando)) fine(`comando sconosciuto: ${comando || '(nessuno)'}. Disponibili: ${Object.keys(comandi).join(', ')}`);
comandi[comando]();
