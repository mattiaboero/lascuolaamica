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
const controlliOpzioni = require('./lint_content/controlli-opzioni');
const controlliSpiegazioni = require('./lint_content/controlli-spiegazioni');
const controlliMatematica = require('./lint_content/controlli-matematica');

function checkQuestion(subject, classNum, area, question, options, answer, explanation, difficulty, active) {
  const errors = [];
  controlliBase(subject, classNum, area, question, options, answer, explanation, difficulty, active, errors);
  controlliTesto(subject, classNum, area, question, options, answer, explanation, difficulty, active, errors);
  controlliGrammatica(subject, classNum, area, question, options, answer, explanation, difficulty, active, errors);
  controlliConsegna(subject, classNum, area, question, options, answer, explanation, difficulty, active, errors);
  controlliOpzioni(subject, classNum, area, question, options, answer, explanation, difficulty, active, errors);
  controlliSpiegazioni(subject, classNum, area, question, options, answer, explanation, difficulty, active, errors);
  controlliMatematica(subject, classNum, area, question, options, answer, explanation, difficulty, active, errors);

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
