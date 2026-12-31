// Controlli di scripts/lint_content.js: triangoli, rettangoli, cubo, aree, sequenze, divisioni, percentuali, valori approssimati e distrattori numerici.
// checkQuestion chiama questa funzione con i campi della domanda e la lista
// errors da riempire.

module.exports = function controlliMatematica(subject, classNum, area, question, options, answer, explanation, difficulty, active, errors) {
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

  if (/dita di una mano|dita della mano|su una mano/i.test(explanation || '')) {
    const n = Number(String(answer).replace(',', '.'));
    if (Number.isFinite(n) && n > 5) {
      errors.push({ level: 'error', field: 'explanation', msg: `l'aiuto di conteggio non regge il risultato: una mano ha cinque dita, la risposta è ${answer}` });
    }
  }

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

  if (subject !== 'inglese') {
    const e = String(explanation || '');
    if (/Divisione:\s*\d+\s*:\s*\d+/.test(e) || /(?<!\d)\d+:\s+\d+\s*=/.test(e)) {
      errors.push({ level: 'error', field: 'explanation', msg: 'divisione scritta con i due punti: usare il segno ÷' });
    }
  }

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

  if (subject !== 'inglese' && /(?<![a-zà-ùA-ZÀ-Ù])cubo(?![a-zà-ùA-ZÀ-Ù])/i.test(String(explanation || ''))) {
    const ATTESI = { facce: 6, spigoli: 12, vertici: 8 };
    for (const m of String(explanation).matchAll(/(\d+)\s+(facce|spigoli|vertici)(\s+verticali)?/gi)) {
      const atteso = m[3] ? 4 : ATTESI[m[2].toLowerCase()];
      if (Number(m[1]) !== atteso) {
        errors.push({ level: 'error', field: 'explanation', msg: `il cubo non ha ${m[1]} ${m[2]}${m[3] || ''}: ne ha ${atteso}` });
      }
    }
  }

  if (subject !== 'inglese'
      && /rettangol/i.test(String(question || ''))
      && /area\s*=\s*lato\s*×\s*lato/i.test(String(explanation || ''))) {
    errors.push({ level: 'error', field: 'explanation', msg: 'area di un rettangolo spiegata con "lato × lato": è la formula del quadrato' });
  }

  if (subject !== 'inglese'
      && /(?:giardino|campo|terreno|orto)\b[\s\S]{0,60}rettangolare/i.test(String(question || ''))
      && /Area\s*=\s*base\s*×\s*altezza/i.test(String(explanation || ''))) {
    errors.push({ level: 'error', field: 'explanation', msg: 'area di un giardino spiegata con "base × altezza": usare "lunghezza × larghezza"' });
  }

  if (subject !== 'inglese') {
    const approssima = /approssimativamente|all'incirca|(?<![a-zà-ùA-ZÀ-Ù])circa(?![a-zà-ùA-ZÀ-Ù])/i.test(String(question || ''));
    if (approssima && /(?<![a-zà-ùA-ZÀ-Ù])esattamente(?![a-zà-ùA-ZÀ-Ù])/i.test(String(explanation || ''))) {
      errors.push({ level: 'error', field: 'explanation', msg: 'la domanda chiede un valore approssimativo ma la spiegazione dice "esattamente"' });
    }
  }

    const stessoRisultato = String(explanation || '').trim()
      .match(/^Prima:\s*.+?\s*=\s*([\d.,]+)\.\s*Poi:\s*.+?\s*=\s*([\d.,]+)\s*\w*\.$/);
    if (stessoRisultato && stessoRisultato[1] === stessoRisultato[2]) {
      errors.push({ level: 'error', field: 'explanation', msg: `spiegazione in due passi che arrivano tutti e due a ${stessoRisultato[1]}` });
    }
  }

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

  if (subject !== 'inglese' && question) {
    const perc = question.match(/(\d+)\s*(?:persone|alunni|abitanti|studenti|bambini|atleti|spettatori|iscritti)[\s\S]{0,50}?(\d+)\s*%/);
    if (perc && !/,\d/.test(String(answer || '')) && (Number(perc[1]) * Number(perc[2])) % 100 !== 0) {
      errors.push({ level: 'error', field: 'text', msg: `il ${perc[2]}% di ${perc[1]} non e un numero intero: nessuna opzione puo essere esatta` });
    }
  }

  if (subject !== 'inglese' && Array.isArray(options) && explanation && /,\d/.test(String(answer || ''))) {
    const troncato = options
      .map((o) => String(o).trim())
      .find((o) => /^\d+$/.test(o) && new RegExp('(?<!\\d)' + o + ',\\d').test(explanation));
    if (troncato) {
      errors.push({ level: 'error', field: 'options', msg: `distrattore "${troncato}" è un valore della spiegazione troncato dei decimali` });
    }
  }
};
