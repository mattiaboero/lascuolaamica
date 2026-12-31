// Controlli di scripts/lint_content.js: spiegazioni che non dicono il risultato, che ammettono altre opzioni o nessuna, che ripetono la risposta o non nominano il confronto.
// checkQuestion chiama questa funzione con i campi della domanda e la lista
// errors da riempire.

module.exports = function controlliSpiegazioni(subject, classNum, area, question, options, answer, explanation, difficulty, active, errors) {
  {
    const testo = (explanation || '').trim();
    const val = String(answer).trim().replace(/[.]$/, '');
    const citato = val.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const vuota = new RegExp(`^(?:La risposta corretta è|The correct answer is)\\s*["'\u201c\u2018]?${citato}["'\u201d\u2019]?\\.?$`, 'i');
    // Le domande disattivate non si mostrano sul sito.
    if (active !== false && vuota.test(testo)) {
      errors.push({ level: 'error', field: 'explanation', msg: 'spiegazione che ripete solo la risposta: dire perché è giusta, non ripetere l\'opzione' });
    }
  }

  if (subject !== 'inglese' && typeof answer === 'string' && /\belemento\b/.test(explanation || '')) {
    const coda = String(explanation).trim().match(/(?:^|\s)è\s+(.+?)\.?$/);
    if (coda && coda[1].trim() === answer.trim() && !/["']/.test(coda[1])) {
      errors.push({ level: 'error', field: 'explanation', msg: `valore citato senza apici nella spiegazione di una sequenza: "${coda[1]}"` });
    }
  }

  if (subject !== 'inglese' && /^Quali\s/.test(question || '')
      && /^L[ae]\s+(?:parte|funzione|parola|stagione|trasformazione)\s+corretta\s+è(?=\s|$)/.test(explanation || '')) {
    errors.push({ level: 'error', field: 'explanation', msg: 'domanda al plurale e spiegazione canonica al singolare' });
  }

  if (subject !== 'inglese') {
    const ammissione = String(explanation || '')
      .match(/nessun[ao]\s+(?:delle\s+)?(?:opzioni|risposte)\b|nessuna\s+ha\s+un\b|la risposta corretta avrebbe\b|non (?:compare|è|c'è) tra le opzioni\b/i);
    if (ammissione) {
      errors.push({ level: 'error', field: 'explanation', msg: `la spiegazione ammette che la domanda non ha risposta ("${ammissione[0]}")` });
    }
  }

  if (subject !== 'inglese' && Array.isArray(options)) {
    const confronto = /(?:più piccolo|più grande|maggiore|minore)\b/i.test(String(question || ''));
    const numeri = options.filter((o) => typeof o === 'string' && /^[\d.,]+\s*\w{0,4}$/.test(o.trim()));
    if (confronto && numeri.length === options.length && numeri.length >= 3) {
      const fuori = numeri.filter((o) => !String(explanation || '').includes(o.trim()));
      if (fuori.length) {
        errors.push({ level: 'error', field: 'explanation', msg: `la spiegazione del confronto non nomina ${fuori.join(', ')}` });
      }
    }
  }
  // la spiegazione ammette che lo sono anche altre opzioni ("'Pane' e 'mela'
  // sono scritte correttamente").
  if (subject !== 'inglese' && typeof answer === 'string' && Array.isArray(options)) {
    if (/scritt[ao]\s+(?:in modo\s+)?corrett/i.test(String(question || ''))) {
      const e = String(explanation || '');
      const altra = options.filter((o) => typeof o === 'string' && o.trim().toLowerCase() !== answer.trim().toLowerCase())
        .find((o) => new RegExp(`${o.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}['’]?\\s*(?:e\\s+['‘]?[a-zà-ù]+['’]?\\s*)?son[oe]\\s+scritt[ei]\\s+corrett`, 'i').test(e));
      if (altra) {
        errors.push({ level: 'error', field: 'options', msg: `la spiegazione dice che anche "${altra}" e' scritta correttamente: la domanda ha piu' di una risposta` });
      }
    }
  }

  if (subject !== 'inglese' && typeof answer === 'string') {
    const d = String(question || '');
    const dati = /[a-zà-ùA-ZÀ-Ù]+\s+\d+[^,]{0,15},\s*[a-zà-ùA-ZÀ-Ù]+\s+\d+/.test(d);
    const confronto = /(?:più|meno|maggiore|minore|probabile|posto|primo|second[oa]|ultim[oa])/i.test(d);
    if (dati && confronto && !String(explanation || '').toLowerCase().includes(answer.trim().toLowerCase())) {
      errors.push({ level: 'error', field: 'explanation', msg: `la spiegazione del confronto non nomina la risposta ("${answer}")` });
    }
  }

  if ((subject === 'problemi' || subject === 'matematica') && typeof answer === 'string'
      && explanation && explanation.includes('=') && !/colonna/i.test(explanation)) {
    const m = answer.trim().match(/^(\d[\d.]*(?:,\d+)?)(?:\s*[a-zA-Zà-ù²³°/]+\.?)?$/);
    if (m) {
      const valore = m[1].replace(/\./g, '');
      const presenti = (explanation.match(/\d[\d.]*(?:,\d+)?/g) || []).map((n) => n.replace(/\./g, ''));
      if (!presenti.includes(valore)) {
        errors.push({ level: 'error', field: 'explanation', msg: `la risposta è ${answer} ma quel numero non compare nella spiegazione` });
      }
    }
  }

  if (subject !== 'inglese' && Array.isArray(options) && explanation) {
    const opzioni = new Set(options.filter((o) => typeof o === 'string').map((o) => o.trim()));
    const disallineato = (explanation.match(/\b\d{1,3}\.\d{3}\b/g) || [])
      .find((n) => opzioni.has(n.replace(/\./g, '')));
    if (disallineato) {
      errors.push({ level: 'error', field: 'explanation', msg: `numero scritto "${disallineato}" nella spiegazione ma "${disallineato.replace(/\./g, '')}" fra le opzioni` });
    }
  }

  if (subject !== 'inglese' && explanation && /^\d{2,}$/.test(String(answer || '').trim())
      && !explanation.includes(String(answer).trim())) {
    errors.push({ level: 'error', field: 'explanation', msg: `la spiegazione non dice mai il risultato (${answer})` });
  }

  if (subject !== 'inglese' && /\bNON\b/.test(question || '')
      && /\b(?:Tutte|Tutti)\b[^.]{0,70}\b(?:appartengono|sono|hanno|derivano|contengono|indicano)\b/.test(explanation || '')) {
    errors.push({ level: 'error', field: 'explanation', msg: 'domanda che chiede quale opzione NON rientra, ma la spiegazione dice che ci rientrano tutte: nessuna risposta è giusta' });
  }

  if (subject !== 'inglese' && Array.isArray(options) && explanation) {
    const senzaSegni = (s) => String(s).toLowerCase().replace(/[^a-zà-ù ]+/g, ' ').replace(/\s+/g, ' ').trim();
    const distrattori = options.filter((o) => o !== answer).map(senzaSegni);
    for (const m of explanation.matchAll(/\((?:o|oppure)\s+([^)]{2,40})\)/gi)) {
      if (distrattori.includes(senzaSegni(m[1]))) {
        errors.push({ level: 'error', field: 'explanation', msg: `la spiegazione ammette come valido anche il distrattore "${m[1]}"` });
      }
    }
  }
};
