// Dai server statici dei test (sw_update_smoke, sw_versioni_smoke,
// check_static_grids, build_css_critico): l'URL richiesto -> il file da
// servire, solo se sta dentro ROOT.
//
// `file.startsWith(ROOT)` non bastava: path.join(ROOT, '../files-backup/x')
// comincia con ROOT e passava (avviso CodeQL #4, js/path-injection). Qui si
// confronta il percorso relativo: niente '..' in testa, niente assoluti.
// URL non decodificabili e byte nulli: null (404), non un'eccezione.
//
// Restituisce { file, rel } (rel con le barre «/») oppure null.

const fs = require('fs');
const path = require('path');

function fileServito(root, url) {
  let richiesto;
  try {
    richiesto = decodeURIComponent(String(url).split(/[?#]/)[0]);
  } catch {
    return null;
  }
  if (richiesto.includes('\0')) return null;
  const base = path.resolve(root);
  const file = path.resolve(base, richiesto.replace(/^\/+/, '') || 'index.html');
  const rel = path.relative(base, file);
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) return null;
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return null;
  return { file, rel: rel.split(path.sep).join('/') };
}

// La CSP di _headers per i server locali dei test (qa_pagine, qa_stati,
// inizia_smoke): le violazioni diventano errori in console, che i test
// raccolgono, invece di vedersi solo in produzione. Senza
// upgrade-insecure-requests: i server dei test sono http. Con una cartella
// (/il-fiore/*) la sua CSP, che in _headers sostituisce quella generale.
function cspLocale(root, cartella) {
  const righe = fs.readFileSync(path.join(root, '_headers'), 'utf8').split('\n').map((r) => r.trim());
  const da = cartella ? righe.indexOf(`/${cartella}/*`) : 0;
  if (da < 0) return null;
  const riga = righe.slice(da).find((r) => r.startsWith('Content-Security-Policy:'));
  if (!riga) return null;
  return riga.slice('Content-Security-Policy:'.length).split(';').map((d) => d.trim())
    .filter((d) => d && d !== 'upgrade-insecure-requests').join('; ');
}

module.exports = { fileServito, cspLocale };
