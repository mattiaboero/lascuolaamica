// Controlli di scripts/lint_content.js: richiesta della domanda confrontata con opzioni e risposta: domande che si rispondono da sole, rimandi a frasi o tabelle mancanti, frasi sospese, punteggiatura finale.
// checkQuestion chiama questa funzione con i campi della domanda e la lista
// errors da riempire.

module.exports = function controlliConsegna(subject, classNum, area, question, options, answer, explanation, difficulty, active, errors) {
  if (/^Quale\s+(?:delle seguenti|di queste)\s+(?:è|e')\s+(?:una|un|un')/.test((question || '').trim())) {
    const def = (options || []).filter((o) => typeof o === 'string'
      && /^(?:Una|Un|Un'|Il|La|Lo)\s+[a-zà-ù]+\s+(?:con|senza|che|di|da)(?![a-zà-ù])/.test(o.trim()));
    if (def.length >= 3) {
      errors.push({ level: 'error', field: 'question', msg: 'consegna — chiede un esempio ("Quale delle seguenti e\' una...") ma le opzioni sono definizioni' });
    }
  }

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

  if (subject !== 'inglese' && /[a-zà-ù]\?\s*$/i.test(question || '')
      && !/\b(?:chi|cosa|quale|quali|qual|quanto|quanta|quanti|quante|dove)\b|perch[ée]|cos['’]|com['’]|qual['’]/i.test(question || '')
      && /,\s*(?:come|quando)\s[^,]*,/i.test(question || '')) {
    const siNo = (options || []).some((o) => typeof o === 'string' && /^\s*(sì|no|vero|falso)\b/i.test(o));
    if (!siNo) {
      errors.push({ level: 'error', field: 'question', msg: 'frase sospesa con "come" o "quando" dentro un inciso: usare i puntini' });
    }
  }

  if (subject !== 'inglese') {
    if (/^Qual è (?:il|la|lo|l')\s+[A-ZÀ-Ù]/.test(String(question || ''))) {
      errors.push({ level: 'error', field: 'question', msg: 'lo stem chiede "qual e\'" di un ente gia\' nominato: serve "che cos\'e\'" o la domanda vera' });
    }
  }

  if (subject !== 'inglese') {
    const d = String(question || '').trim();
    if (/^In questa frase\b/.test(d) && !/['‘][^'’]*[.!?]['’]/.test(d)) {
      errors.push({ level: 'error', field: 'question', msg: 'la domanda dice "In questa frase" ma la frase non e\' citata' });
    }
  }

  if (subject !== 'inglese') {
    const d = String(question || '');
    const rimanda = /Osserva (?:la tabella|il grafico|il diagramma)/i.test(d)
      || /^In un (?:grafico|istogramma|diagramma)\b|^In una tabella\b/i.test(d);
    if (rimanda && !/[|\n]/.test(d)) {
      errors.push({ level: 'error', field: 'question', msg: 'la domanda rimanda a una tabella o a un grafico che non ci sono: i dati sono in linea' });
    }
  }

  if (subject !== 'inglese' && typeof answer === 'string') {
    if (/(?:vuole|richiede|serve)\s+l'apostrofo/i.test(String(question || '')) && /['’]/.test(answer)) {
      errors.push({ level: 'error', field: 'question', msg: `la domanda chiede quale parola vuole l'apostrofo ma la risposta ("${answer}") ce l'ha gia'` });
    }
  }

  if (subject !== 'inglese' && Array.isArray(options)) {
    if (/l'accento (?:scritto|grafico)/i.test(String(question || ''))) {
      const accentate = options.filter((o) => typeof o === 'string' && /[àèéìòóù]/.test(o));
      if (accentate.length > 1) {
        errors.push({ level: 'error', field: 'options', msg: `la domanda chiede quale parola ha l'accento scritto ma ce l'hanno in ${accentate.length}: ${accentate.join(', ')}` });
      }
    }
  }

  if (subject !== 'inglese' && typeof answer === 'string') {
    const nome = String(question || '').trim()
      .match(/^Come si chiama\s+(?:il|la|lo|l'|i|le|gli)\s+([a-zà-ù]+(?:\s+(?:di|del|della|dei|delle)\s+[a-zà-ù]+)?)\s*\?$/);
    if (nome && answer.trim().split(/\s+/).length >= 4) {
      errors.push({ level: 'error', field: 'question', msg: `la domanda nomina gia' "${nome[1]}" e la risposta ne e' la definizione: chiedere "che cos'e'"` });
    }
  }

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

  if (subject !== 'inglese' && typeof answer === 'string') {
    const cardinale = String(question || '')
      .match(/Quale punto cardinale indica\s+(?:il|lo|l')\s*(Nord|Sud|Est|Ovest)/i);
    if (cardinale && answer.trim().toUpperCase() === cardinale[1][0].toUpperCase()) {
      errors.push({ level: 'error', field: 'question', msg: `la domanda nomina "${cardinale[1]}" e la risposta e' la sua iniziale: si risponde da sola` });
    }
  }

  if (subject !== 'inglese') {
    const d = String(question || '').trim();
    if (/^(?:Dove|Come|Quando|Perch[ée]|Quale|Quali|Chi|Che cosa|Cosa)\b[^:?]{0,50}:\s*(?:qual|quale|quali|chi|come|dove|quando|perch[ée]|che cosa|cosa)\b/i.test(d)) {
      errors.push({ level: 'error', field: 'question', msg: 'due domande in fila nello stesso stem: tenerne una sola' });
    }
  }

  if (subject !== 'inglese') {
    const d = String(question || '');
    if (/(?<![a-zà-ùA-ZÀ-Ù])(?:[Qq]uale|[Qq]uali|[Cc]he cosa|[Cc]osa)(?![a-zà-ùA-ZÀ-Ù])[\s\S]{0,40}?(?<![a-zà-ùA-ZÀ-Ù])non(?![a-zà-ùA-ZÀ-Ù])\s+(?:è|appartiene|fa parte|serve|può|sono|rientra|vive|indica)(?![a-zà-ùA-ZÀ-Ù])/.test(d)
        && /\?\s*$/.test(d)) {
      errors.push({ level: 'error', field: 'question', msg: 'domanda a esclusione con "non" in minuscolo: il corpus lo scrive "NON"' });
    }
  }

  if (subject !== 'inglese' && typeof answer === 'string') {
    const promessa = /^\s*(?:Quale|Che)\s+parola\b/i.test(String(question || ''));
    // la glossa fra parentesi non conta: "hai (verbo avere)" resta una parola
    const nuda = answer.replace(/\([^)]*\)/g, '').trim();
    if (promessa && /\s/.test(nuda)) {
      errors.push({ level: 'error', field: 'question', msg: `la domanda chiede "quale parola" ma la risposta e' un gruppo di parole ("${answer}")` });
    }
  }

  if (subject !== 'inglese' && /:\s*$/.test(question || '')
      && !/^(?:Scegli|Indica|Completa|Leggi|Osserva|Metti|Trova|Individua|Collega)\b/.test(question || '')) {
    errors.push({ level: 'error', field: 'question', msg: 'frase sospesa chiusa dai due punti: usare i puntini di sospensione' });
  }

  if (subject !== 'inglese' && /\.\.\.\s*$/.test(question || '')) {
    const ultimo = String(question).trim().split(/[,.!?]\s+|['"»]\s+/).pop().trim();
    if (/^(?:Cosa|Che cosa|Che|Quale|Quali|Qual|Quanto|Quanta|Quanti|Quante|Come|Dove|Perch[ée])\b/.test(ultimo)) {
      errors.push({ level: 'error', field: 'question', msg: `domanda vera chiusa dai puntini invece che dal punto interrogativo ("${ultimo}")` });
    }
  }

  if (subject !== 'inglese'
      && /^(?:Quale|Quali|Che cosa|Cosa|Chi)\b(?![^?]*\se\s[^?]*\bnon\b)[^?]*?\bnon\s+(?:appartiene|è|ha|fa|rientra|vale|serve|contiene|indica|usa|si trova|fa parte|dipende|si dovrebbe|si deve)\b/.test(question || '')) {
    errors.push({ level: 'error', field: 'question', msg: 'domanda a scelta con la negazione in minuscolo: scrivere "NON" in maiuscolo' });
  }

  if (subject !== 'inglese' && question && answer
      && /Dove si trova|descrive bene la posizione/.test(question)
      && !/^\s*(?:Leggi|Read)\s*:/.test(question)) {
    const a = String(answer).trim();
    if (a.length > 3 && new RegExp(`(?<![\\wàèéìòù])${a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\wàèéìòù])`, 'i').test(question)) {
      errors.push({ level: 'error', field: 'text', msg: `la consegna contiene gia la risposta ("${a}"): basta ricopiarla` });
    }
  }
};
