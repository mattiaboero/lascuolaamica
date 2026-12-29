// Controlli di scripts/lint_content.js: triangoli, rettangoli, cubo, aree, sequenze, divisioni, percentuali, valori approssimati e distrattori numerici.
// checkQuestion chiama questa funzione con i campi della domanda e la lista
// errors da riempire; i controlli sono quelli che stavano in checkQuestion,
// identici e nello stesso ordine relativo.

module.exports = function controlliMatematica(subject, classNum, area, question, options, answer, explanation, difficulty, active, errors) {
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
};
