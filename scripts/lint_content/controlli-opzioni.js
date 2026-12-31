// Controlli di scripts/lint_content.js: opzioni doppie o equivalenti, parallele, fuori tema, in inglese, con note, glosse o rimandi per posizione.
// checkQuestion chiama questa funzione con i campi della domanda e la lista
// errors da riempire.

module.exports = function controlliOpzioni(subject, classNum, area, question, options, answer, explanation, difficulty, active, errors) {
  (options || []).forEach((o) => {
    if (typeof o === 'string' && /complemento di (?:tempo indeterminato|durata)/i.test(o)) {
      errors.push({ level: 'error', field: 'options', msg: `terminologia — "${o}": il complemento di tempo si dice "continuato"` });
    }
  });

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

  if (subject !== 'inglese') {
    (options || []).forEach((o) => {
      if (typeof o !== 'string') return;
      if (/(?<![a-zà-ùA-ZÀ-Ù'])(?:the|and|of|wars|war|kings|king|queen|city|with)(?![a-zà-ùA-ZÀ-Ù'])/i.test(o)) {
        errors.push({ level: 'error', field: 'options', msg: `lingua — opzione in inglese ("${o}") in una domanda di ${subject}` });
      }
    });
  }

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

  if (subject !== 'inglese' && Array.isArray(options)) {
    const nota = options.filter((o) => typeof o === 'string')
      .find((o) => /:\s*['‘“].+['’”]\s*$/.test(o));
    if (nota) {
      errors.push({ level: 'error', field: 'options', msg: `opzione con una nota d'uso incollata dentro: "${nota}"` });
    }
  }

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

  if (Array.isArray(options)) {
    const nota = options.filter((o) => typeof o === 'string')
      .find((o) => /\((?:non esiste|non si dice|sbagliato|errato|forma errata|non corretto)/i.test(o));
    if (nota) {
      errors.push({ level: 'error', field: 'options', msg: `nota di redazione dentro un'opzione ("${nota}")` });
    }
  }

  if (Array.isArray(options) && !/(?:^|[\s('"])[ABCD](?:[\s,.)'"]|$)/.test(question || '')) {
    const posizionale = options.filter((o) => typeof o === 'string')
      .find((o) => /\b(?:entrambe?\s+[abcd]\b|[abcd]\s+e\s+[abcd]\b|tutte le precedenti|nessuna delle precedenti|le prime due|la prima e la seconda)/i.test(o));
    if (posizionale) {
      errors.push({ level: 'error', field: 'options', msg: `opzione che rimanda alle altre per posizione ("${posizionale}"): le opzioni vengono mescolate` });
    }
  }
};
