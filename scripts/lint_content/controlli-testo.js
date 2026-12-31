// Controlli di scripts/lint_content.js: caratteri, punteggiatura, spazi, maiuscole, formati di numeri e orari, nomi di mari, accenti e refusi.
// checkQuestion chiama questa funzione con i campi della domanda e la lista
// errors da riempire.

const { COMMON_MISTAKES, TYPOS } = require('./regole');

module.exports = function controlliTesto(subject, classNum, area, question, options, answer, explanation, difficulty, active, errors) {
  {
    const campi = [question, explanation, answer].concat(options || []).filter((v) => typeof v === 'string');
    const trovato = campi.join(' ').match(/[’‘“”…−–]/);
    if (trovato) {
      errors.push({ level: 'error', field: 'text', msg: `carattere tipografico da normalizzare: "${trovato[0]}" (usare ' " - e i tre punti separati)` });
    }
    const estranea = campi.join(' ').match(/[\u0400-\u04FF]|[čćďěľĺňřšťůžČĆĎĚĽĹŇŘŠŤŮŽ]/);
    if (estranea) {
      errors.push({ level: 'error', field: 'text', msg: `lettera estranea all'alfabeto italiano: "${estranea[0]}" (probabile carattere sostituito per errore)` });
    }
    // Soft hyphen (U+00AD), zero-width e BOM: a schermo non si vedono, ma
    // spezzano le ricerche e la lettura vocale.
    const invisibile = campi.join(' ').match(/[\u00AD\u200B-\u200D\u2060\uFEFF]/);
    if (invisibile) {
      const nome = { '\u00AD': 'soft hyphen', '\u200B': 'zero-width space', '\u200C': 'zero-width non-joiner', '\u200D': 'zero-width joiner', '\u2060': 'word joiner', '\uFEFF': 'BOM' }[invisibile[0]];
      errors.push({ level: 'error', field: 'text', msg: `carattere invisibile nel testo: ${nome} (U+${invisibile[0].codePointAt(0).toString(16).toUpperCase().padStart(4, '0')})` });
    }
  }

  if (/\.["'»]\s*\./.test(`${question || ''} ${explanation || ''}`)) {
    errors.push({ level: 'error', field: 'text', msg: 'punteggiatura doppia: il punto e\' ripetuto dentro e fuori la citazione' });
  }

  if (subject === 'problemi' || subject === 'matematica') {
    const PRESTITI = new Set(['album', 'alcun', 'ananas', 'autobus', 'basket', 'bonbon', 'brioches',
      'budget', 'camion', 'chances', 'ciascun', 'container', 'croissant', 'dessert', 'donuts',
      'download', 'film', 'jolly', 'krapfen', 'muffin', 'nessun', 'pullman', 'qual', 'quel',
      'sport', 'stop', 'tablet', 'vuol', 'wafer', 'weekend', 'yogurt']);
    const tutti = [question, explanation, answer].concat(options || [])
      .filter((v) => typeof v === 'string').join(' ');
    const tronca = (tutti.match(/(?<![a-zà-ùA-ZÀ-Ù'’])[a-zà-ù]{4,}(?=[\s.,;:!?)"]|$)/g) || [])
      .find((w) => !'aeiouàèéìòù'.includes(w[w.length - 1]) && !PRESTITI.has(w));
    if (tronca) {
      errors.push({ level: 'error', field: 'text', msg: `parola troncata o prestito non previsto: "${tronca}" (se e' una parola vera, aggiungila all'elenco in lint_content.js)` });
    }
  }

  if (subject !== 'inglese' && Array.isArray(options)) {
    const compatta = options.filter((o) => typeof o === 'string')
      .find((o) => /(?<![a-zà-ùA-ZÀ-Ù0-9])\d{1,2}\s*h\s*\d{2}(?:min)?(?![0-9])/.test(o));
    if (compatta) {
      errors.push({ level: 'error', field: 'options', msg: `notazione oraria compatta nell'opzione "${compatta}": usare "2 ore e 25 minuti"` });
    }
  }

  if (subject !== 'inglese' && Array.isArray(options)) {
    const senzaAccento = options.filter((o) => typeof o === 'string')
      .find((o) => /\b(?:gli|molti|tanti|questi|quegli|altri|numerosi|vari|degli|agli|dagli|sugli|negli|cogli)\s+dei\b/i.test(o));
    if (senzaAccento) {
      errors.push({ level: 'error', field: 'options', msg: `plurale di "dio" senza accento in un'opzione: "${senzaAccento}"` });
    }
  }

  {
    const tutti = [question, explanation, answer].concat(options || [])
      .filter((v) => typeof v === 'string').join(' | ');
    const trovato = tutti.match(/\ba\s+(?:Nord|Sud|Est|Ovest)\s+(?:di|del|della|dell'|dei|degli|delle)\b/);
    if (trovato) {
      errors.push({ level: 'error', field: 'text', msg: `punto cardinale in maiuscolo dove indica una direzione: "${trovato[0]}"` });
    }
  }

  {
    // I campi si guardano uno per uno e non concatenati: se
    // le opzioni sono i segni di punteggiatura da soli ("?", "!", ","), e
    // unendoli con un separatore si creerebbe uno spazio prima del segno che
    // nel testo non c'e'.
    const campiTesto = [question, explanation, answer].concat(options || [])
      .filter((v) => typeof v === 'string' && v.trim().length > 2);
    for (const t of campiTesto) {
      const spazio = t.match(/\S\s+[,;:!?](?!\))/);
      if (spazio) {
        errors.push({ level: 'error', field: 'text', msg: `spazio prima della punteggiatura in "${spazio[0].trim()}"` });
        break;
      }
    }
    for (const t of campiTesto) {
      const virgola = t.match(/[a-zA-ZÀ-Ùà-ù],(?=[a-zA-ZÀ-Ùà-ù])/);
      if (virgola) {
        errors.push({ level: 'error', field: 'text', msg: `manca lo spazio dopo la virgola in "${virgola[0]}"` });
        break;
      }
    }
  }

  {
    const tutti = [question, explanation, answer].concat(options || [])
      .filter((v) => typeof v === 'string').join(' | ');
    if (/\b\d{1,3}\.\d{3}\b/.test(tutti) && /(?<![\d.,:])\d{4,6}(?![\d,]|\.\d)/.test(tutti)) {
      errors.push({ level: 'error', field: 'text', msg: 'numeri scritti in due formati nella stessa domanda (con e senza il punto delle migliaia)' });
    }
  }

  if (subject !== 'inglese') {
    const tutti = [question, explanation, answer].concat(options || []).filter((v) => typeof v === 'string');
    const trovato = tutti.join(' | ').match(/\b(?:[Mm]are|mar)\s+(?:Mediterraneo|Adriatico|Tirreno|Ionio|Ligure|Rosso|Nero|Baltico|Caspio|Morto)\b/);
    if (trovato) {
      errors.push({ level: 'error', field: 'text', msg: `nome di mare non uniforme: "${trovato[0]}" (il corpus usa "Mar ...")` });
    }
    const nord = tutti.join(' | ').match(/\bMar\s+del\s+Nord\b/);
    if (nord) {
      errors.push({ level: 'error', field: 'text', msg: 'il nome italiano è "Mare del Nord", non "Mar del Nord"' });
    }
  }

  // Italian linguistic checks (only for IT subjects)
  const isItalian = subject !== 'inglese';
  if (isItalian && question) {
    const text = question + ' ' + (explanation || '');

    // Apply every linguistic rule group (accents, apostrophes, spacing, quotes).
    for (const group of Object.values(COMMON_MISTAKES)) {
      group.forEach(rule => {
        if (rule.check && !rule.check(text)) return;
        rule.pattern.lastIndex = 0; // global regexes keep lastIndex between .test() calls
        if (rule.pattern.test(text)) {
          errors.push({ level: 'warn', field: 'text', msg: rule.message });
        }
      });
    }

    // Check for typos in options/explanation
    if (explanation) {
      TYPOS.forEach(typo => {
        if (new RegExp(`\\b${typo}\\b`, 'i').test(explanation)) {
          errors.push({ level: 'warn', field: 'explanation', msg: `possible typo: "${typo}"` });
        }
      });
    }
  }
};
