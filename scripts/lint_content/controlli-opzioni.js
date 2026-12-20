// Controlli di scripts/lint_content.js: opzioni doppie o equivalenti, parallele, fuori tema, in inglese, con note, glosse o rimandi per posizione.
// checkQuestion chiama questa funzione con i campi della domanda e la lista
// errors da riempire; i controlli sono quelli che stavano in checkQuestion,
// identici e nello stesso ordine relativo.

module.exports = function controlliOpzioni(subject, classNum, area, question, options, answer, explanation, difficulty, active, errors) {
  // Dal lotto 105: gli stessi nomi non standard del complemento di tempo, ma
  // dentro le opzioni, dove le regex di GRAMMATICA non arrivano.
  (options || []).forEach((o) => {
    if (typeof o === 'string' && /complemento di (?:tempo indeterminato|durata)/i.test(o)) {
      errors.push({ level: 'error', field: 'options', msg: `terminologia — "${o}": il complemento di tempo si dice "continuato"` });
    }
  });

  // Dal lotto 104: domanda di ortografia che chiede quale parola contenga un
  // gruppo di lettere, con piu' di un'opzione che lo contiene ("Quale parola
  // contiene il gruppo 'gli'?" fra aglio, alio, alioh e agli). Restano fuori
  // le consegne che aggiungono un criterio ("scritto in modo corretto", "con
  // suono /ʃ/"), dove le altre occorrenze non rendono la risposta ambigua.
  {
    const d = (question || '').trim();
    const m = /(?:contiene|ha)\s+(?:il gruppo\s+|la doppia\s+|la lettera\s+)?'([a-zà-ù]{1,4})'/i.exec(d);
    const qualificata = /corrett[oa]|suono|\/[^/]{1,6}\//i.test(d);
    if (m && !qualificata) {
      // Con "la doppia 'l'" il criterio e' la lettera raddoppiata, non la lettera.
      const g = /doppia/i.test(d) ? m[1].toLowerCase().repeat(2) : m[1].toLowerCase();
      const con = (options || []).filter((o) => typeof o === 'string' && o.toLowerCase().includes(g));
      if (con.length > 1) {
        errors.push({ level: 'error', field: 'options', msg: `ortografia — piu' di un'opzione contiene "${g}" (${con.join(', ')}): la risposta non e' unica` });
      }
    }
  }

  // Dal lotto 101: opzioni parallele che iniziano tutte con la stessa parola
  // ma una sola in minuscola ("Di altri animali | di piante | Di rocce").
  {
    const opts = (options || []).filter((o) => typeof o === 'string' && o.trim());
    if (opts.length >= 3) {
      const prime = opts.map((o) => o.trim().split(/\s+/)[0].toLowerCase().replace(/'$/, ''));
      const iniziali = new Set(opts.map((o) => o.trim()[0]));
      if (new Set(prime).size === 1 && iniziali.size > 1) {
        errors.push({ level: 'error', field: 'options', msg: 'opzioni parallele con la maiuscola incoerente (iniziano tutte con la stessa parola)' });
      }
    }
  }

  // Dal lotto 100: domanda che chiede una stagione con un distrattore che
  // stagione non e' (un momento del giorno o un mese): l'errore di categoria
  // rende il distrattore inutile. Serve guardare le opzioni.
  {
    const STAGIONI = ['primavera', 'estate', 'autunno', 'inverno'];
    const NON_STAGIONI = ['mattina', 'sera', 'notte', 'pomeriggio', 'alba', 'tramonto', 'mezzogiorno',
      'gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto',
      'settembre', 'ottobre', 'novembre', 'dicembre',
      'neve', 'vento', 'pioggia', 'nebbia', 'sole', 'caldo', 'freddo'];
    const opts = (options || []).filter((o) => typeof o === 'string').map((o) => o.trim().toLowerCase());
    const stag = opts.filter((o) => STAGIONI.includes(o)).length;
    if (/stagione/i.test(question || '') && stag >= 2) {
      opts.filter((o) => NON_STAGIONI.includes(o)).forEach((o) => {
        errors.push({ level: 'error', field: 'options', msg: `contenuto — "${o}" non e' una stagione, in una domanda che chiede una stagione` });
      });
    }
  }

  // Dal lotto 99: opzione lasciata in inglese in una domanda di un'altra
  // materia ("Punic wars" fra Maratona, Azio e Troia). Le regex di GRAMMATICA
  // le opzioni non le vedono.
  if (subject !== 'inglese') {
    (options || []).forEach((o) => {
      if (typeof o !== 'string') return;
      if (/(?<![a-zà-ùA-ZÀ-Ù'])(?:the|and|of|wars|war|kings|king|queen|city|with)(?![a-zà-ùA-ZÀ-Ù'])/i.test(o)) {
        errors.push({ level: 'error', field: 'options', msg: `lingua — opzione in inglese ("${o}") in una domanda di ${subject}` });
      }
    });
  }

  // Dal lotto 49: opzione che porta fra parentesi la stessa parola con cui la
  // domanda definisce quello che cerca ("Quale dei seguenti pronomi è
  // relativo?" con l'opzione "che (relativo)"). La parentesi e' una glossa
  // di servizio rimasta nel testo, e indica la risposta senza che serva
  // sapere niente.
  if (subject !== 'inglese' && Array.isArray(options)) {
    const dom = String(question || '').toLowerCase();
    const spia = options.filter((o) => typeof o === 'string')
      .find((o) => (o.match(/\(([^)]{3,25})\)/g) || []).some((par) => {
        const dentro = par.slice(1, -1).toLowerCase().trim();
        return dentro.split(/\s+/).length <= 2 && dom.includes(dentro.slice(0, 6));
      }));
    if (spia) {
      errors.push({ level: 'error', field: 'options', msg: `glossa fra parentesi che ripete la parola chiave della domanda: "${spia}"` });
    }
  }

  // Dal lotto 66: opzione con l'esempio d'uso incollato dentro, nella forma
  // "molto bello: 'molto'". La risposta e' la parola fra apici, il resto e'
  // una nota di redazione finita fra le opzioni.
  if (subject !== 'inglese' && Array.isArray(options)) {
    const nota = options.filter((o) => typeof o === 'string')
      .find((o) => /:\s*['‘“].+['’”]\s*$/.test(o));
    if (nota) {
      errors.push({ level: 'error', field: 'options', msg: `opzione con una nota d'uso incollata dentro: "${nota}"` });
    }
  }

  // Dal lotto 94: opzione che elenca piu' voci e ne ripete una ("Liguria,
  // Emilia-Romagna, Marche, Umbria, Lazio, Liguria"): l'elenco sembra lungo
  // sei ma di regioni ne nomina cinque.
  if (subject !== 'inglese' && Array.isArray(options)) {
    for (const o of options) {
      if (typeof o !== 'string' || (o.match(/,/g) || []).length < 2) continue;
      const pezzi = o.split(',').map((x) => x.trim().toLowerCase()).filter(Boolean);
      const ripetuto = pezzi.find((x, i) => pezzi.indexOf(x) !== i);
      if (ripetuto) {
        errors.push({ level: 'error', field: 'options', msg: `l'opzione "${o}" ripete "${ripetuto}" nell'elenco` });
      }
    }
  }

  // Dal lotto 84: due opzioni che dicono la stessa cosa, una col
  // quantificatore e una senza ("Diversi" e "Tutti diversi" fra i lati di un
  // triangolo): il secondo distrattore non aggiunge niente.
  if (subject !== 'inglese' && Array.isArray(options)) {
    const nude = options.filter((o) => typeof o === 'string')
      .map((o) => o.trim().toLowerCase().replace(/^(?:tutti|tutte|tutto|tutta)\s+/, ''));
    for (let i = 0; i < nude.length; i += 1) {
      for (let j = i + 1; j < nude.length; j += 1) {
        if (nude[i] && nude[i] === nude[j]) {
          errors.push({ level: 'error', field: 'options', msg: `due opzioni dicono la stessa cosa: "${options[i]}" e "${options[j]}"` });
        }
      }
    }
  }

  // Dal lotto 81: domanda sul diminutivo con due opzioni diminutive
  // ("librino" e "libretto"): la domanda ha due risposte giuste. Stesso
  // controllo per l'accrescitivo.
  if (subject !== 'inglese' && Array.isArray(options)) {
    const d = String(question || '');
    const CATEGORIE = [
      { nome: 'diminutivo', chiede: /diminutivo/i, coda: /(?:in|ett|ell|icin|olin)[oaie]$/i },
      { nome: 'accrescitivo', chiede: /accrescitivo/i, coda: /on[aei]$/i },
    ];
    for (const cat of CATEGORIE) {
      if (!cat.chiede.test(d)) continue;
      const trovate = options.filter((o) => typeof o === 'string' && cat.coda.test(o.trim()));
      if (trovate.length > 1) {
        errors.push({ level: 'error', field: 'options', msg: `la domanda chiede un ${cat.nome} e fra le opzioni ce ne sono ${trovate.length}: ${trovate.join(', ')}` });
      }
    }
  }

  // Dal lotto 80: due opzioni che sono la stessa frazione scritta in modo
  // diverso. In mat-5-logica_e_dati-004 una delle due era la risposta
  // ("1/10" e "4/40"), quindi la domanda aveva due risposte giuste; nelle
  // altre due sprecavano un distrattore.
  if (subject !== 'inglese' && Array.isArray(options)) {
    const valori = new Map();
    for (const o of options) {
      if (typeof o !== 'string') continue;
      const m = o.trim().match(/^(\d+)\s*\/\s*(\d+)$/);
      if (!m || Number(m[2]) === 0) continue;
      const v = Number(m[1]) / Number(m[2]);
      if (valori.has(v)) {
        errors.push({ level: 'error', field: 'options', msg: `due opzioni valgono la stessa frazione: "${valori.get(v)}" e "${o.trim()}"` });
      }
      valori.set(v, o.trim());
    }
  }

  // Dal lotto 60: la glossa fra parentesi di un'opzione ne scrive la forma
  // accentata, cioe' la risposta: "pero (congiunzione pero')" in una domanda
  // che chiede quale parola vuole l'accento. Il confronto e' fra la parola
  // nuda e le parole della glossa, ignorando i segni diacritici.
  if (subject !== 'inglese' && Array.isArray(options)) {
    const senzaAccenti = (w) => w.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const rivelatrice = options.filter((o) => typeof o === 'string').find((o) => {
      const m = o.match(/^\s*([a-zà-ùA-ZÀ-Ù']+)\s*\(([^)]*)\)\s*$/);
      if (!m) return false;
      return (m[2].match(/[a-zà-ùA-ZÀ-Ù']+/g) || [])
        .some((w) => senzaAccenti(w) === senzaAccenti(m[1]) && w.toLowerCase() !== m[1].toLowerCase());
    });
    if (rivelatrice) {
      errors.push({ level: 'error', field: 'options', msg: `la glossa dell'opzione "${rivelatrice}" ne scrive la forma accentata` });
    }
  }

  // Dal lotto 43: due opzioni che valgono lo stesso numero scritto in due
  // modi ("3,5" e "3,50"). Il bambino che sceglie quella giusta nel modo
  // sbagliato viene segnato in errore, e per l'aritmetica 3,5 e 3,50 sono lo
  // stesso numero. Il confronto e' sul valore, non sulla stringa, e tiene
  // conto dell'unita' di misura: "1 litro" e "1 kg" restano distinti.
  if (Array.isArray(options)) {
    const visti = new Map();
    for (const o of options) {
      if (typeof o !== 'string') continue;
      const m = o.trim().match(/^(\d+(?:[.,]\d+)?)\s*([a-zA-Zà-ù²³°/ ]*)$/);
      if (!m) continue;
      const chiave = `${Number(m[1].replace(/\./g, '').replace(',', '.'))}|${m[2].trim().toLowerCase()}`;
      if (visti.has(chiave)) {
        errors.push({ level: 'error', field: 'options', msg: `due opzioni con lo stesso valore: "${visti.get(chiave)}" e "${o}"` });
        break;
      }
      visti.set(chiave, o);
    }
  }

  // Dal lotto 35: nota di redazione finita dentro un'opzione ("dottoressa
  // (non esiste medica)"), che per giunta contraddiceva la risposta giusta.
  if (Array.isArray(options)) {
    const nota = options.filter((o) => typeof o === 'string')
      .find((o) => /\((?:non esiste|non si dice|sbagliato|errato|forma errata|non corretto)/i.test(o));
    if (nota) {
      errors.push({ level: 'error', field: 'options', msg: `nota di redazione dentro un'opzione ("${nota}")` });
    }
  }

  // Dal lotto 33: un'opzione che rimanda alle altre per posizione ("entrambe
  // b e c", "tutte le precedenti"). Le opzioni vengono mescolate a ogni
  // partita, quindi quella lettera non indica piu' niente: in
  // ita-5-ortografia-9347 era anche la risposta giusta.
  // sto-2-cronologia-9051 chiama A, B e C tre eventi dentro la domanda: li'
  // "Tra A e C" indica quegli eventi, non la posizione delle opzioni, quindi
  // le domande che introducono da sole quelle lettere restano fuori.
  if (Array.isArray(options) && !/(?:^|[\s('"])[ABCD](?:[\s,.)'"]|$)/.test(question || '')) {
    const posizionale = options.filter((o) => typeof o === 'string')
      .find((o) => /\b(?:entrambe?\s+[abcd]\b|[abcd]\s+e\s+[abcd]\b|tutte le precedenti|nessuna delle precedenti|le prime due|la prima e la seconda)/i.test(o));
    if (posizionale) {
      errors.push({ level: 'error', field: 'options', msg: `opzione che rimanda alle altre per posizione ("${posizionale}"): le opzioni vengono mescolate` });
    }
  }
};
