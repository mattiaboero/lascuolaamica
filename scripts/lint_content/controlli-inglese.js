// Controlli di scripts/lint_content.js: domande di inglese, su cui le regex di GRAMMATICA non guardano.
// checkQuestion chiama questa funzione con i campi della domanda e la lista
// errors da riempire.

module.exports = function controlliInglese(subject, classNum, area, question, options, answer, explanation, difficulty, active, errors) {
  if (subject === 'inglese') {
    const d = question || '';

    if (/[.!?](?:'|\)|")?\s*\?\s*$/.test(d) && !/^(?:Which|What|Where|When|Who|Whose|How|Why)(?![a-z])/.test(d)) {
      errors.push({ level: 'error', field: 'question', msg: 'consegna imperativa chiusa dal punto interrogativo ("Complete: \'...\'?")' });
    }

    if (/(?<!_)_{1,2}(?!_)/.test(d)) {
      errors.push({ level: 'error', field: 'question', msg: 'spazio da riempire diverso da "___" (tre underscore)' });
    }

    if (/^(?:Choose|Pick|Select|Find|Match|Complete|Write|Use|Remember)\b[^.?!]{0,80}\.\s*$/.test((explanation || '').trim())) {
      errors.push({ level: 'error', field: 'explanation', msg: 'la spiegazione e una consegna, non spiega niente' });
    }

    {
      const m = /\(([^)]*)\)/.exec(d);
      if (m && /(?<![a-z])(?:adj|adjective|noun|verb|irreg|sing\.|plur\.)(?![a-z])/i.test(m[1])) {
        errors.push({ level: 'error', field: 'question', msg: `nota di redazione fra parentesi nella consegna ("${m[1]}")` });
      }
    }

    (options || []).forEach((o) => {
      if (typeof o === 'string' && /\s\/\s*[—–-]\s*$|^\s*[—–-]\s*\/\s/.test(o)) {
        errors.push({ level: 'error', field: 'options', msg: `opzione con un trattino al posto di uno dei due riempimenti ("${o}")` });
      }
    });

    if (/\bhow many\b|\bwhat number\b|\bhow much\b/i.test(d) && !/^\s*Read\b/i.test(d)
        && typeof answer === 'string' && answer.trim()
        && new RegExp(`(?<![a-z])${answer.trim().toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![a-z])`).test(d.toLowerCase())) {
      errors.push({ level: 'error', field: 'question', msg: `la consegna contiene gia la risposta ("${answer}")` });
    }

    if (/\bWhich\b[^?]*\b(?:is|are)\s+(?:bigger|smaller|longer|shorter|taller|faster|slower|older|newer|higher|lower|heavier|lighter|better|worse)\b/i.test(d)
        && (options || []).length > 2) {
      errors.push({ level: 'error', field: 'question', msg: 'comparativo con piu di due opzioni: per un gruppo ci vuole il superlativo' });
    }

    if (/\bof\s+___/.test(d)) {
      (options || []).forEach((o) => {
        if (typeof o === 'string' && /^(?:an?|the)\s+/i.test(o.trim())) {
          errors.push({ level: 'error', field: 'options', msg: `opzione con articolo dopo "of ___" ("${o}")` });
        }
      });
    }

    if (/(?<![a-zA-Z])Who\s+are\b/.test(d)) {
      errors.push({ level: 'error', field: 'question', msg: '"who" soggetto vuole il verbo al singolare ("Who is...?")' });
    }

    if (/(?<![a-zA-Z])an?\s+___/.test(d) && typeof answer === 'string' && /[a-rt-z]s$/.test(answer.trim())) {
      errors.push({ level: 'error', field: 'question', msg: `articolo singolare davanti allo spazio, ma la risposta e plurale ("${answer}")` });
    }

    if (/'i'/.test(d + ' ' + (explanation || ''))) {
      errors.push({ level: 'error', field: 'explanation', msg: 'il pronome inglese "I" va sempre maiuscolo' });
    }

    {
      const STANZE = '(?:kitchen|bedroom|bathroom|garage|garden|study|hall|attic|basement|living room|dining room|playground|office|roof|library|classroom|gym)';
      const ARREDO = '(?:cupboard|sink|floor|door|window|table|shelf|wall|roof|garden)';
      const doppia = new RegExp(`^${STANZE}\\s+(?:${STANZE}|${ARREDO})$`, 'i');
      (options || []).forEach((o) => {
        if (typeof o === 'string' && doppia.test(o.trim())) {
          errors.push({ level: 'error', field: 'options', msg: `opzione con due luoghi incollati ("${o}"): la domanda chiede una stanza sola` });
        }
      });
    }

    if (/^Read[^:]{0,20}:\s*'/.test(d) && /'\s*$/.test(d) && /\?/.test(d.slice(0, -1))) {
      errors.push({ level: 'error', field: 'question', msg: 'la domanda e dentro il brano fra apici: va messa fuori' });
    }

    if (/^Which (?:body )?parts?\b/.test(d) && !/\bparts\b/.test(d)) {
      const opts = (options || []).filter((o) => typeof o === 'string' && o.trim());
      if (opts.length && opts.every((o) => /[a-rt-z]s$/.test(o.trim()))) {
        errors.push({ level: 'error', field: 'question', msg: 'consegna al singolare ("Which part") con tutte le opzioni al plurale' });
      }
    }

    {
      const m = /comes?\s+(?:right\s+)?(?:after|before)\s+([A-Za-z]+)/.exec(d);
      if (m && (options || []).some((o) => typeof o === 'string' && o.trim().toLowerCase() === m[1].toLowerCase())) {
        errors.push({ level: 'error', field: 'options', msg: `"${m[1]}" e sia nella consegna sia fra le opzioni: non puo' venire dopo o prima di se stesso` });
      }
    }

    if (/\bUsing the same\b|\b(?:the same|previous|above|earlier)\s+(?:\w+\s+)?(?:text|passage|story|reading)\b/i.test(d)) {
      errors.push({ level: 'error', field: 'question', msg: 'rimando a un testo che nella domanda non compare' });
    }

    (options || []).forEach((o) => {
      if (typeof o === 'string' && /^[A-Za-z]+\s*\/\s*[A-Za-z]+\?$/.test(o.trim())) {
        errors.push({ level: 'error', field: 'options', msg: `frammento con il punto interrogativo di troppo ("${o}")` });
      }
    });

    if (/:\s*$/.test(d)) {
      errors.push({ level: 'error', field: 'question', msg: 'consegna chiusa dai due punti: usare il punto' });
    }

    {
      const m = /starts? with ([A-Z])(?![a-z])/.exec(d);
      if (m) {
        const ok = (options || []).filter((o) => typeof o === 'string' && o.trim().toUpperCase().startsWith(m[1]));
        if (ok.length > 1) {
          errors.push({ level: 'error', field: 'options', msg: `piu' di un'opzione comincia con "${m[1]}" (${ok.join(', ')})` });
        }
      }
    }

    if (/\S\s+\.\.\.\s+\S/.test(d)) {
      errors.push({ level: 'error', field: 'question', msg: 'puntini al posto dello spazio da riempire: usare "___"' });
    }

    if (/(?<![a-z])(?:two|three|four|five)\s+___/.test(d)) {
      const opts = (options || []).filter((o) => typeof o === 'string' && o.trim());
      const plurali = opts.filter((o) => /[a-rt-z]s$/.test(o.trim()));
      if (plurali.length === 1 && plurali[0] === answer) {
        errors.push({ level: 'error', field: 'options', msg: `la risposta ("${answer}") e l'unica opzione al plurale: la grammatica la regala` });
      }
    }

    if (/(?:^|[.?!]\s+)(?:Choose|Pick|Select|Complete|Fill|Match|Write|Find)\b[^'"?]*:?\?/.test(d)) {
      errors.push({ level: 'error', field: 'question', msg: 'clausola imperativa chiusa dal punto interrogativo ("Choose the correct word?")' });
    }

    if (/(?<![a-zà-ù])(?:papa|perche|piu|citta|caffe|puo|cosi|gia|pero|liberta|verita)(?![a-zà-ù])/.test(d + ' ' + (explanation || ''))) {
      errors.push({ level: 'error', field: 'question', msg: 'parola italiana senza accento (papà, perché, più...)' });
    }

    if (/\boften\b/.test(d) && /\bevery day\b/.test(d)) {
      errors.push({ level: 'error', field: 'question', msg: '"often" e "every day" nella stessa domanda' });
    }

    (options || []).forEach((o) => {
      if (typeof o === 'string' && /(?<![a-z])(?:nessun|nessuna|articolo|parola|frase|risposta|corrett[oa])(?![a-z])/i.test(o)) {
        errors.push({ level: 'error', field: 'options', msg: `opzione in italiano ("${o}") fra opzioni inglesi` });
      }
    });

    if (/(?<![A-Za-z'])a\s+(?!(?:university|uniform|unicorn|use|used|user|one|euro|european)(?![a-z]))[aeiouAEIOU][a-z]+/.test(d)) {
      errors.push({ level: 'error', field: 'question', msg: 'articolo "a" davanti a vocale (serve "an")' });
    }

    if (/^(?:Complete|Fill in|Fill in the blank|Choose the correct form|Choose the right word)\s*:\s*(?!\s*')/.test(d)) {
      errors.push({ level: 'error', field: 'question', msg: "frase da completare senza apici (\"Complete: 'I ___ happy.'\")" });
    }

    if (d.includes('"')) {
      errors.push({ level: 'error', field: 'question', msg: 'virgolette doppie nella consegna: il corpus cita fra apici singoli' });
    }
  }

  if (subject === 'inglese' && /\b(?:I|You|We|They|He|She|It)\s+uses\b/.test(explanation || '')) {
    errors.push({ level: 'error', field: 'explanation', msg: 'spiegazione inglese con "uses" dopo un pronome: accordo del verbo sbagliato' });
  }
};
