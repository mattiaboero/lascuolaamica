// Controlli di scripts/lint_content.js: accordi, elisioni, d eufonica, articoli, modi verbali e regole di GRAMMATICA.
// checkQuestion chiama questa funzione con i campi della domanda e la lista
// errors da riempire.

const { ANOMALOUS_ACCENT, NOMI_MASCHILI, NOMI_PERSONA_F, NOMI_PERSONA_M, GRAMMATICA } = require('./regole');

module.exports = function controlliGrammatica(subject, classNum, area, question, options, answer, explanation, difficulty, active, errors) {
  if (subject !== 'inglese' && /cosa fai\?\s*$/i.test(question || '')) {
    const opts = (options || []).filter((o) => typeof o === 'string' && o.trim());
    const infinito = (o) => /^(?:non\s+|mai\s+)?[a-zà-ù']+(?:are|ere|ire|urre|orre)(?:l[oaie]|gli|gliel[oaie]|ne|si|ti|mi|ci|vi|tene|sene)?\b/i.test(o.trim());
    if (opts.length && opts.every(infinito)) {
      errors.push({ level: 'error', field: 'question', msg: 'grammatica — "cosa fai?" con opzioni all\'infinito: la consegna giusta e\' "cosa e\' meglio fare?"' });
    }
  }

  {
    const d = (question || '').trim();
    const m = /(?:successione|sequenza)[^:?]*:\s*([^?]+)\?/i.exec(d);
    if (m) {
      const voci = m[1].split(',').map((v) => v.trim()).filter(Boolean);
      // Verbale = comincia con un verbo alla prima persona non seguito da un
      // complemento di specificazione: "inizio la scuola" e' un verbo,
      // "inizio della scuola" e' il nome.
      const verbale = (v) => /^(?:mi\s+)?(?:inizio|finisco|mangio|vado|torno|esco|entro|apro|chiudo|metto|prendo|lavo|bevo|dormo|gioco|scrivo|leggo|vesto|sveglio|alzo|arrivo|parto|corro)(?![a-zà-ù])(?!\s+(?:di|del|dello|della|dei|degli|delle)(?![a-zà-ù]))/i.test(v);
      // Nome nudo = una parola sola, che quindi non puo' essere un'azione.
      const nomeNudo = (v) => !verbale(v) && !/\s/.test(v);
      const verbi = voci.filter(verbale);
      const nomi = voci.filter(nomeNudo);
      if (verbi.length > 0 && nomi.length > 0) {
        errors.push({ level: 'error', field: 'question', msg: `elenco disomogeneo: "${verbi[0]}" e un verbo alla prima persona accanto al nome "${nomi[0]}"` });
      }
    }
  }

  {
    const m = /^(?:Che cosa|Cosa)\s+([a-zà-ù]{3,})(?![a-zà-ù])/.exec((question || '').trim());
    if (m) {
      const rad = m[1].slice(0, 4);
      (options || []).forEach((o) => {
        if (typeof o !== 'string') return;
        const inf = /^([a-zà-ù']{4,}(?:are|ere|ire))(?![a-zà-ù])/i.exec(o.trim());
        if (inf && inf[1].toLowerCase().startsWith(rad) && inf[1].toLowerCase() !== m[1].toLowerCase()) {
          errors.push({ level: 'error', field: 'options', msg: `consegna — l'opzione ripete all'infinito il verbo della domanda ("${m[1]}" / "${inf[1]}")` });
        }
      });
    }
  }

  if (subject !== 'inglese') {
    const opts = (options || []).filter((o) => typeof o === 'string' && o.trim());
    const inf = (o) => /^(?:non\s+|mai\s+)?[a-zà-ù']+(?:are|ere|ire|urre|orre)(?:l[oaie]|gli|ne|si|ti|mi|ci|vi|tene|sene)?\b/i.test(o.trim());
    if (opts.length >= 3 && opts.filter(inf).length === opts.length - 1) {
      const fuori = opts.find((o) => !inf(o));
      if (/^(?:vince|serve|vale|conta|riguarda|interessa|segnala|indica|protegge|approva|gestisce|dirige|sceglie|aiuta|decide|contiene|spiega|perde|resta)\b/i.test(fuori.trim())) {
        errors.push({ level: 'error', field: 'options', msg: `grammatica — un distrattore all'indicativo ("${fuori}") in un elenco di infiniti` });
      }
    }
  }

  if (subject !== 'inglese' && Array.isArray(options)
      && /\b(?:nell|dell|all|sull|dall|coll|l|un|quest|bell|grand)'\s*\.{2,}\s*$/.test(question || '')) {
    const vocaliche = options.filter((o) => typeof o === 'string' && /^\s*[haeiouàèéìòù]/i.test(o));
    if (vocaliche.length === 1) {
      errors.push({ level: 'error', field: 'question', msg: `stem con l'articolo elidibile e una sola opzione che inizia per vocale ("${vocaliche[0]}"): la risposta si indovina dall'apostrofo` });
    }
  }

  if (subject !== 'inglese') {
    const tutti = [question, explanation, answer].concat(options || []).filter((v) => typeof v === 'string');
    const trovato = tutti.join(' | ').match(/(?<![a-zà-ùA-ZÀ-Ù])e\s+[eE][a-zà-ùA-ZÀ-Ù]\w*/);
    if (trovato) {
      errors.push({ level: 'error', field: 'text', msg: `manca la d eufonica in "${trovato[0]}" (es. "indici ed elenchi")` });
    }
  }

  if (subject !== 'inglese') {
    const tutti = [question, explanation].filter((v) => typeof v === 'string').join(' | ');
    const sbagliato = tutti.match(new RegExp(`\\b(?:Il|Un)\\s+[a-zà-ù]+o\\s+(?:${NOMI_PERSONA_F})\\b`))
      || tutti.match(new RegExp(`\\b(?:La|Una)\\s+[a-zà-ù]+a\\s+(?:${NOMI_PERSONA_M})\\b`));
    if (sbagliato) {
      errors.push({ level: 'error', field: 'text', msg: `nome di mestiere e nome proprio di genere diverso: "${sbagliato[0]}"` });
    }
  }

  if (subject !== 'inglese' && /\bsoggetto\b|chi compie/i.test(question || '') && typeof answer === 'string') {
    const citata = String(question).match(/'([^']+)'/);
    const conArticolo = citata && citata[1].match(/^(?:Il|Lo|La|I|Gli|Le|Un|Una)\s+([a-zà-ù]+)/);
    if (conArticolo && answer.trim().toLowerCase() === conArticolo[1].toLowerCase()) {
      errors.push({ level: 'error', field: 'answer', msg: `il soggetto va indicato con l'articolo: "${conArticolo[0]}", non "${answer}"` });
    }
  }

  if (subject !== 'inglese' && Array.isArray(options)) {
    const BASI = {
      a: 'a|ad|al|allo|alla|ai|agli|alle',
      da: 'da|dal|dallo|dalla|dai|dagli|dalle',
      di: 'di|del|dello|della|dei|degli|delle',
      in: 'in|nel|nello|nella|nei|negli|nelle',
      su: 'su|sul|sullo|sulla|sui|sugli|sulle',
      con: 'con|col|coi',
    };
    const fine = String(question || '').trim()
      .match(/(?<![a-zà-ù])(a|ad|al|allo|alla|ai|agli|alle|da|dal|dalla|dai|dagli|di|del|della|dei|degli|delle|in|nel|nella|nei|negli|su|sul|sulla|con)\s*\.\.\.$/);
    if (fine) {
      const base = Object.keys(BASI).find((b) => new RegExp(`^(?:${BASI[b]})$`).test(fine[1]));
      if (base) {
        const testa = (o) => {
          const m = String(o).match(/^\s*(?:solo\s+|soltanto\s+|sempre\s+)?([a-zà-ù]+)\s/i);
          return m ? Object.keys(BASI).find((b) => new RegExp(`^(?:${BASI[b]})$`, 'i').test(m[1])) : null;
        };
        const doppia = options.filter((o) => typeof o === 'string').find((o) => testa(o) === base);
        if (doppia) {
          errors.push({ level: 'error', field: 'options', msg: `preposizione ripetuta fra la domanda ("${fine[1]}...") e l'opzione ("${doppia}")` });
        }
        const discorde = options.filter((o) => typeof o === 'string')
          .find((o) => { const b = testa(o); return b && b !== base; });
        if (discorde) {
          errors.push({ level: 'error', field: 'options', msg: `preposizione dell'opzione ("${discorde}") incompatibile con quella della domanda ("${fine[1]}...")` });
        }
      }
    }
  }

  if (subject !== 'inglese' && Array.isArray(options)) {
    const sospeso = /(?<![a-zà-ùA-ZÀ-Ù])(?:c'è|ci sono)\s*\.\.\.$/i.test(String(question || '').trim());
    if (sospeso) {
      const PREP = 'a|ad|in|su|con|da|per|tra|fra|al|allo|alla|ai|agli|alle|nel|nello|nella|nei|negli|nelle|sul|sullo|sulla|sui|sugli|sulle|dal|dalla|dai|dagli|dalle';
      const complemento = options.filter((o) => typeof o === 'string')
        .find((o) => new RegExp(`^\\s*(?:${PREP})\\s`, 'i').test(o));
      if (complemento) {
        errors.push({ level: 'error', field: 'options', msg: `la domanda finisce con un verbo che vuole un nome ma l'opzione e' un complemento ("${complemento}")` });
      }
    }
  }

  if (subject !== 'inglese' && Array.isArray(options)) {
    const chiedeNome = /Quale (?:comportamento|scelta)|modo giusto di comportarsi/i.test(String(question || ''));
    const IMPERATIVI = 'Cammina|Corri|Chiedi|Aspetta|Rispondi|Vai|Fai|Metti|Usa|Guarda|Chiudi|Apri|Butta|Prendi|Lascia|Spegni|Accendi|Scrivi|Leggi|Dai|Vieni';
    const imperativa = chiedeNome && options.filter((o) => typeof o === 'string')
      .find((o) => new RegExp(`^(?:${IMPERATIVI})(?![a-zà-ùA-ZÀ-Ù])`).test(o.trim()));
    if (imperativa) {
      errors.push({ level: 'error', field: 'options', msg: `la domanda chiede un comportamento ma l'opzione e' all'imperativo ("${imperativa}")` });
    }
  }

  if (subject !== 'inglese' && Array.isArray(options)) {
    const grado = String(question || '').trim()
      .match(/(?<![a-zà-ùA-ZÀ-Ù])(molto|assai|piuttosto|parecchio)\s*\.\.\.$/i);
    if (grado) {
      const incoerente = options.filter((o) => typeof o === 'string')
        .find((o) => /^\s*(?:solo|soltanto)\b/i.test(o) || /\sdi un solo\s/i.test(o));
      if (incoerente) {
        errors.push({ level: 'error', field: 'options', msg: `l'avverbio "${grado[1]}..." della domanda non regge l'opzione "${incoerente}"` });
      }
    }
  }

  if (subject !== 'inglese' && Array.isArray(options)) {
    const femminile = new RegExp(`(?<![a-zà-ùA-ZÀ-Ù])(?:la|una|della|nella|alla|dalla|sulla)\\s+(?:${NOMI_MASCHILI})(?![a-zà-ùA-ZÀ-Ù])`, 'i');
    const sbagliata = options.filter((o) => typeof o === 'string').find((o) => femminile.test(o));
    if (sbagliata) {
      errors.push({ level: 'error', field: 'options', msg: `accordo: articolo o preposizione femminile davanti a un nome maschile nell'opzione "${sbagliata}"` });
    }
  }

  if (subject !== 'inglese' && Array.isArray(options)) {
    const eliso = String(question || '').trim()
      .match(/(?<=\s)(un|l|dell|nell|all|sull|dall|quest)['’]\s*\.\.\.$/);
    if (eliso) {
      const incompatibile = options.filter((o) => typeof o === 'string')
        .find((o) => /^[bcdfghjklmnpqrstvwxyz]/i.test(o.trim()));
      if (incompatibile) {
        errors.push({ level: 'error', field: 'options', msg: `l'articolo eliso della domanda ("${eliso[1]}'...") esclude l'opzione "${incompatibile}"` });
      }
    }
  }

  if (subject !== 'inglese') {
    const senzaCitazioni = String(question || '').replace(/'[^']*'|"[^"]*"|«[^»]*»/g, ' ');
    // "come" e "se" sono esclusi: la prima occorrenza e' interrogativa e la
    // seconda comparativa o completiva ("Come dobbiamo comportarci con i beni
    // comuni, come una panchina?").
    const ripetuta = ['quando', 'dove', 'perche', 'mentre']
      .find((c) => {
        const forma = c === 'perche' ? 'perch[ée]' : c;
        return (senzaCitazioni.match(new RegExp(`(?<![a-zà-ùA-ZÀ-Ù])${forma}(?![a-zà-ùA-ZÀ-Ù])`, 'gi')) || []).length >= 2;
      });
    if (ripetuta) {
      errors.push({ level: 'error', field: 'question', msg: `congiunzione "${ripetuta}" ripetuta nella stessa domanda` });
    }
  }

  if (subject !== 'inglese' && !/corrett|sbagliat|giust[ao]\b/i.test(question || '')) {
    const tutti = [question, explanation, answer].concat(options || []).filter((v) => typeof v === 'string');
    const trovato = tutti.join(' | ').match(/(?<![a-zà-ù'])\b(?:il|nel|del|al|dal|sul|col)\s+[aeiouàèéìòù][a-zà-ù]{2,}/i);
    if (trovato) {
      errors.push({ level: 'error', field: 'text', msg: `articolo non eliso davanti a vocale: "${trovato[0]}"` });
    }
  }

  const isItalianText = subject !== 'inglese';
  if (isItalianText) {
    const testoIt = `${question || ''} ${explanation || ''}`;
    for (const regola of GRAMMATICA) {
      const bersaglio = regola.soloDomanda ? (question || '')
        : regola.soloSpiegazione ? (explanation || '')
        : testoIt;
      const m = bersaglio.match(regola.pattern);
      if (m && (!regola.controllo || regola.controllo(m))) {
        errors.push({ level: 'error', field: 'text', msg: `grammatica — ${regola.msg}` });
      }
    }
  }
  if (isItalianText && ANOMALOUS_ACCENT.test(`${question || ''} ${explanation || ''}`)) {
    errors.push({ level: 'warn', field: 'text', msg: 'anomalous accent character (í/ú/ì) in Italian text' });
  }
};
