// Controlli di scripts/lint_content.js: accordi, elisioni, d eufonica, articoli, modi verbali e regole di GRAMMATICA.
// checkQuestion chiama questa funzione con i campi della domanda e la lista
// errors da riempire; i controlli sono quelli che stavano in checkQuestion,
// identici e nello stesso ordine relativo.

const { ANOMALOUS_ACCENT, NOMI_MASCHILI, NOMI_PERSONA_F, NOMI_PERSONA_M, GRAMMATICA } = require('./regole');

module.exports = function controlliGrammatica(subject, classNum, area, question, options, answer, explanation, difficulty, active, errors) {
  // Dal lotto 8: 151 domande di civica chiedevano "cosa fai?" e offrivano
  // risposte all'infinito ("alzare la mano"). In italiano quella domanda vuole
  // un verbo di seconda persona; con l'infinito la consegna giusta e' "cosa e'
  // meglio fare?". Serve confrontare domanda e opzioni, quindi non e' una regex
  // di GRAMMATICA. Le domande con opzioni gia' alla seconda persona ("Lo chiudi
  // bene") restano valide e non scattano.
  if (subject !== 'inglese' && /cosa fai\?\s*$/i.test(question || '')) {
    const opts = (options || []).filter((o) => typeof o === 'string' && o.trim());
    const infinito = (o) => /^(?:non\s+|mai\s+)?[a-zà-ù']+(?:are|ere|ire|urre|orre)(?:l[oaie]|gli|gliel[oaie]|ne|si|ti|mi|ci|vi|tene|sene)?\b/i.test(o.trim());
    if (opts.length && opts.every(infinito)) {
      errors.push({ level: 'error', field: 'question', msg: 'grammatica — "cosa fai?" con opzioni all\'infinito: la consegna giusta e\' "cosa e\' meglio fare?"' });
    }
  }

  // Dal lotto 105: elenco di una domanda sulla successione che mescola nomi e
  // verbi coniugati alla prima persona ("nascita, primi passi, inizio la
  // scuola"): le voci devono essere tutte dello stesso tipo.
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

  // Dal lotto 100: consegna "Che cosa <verbo coniugato>...?" con un'opzione
  // che e' l'infinito dello stesso verbo ("Che cosa mettono a disposizione i
  // volontari?" / "mettere tempo ed energie a disposizione"): l'opzione
  // ripete la domanda invece di rispondere.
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

  // Dal lotto 11: un solo distrattore all'indicativo dentro un elenco di
  // infiniti ("cercare dialogo | umiliare l'altro | vince il piu' forte").
  // Serve confrontare le opzioni fra loro, quindi non e' una regex di GRAMMATICA.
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

  // Dal lotto 26: lo stem finisce con un articolo elidibile ("Il suono si
  // propaga meglio nell'...", "La latitudine misura la distanza dall'...") e
  // una sola opzione comincia per vocale. L'apostrofo esclude le altre tre,
  // quindi la domanda si indovina senza saperne niente. In sci-5-fisica-008
  // nascondeva anche un errore di fisica: la risposta suggerita era "aria",
  // ma il suono viaggia piu' veloce nei solidi.
  if (subject !== 'inglese' && Array.isArray(options)
      && /\b(?:nell|dell|all|sull|dall|coll|l|un|quest|bell|grand)'\s*\.{2,}\s*$/.test(question || '')) {
    const vocaliche = options.filter((o) => typeof o === 'string' && /^\s*[haeiouàèéìòù]/i.test(o));
    if (vocaliche.length === 1) {
      errors.push({ level: 'error', field: 'question', msg: `stem con l'articolo elidibile e una sola opzione che inizia per vocale ("${vocaliche[0]}"): la risposta si indovina dall'apostrofo` });
    }
  }

  // Dal lotto 25: manca la d eufonica davanti a una parola che inizia per e
  // ("Sardegna e Elba", "indici e elenchi", "15 biscotti e Elena"). Il corpus
  // usava gia' "ed" 82 volte contro 13: qui era rimasta indietro la minoranza.
  // Servono almeno due lettere dopo la e, perche' "davanti a I e E" elenca due
  // lettere dell'alfabeto, non due parole, e li' la d non va. Il controllo
  // guarda anche le opzioni: meta' dei casi stava li' ("Sardegna e Elba"), e
  // le regex di GRAMMATICA vedono solo domanda e spiegazione.
  if (subject !== 'inglese') {
    const tutti = [question, explanation, answer].concat(options || []).filter((v) => typeof v === 'string');
    const trovato = tutti.join(' | ').match(/(?<![a-zà-ùA-ZÀ-Ù])e\s+[eE][a-zà-ùA-ZÀ-Ù]\w*/);
    if (trovato) {
      errors.push({ level: 'error', field: 'text', msg: `manca la d eufonica in "${trovato[0]}" (es. "indici ed elenchi")` });
    }
  }

  // Dal lotto 55: nome di mestiere al maschile con un nome proprio femminile
  // ("Il contadino Irene ha piantato..."). Il template incollava sempre "Il
  // contadino" davanti al nome estratto, e in sei problemi su dodici quel
  // nome era femminile. Le liste dei nomi sono le stesse usate per il
  // pronome, e il meta-controllo verifica a ogni build che restino allineate
  // al corpus.
  if (subject !== 'inglese') {
    const tutti = [question, explanation].filter((v) => typeof v === 'string').join(' | ');
    const sbagliato = tutti.match(new RegExp(`\\b(?:Il|Un)\\s+[a-zà-ù]+o\\s+(?:${NOMI_PERSONA_F})\\b`))
      || tutti.match(new RegExp(`\\b(?:La|Una)\\s+[a-zà-ù]+a\\s+(?:${NOMI_PERSONA_M})\\b`));
    if (sbagliato) {
      errors.push({ level: 'error', field: 'text', msg: `nome di mestiere e nome proprio di genere diverso: "${sbagliato[0]}"` });
    }
  }

  // Dal lotto 47: nelle domande sul soggetto la risposta deve comprendere
  // l'articolo, perche' e' quello che il corpus insegna altrove
  // ("Il soggetto include l'articolo: 'Il treno'"). ita-2-grammatica-9215
  // citava "La bambina gioca" e dava per giusta "bambina" da sola, con "La"
  // come opzione a se'.
  if (subject !== 'inglese' && /\bsoggetto\b|chi compie/i.test(question || '') && typeof answer === 'string') {
    const citata = String(question).match(/'([^']+)'/);
    const conArticolo = citata && citata[1].match(/^(?:Il|Lo|La|I|Gli|Le|Un|Una)\s+([a-zà-ù]+)/);
    if (conArticolo && answer.trim().toLowerCase() === conArticolo[1].toLowerCase()) {
      errors.push({ level: 'error', field: 'answer', msg: `il soggetto va indicato con l'articolo: "${conArticolo[0]}", non "${answer}"` });
    }
  }

  // Dal lotto 45: lo stem finisce con una preposizione e l'opzione la ripete
  // ("Il Po scorre principalmente nel..." con "solo nelle isole", "dipende
  // da..." con "solo dalla Luna"). Letti insieme danno "nel solo nelle
  // isole". In tutti e dieci i casi trovati la risposta giusta era l'unica a
  // combaciare, quindi il difetto era anche un indizio. La soluzione adottata
  // e' spostare la preposizione dentro tutte e quattro le opzioni.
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
        // Dal lotto 56: variante opposta. "La Svizzera confina con l'Italia
        // a..." aveva fra le opzioni "solo con le isole": la preposizione
        // dell'opzione non ripete quella dello stem, la contraddice, e letta
        // di seguito da' "a solo con le isole".
        const discorde = options.filter((o) => typeof o === 'string')
          .find((o) => { const b = testa(o); return b && b !== base; });
        if (discorde) {
          errors.push({ level: 'error', field: 'options', msg: `preposizione dell'opzione ("${discorde}") incompatibile con quella della domanda ("${fine[1]}...")` });
        }
      }
    }
  }

  // Dal lotto 64: stem che finisce con "c'e'..." o "ci sono..." e opzioni che
  // cominciano per preposizione, cioe' complementi che dopo quel verbo non
  // stanno: "dove e' piu' sicuro pedalare quando c'e'..." con "Sulla pista
  // ciclabile". La stessa forma con opzioni che sono sintagmi nominali va
  // bene ("dove ci sono... trasporti, energia e manodopera") e resta fuori.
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

  // Dal lotto 60: lo stem chiede un comportamento o una scelta, cioe' un
  // nome, e le opzioni sono all'imperativo ("Cammina sul lato sinistro").
  // Uniformate all'infinito, come nelle altre centinaia di domande di questa
  // forma.
  if (subject !== 'inglese' && Array.isArray(options)) {
    const chiedeNome = /Quale (?:comportamento|scelta)|modo giusto di comportarsi/i.test(String(question || ''));
    const IMPERATIVI = 'Cammina|Corri|Chiedi|Aspetta|Rispondi|Vai|Fai|Metti|Usa|Guarda|Chiudi|Apri|Butta|Prendi|Lascia|Spegni|Accendi|Scrivi|Leggi|Dai|Vieni';
    const imperativa = chiedeNome && options.filter((o) => typeof o === 'string')
      .find((o) => new RegExp(`^(?:${IMPERATIVI})(?![a-zà-ùA-ZÀ-Ù])`).test(o.trim()));
    if (imperativa) {
      errors.push({ level: 'error', field: 'options', msg: `la domanda chiede un comportamento ma l'opzione e' all'imperativo ("${imperativa}")` });
    }
  }

  // Dal lotto 59: stem sospeso con un avverbio di grado ("Roma controllo'
  // territori molto...") e opzioni che dopo quell'avverbio non stanno in
  // piedi: "molto solo italiani", "molto temporanea di un solo giorno". Due
  // casi, risolti togliendo l'avverbio dallo stem.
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

  // Dal lotto 58: l'accordo sbagliato stava in un'opzione ("Per mimetizzarsi
  // tra la neve e la ghiaccio"), e le regex di GRAMMATICA vedono solo domanda
  // e spiegazione. Stessa regola, applicata alle opzioni.
  if (subject !== 'inglese' && Array.isArray(options)) {
    const femminile = new RegExp(`(?<![a-zà-ùA-ZÀ-Ù])(?:la|una|della|nella|alla|dalla|sulla)\\s+(?:${NOMI_MASCHILI})(?![a-zà-ùA-ZÀ-Ù])`, 'i');
    const sbagliata = options.filter((o) => typeof o === 'string').find((o) => femminile.test(o));
    if (sbagliata) {
      errors.push({ level: 'error', field: 'options', msg: `accordo: articolo o preposizione femminile davanti a un nome maschile nell'opzione "${sbagliata}"` });
    }
  }

  // Dal lotto 57: variante con i puntini della regola del lotto 53. Lo stem
  // finisce con un articolo eliso ("Il mare che bagna Venezia e' l'...") e fra
  // le opzioni ce n'e' almeno una che comincia per consonante: quelle non
  // possono seguire l'elisione, quindi la domanda ne scarta due o tre prima
  // ancora di essere capita. Otto casi, risolti riscrivendo lo stem come
  // domanda diretta ("Quale mare bagna Venezia?").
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

  // Dal lotto 56: la stessa congiunzione ripetuta dentro una domanda sola,
  // segno di due stesure sovrapposte ("Quale scelta e' piu' responsabile
  // quando cammini quando e' buio?", tre casi in civ-3-str). Le citazioni fra
  // apici vanno tolte prima: "Leggi: 'Quando il sole tramonto'...' Quando
  // accade?" e' corretta.
  if (subject !== 'inglese') {
    const senzaCitazioni = String(question || '').replace(/'[^']*'|"[^"]*"|«[^»]*»/g, ' ');
    // "come" e "se" sono esclusi: la prima occorrenza e' interrogativa e la
    // seconda comparativa o completiva ("Come dobbiamo comportarci con i beni
    // comuni, come una panchina?"), nove casi tutti legittimi.
    const ripetuta = ['quando', 'dove', 'perche', 'mentre']
      .find((c) => {
        const forma = c === 'perche' ? 'perch[ée]' : c;
        return (senzaCitazioni.match(new RegExp(`(?<![a-zà-ùA-ZÀ-Ù])${forma}(?![a-zà-ùA-ZÀ-Ù])`, 'gi')) || []).length >= 2;
      });
    if (ripetuta) {
      errors.push({ level: 'error', field: 'question', msg: `congiunzione "${ripetuta}" ripetuta nella stessa domanda` });
    }
  }

  // Dal lotto 33: articolo o preposizione articolata non elisa davanti a
  // vocale ("il ospedale", "nel albero"), prodotta dal template che incolla
  // "il" davanti a qualsiasi nome. Le domande che chiedono quale forma sia
  // corretta restano fuori: li' la forma sbagliata e' il distrattore.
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
      // Le regole sulla frase sospesa valgono solo sul testo della domanda: in
      // una spiegazione "molti dei", "contiene GLI" o "tre A." sono corretti.
      // soloDomanda / soloSpiegazione: alcune regole valgono su un campo solo.
      // Sul testo concatenato la punteggiatura dell'altro campo interferisce —
      // i puntini di una domanda sospesa spezzano un pattern ancorato a inizio
      // frase — e certe forme sono corrette in un campo e sbagliate nell'altro.
      const bersaglio = regola.soloDomanda ? (question || '')
        : regola.soloSpiegazione ? (explanation || '')
        : testoIt;
      // Alcune regole non si esauriscono nella forma: "larga 24 m e lunga 16 m"
      // e' sbagliata solo perche' 24 > 16, e un confronto fra numeri una regex
      // non lo sa fare. Quelle regole portano un `controllo` che riceve il match.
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
