// Controlli di scripts/lint_content.js: spiegazioni che non dicono il risultato, che ammettono altre opzioni o nessuna, che ripetono la risposta o non nominano il confronto.
// checkQuestion chiama questa funzione con i campi della domanda e la lista
// errors da riempire; i controlli sono quelli che stavano in checkQuestion,
// identici e nello stesso ordine relativo.

module.exports = function controlliSpiegazioni(subject, classNum, area, question, options, answer, explanation, difficulty, active, errors) {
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
};
