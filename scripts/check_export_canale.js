#!/usr/bin/env node
// Verifica che nei file pubblicati l'unico canale YouTube sia @lascuolaamica.
//
// Gira in fondo a npm run verify, dopo npm run export, perche' guarda
// export/: la cartella che Cloudflare pubblica.

const fs = require('fs');
const path = require('path');

const EXPORT = path.join(__dirname, '..', 'export');
const CANALE = /youtube\.com\/@([\w-]+(?:\.[\w-]+)*)/gi;

function file(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(function (e) {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? file(p) : [p];
  });
}

if (!fs.existsSync(EXPORT)) {
  console.error('check:export-canale: manca export/, lancia prima npm run export');
  process.exit(1);
}

let nostri = 0;
const altri = [];
file(EXPORT).forEach(function (p) {
  if (path.basename(p).startsWith('._')) return;
  for (const m of fs.readFileSync(p, 'latin1').matchAll(CANALE)) {
    if (m[1].toLowerCase() === 'lascuolaamica') nostri++;
    else altri.push('  ' + path.relative(EXPORT, p) + ': @' + m[1]);
  }
});

if (altri.length || !nostri) {
  console.error('check:export-canale: ' + (altri.length ? 'canale diverso da @lascuolaamica in:' : 'nessun link al canale in export/'));
  altri.forEach(function (r) { console.error(r); });
  process.exit(1);
}
console.log('check:export-canale: ok, solo @lascuolaamica in export/');
