// Controlli di scripts/lint_content.js: caratteri, punteggiatura, spazi, maiuscole, formati di numeri e orari, nomi di mari, accenti e refusi.
// checkQuestion chiama questa funzione con i campi della domanda e la lista
// errors da riempire; i controlli sono quelli che stavano in checkQuestion,
// identici e nello stesso ordine relativo.

const { COMMON_MISTAKES, TYPOS } = require('./regole');

module.exports = function controlliTesto(subject, classNum, area, question, options, answer, explanation, difficulty, active, errors) {
  // Dal lotto 21: apostrofi e virgolette tipografiche. Il corpus usa le forme
  // dritte (16.986 apostrofi e 2.342 virgolette) e ne aveva 102 curve, entrate
  // da copia-incolla. I caporali «» restano ammessi: sono l'oggetto degli
  // esercizi sul discorso diretto.
  {
    const campi = [question, explanation, answer].concat(options || []).filter((v) => typeof v === 'string');
    const trovato = campi.join(' ').match(/[’‘“”…−–]/);
    if (trovato) {
      errors.push({ level: 'error', field: 'text', msg: `carattere tipografico da normalizzare: "${trovato[0]}" (usare ' " - e i tre punti separati)` });
    }
    // Dal lotto 28: lettere di altri alfabeti finite dentro parole italiane.
    // "cilieги" aveva due caratteri cirillici al posto di "gi" e "iniziň" una
    // enne con caron al posto della o accentata: a schermo si leggono quasi
    // come le lettere giuste, quindi nessuno se ne accorgeva. Il greco e i
    // simboli fonetici del corpus (etimologie, /dʒ/) restano fuori dal set.
    const estranea = campi.join(' ').match(/[\u0400-\u04FF]|[čćďěľĺňřšťůžČĆĎĚĽĹŇŘŠŤŮŽ]/);
    if (estranea) {
      errors.push({ level: 'error', field: 'text', msg: `lettera estranea all'alfabeto italiano: "${estranea[0]}" (probabile carattere sostituito per errore)` });
    }
    // Scrivendo le spiegazioni di storia mi e' finito dentro un soft hyphen
    // (U+00AD) in "Dagli Etruschi": a schermo la parola sembra intera, ma nel
    // testo c'e' un carattere in piu' che spezza le ricerche e la lettura
    // vocale. Nessun altro controllo lo vedeva, perche' non e' ne' una lettera
    // estranea ne' un segno tipografico. Stesso trattamento per gli zero-width
    // e il BOM, che arrivano dallo stesso copia-incolla.
    const invisibile = campi.join(' ').match(/[\u00AD\u200B-\u200D\u2060\uFEFF]/);
    if (invisibile) {
      const nome = { '\u00AD': 'soft hyphen', '\u200B': 'zero-width space', '\u200C': 'zero-width non-joiner', '\u200D': 'zero-width joiner', '\u2060': 'word joiner', '\uFEFF': 'BOM' }[invisibile[0]];
      errors.push({ level: 'error', field: 'text', msg: `carattere invisibile nel testo: ${nome} (U+${invisibile[0].codePointAt(0).toString(16).toUpperCase().padStart(4, '0')})` });
    }
  }

  // Dal lotto 21: punto dentro la citazione e un altro subito fuori ("La
  // risposta corretta è \"Disegno la mia aula vista dall'alto.\"."). Basta
  // quello interno. Il caso con "?" o "!" dentro le virgolette e' invece
  // corretto e resta fuori: li' il punto esterno chiude la frase che contiene
  // la citazione ("Risponde alla domanda 'che cosa?'.").
  if (/\.["'»]\s*\./.test(`${question || ''} ${explanation || ''}`)) {
    errors.push({ level: 'error', field: 'text', msg: 'punteggiatura doppia: il punto e\' ripetuto dentro e fuori la citazione' });
  }

  // Dal lotto 46: parola italiana che finisce per consonante nei problemi e in
  // matematica. In italiano quasi nessuna parola finisce per consonante: le
  // eccezioni sono i prestiti (album, tablet, croissant), le forme tronche
  // regolari (qual, nessun, vuol) e qualche nome proprio, e in queste due
  // materie sono trentuno in tutto, elencate qui sotto. Il resto e' un
  // troncamento del template: "ogni quadern costa" nel lotto 16, "ogni penn"
  // nel 32, "ogni squadr" e "ogni evidenziator" adesso. Il controllo del
  // lotto 30 non poteva vederli, perche' e' statistico e la parola giusta
  // non compare da nessun'altra parte nel corpus.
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

  // Dal lotto 78: la notazione oraria compatta stava nelle opzioni ("2h
  // 25min"), che le regex di GRAMMATICA non vedono. Stessa regola, applicata
  // alle opzioni.
  if (subject !== 'inglese' && Array.isArray(options)) {
    const compatta = options.filter((o) => typeof o === 'string')
      .find((o) => /(?<![a-zà-ùA-ZÀ-Ù0-9])\d{1,2}\s*h\s*\d{2}(?:min)?(?![0-9])/.test(o));
    if (compatta) {
      errors.push({ level: 'error', field: 'options', msg: `notazione oraria compatta nell'opzione "${compatta}": usare "2 ore e 25 minuti"` });
    }
  }

  // Dal lotto 45: la regola del lotto 20 sul plurale di "dio" sta fra le
  // regex di GRAMMATICA, che vedono solo domanda e spiegazione: "Molti dei
  // del mare" era un'opzione e nessuno la guardava.
  if (subject !== 'inglese' && Array.isArray(options)) {
    const senzaAccento = options.filter((o) => typeof o === 'string')
      .find((o) => /\b(?:gli|molti|tanti|questi|quegli|altri|numerosi|vari|degli|agli|dagli|sugli|negli|cogli)\s+dei\b/i.test(o));
    if (senzaAccento) {
      errors.push({ level: 'error', field: 'options', msg: `plurale di "dio" senza accento in un'opzione: "${senzaAccento}"` });
    }
  }

  // Dal lotto 44: punto cardinale in maiuscolo dove indica una direzione e
  // non una regione. Il criterio fissato nel lotto 23 e' quello: "il Nord
  // Italia" e' una regione e vuole la maiuscola, "a nord del ponte" e' una
  // direzione e vuole la minuscola. Nella forma "a <direzione> di X" si
  // tratta sempre di una direzione, e il corpus si divideva quasi a meta'
  // (nove maiuscole contro otto minuscole).
  {
    const tutti = [question, explanation, answer].concat(options || [])
      .filter((v) => typeof v === 'string').join(' | ');
    const trovato = tutti.match(/\ba\s+(?:Nord|Sud|Est|Ovest)\s+(?:di|del|della|dell'|dei|degli|delle)\b/);
    if (trovato) {
      errors.push({ level: 'error', field: 'text', msg: `punto cardinale in maiuscolo dove indica una direzione: "${trovato[0]}"` });
    }
  }

  // Dal lotto 41: spaziatura attorno alla punteggiatura. In italiano non si
  // lascia spazio prima di un segno e se ne lascia uno dopo la virgola. Le
  // opzioni che nominavano un segno lo scrivevano staccato ("Il punto
  // interrogativo ?") mentre la spiegazione della stessa domanda lo metteva
  // fra parentesi, e un gruppo di lettere era scritto "M,R,G,T".
  {
    // I campi si guardano uno per uno e non concatenati: in ita-2-ortografia-007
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

  // Dal lotto 34: la stessa domanda scrive i numeri in due formati, con e
  // senza il punto delle migliaia ("3.206 + 2.784 = 5990"). Meta' l'aveva
  // prodotta il lotto 31, che aveva tolto il punto solo ai numeri presenti
  // fra le opzioni lasciando gli operandi come stavano. Il criterio e' che
  // dentro una domanda il formato sia uno solo: le famiglie che usano il
  // punto ovunque restano come sono.
  {
    const tutti = [question, explanation, answer].concat(options || [])
      .filter((v) => typeof v === 'string').join(' | ');
    if (/\b\d{1,3}\.\d{3}\b/.test(tutti) && /(?<![\d.,:])\d{4,6}(?![\d,]|\.\d)/.test(tutti)) {
      errors.push({ level: 'error', field: 'text', msg: 'numeri scritti in due formati nella stessa domanda (con e senza il punto delle migliaia)' });
    }
  }

  // Dal lotto 31: nome di mare scritto in modo non uniforme. Il corpus usa
  // "Mar" davanti al nome 125 volte contro 30 fra "mar", "mare" e "Mare", e
  // in geo-4-fiumi_laghi_mari_vul-9140 le quattro opzioni erano tutte in
  // minuscolo mentre la domanda accanto usava la maiuscola. "Mare del Nord"
  // resta com'e', perche' quello e' il suo nome italiano.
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
