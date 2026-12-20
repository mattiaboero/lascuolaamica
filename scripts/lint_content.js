#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const SUBJECTS = ['matematica', 'problemi', 'italiano', 'inglese', 'civica', 'geografia', 'storia', 'scienze'];
const JSON_DIR = path.join(__dirname, '..', 'json');

// Dati dei controlli (errori comuni, liste di nomi, GRAMMATICA): scripts/lint_content/regole.js.
const controlliBase = require('./lint_content/controlli-base');
const controlliTesto = require('./lint_content/controlli-testo');
const controlliGrammatica = require('./lint_content/controlli-grammatica');
const controlliConsegna = require('./lint_content/controlli-consegna');

function checkQuestion(subject, classNum, area, question, options, answer, explanation, difficulty, active) {
  const errors = [];
  controlliBase(subject, classNum, area, question, options, answer, explanation, difficulty, active, errors);
  controlliTesto(subject, classNum, area, question, options, answer, explanation, difficulty, active, errors);
  controlliGrammatica(subject, classNum, area, question, options, answer, explanation, difficulty, active, errors);
  controlliConsegna(subject, classNum, area, question, options, answer, explanation, difficulty, active, errors);

  // Dal lotto 105: gli stessi nomi non standard del complemento di tempo, ma
  // dentro le opzioni, dove le regex di GRAMMATICA non arrivano.
  (options || []).forEach((o) => {
    if (typeof o === 'string' && /complemento di (?:tempo indeterminato|durata)/i.test(o)) {
      errors.push({ level: 'error', field: 'options', msg: `terminologia — "${o}": il complemento di tempo si dice "continuato"` });
    }
  });

  // Dal lotto 4 delle famiglie: triangolo che non si chiude. Sette domande
  // chiedevano il perimetro di un triangolo impossibile — "lati 7, 14 e 3 cm"
  // non sta in piedi, perche' 7 + 3 non arriva a 14, e un isoscele con base 11
  // e lati 2 nemmeno. Il conto tornava, la figura no: nessun controllo lo
  // vedeva, perche' guardavano tutti l'aritmetica.
  {
    const d = (question || '').trim();
    let lati = null;
    let m = /Triangolo con lati (\d+)\s*cm,\s*(\d+)\s*cm,\s*(\d+)\s*cm/.exec(d);
    if (m) lati = [Number(m[1]), Number(m[2]), Number(m[3])];
    if (!lati) {
      m = /isoscele:?\s*base (\d+)\s*cm,?\s*lati (\d+)\s*cm/.exec(d);
      if (m) lati = [Number(m[1]), Number(m[2]), Number(m[2])];
    }
    if (lati) {
      const [a, b, c] = lati.toSorted((x, y) => x - y);
      if (a + b <= c) {
        errors.push({ level: 'error', field: 'question', msg: `triangolo impossibile: con i lati ${lati.join(', ')} la figura non si chiude` });
      }
    }
  }

  // Dal lotto 1 delle famiglie: sequenza numerica la cui risposta non e' il
  // termine successivo. Tutte e otto le sequenze geometriche del banco avevano
  // per risposta il termine DOPO quello richiesto (2, 8, 32, 128 -> 2048 invece
  // di 512), e i distrattori erano costruiti attorno al valore sbagliato: non
  // c'era nessuna opzione giusta. Il controllo sui calcoli non se ne accorgeva,
  // perche' nella spiegazione non c'era nessuna uguaglianza da verificare.
  {
    const m = /^(?:Completa|Qual è il prossimo numero)\s*:?\s*((?:-?\d+\s*,\s*){2,6})___/.exec((question || '').trim());
    if (m && typeof answer === 'string' && /^-?\d+$/.test(answer.trim())) {
      const nums = (m[1].match(/-?\d+/g) || []).map(Number);
      if (nums.length >= 3) {
        const dif = new Set(nums.slice(1).map((v, i) => v - nums[i]));
        const rap = new Set(nums.slice(1).map((v, i) => nums[i] ? v / nums[i] : NaN));
        let atteso = null;
        if (dif.size === 1) atteso = nums[nums.length - 1] + [...dif][0];
        else if (rap.size === 1 && Number.isFinite([...rap][0])) atteso = nums[nums.length - 1] * [...rap][0];
        if (atteso !== null && Number(answer) !== atteso) {
          errors.push({ level: 'error', field: 'answer', msg: `sequenza: il termine successivo e ${atteso}, la risposta dice ${answer}` });
        }
      }
    }
  }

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

  // Dal lotto 25: la spiegazione canonica esisteva in tre forme incoerenti
  // (apici singoli 854, virgolette doppie 855, risposta nuda 685). Il corpus
  // cita fra apici singoli ovunque (2749 volte contro 6), quindi la forma
  // canonica e' quella; le virgolette doppie restano solo quando la risposta
  // contiene un apostrofo e gli apici si chiuderebbero nel punto sbagliato.
  // Il confronto e' con la stringa esatta: cosi' il controllo verifica insieme
  // il formato e il fatto che la spiegazione citi davvero la risposta giusta.
  // La spiegazione che ripete la risposta e basta ("La risposta corretta è
  // 'x'.", "The correct answer is \"x\".") non insegna nulla: chi sbaglia
  // rilegge l'opzione che ha gia' scartato. Erano 2.056, riscritte tutte a
  // blocchi di cinquanta; questa regola impedisce che la formula rientri.
  // Il confronto e' sulla stringa intera: una spiegazione che cita la risposta
  // e poi spiega perche' e' giusta passa senza problemi.
  // Dal lotto 109: "5 + 1 = 6. Bastano le dita di una mano!". L'aiuto suggerito
  // non regge il risultato: su una mano ci sono cinque dita, e sei non ci
  // stanno. Il conto era giusto, quindi check_math_explanations non vedeva
  // nulla; il difetto sta fra il numero e il consiglio che lo accompagna.
  // "Contiamoli sulle dita" senza "una" resta ammesso: le mani sono due.
  if (/dita di una mano|dita della mano|su una mano/i.test(explanation || '')) {
    const n = Number(String(answer).replace(',', '.'));
    if (Number.isFinite(n) && n > 5) {
      errors.push({ level: 'error', field: 'explanation', msg: `l'aiuto di conteggio non regge il risultato: una mano ha cinque dita, la risposta è ${answer}` });
    }
  }

  {
    const testo = (explanation || '').trim();
    const val = String(answer).trim().replace(/[.]$/, '');
    const citato = val.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const vuota = new RegExp(`^(?:La risposta corretta è|The correct answer is)\\s*["'\u201c\u2018]?${citato}["'\u201d\u2019]?\\.?$`, 'i');
    // Le domande disattivate (640 civica, doppioni tolti dal banco) restano nel
    // file ma non arrivano a nessuno: riscriverle sarebbe lavoro per un testo
    // che il sito non mostra.
    if (active !== false && vuota.test(testo)) {
      errors.push({ level: 'error', field: 'explanation', msg: 'spiegazione che ripete solo la risposta: dire perché è giusta, non ripetere l\'opzione' });
    }
  }

  // Dal lotto 52: la famiglia delle spiegazioni di sequenza, chiusa per intero.
  // I lotti 39, 49 e 51 l'avevano affrontata tre volte con tre regex diverse,
  // una per ogni formulazione incontrata ("il primo elemento è", "l'elemento
  // centrale è", "nella successione corretta"), e ogni volta ne restava
  // fuori un'altra: "Il primo elemento della successione è mi vesto" erano
  // le ultime sedici. Il criterio adesso non elenca piu' le formulazioni:
  // se la spiegazione parla di un "elemento" e finisce citando esattamente
  // la risposta senza apici, il valore va fra apici. Cosi' non serve
  // aggiornare la regola quando compare una variante nuova.
  if (subject !== 'inglese' && typeof answer === 'string' && /\belemento\b/.test(explanation || '')) {
    // Niente \b davanti a "è": e' non un carattere di parola, e prima c'e' uno
    // spazio, quindi quel confine non esiste e la regola non scatterebbe mai.
    // Settima volta in questa campagna, la seconda in due lotti.
    const coda = String(explanation).trim().match(/(?:^|\s)è\s+(.+?)\.?$/);
    if (coda && coda[1].trim() === answer.trim() && !/["']/.test(coda[1])) {
      errors.push({ level: 'error', field: 'explanation', msg: `valore citato senza apici nella spiegazione di una sequenza: "${coda[1]}"` });
    }
  }

  // Dal lotto 50: spiegazione inglese con il verbo alla terza persona dopo un
  // soggetto che non la vuole ("They uses are.", "I uses am."). Il template
  // incollava il pronome davanti a "uses" senza accordarlo, e il risultato e'
  // inglese sbagliato in una domanda che insegna proprio l'accordo del verbo
  // essere. "Painting uses brushes" resta fuori: li' il soggetto e' un nome.
  // --- Lotti di inglese ---------------------------------------------------
  // Le regex di GRAMMATICA sono scritte per l'italiano e sull'inglese non
  // guardano quasi niente: i controlli sulle domande di inglese stanno qui.
  if (subject === 'inglese') {
    const d = question || '';

    // Dal lotto 1: consegna imperativa chiusa dal punto interrogativo
    // ("Complete: 'A ___ can fly.'?"). "Complete" non e' una domanda: il punto
    // interrogativo resta appeso dopo il punto della frase da completare.
    // Quando la consegna comincia davvero con una parola interrogativa il "?"
    // e' suo e va tenuto ("Which question matches the answer 'Yes, I have.'?").
    if (/[.!?](?:'|\)|")?\s*\?\s*$/.test(d) && !/^(?:Which|What|Where|When|Who|Whose|How|Why)(?![a-z])/.test(d)) {
      errors.push({ level: 'error', field: 'question', msg: 'consegna imperativa chiusa dal punto interrogativo ("Complete: \'...\'?")' });
    }

    // Dal lotto 1: lo spazio da riempire e' tre underscore in 358 consegne e
    // due in 30. Una lunghezza sola, altrimenti sembrano esercizi diversi.
    if (/(?<!_)_{1,2}(?!_)/.test(d)) {
      errors.push({ level: 'error', field: 'question', msg: 'spazio da riempire diverso da "___" (tre underscore)' });
    }

    // Dal lotto 2: la spiegazione e' una consegna rivolta all'alunno ("Choose
    // the Italian sentence with the same meaning.", "Pick the sentence that
    // matches the time clue."). Dopo aver risposto il bambino si aspetta il
    // perche' e trova un'istruzione. In dodici casi la consegna non stava
    // nemmeno nella domanda, che era la sola frase inglese da tradurre.
    if (/^(?:Choose|Pick|Select|Find|Match|Complete|Write|Use|Remember)\b[^.?!]{0,80}\.\s*$/.test((explanation || '').trim())) {
      errors.push({ level: 'error', field: 'explanation', msg: 'la spiegazione e una consegna, non spiega niente' });
    }

    // Dal lotto 19: nota di redazione rimasta fra parentesi nella consegna
    // ("(most interesting, short adj 'big')"). Le parentesi del banco danno un
    // suggerimento al bambino — "(cat)", "(to be)", "(talking about a girl,
    // Sofia)" — non annotazioni grammaticali per chi scrive.
    {
      const m = /\(([^)]*)\)/.exec(d);
      if (m && /(?<![a-z])(?:adj|adjective|noun|verb|irreg|sing\.|plur\.)(?![a-z])/i.test(m[1])) {
        errors.push({ level: 'error', field: 'question', msg: `nota di redazione fra parentesi nella consegna ("${m[1]}")` });
      }
    }

    // Dal lotto 17: opzione a due spazi in cui uno dei due e' un trattino, cioe'
    // "qui non va niente" ("brushes / —"). E' una convenzione che il bambino
    // non ha mai visto, e nell'unico caso in cui c'era la frase risultante era
    // pure sbagliata ("She brushes always her teeth").
    (options || []).forEach((o) => {
      if (typeof o === 'string' && /\s\/\s*[—–-]\s*$|^\s*[—–-]\s*\/\s/.test(o)) {
        errors.push({ level: 'error', field: 'options', msg: `opzione con un trattino al posto di uno dei due riempimenti ("${o}")` });
      }
    });

    // Dal lotto 17: la consegna dice gia' la risposta ("Count and choose: six
    // apples are drawn. How many apples?"). Restano fuori le domande di
    // comprensione, dove trovare il numero dentro il brano e' l'esercizio.
    if (/\bhow many\b|\bwhat number\b|\bhow much\b/i.test(d) && !/^\s*Read\b/i.test(d)
        && typeof answer === 'string' && answer.trim()
        && new RegExp(`(?<![a-z])${answer.trim().toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![a-z])`).test(d.toLowerCase())) {
      errors.push({ level: 'error', field: 'question', msg: `la consegna contiene gia la risposta ("${answer}")` });
    }

    // Dal lotto 15+16: comparativo in una consegna che offre piu' di due
    // opzioni ("Which number is bigger?" con quattro numeri). Il comparativo
    // confronta due cose, per un gruppo ci vuole il superlativo — ed e' una
    // distinzione che il banco insegna altrove, in eng-5-uso_guidato-9165.
    if (/\bWhich\b[^?]*\b(?:is|are)\s+(?:bigger|smaller|longer|shorter|taller|faster|slower|older|newer|higher|lower|heavier|lighter|better|worse)\b/i.test(d)
        && (options || []).length > 2) {
      errors.push({ level: 'error', field: 'question', msg: 'comparativo con piu di due opzioni: per un gruppo ci vuole il superlativo' });
    }

    // Dal lotto 14: dopo "a bowl of ___" o "a glass of ___" nessuna opzione
    // puo' cominciare con un articolo: "a bowl of a table" non e' sbagliato,
    // e' malformato, e la risposta finiva per essere l'unica senza articolo.
    if (/\bof\s+___/.test(d)) {
      (options || []).forEach((o) => {
        if (typeof o === 'string' && /^(?:an?|the)\s+/i.test(o.trim())) {
          errors.push({ level: 'error', field: 'options', msg: `opzione con articolo dopo "of ___" ("${o}")` });
        }
      });
    }

    // Dal lotto 13: "Who are in the garden?". In inglese "who" come soggetto
    // vuole il verbo al singolare, anche quando la risposta e' plurale.
    if (/(?<![a-zA-Z])Who\s+are\b/.test(d)) {
      errors.push({ level: 'error', field: 'question', msg: '"who" soggetto vuole il verbo al singolare ("Who is...?")' });
    }

    // Dal lotto 13: articolo "a"/"an" davanti allo spazio da riempire con una
    // risposta plurale ("I use a ___ to cut paper" con 'scissors').
    if (/(?<![a-zA-Z])an?\s+___/.test(d) && typeof answer === 'string' && /[a-rt-z]s$/.test(answer.trim())) {
      errors.push({ level: 'error', field: 'question', msg: `articolo singolare davanti allo spazio, ma la risposta e plurale ("${answer}")` });
    }

    // Dal lotto 12: il pronome inglese "I" scritto minuscolo fra apici. In
    // inglese si scrive sempre maiuscolo, anche in mezzo alla frase. Il difetto
    // l'ho introdotto io nel lotto 3, generando le spiegazioni del verbo "to
    // be" da una lista di soggetti messi tutti in minuscolo.
    if (/'i'/.test(d + ' ' + (explanation || ''))) {
      errors.push({ level: 'error', field: 'explanation', msg: 'il pronome inglese "I" va sempre maiuscolo' });
    }

    // Dal lotto 11: opzione con due stanze incollate senza niente in mezzo
    // ("study garden", "dining room garden"): sono due luoghi diversi, non un
    // luogo dal nome lungo.
    {
      const STANZE = '(?:kitchen|bedroom|bathroom|garage|garden|study|hall|attic|basement|living room|dining room|playground|office|roof|library|classroom|gym)';
      // Dal lotto 15: anche stanza + arredo ("kitchen sink", "living room
      // floor"). La domanda chiede una stanza e quella non lo e'.
      const ARREDO = '(?:cupboard|sink|floor|door|window|table|shelf|wall|roof|garden)';
      const doppia = new RegExp(`^${STANZE}\\s+(?:${STANZE}|${ARREDO})$`, 'i');
      (options || []).forEach((o) => {
        if (typeof o === 'string' && doppia.test(o.trim())) {
          errors.push({ level: 'error', field: 'options', msg: `opzione con due luoghi incollati ("${o}"): la domanda chiede una stanza sola` });
        }
      });
    }

    // Dal lotto 10: la domanda finita dentro il brano da leggere ("Read: 'The
    // train leaves at half past two. ... How much time does Lucy have?'"). Il
    // brano sta fra apici e la domanda va fuori, come nelle altre 60 "Read:".
    if (/^Read[^:]{0,20}:\s*'/.test(d) && /'\s*$/.test(d) && /\?/.test(d.slice(0, -1))) {
      errors.push({ level: 'error', field: 'question', msg: 'la domanda e dentro il brano fra apici: va messa fuori' });
    }

    // Dal lotto 9: "Which part do you clap?" con knees, hands, shoulders e toes:
    // la consegna e' al singolare e tutte e quattro le opzioni al plurale.
    // Le domande miste vanno bene (li' singolare e plurale convivono e nessuno
    // dei due regala la risposta): il difetto e' l'accordo con tutte.
    if (/^Which (?:body )?parts?\b/.test(d) && !/\bparts\b/.test(d)) {
      const opts = (options || []).filter((o) => typeof o === 'string' && o.trim());
      if (opts.length && opts.every((o) => /[a-rt-z]s$/.test(o.trim()))) {
        errors.push({ level: 'error', field: 'question', msg: 'consegna al singolare ("Which part") con tutte le opzioni al plurale' });
      }
    }

    // Dal lotto 8: "Which day comes after Thursday?" con Thursday fra le
    // opzioni. Un giorno non viene dopo se stesso: e' un distrattore che non
    // puo' essere scelto da nessuno, quindi le opzioni vere diventano tre.
    {
      // Minuscole comprese: giorni e mesi sono maiuscoli in inglese, le
      // stagioni no, e "Which season comes after summer?" aveva summer fra
      // le opzioni proprio come i giorni del lotto 8.
      const m = /comes?\s+(?:right\s+)?(?:after|before)\s+([A-Za-z]+)/.exec(d);
      if (m && (options || []).some((o) => typeof o === 'string' && o.trim().toLowerCase() === m[1].toLowerCase())) {
        errors.push({ level: 'error', field: 'options', msg: `"${m[1]}" e sia nella consegna sia fra le opzioni: non puo' venire dopo o prima di se stesso` });
      }
    }

    // Dal lotto 8: rimando a un testo che nella domanda non c'e' ("Using the
    // same house text: What is downstairs?"). Ogni domanda si legge da sola.
    if (/\bUsing the same\b|\b(?:the same|previous|above|earlier)\s+(?:\w+\s+)?(?:text|passage|story|reading)\b/i.test(d)) {
      errors.push({ level: 'error', field: 'question', msg: 'rimando a un testo che nella domanda non compare' });
    }

    // Dal lotto 7: opzione a frammento "X / Y?" con il punto interrogativo, che
    // pero' sta gia' in fondo alla consegna ("___ they ___ (swim) in the pool?").
    (options || []).forEach((o) => {
      if (typeof o === 'string' && /^[A-Za-z]+\s*\/\s*[A-Za-z]+\?$/.test(o.trim())) {
        errors.push({ level: 'error', field: 'options', msg: `frammento con il punto interrogativo di troppo ("${o}")` });
      }
    });

    // Dal lotto 7: consegna chiusa dai due punti invece che dal punto
    // ("Choose the correct sentence about a pencil:").
    if (/:\s*$/.test(d)) {
      errors.push({ level: 'error', field: 'question', msg: 'consegna chiusa dai due punti: usare il punto' });
    }

    // Dal lotto 6: consegna che chiede la parola che comincia con una lettera,
    // ma piu' di un'opzione comincia con quella lettera ("Which month starts
    // with J and comes after May?" con July, January e June fra le opzioni:
    // anche July comincia per J e viene dopo maggio).
    {
      const m = /starts? with ([A-Z])(?![a-z])/.exec(d);
      if (m) {
        const ok = (options || []).filter((o) => typeof o === 'string' && o.trim().toUpperCase().startsWith(m[1]));
        if (ok.length > 1) {
          errors.push({ level: 'error', field: 'options', msg: `piu' di un'opzione comincia con "${m[1]}" (${ok.join(', ')})` });
        }
      }
    }

    // Dal lotto 6: puntini di sospensione al posto dello spazio da riempire
    // ("January is the ... month of the year.").
    if (/\S\s+\.\.\.\s+\S/.test(d)) {
      errors.push({ level: 'error', field: 'question', msg: 'puntini al posto dello spazio da riempire: usare "___"' });
    }

    // Dal lotto 5: consegna con "two/three ___" dove la risposta e' l'unica
    // opzione al plurale ("I have two ___" fra nose, mouth, hands e head).
    // Il bambino non deve sapere che le mani sono due: gli basta cercare la -s.
    if (/(?<![a-z])(?:two|three|four|five)\s+___/.test(d)) {
      const opts = (options || []).filter((o) => typeof o === 'string' && o.trim());
      const plurali = opts.filter((o) => /[a-rt-z]s$/.test(o.trim()));
      if (plurali.length === 1 && plurali[0] === answer) {
        errors.push({ level: 'error', field: 'options', msg: `la risposta ("${answer}") e l'unica opzione al plurale: la grammatica la regala` });
      }
    }

    // Dal lotto 4: clausola imperativa chiusa dal punto interrogativo, senza
    // che di mezzo ci sia una citazione ("Choose the correct English word?",
    // "Choose the correct sentence:?"). Quando fra l'imperativo e il "?" c'e'
    // una citazione il punto interrogativo e' della frase citata e va tenuto
    // ("Complete: '___ are you from?'").
    if (/(?:^|[.?!]\s+)(?:Choose|Pick|Select|Complete|Fill|Match|Write|Find)\b[^'"?]*:?\?/.test(d)) {
      errors.push({ level: 'error', field: 'question', msg: 'clausola imperativa chiusa dal punto interrogativo ("Choose the correct word?")' });
    }

    // Dal lotto 3: parola italiana senza accento dentro una domanda di inglese
    // ("What is the English word for 'papa'?" invece di 'papà'). L'italiano
    // qui e' la lingua di partenza della traduzione e va scritto giusto.
    if (/(?<![a-zà-ù])(?:papa|perche|piu|citta|caffe|puo|cosi|gia|pero|liberta|verita)(?![a-zà-ù])/.test(d + ' ' + (explanation || ''))) {
      errors.push({ level: 'error', field: 'question', msg: 'parola italiana senza accento (papà, perché, più...)' });
    }

    // Dal lotto 3: "often" e "every day" nella stessa consegna si contraddicono
    // ("Where do you often eat lunch every day?").
    if (/\boften\b/.test(d) && /\bevery day\b/.test(d)) {
      errors.push({ level: 'error', field: 'question', msg: '"often" e "every day" nella stessa domanda' });
    }

    // Dal lotto 2: opzione in italiano fra opzioni inglesi ("nessun articolo"
    // fra a, an e the).
    (options || []).forEach((o) => {
      if (typeof o === 'string' && /(?<![a-z])(?:nessun|nessuna|articolo|parola|frase|risposta|corrett[oa])(?![a-z])/i.test(o)) {
        errors.push({ level: 'error', field: 'options', msg: `opzione in italiano ("${o}") fra opzioni inglesi` });
      }
    });

    // Dal lotto 2: articolo "a" davanti a vocale ("a ant"). Restano fuori le
    // parole che cominciano per vocale ma si leggono con la semiconsonante.
    if (/(?<![A-Za-z'])a\s+(?!(?:university|uniform|unicorn|use|used|user|one|euro|european)(?![a-z]))[aeiouAEIOU][a-z]+/.test(d)) {
      errors.push({ level: 'error', field: 'question', msg: 'articolo "a" davanti a vocale (serve "an")' });
    }

    // Dal lotto 1: la frase da completare sta fra apici singoli in 158 consegne
    // e nuda in 38. Non e' solo estetica: senza apici due esercizi identici
    // sembravano diversi e tre coppie di doppioni sono rimaste nascoste.
    // Nota: il lookahead deve saltare gli spazi da solo. Con /:\s*(?!')/ la
    // regex fa backtracking, \s* si accontenta di zero spazi e il lookahead
    // finisce per guardare lo spazio invece dell'apice: scattava su tutte e
    // 196 le consegne, anche quelle gia' a posto.
    if (/^(?:Complete|Fill in|Fill in the blank|Choose the correct form|Choose the right word)\s*:\s*(?!\s*')/.test(d)) {
      errors.push({ level: 'error', field: 'question', msg: "frase da completare senza apici (\"Complete: 'I ___ happy.'\")" });
    }

    // Dal lotto 1: la parola o la frase citata nella consegna sta fra apici
    // singoli in 500 domande e fra virgolette doppie in 35.
    if (d.includes('"')) {
      errors.push({ level: 'error', field: 'question', msg: 'virgolette doppie nella consegna: il corpus cita fra apici singoli' });
    }
  }

  if (subject === 'inglese' && /\b(?:I|You|We|They|He|She|It)\s+uses\b/.test(explanation || '')) {
    errors.push({ level: 'error', field: 'explanation', msg: 'spiegazione inglese con "uses" dopo un pronome: accordo del verbo sbagliato' });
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

  // Dal lotto 48: domanda al plurale con la spiegazione canonica al singolare
  // ("Quali parti della pianta stanno sotto terra?" spiegata con "La parte
  // corretta e' 'radici'."). Nelle domande sorelle il numero coincide, quindi
  // il disallineamento segnala che uno dei due e' stato cambiato da solo.
  if (subject !== 'inglese' && /^Quali\s/.test(question || '')
      // Niente \b dopo "è": in JavaScript una lettera accentata non e' un
      // carattere di parola, quindi fra "è" e lo spazio non c'e' nessun
      // confine e la regola non scatterebbe mai. Sesta volta in questa
      // campagna (lotti 10, 14, 15, 24, 37 e ora 48).
      // Solo i template che nominano la cosa ("La parte corretta", "La parola
      // corretta"): "La risposta corretta" parla della risposta, non
      // dell'oggetto, e con una domanda al plurale sta benissimo.
      && /^L[ae]\s+(?:parte|funzione|parola|stagione|trasformazione)\s+corretta\s+è(?=\s|$)/.test(explanation || '')) {
    errors.push({ level: 'error', field: 'explanation', msg: 'domanda al plurale e spiegazione canonica al singolare' });
  }

  // Dal lotto 69: spiegazione che ammette che nessuna opzione risponde alla
  // domanda. ita-4-lingua-9322 chiedeva quale parola della frase avesse un
  // prefisso negativo e la sua stessa spiegazione diceva "Tra le opzioni
  // date, nessuna ha un prefisso negativo". Il difetto era documentato per
  // iscritto e nessun controllo lo guardava.
  if (subject !== 'inglese') {
    const ammissione = String(explanation || '')
      .match(/nessun[ao]\s+(?:delle\s+)?(?:opzioni|risposte)\b|nessuna\s+ha\s+un\b|la risposta corretta avrebbe\b|non (?:compare|è|c'è) tra le opzioni\b/i);
    if (ammissione) {
      errors.push({ level: 'error', field: 'explanation', msg: `la spiegazione ammette che la domanda non ha risposta ("${ammissione[0]}")` });
    }
  }

  // Dal lotto 68: domanda che chiede il numero maggiore o minore fra quattro
  // numeri, con la spiegazione che ne confronta solo una parte ("0,7 e'
  // maggiore degli altri numeri proposti"). Chi sbaglia scegliendo un numero
  // che la spiegazione non nomina non trova scritto perche' e' sbagliato.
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

  // Dal lotto 62: rettangolo con la larghezza maggiore della lunghezza ("18 m
  // di larghezza e 5 m di lunghezza"). Tre casi: scambiate le etichette, i
  // numeri e quindi la risposta restano quelli.
  if (subject !== 'inglese') {
    const lati = String(question || '')
      .match(/(\d+(?:[.,]\d+)?)\s*m\w*\s+di\s+larghezza\s+e\s+(\d+(?:[.,]\d+)?)\s*m\w*\s+di\s+lunghezza/i)
      || String(question || '').match(/largo\s+(\d+(?:[.,]\d+)?)\s*m\w*\s+e\s+lungo\s+(\d+(?:[.,]\d+)?)\s*m/i);
    if (lati) {
      const larga = Number(lati[1].replace(',', '.'));
      const lunga = Number(lati[2].replace(',', '.'));
      if (larga > lunga) {
        errors.push({ level: 'error', field: 'question', msg: `rettangolo con la larghezza (${lati[1]}) maggiore della lunghezza (${lati[2]})` });
      }
    }
  }

  // Dal lotto 61: spiegazione in due passi dove il primo non calcola niente e
  // ripete solo i numeri del secondo ("Prima: 320 mattoni / 8 operai. Poi:
  // 320 / 8 = 40."). Sedici casi, uniti in un passo solo che tiene le parole
  // del primo e il risultato del secondo. E' la variante senza ripetizione
  // letterale della regola del lotto 27, che confrontava i due passi con una
  // backreference e quindi vedeva solo i testi identici.
  if (subject !== 'inglese') {
    const passi = String(explanation || '').trim()
      .match(/^Prima:\s*(.+?)\.\s*Poi:\s*(.+?)\s*=\s*(.+?)\.?$/);
    if (passi && !passi[1].includes('=')) {
      const n1 = passi[1].match(/\d+(?:[.,]\d+)?/g) || [];
      const n2 = passi[2].match(/\d+(?:[.,]\d+)?/g) || [];
      if (n1.length && n1.join('|') === n2.join('|')) {
        errors.push({ level: 'error', field: 'explanation', msg: `spiegazione in due passi dove il primo ripete i numeri del secondo senza calcolare ("${passi[1]}")` });
      }
    }
    // Dal lotto 96: la domanda chiede quale parola e' scritta correttamente e
  // la spiegazione ammette che lo sono anche altre opzioni ("'Pane' e 'mela'
  // sono scritte correttamente"). Erano tre risposte giuste su quattro.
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

  // Dal lotto 95: domanda di confronto con i dati in linea ("lunedi' 12
  // presenze, martedi' 15, mercoledi' 9") e spiegazione che si ferma al
  // numero ("15 e' il numero maggiore") senza dire a quale giorno
  // corrisponde: chi sbaglia non trova la risposta, trova solo il conto.
  // Dal lotto 97 la regola vale anche per le domande di posizione ("quale
  // colore e' al secondo posto?"), che hanno lo stesso difetto.
  // I nomi vanno cercati con [a-zà-ù] e non con \w: in JavaScript \w le lettere
  // accentate non le prende, e "lunedi'" restava fuori.
  if (subject !== 'inglese' && typeof answer === 'string') {
    const d = String(question || '');
    const dati = /[a-zà-ùA-ZÀ-Ù]+\s+\d+[^,]{0,15},\s*[a-zà-ùA-ZÀ-Ù]+\s+\d+/.test(d);
    const confronto = /(?:più|meno|maggiore|minore|probabile|posto|primo|second[oa]|ultim[oa])/i.test(d);
    if (dati && confronto && !String(explanation || '').toLowerCase().includes(answer.trim().toLowerCase())) {
      errors.push({ level: 'error', field: 'explanation', msg: `la spiegazione del confronto non nomina la risposta ("${answer}")` });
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

  // Dal lotto 88: divisione scritta con i due punti invece di ÷ ("Divisione:
  // 28: 4 = 7"), mentre 694 spiegazioni usano il segno. Gli orari restano
  // fuori: "dalle 16:10 alle 17:10" non ha lo spazio dopo i due punti, e la
  // prima forma pretende la parola "Divisione".
  if (subject !== 'inglese') {
    const e = String(explanation || '');
    if (/Divisione:\s*\d+\s*:\s*\d+/.test(e) || /(?<!\d)\d+:\s+\d+\s*=/.test(e)) {
      errors.push({ level: 'error', field: 'explanation', msg: 'divisione scritta con i due punti: usare il segno ÷' });
    }
  }

  // Dal lotto 87: contenitore e contenuto incompatibili, segno che il
  // generatore ha combinato due modelli ("In un astuccio ci sono 7 libri").
  // La tabella e' volutamente stretta: elenca solo le coppie impossibili
  // viste davvero, perche' "astuccio con 26 adesivi" o "libreria con 32
  // scaffali" sono verosimili e non vanno segnalate.
  if (subject !== 'inglese') {
    const IMPOSSIBILI = {
      astuccio: /(?:libri|palloni|biciclette|sedie|scatoloni)/i,
      portamonete: /(?:libri|matite|palloni)/i,
      pollaio: /(?:libri|matite|automobili)/i,
    };
    const d = String(question || '');
    for (const [contenitore, vietati] of Object.entries(IMPOSSIBILI)) {
      const m = d.match(new RegExp(`(?<![a-zà-ù])${contenitore}(?![a-zà-ù])[^.?!]{0,40}?\\d+\\s+([a-zà-ù]+)`, 'i'));
      if (m && vietati.test(m[1])) {
        errors.push({ level: 'error', field: 'question', msg: `contenitore e contenuto incompatibili: "${contenitore}" con "${m[1]}"` });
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

  // Dal lotto 76: conteggi sbagliati sul cubo. mat-5-geometria-012 diceva
  // "8 spigoli verticali": i verticali sono 4, gli spigoli in tutto 12. Il
  // cubo ha 6 facce, 12 spigoli, 8 vertici, e sono numeri fissi: si possono
  // controllare.
  if (subject !== 'inglese' && /(?<![a-zà-ùA-ZÀ-Ù])cubo(?![a-zà-ùA-ZÀ-Ù])/i.test(String(explanation || ''))) {
    const ATTESI = { facce: 6, spigoli: 12, vertici: 8 };
    for (const m of String(explanation).matchAll(/(\d+)\s+(facce|spigoli|vertici)(\s+verticali)?/gi)) {
      const atteso = m[3] ? 4 : ATTESI[m[2].toLowerCase()];
      if (Number(m[1]) !== atteso) {
        errors.push({ level: 'error', field: 'explanation', msg: `il cubo non ha ${m[1]} ${m[2]}${m[3] || ''}: ne ha ${atteso}` });
      }
    }
  }

  // Dal lotto 93: area di un rettangolo spiegata con "lato × lato", che e' la
  // formula del quadrato.
  if (subject !== 'inglese'
      && /rettangol/i.test(String(question || ''))
      && /area\s*=\s*lato\s*×\s*lato/i.test(String(explanation || ''))) {
    errors.push({ level: 'error', field: 'explanation', msg: 'area di un rettangolo spiegata con "lato × lato": è la formula del quadrato' });
  }

  // Dal lotto 76: area di un giardino spiegata con "base x altezza". Un
  // giardino ha lunghezza e larghezza, e le domande le nominano cosi'.
  if (subject !== 'inglese'
      && /(?:giardino|campo|terreno|orto)\b[\s\S]{0,60}rettangolare/i.test(String(question || ''))
      && /Area\s*=\s*base\s*×\s*altezza/i.test(String(explanation || ''))) {
    errors.push({ level: 'error', field: 'explanation', msg: 'area di un giardino spiegata con "base × altezza": usare "lunghezza × larghezza"' });
  }

  // Dal lotto 75: la domanda chiede un valore approssimativo e la spiegazione
  // risponde "esattamente", contraddicendola; in sto-5-linea_del_tempo-9152
  // l'opzione giusta era anche l'unica precisa (324) fra tre numeri tondi, e
  // si riconosceva senza fare il conto.
  if (subject !== 'inglese') {
    const approssima = /approssimativamente|all'incirca|(?<![a-zà-ùA-ZÀ-Ù])circa(?![a-zà-ùA-ZÀ-Ù])/i.test(String(question || ''));
    if (approssima && /(?<![a-zà-ùA-ZÀ-Ù])esattamente(?![a-zà-ùA-ZÀ-Ù])/i.test(String(explanation || ''))) {
      errors.push({ level: 'error', field: 'explanation', msg: 'la domanda chiede un valore approssimativo ma la spiegazione dice "esattamente"' });
    }
  }

  // Dal lotto 73: variante con i conti diversi ma lo stesso risultato
    // ("Prima: 52 / 4 = 13. Poi: 1/4 di 52 = 13 carte."): il secondo passo
    // riscrive il primo in un'altra notazione, non aggiunge un calcolo.
    const stessoRisultato = String(explanation || '').trim()
      .match(/^Prima:\s*.+?\s*=\s*([\d.,]+)\.\s*Poi:\s*.+?\s*=\s*([\d.,]+)\s*\w*\.$/);
    if (stessoRisultato && stessoRisultato[1] === stessoRisultato[2]) {
      errors.push({ level: 'error', field: 'explanation', msg: `spiegazione in due passi che arrivano tutti e due a ${stessoRisultato[1]}` });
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

  // Dal lotto 32: in un problema con la risposta numerica, il numero della
  // risposta non compare da nessuna parte nella spiegazione. In
  // pro-4-due_operazioni-9100 la spiegazione dimostrava 84 mentre la
  // risposta segnata era 44, e 84 non era nemmeno fra le opzioni: il
  // controllo aritmetico non se ne accorgeva, perche' tutte le uguaglianze
  // erano giuste. Le spiegazioni in colonna restano fuori: li' il risultato
  // si compone cifra per cifra e non compare mai intero.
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

  // Dal lotto 31: la spiegazione scrive il risultato con il punto delle
  // migliaia ("48 x 36 = 1.728") mentre l'opzione da scegliere e' "1728". Il
  // bambino confronta due stringhe diverse, e in italiano il punto separa
  // anche i decimali in altri contesti. Il controllo scatta solo quando il
  // numero senza punto e' davvero una delle opzioni, quindi le cifre grandi
  // che non compaiono fra le risposte (80.000 km di strade) restano libere.
  if (subject !== 'inglese' && Array.isArray(options) && explanation) {
    const opzioni = new Set(options.filter((o) => typeof o === 'string').map((o) => o.trim()));
    const disallineato = (explanation.match(/\b\d{1,3}\.\d{3}\b/g) || [])
      .find((n) => opzioni.has(n.replace(/\./g, '')));
    if (disallineato) {
      errors.push({ level: 'error', field: 'explanation', msg: `numero scritto "${disallineato}" nella spiegazione ma "${disallineato.replace(/\./g, '')}" fra le opzioni` });
    }
  }

  // Dal lotto 1 delle istanze: 41 spiegazioni non contenevano il risultato.
  // "Qual e' il risultato di 88757 + 49966?" era spiegata con "Allinea le
  // cifre per colonne e somma da destra": il metodo c'e', il numero no, e il
  // bambino che ha sbagliato resta senza risposta. Le altre 392 di aritmetica
  // il risultato lo dicono, quindi erano loro l'eccezione.
  if (subject !== 'inglese' && explanation && /^\d{2,}$/.test(String(answer || '').trim())
      && !explanation.includes(String(answer).trim())) {
    errors.push({ level: 'error', field: 'explanation', msg: `la spiegazione non dice mai il risultato (${answer})` });
  }

  // Dal lotto 7 delle istanze: "Completa la sequenza: 10, 11, 12, 13, ___"
  // con le opzioni 14, 11, 12, 13. Tre numeri su quattro erano gia' scritti
  // nella consegna: si vede a colpo d'occhio che l'unico nuovo e' il 14, e
  // si risponde senza aver capito la regola. Erano 46, otto delle quali con
  // tre distrattori gia' visibili.
  if (subject !== 'inglese' && question && Array.isArray(options)
      && /[Cc]ompleta|prossimo numero|numero manca|numero completa|Continua la sequenza/.test(question)) {
    const termini = new Set((question.match(/\d+/g) || []));
    const ripetuto = options
      .map((o) => String(o).trim())
      .find((o) => o !== String(answer).trim() && termini.has(o));
    if (ripetuto) {
      errors.push({ level: 'error', field: 'options', msg: `il distrattore "${ripetuto}" e gia fra i termini della sequenza: non e una scelta` });
    }
  }

  // Dal lotto 3 delle istanze: "In un paese vivono 295 persone. Il 30% ha
  // meno di 18 anni" fa 88,5, e la spiegazione scriveva "30% di 295 = 88".
  // L'uguaglianza e' falsa e fra le quattro opzioni la risposta esatta non
  // c'era: chi calcolava bene non trovava il proprio numero. Erano 15.
  if (subject !== 'inglese' && question) {
    // Dal lotto 4: la prima versione elencava solo persone e alunni, e "554
    // atleti, il 10%" le passava sotto. Gli sconti in euro restano fuori:
    // li' la risposta e' decimale ("82,50") ed e' giusta cosi'.
    const perc = question.match(/(\d+)\s*(?:persone|alunni|abitanti|studenti|bambini|atleti|spettatori|iscritti)[\s\S]{0,50}?(\d+)\s*%/);
    if (perc && !/,\d/.test(String(answer || '')) && (Number(perc[1]) * Number(perc[2])) % 100 !== 0) {
      errors.push({ level: 'error', field: 'text', msg: `il ${perc[2]}% di ${perc[1]} non e un numero intero: nessuna opzione puo essere esatta` });
    }
  }

  // Dal lotto 5 delle famiglie: fra le opzioni di "Un casco costa 110 euro,
  // sconto del 25%" c'era 27, cioe' lo sconto 27,50 troncato. Il distrattore
  // non corrisponde a nessun errore che un bambino possa fare: e' solo il
  // numero giusto con i decimali buttati via, e accanto a una risposta con la
  // virgola sembra un refuso.
  if (subject !== 'inglese' && Array.isArray(options) && explanation && /,\d/.test(String(answer || ''))) {
    const troncato = options
      .map((o) => String(o).trim())
      .find((o) => /^\d+$/.test(o) && new RegExp('(?<!\\d)' + o + ',\\d').test(explanation));
    if (troncato) {
      errors.push({ level: 'error', field: 'options', msg: `distrattore "${troncato}" è un valore della spiegazione troncato dei decimali` });
    }
  }

  // Dal lotto 29: la domanda chiede quale opzione NON rientra in una categoria,
  // ma la spiegazione afferma che ci rientrano tutte ("Quale parola NON
  // appartiene alla famiglia di 'acqua'?" con "Tutte le parole appartengono
  // alla famiglia di 'acqua'"). Cosi' la domanda non ha nessuna risposta
  // giusta. E' il secondo caso del genere nella campagna, dopo quello del
  // lotto 23, e in tutti e due il segnale era la spiegazione che si
  // contraddiceva da sola.
  if (subject !== 'inglese' && /\bNON\b/.test(question || '')
      && /\b(?:Tutte|Tutti)\b[^.]{0,70}\b(?:appartengono|sono|hanno|derivano|contengono|indicano)\b/.test(explanation || '')) {
    errors.push({ level: 'error', field: 'explanation', msg: 'domanda che chiede quale opzione NON rientra, ma la spiegazione dice che ci rientrano tutte: nessuna risposta è giusta' });
  }

  // Dal lotto 25: la spiegazione ammette come valido anche un distrattore
  // ("prima vengono i nonni (o i bisnonni)" con "I bisnonni" fra le opzioni).
  // Se la spiegazione stessa concede l'alternativa, la domanda non ha una sola
  // risposta giusta. Serve il confronto con le opzioni, quindi sta qui e non
  // fra le regex di GRAMMATICA.
  if (subject !== 'inglese' && Array.isArray(options) && explanation) {
    const senzaSegni = (s) => String(s).toLowerCase().replace(/[^a-zà-ù ]+/g, ' ').replace(/\s+/g, ' ').trim();
    const distrattori = options.filter((o) => o !== answer).map(senzaSegni);
    for (const m of explanation.matchAll(/\((?:o|oppure)\s+([^)]{2,40})\)/gi)) {
      if (distrattori.includes(senzaSegni(m[1]))) {
        errors.push({ level: 'error', field: 'explanation', msg: `la spiegazione ammette come valido anche il distrattore "${m[1]}"` });
      }
    }
  }

  return errors;
}

function processSubject(subject) {
  const jsonFile = path.join(JSON_DIR, `${subject}.json`);

  if (!fs.existsSync(jsonFile)) {
    return { subject, total: 0, errors: 0, warnings: 0, details: [] };
  }

  const data = JSON.parse(fs.readFileSync(jsonFile, 'utf-8'));

  let questions = [];
  for (const v of Object.values(data)) {
    if (Array.isArray(v)) {
      questions = v;
      break;
    }
  }

  let totalErrors = 0;
  let totalWarnings = 0;
  const errorDetails = [];

  questions.forEach((q, idx) => {
    const errs = checkQuestion(
      subject,
      q.class,
      q.area,
      q.question,
      q.options,
      q.answer,
      q.explanation,
      q.difficulty,
      q.active
    );

    errs.forEach(err => {
      if (err.level === 'error') {
        totalErrors++;
      } else if (err.level === 'warn') {
        totalWarnings++;
      }

      // Store first few errors per subject for reporting
      if (errorDetails.length < 10) {
        errorDetails.push({
          idx,
          id: q.id,
          field: err.field,
          msg: err.msg,
          level: err.level,
        });
      }
    });
  });

  return {
    subject,
    total: questions.length,
    errors: totalErrors,
    warnings: totalWarnings,
    details: errorDetails,
  };
}

function main() {
  console.log('\n=== Content Linting Report ===\n');

  let totalErrors = 0;
  let totalWarnings = 0;

  console.log(`${'Subject'.padEnd(15)} ${'Total'.padEnd(8)} ${'Errors'.padEnd(8)} ${'Warnings'.padEnd(8)}`);
  console.log('='.repeat(50));

  const results = [];

  SUBJECTS.forEach(subject => {
    const result = processSubject(subject);
    results.push(result);

    console.log(`${result.subject.padEnd(15)} ${String(result.total).padEnd(8)} ${String(result.errors).padEnd(8)} ${String(result.warnings).padEnd(8)}`);

    totalErrors += result.errors;
    totalWarnings += result.warnings;
  });

  console.log('='.repeat(50));
  console.log(`${'TOTAL'.padEnd(15)} ${''.padEnd(8)} ${String(totalErrors).padEnd(8)} ${String(totalWarnings).padEnd(8)}\n`);

  // Print error details
  if (totalErrors > 0 || totalWarnings > 0) {
    console.log('=== First errors/warnings (per subject) ===\n');
    results.forEach(result => {
      if (result.details.length > 0) {
        console.log(`${result.subject}:`);
        result.details.slice(0, 3).forEach(detail => {
          const prefix = detail.level === 'error' ? '❌' : '⚠️ ';
          console.log(`  ${prefix} [id: ${detail.id}] ${detail.field}: ${detail.msg}`);
        });
        console.log();
      }
    });
  }

  if (totalErrors > 0) {
    console.log(`\n❌ ${totalErrors} blocking error(s) found.\n`);
    process.exit(1);
  } else if (totalWarnings > 0) {
    console.log(`\n⚠️  ${totalWarnings} warning(s) found (not blocking).\n`);
    process.exit(0);
  } else {
    console.log('✅ All content checks passed.\n');
    process.exit(0);
  }
}

main();
