// Controlli di scripts/lint_content.js: richiesta della domanda confrontata con opzioni e risposta: domande che si rispondono da sole, rimandi a frasi o tabelle mancanti, frasi sospese, punteggiatura finale.
// checkQuestion chiama questa funzione con i campi della domanda e la lista
// errors da riempire; i controlli sono quelli che stavano in checkQuestion,
// identici e nello stesso ordine relativo.

module.exports = function controlliConsegna(subject, classNum, area, question, options, answer, explanation, difficulty, active, errors) {
  // Dal lotto 101: "Quale delle seguenti e' una parola polisemica?" con le
  // opzioni che sono definizioni ("Una parola con piu' significati"): la
  // consegna chiede un esempio, le opzioni danno una definizione.
  if (/^Quale\s+(?:delle seguenti|di queste)\s+(?:è|e')\s+(?:una|un|un')/.test((question || '').trim())) {
    const def = (options || []).filter((o) => typeof o === 'string'
      && /^(?:Una|Un|Un'|Il|La|Lo)\s+[a-zà-ù]+\s+(?:con|senza|che|di|da)(?![a-zà-ù])/.test(o.trim()));
    if (def.length >= 3) {
      errors.push({ level: 'error', field: 'question', msg: 'consegna — chiede un esempio ("Quale delle seguenti e\' una...") ma le opzioni sono definizioni' });
    }
  }

  // Dal lotto 10: la frase sospesa dei lotti 2-6, ma chiusa da un verbo o da un
  // nome invece che da una preposizione ("Gli animali onnivori mangiano?", "La
  // rotazione della Terra causa?"). Il segnale e' che nella domanda non compare
  // nessuna parola interrogativa, quindi quel "?" non chiude niente. Serve pero'
  // guardare anche le opzioni: con risposte si'/no o vero/falso la domanda e'
  // legittima ("Le polis greche erano unite in un unico Stato? — no, erano
  // citta'-stato autonome"), e una regex sul solo testo non puo' saperlo.
  // Nota: niente \b dopo "perche'" e "cos'", perche' in JavaScript una lettera
  // accentata non e' un carattere di parola e quel confine non fa mai match.
  if (subject !== 'inglese' && /[a-zà-ù]\?\s*$/i.test(question || '')) {
    const interrogativa = /\b(?:chi|cosa|quale|quali|qual|quanto|quanta|quanti|quante|come|dove|quando)\b|perch[ée]|cos['’]|com['’]|dov['’]|qual['’]|\bqual\s+è|(?:^|[.!?,]\s*|['"»]\s+)che\s+[a-zà-ù]+|\b(?:in|di|a|con|per|da|su)\s+(?:che|quale|quali)\b/i.test(question);
    // L'alternativa vale solo se non e' dentro il soggetto: "a piedi o in bici
    // invece che in auto fa?" finisce comunque con un verbo senza complemento.
    const verboFinale = /(?<![a-zà-ùA-ZÀ-Ù])(?:fa|fanno|serve|servono|aiuta|aiutano|rende|rendono|provoca|provocano|causa|causano|produce|producono|comporta|comportano)\s*\?\s*$/i.test(question || '');
    const alternativa = !verboFinale && /\s+o\s+[^?]{0,40}\?\s*$/i.test(question);
    const siNo = (options || []).some((o) => typeof o === 'string' && /^\s*(sì|no|vero|falso)\b/i.test(o));
    if (!interrogativa && !alternativa && !siNo) {
      errors.push({ level: 'error', field: 'question', msg: 'grammatica — frase sospesa chiusa con "?" senza nessuna parola interrogativa: usare i puntini (es. "Gli animali onnivori mangiano...")' });
    }
  }

  // Dal lotto 54: frase sospesa chiusa dal punto interrogativo in cui "come" o
  // "quando" stanno dentro un inciso fra virgole ("Anche gli animali, come le
  // persone, per vivere devono?"). Li' non sono interrogativi ma congiunzioni,
  // e il controllo del lotto 10 le lascia passare proprio perche' cerca la
  // presenza di quelle parole. Servono due condizioni insieme, e per questo
  // la regola non puo' stare fra le regex di GRAMMATICA: l'inciso fra virgole,
  // e l'assenza di qualsiasi altra parola interrogativa. Senza la seconda
  // condizione scattava su tre domande vere ("Quale scelta ... come ... ?").
  if (subject !== 'inglese' && /[a-zà-ù]\?\s*$/i.test(question || '')
      && !/\b(?:chi|cosa|quale|quali|qual|quanto|quanta|quanti|quante|dove)\b|perch[ée]|cos['’]|com['’]|qual['’]/i.test(question || '')
      && /,\s*(?:come|quando)\s[^,]*,/i.test(question || '')) {
    const siNo = (options || []).some((o) => typeof o === 'string' && /^\s*(sì|no|vero|falso)\b/i.test(o));
    if (!siNo) {
      errors.push({ level: 'error', field: 'question', msg: 'frase sospesa con "come" o "quando" dentro un inciso: usare i puntini' });
    }
  }

  // Dal lotto 70: stem che chiede di identificare un ente gia' nominato
  // ("Qual e' il Parlamento Europeo e chi lo elegge?"): la prima meta' non e'
  // una domanda sensata e le opzioni rispondono solo alla seconda. La regola
  // e' stretta di proposito: le altre domande doppie del corpus ("Chi era
  // Giulio Cesare e perche' e' importante?") hanno opzioni che rispondono a
  // tutte e due le meta', e restano fuori.
  if (subject !== 'inglese') {
    if (/^Qual è (?:il|la|lo|l')\s+[A-ZÀ-Ù]/.test(String(question || ''))) {
      errors.push({ level: 'error', field: 'question', msg: 'lo stem chiede "qual e\'" di un ente gia\' nominato: serve "che cos\'e\'" o la domanda vera' });
    }
  }

  // Dal lotto 67: la domanda dice "In questa frase" ma la frase non c'e': le
  // uniche virgolette racchiudono il pezzo da analizzare ("'con il pennello'
  // e'..."), e l'esempio sta solo nella spiegazione. Le altre trenta domande
  // della stessa famiglia la frase la citano, chiusa dalla punteggiatura.
  if (subject !== 'inglese') {
    const d = String(question || '').trim();
    if (/^In questa frase\b/.test(d) && !/['‘][^'’]*[.!?]['’]/.test(d)) {
      errors.push({ level: 'error', field: 'question', msg: 'la domanda dice "In questa frase" ma la frase non e\' citata' });
    }
  }

  // Dal lotto 66: la domanda dice "Osserva la tabella" ma la tabella non c'e',
  // i dati sono in linea nel testo.
  if (subject !== 'inglese') {
    const d = String(question || '');
    const rimanda = /Osserva (?:la tabella|il grafico|il diagramma)/i.test(d)
      || /^In un (?:grafico|istogramma|diagramma)\b|^In una tabella\b/i.test(d);
    if (rimanda && !/[|\n]/.test(d)) {
      errors.push({ level: 'error', field: 'question', msg: 'la domanda rimanda a una tabella o a un grafico che non ci sono: i dati sono in linea' });
    }
  }

  // Dal lotto 65: la domanda chiede quale parola "vuole l'apostrofo" e la
  // risposta e' l'unica che l'apostrofo ce l'ha gia' scritto: alla domanda
  // com'e' posta rispondono semmai le altre tre. Stesso difetto della regola
  // del lotto 63 sull'accento. Due casi, riscritti come "quale di queste
  // espressioni e' scritta correttamente".
  if (subject !== 'inglese' && typeof answer === 'string') {
    if (/(?:vuole|richiede|serve)\s+l'apostrofo/i.test(String(question || '')) && /['’]/.test(answer)) {
      errors.push({ level: 'error', field: 'question', msg: `la domanda chiede quale parola vuole l'apostrofo ma la risposta ("${answer}") ce l'ha gia'` });
    }
  }

  // Dal lotto 63: la domanda chiede quale parola "ha l'accento scritto", cioe'
  // la presenza dell'accento, e piu' di un'opzione ce l'ha: "pero'" con
  // l'accento sbagliato ('pero') risponde alla domanda quanto la risposta
  // giusta. Le domande sull'accento *corretto* o sulla sua *posizione* non
  // rientrano: li' piu' opzioni accentate sono il punto dell'esercizio.
  if (subject !== 'inglese' && Array.isArray(options)) {
    if (/l'accento (?:scritto|grafico)/i.test(String(question || ''))) {
      const accentate = options.filter((o) => typeof o === 'string' && /[àèéìòóù]/.test(o));
      if (accentate.length > 1) {
        errors.push({ level: 'error', field: 'options', msg: `la domanda chiede quale parola ha l'accento scritto ma ce l'hanno in ${accentate.length}: ${accentate.join(', ')}` });
      }
    }
  }

  // Dal lotto 91: "Come si chiama la densita' di popolazione?" — il termine
  // e' gia' scritto nella domanda e la risposta e' la sua definizione: la
  // domanda giusta e' "Che cos'e'". Restano fuori le domande che il concetto
  // lo descrivono invece di nominarlo ("Come si chiama la parte piu' alta di
  // una montagna?"), riconoscibili perche' il gruppo dopo l'articolo e' piu'
  // lungo di due parole.
  if (subject !== 'inglese' && typeof answer === 'string') {
    const nome = String(question || '').trim()
      .match(/^Come si chiama\s+(?:il|la|lo|l'|i|le|gli)\s+([a-zà-ù]+(?:\s+(?:di|del|della|dei|delle)\s+[a-zà-ù]+)?)\s*\?$/);
    if (nome && answer.trim().split(/\s+/).length >= 4) {
      errors.push({ level: 'error', field: 'question', msg: `la domanda nomina gia' "${nome[1]}" e la risposta ne e' la definizione: chiedere "che cos'e'"` });
    }
  }

  // Dal lotto 90: lo stem sospeso, unito all'opzione, produce una
  // contraddizione. "Il sasso e' un essere..." con l'opzione "non vivente"
  // dava "un essere non vivente", che e' un ossimoro: un essere, per
  // definizione, vive. Il controllo ricompone la frase e cerca le formule
  // impossibili.
  if (subject !== 'inglese' && Array.isArray(options)) {
    const IMPOSSIBILI = [/esser[ei]\s+non\s+vivent[ei]/i, /vivente\s+non\s+vivo/i];
    const tronco = String(question || '').trim().replace(/\.\.\.$/, '').trim();
    if (tronco !== String(question || '').trim()) {
      for (const o of options) {
        if (typeof o !== 'string') continue;
        const frase = `${tronco} ${o.trim()}`;
        const brutta = IMPOSSIBILI.find((r) => r.test(frase));
        if (brutta) {
          errors.push({ level: 'error', field: 'options', msg: `la domanda unita all'opzione "${o}" da' una frase contraddittoria: "${frase}"` });
        }
      }
    }
  }

  // Dal lotto 83: domanda che risponde a se stessa. "Quale punto cardinale
  // indica l'Ovest?" con risposta "O": il punto cardinale e' gia' scritto
  // nella domanda e l'opzione ne e' l'iniziale. Tre casi, riscritti come
  // "Quale lettera indica l'Ovest sulla rosa dei venti?".
  if (subject !== 'inglese' && typeof answer === 'string') {
    const cardinale = String(question || '')
      .match(/Quale punto cardinale indica\s+(?:il|lo|l')\s*(Nord|Sud|Est|Ovest)/i);
    if (cardinale && answer.trim().toUpperCase() === cardinale[1][0].toUpperCase()) {
      errors.push({ level: 'error', field: 'question', msg: `la domanda nomina "${cardinale[1]}" e la risposta e' la sua iniziale: si risponde da sola` });
    }
  }

  // Dal lotto 79: due domande messe in fila, la prima chiusa dai due punti
  // ("Dove va l'accento: quale parola e' scritta giusta?"). Gli altri stem
  // con i due punti aprono con un elenco o con un'ambientazione, non con
  // un'interrogativa, e restano fuori.
  if (subject !== 'inglese') {
    const d = String(question || '').trim();
    if (/^(?:Dove|Come|Quando|Perch[ée]|Quale|Quali|Chi|Che cosa|Cosa)\b[^:?]{0,50}:\s*(?:qual|quale|quali|chi|come|dove|quando|perch[ée]|che cosa|cosa)\b/i.test(d)) {
      errors.push({ level: 'error', field: 'question', msg: 'due domande in fila nello stesso stem: tenerne una sola' });
    }
  }

  // Dal lotto 77: domanda a esclusione con il "non" in minuscolo. Trenta
  // domande del corpus scrivono "Quale ... NON ..." in maiuscolo proprio
  // perche' la negazione, letta di fretta, sparisce; una sola sfuggiva.
  // Il verbo va chiuso con un lookahead e non con \b: dopo "puo'" la \b non
  // fa mai match, perche' in JavaScript le lettere accentate non sono
  // caratteri di parola.
  if (subject !== 'inglese') {
    const d = String(question || '');
    if (/(?<![a-zà-ùA-ZÀ-Ù])(?:[Qq]uale|[Qq]uali|[Cc]he cosa|[Cc]osa)(?![a-zà-ùA-ZÀ-Ù])[\s\S]{0,40}?(?<![a-zà-ùA-ZÀ-Ù])non(?![a-zà-ùA-ZÀ-Ù])\s+(?:è|appartiene|fa parte|serve|può|sono|rientra|vive|indica)(?![a-zà-ùA-ZÀ-Ù])/.test(d)
        && /\?\s*$/.test(d)) {
      errors.push({ level: 'error', field: 'question', msg: 'domanda a esclusione con "non" in minuscolo: il corpus lo scrive "NON"' });
    }
  }

  // Dal lotto 58: lo stem promette una parola sola ma la risposta e' un
  // sintagma ("Quale parola e' un verbo al trapassato prossimo?" con "avevo
  // mangiato"). Undici casi, risolti cambiando il nome nello stem: "forma
  // verbale", "espressione", "frase" secondo quello che sono le opzioni.
  if (subject !== 'inglese' && typeof answer === 'string') {
    const promessa = /^\s*(?:Quale|Che)\s+parola\b/i.test(String(question || ''));
    // la glossa fra parentesi non conta: "hai (verbo avere)" resta una parola
    const nuda = answer.replace(/\([^)]*\)/g, '').trim();
    if (promessa && /\s/.test(nuda)) {
      errors.push({ level: 'error', field: 'question', msg: `la domanda chiede "quale parola" ma la risposta e' un gruppo di parole ("${answer}")` });
    }
  }

  // Dal lotto 40: stem sospeso chiuso dai due punti invece che dai puntini
  // ("Un angolo ottuso è:", "Il perimetro si misura in:"). Un lotto
  // precedente aveva lasciato correre questi 57 casi ritenendoli due punti
  // che introducono un elenco, ma nessuno introduce un elenco: sono le
  // stesse frasi sospese uniformate ai puntini nei lotti 2-6, e le opzioni
  // sono alternative fra cui sceglierne una. Restano fuori le consegne
  // all'imperativo ("Scegli la parola scritta in modo CORRETTO:"), dove i
  // due punti annunciano davvero le scelte.
  if (subject !== 'inglese' && /:\s*$/.test(question || '')
      && !/^(?:Scegli|Indica|Completa|Leggi|Osserva|Metti|Trova|Individua|Collega)\b/.test(question || '')) {
    errors.push({ level: 'error', field: 'question', msg: 'frase sospesa chiusa dai due punti: usare i puntini di sospensione' });
  }

  // Dal lotto 37: il rovescio del difetto del lotto 24. Li' erano frasi
  // sospese chiuse dal punto interrogativo; qui sono domande vere chiuse dai
  // puntini ("Leggi: '...' Che tipo di testo e'..."). Il segnale e' di nuovo
  // la posizione: conta solo l'ultimo segmento, quello dopo l'ultima virgola,
  // punto o citazione chiusa. "Quando disegni l'aula piu' piccola, stai
  // facendo..." finisce con "stai facendo" e resta fuori, perche' li'
  // "quando" apre una subordinata e la sospensione e' voluta. "Chi" non entra
  // nell'elenco: in "Chi inquina un fiume danneggia..." e' un relativo.
  if (subject !== 'inglese' && /\.\.\.\s*$/.test(question || '')) {
    const ultimo = String(question).trim().split(/[,.!?]\s+|['"»]\s+/).pop().trim();
    // Dal lotto 38: la maiuscola conta. Provata la variante che ignora
    // maiuscole e minuscole, produce quattro falsi positivi: in "definito
    // 'morfologicamente vario' perche'...", "diversi strati, come..." e
    // "dove e' piu' sicuro pedalare quando c'e'..." la parola interrogativa
    // e' minuscola perche' non apre la domanda, e i puntini sono giusti.
    if (/^(?:Cosa|Che cosa|Che|Quale|Quali|Qual|Quanto|Quanta|Quanti|Quante|Come|Dove|Perch[ée])\b/.test(ultimo)) {
      errors.push({ level: 'error', field: 'question', msg: `domanda vera chiusa dai puntini invece che dal punto interrogativo ("${ultimo}")` });
    }
  }

  // Dal lotto 35: nelle domande a scelta il "non" che rovescia la risposta va
  // in maiuscolo, come gia' in quindici domande su ventisei ("Quale parola
  // NON e' un sinonimo di 'grande'?"). In minuscolo si legge di sfuggita e la
  // risposta si capovolge. Restano fuori i casi in cui la negazione e' solo
  // un pezzo di una descrizione piu' lunga, riconoscibili dalla "e" che
  // coordina prima ("e non ha sbocco al mare").
  if (subject !== 'inglese'
      && /^(?:Quale|Quali|Che cosa|Cosa|Chi)\b(?![^?]*\se\s[^?]*\bnon\b)[^?]*?\bnon\s+(?:appartiene|è|ha|fa|rientra|vale|serve|contiene|indica|usa|si trova|fa parte|dipende|si dovrebbe|si deve)\b/.test(question || '')) {
    errors.push({ level: 'error', field: 'question', msg: 'domanda a scelta con la negazione in minuscolo: scrivere "NON" in maiuscolo' });
  }

  // Dal lotto 6 delle istanze: "Se la palla e' sopra la sedia, quale
  // espressione descrive bene la posizione?" con risposta "sopra la sedia".
  // Erano 52, tutte di geografia classe 2: la consegna conteneva gia' la
  // risposta parola per parola e bastava ricopiarla. Il controllo guarda
  // solo le domande sulla posizione: in quelle di comprensione ("Read: '...'
  // Why does she...?") la risposta sta nel testo per costruzione.
  // "Leggi: 'Il libro di Giulia e' sul banco.' Dove si trova il libro?" e' una
  // domanda di comprensione: la risposta sta nel brano perche' e' quello
  // l'esercizio, e va lasciata stare.
  if (subject !== 'inglese' && question && answer
      && /Dove si trova|descrive bene la posizione/.test(question)
      && !/^\s*(?:Leggi|Read)\s*:/.test(question)) {
    const a = String(answer).trim();
    if (a.length > 3 && new RegExp(`(?<![\\wàèéìòù])${a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\wàèéìòù])`, 'i').test(question)) {
      errors.push({ level: 'error', field: 'text', msg: `la consegna contiene gia la risposta ("${a}"): basta ricopiarla` });
    }
  }
};
