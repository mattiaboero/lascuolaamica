#!/usr/bin/env node
// I wrapper storageGet/storageSet attorno a localStorage sono copiati in quattro
// moduli. Non sono stati unificati di proposito: shared.js viene caricato per
// ultimo su tutte e 23 le pagine, quindi non puo' esporre gli helper agli altri
// tre in tempo per il loro init, e un modulo condiviso richiederebbe un nuovo
// <script> in ogni pagina per ~30 righe di codice stabile.
//
// Le copie pero' erano gia' divergenti: js/breakout.js aveva perso le chiamate
// a debugWarn, quindi un localStorage che lancia (Safari in navigazione
// privata, quota piena) falliva li' senza lasciare traccia nemmeno in debug.
// Questo controllo impedisce che tornino a divergere in silenzio.

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const FILES = ['js/shared/archivio.js', 'subject-quiz-core.js', 'js/rewards.js', 'js/breakout.js', 'js/bosco.js'];
const HELPERS = ['storageGet', 'storageSet'];

// Il corpo si confronta senza il rientro: in js/shared/archivio.js gli
// helper stanno dentro SA.shArchivio, due spazi piu' in la' delle copie.
function extract(source, name) {
  const m = source.match(new RegExp(`^( +)function ${name}\\(`, 'm'));
  if (!m) return null;
  const rientro = m[1];
  const end = source.indexOf(`\n${rientro}}\n`, m.index);
  if (end === -1) return null;
  return source.slice(m.index, end + rientro.length + 3)
    .split('\n').map((l) => (l.startsWith(rientro) ? l.slice(rientro.length) : l)).join('\n');
}

function main() {
  const sources = new Map(FILES.map((f) => [f, fs.readFileSync(path.join(ROOT, f), 'utf8')]));
  let failed = false;

  for (const name of HELPERS) {
    const blocks = new Map();
    for (const [file, source] of sources) {
      const body = extract(source, name);
      if (!body) {
        console.error(`[ERROR] ${file}: ${name} non trovata`);
        failed = true;
        continue;
      }
      blocks.set(file, body);
    }
    const reference = blocks.get(FILES[0]);
    for (const [file, body] of blocks) {
      if (body !== reference) {
        console.error(`[ERROR] ${file}: ${name} diverge dalla copia in ${FILES[0]}`);
        console.error(`--- ${FILES[0]}\n${reference}--- ${file}\n${body}`);
        failed = true;
      }
    }
  }

  if (failed) {
    console.error('Le copie degli helper di storage devono restare identiche.');
    process.exit(1);
  }
  console.log(`storage helpers: ${HELPERS.join(', ')} identici in ${FILES.length} moduli.`);
}

main();
