// Dati dei controlli di scripts/lint_content.js: errori comuni, regex dei
// difetti del generatore, liste di nomi e regole di accordo (GRAMMATICA).
// scripts/check_grammar_rules.js prova GRAMMATICA e legge da qui le liste
// NOMI_PERSONA_F e NOMI_PERSONA_M.

// Italian linguistic patterns to check
const COMMON_MISTAKES = {
  accents: [
  // Attenzione ai falsi positivi: "una" e' pronome quando precede un verbo
  // ("nessuna delle due impedisce l'altra", "senza che una impedisca"), e li'
  // l'elisione non si fa. Capitato scrivendo le spiegazioni: si gira la frase.
    { pattern: /\bperche\b/gi, message: 'missing accent: "perche" → "perché"' },
    { pattern: /\bpoiche\b/gi, message: 'missing accent: "poiche" → "poiché"' },
    { pattern: /\bbenche\b/gi, message: 'missing accent: "benche" → "benché"' },
    { pattern: /\bfinche\b/gi, message: 'missing accent: "finche" → "finché"' },
    { pattern: /\bqual'\s*è\b/g, message: 'should be "qual è" (no apostrophe)' },
    // Truncated accented words: these spellings are unambiguously wrong in Italian.
    // Skipped when the correctly-accented counterpart also appears (intentional teaching contrast).
    { pattern: /\b(citta|universita|societa|liberta|verita|qualita|attivita|identita|virtu|gioventu)\b/gi,
      check: (text) => !hasAccentedCounterpart(text),
      message: 'missing final accent on a truncated word (e.g. "citta" → "città")' },
  ],
  spacing: [
    { pattern: /\s{2,}/g, message: 'double or multiple spaces' },
    // I tre puntini che segnano un vuoto ("più ... di") vogliono lo spazio prima.
    { pattern: /\s+(?:[,;:!?]|\.(?!\.\.))/g, message: 'space before punctuation' },
  ],
};

// Truncated-accent pairs (bare → accented). Used to suppress false positives in
// ortografia questions that deliberately quote the wrong form next to the right one.
const ACCENT_PAIRS = {
  citta: 'città', universita: 'università', societa: 'società', liberta: 'libertà',
  verita: 'verità', qualita: 'qualità', attivita: 'attività', identita: 'identità',
  virtu: 'virtù', gioventu: 'gioventù',
};
function hasAccentedCounterpart(text) {
  const lower = text.toLowerCase();
  for (const [bare, accented] of Object.entries(ACCENT_PAIRS)) {
    if (new RegExp(`\\b${bare}\\b`, 'i').test(lower) && lower.includes(accented)) return true;
  }
  return false;
}

// Common typos
const TYPOS = ['the', 'tha', 'yuo', 'recieve', 'occured', 'knowwn'];

// Red-flag patterns surfaced by the F3 pedagogical QA review.
const GENERATOR_META = /ricontroll|aggiorno (la )?risposta|ricalcolo|aggiorno risposta|come (assistente|modello)|non posso rispondere/i;
const SELF_CONTRADICTION = /tutte le opzioni conteng|tutte.{0,30}derivano.{0,30}ma scegliamo|scegliamo la più comune|ma 'questa' è la più/i;
const ANOMALOUS_ACCENT = /[íúÍÚ]/; // acute on i/u — not used in standard Italian (which uses ì/ù grave)
// D3: dangling cross-references. A quiz question is served standalone and shuffled,
// so any pointer to another question/number/"above" is a broken artifact (e.g. the
// scienze "nella domanda n.X" batch culled in 4.11.4). Checked on the QUESTION field
// only — explanations legitimately say things like "nella domanda indiretta l'ordine…".
const DANGLING_REFERENCE = /\bdomanda\s+n\.?\s*\d+|\bdomanda precedente\b|\b(come visto|vedi|figura|immagine)\s+(qui\s+)?sopra\b|nell'esercizio precedente/i;

// Accordo grammaticale rotto dalla sostituzione del nome nei template generati.
// Origine reale: una famiglia di problemi diceva "richiede 8 burro (in grammi).
// Quante burro (in grammi) servono...", e la stessa causa aveva prodotto "Un
// borsa", "Nella laboratorio", "Quante biscotti" in 55 domande su tre materie.
// I nomi negli elenchi sono quelli davvero presenti nel corpus; le esclusioni
// sono deliberate e verificate: "sale" (stanze, non il sale), "moto" (il moto di
// rivoluzione in scienze), "zuccheri" (plurale legittimo in biologia), "caffè"
// (numerabile: "tre caffè").
const NOMI_MASSA = 'burro|zucchero|farina|farine|latte|olio|pane|riso|miele|marmellata|panna';
// I nomi aggiunti dal lotto 58 (ghiaccio, sole, cielo...) vengono da un
// difetto vero: "tra la neve e la ghiaccio". Dedurre il genere da una regex
// non si puo': "moto", "foto", "radio", "mano" sono femminili nonostante la
// finale, quindi l'elenco resta esplicito.
const NOMI_MASCHILI = 'biscotti|cioccolatini|panini|euro|libri|quaderni|grammi|millilitri|litri|alunni|bambini|laboratorio|parco|negozio|cortile|magazzino|giardino|astuccio|frutteto|campo|ghiaccio|sole|vento|fiume|lago|monte|bosco|cielo|suolo|terreno|calore|corpo|sangue|cuore|cervello|denaro|lavoro|giorno|mese|numero|gruppo|regno|paese|popolo|pianeta|colore|peso|volume|suono|rumore|movimento|piede|braccio|naso|occhio|orecchio|lamponi|mirtilli|acini|evidenziatori|pennarelli|pastelli|adesivi|palloncini|uccellini|cioccolatini|bonbon';
const NOMI_FEMMINILI = 'borsa|giacca|scarpe|maglietta|penna|matita|aula|palestra|biblioteca|fattoria|figurine|caramelle|pagine|mele|cameretta|cucina|stanza|classe|scuola|finestra|porta|piscina|libreria|cartoleria';
const NOMI_PROPRI_F = 'Giulia|Monica|Sara|Anna|Chiara|Elena|Marta|Sofia|Alice|Beatrice|Laura|Giorgia|Ilaria|Martina|Valentina|Francesca|Paola|Silvia|Carla|Nadia|Aisha|Fatima|Lucia|Irene|Camilla|Emma|Noemi|Greta|Viola|Rita|Luisa|Giada|Elisa|Sara';
// Nomi propri di persona presenti nel corpus. In italiano il genere del pronome
// dipende dal referente e nessuna regex lo deduce dal testo, quindi le due liste
// vanno enumerate: check_grammar_rules.js rilegge il corpus a ogni build e
// fallisce se compare un nome che non sta in nessuna delle due, cosi' la lista
// non puo' restare indietro in silenzio (era gia' successo due volte).
const NOMI_PERSONA_F = 'Ada|Aisha|Alice|Amina|Amy|Anna|Arianna|Asel|Bea|Beatrice|Chiara|Claudia|Elena|Elisa|Emma|Fatima|Francesca|Gaia|Giada|Giorgia|Giulia|Grace|Irene|Julia|Laura|Lea|Lena|Lisa|Lucy|Maria|Marina|Marta|Martina|Mei|Mia|Monica|Nadia|Nina|Olivia|Paola|Priya|Rima|Roberta|Sara|Sarah|Serena|Sofia|Valentina|Yasmin|Amira|Leila|Lin|Samira';
const NOMI_PERSONA_M = 'Ahmed|Alessandro|Amir|Andrea|Carlo|Dan|Daniele|Davide|Emilio|Fabio|Filippo|Francesco|Gianni|Giacomo|Giorgio|Giovanni|Giulio|Ivo|Jack|Jake|Leo|Lorenzo|Luca|Luigi|Marco|Marino|Mario|Matteo|Mattia|Mike|Nicola|Omar|Paolo|Paul|Pedro|Peter|Pietro|Riccardo|Roberto|Sam|Simone|Soren|Stefano|Tom|Tommaso|Yusuf|Idris|Karim|Kofi|Tariq|Youssef';
const VERBI_DATIVO = 'rimane|resta|restano|rimangono|serve|servono|applicano|danno|chiedono';
// Nomi femminili plurali usati nei problemi col prezzo unitario: "4 magliette a
// 18 euro l'uno" e' l'accordo rotto dal template, che era scritto per "libri".
const NOMI_FEMMINILI_PREZZO = 'magliette|sciarpe|maglie|matite|penne|granite|figurine|caramelle|scarpe|borse|gonne';
const GRAMMATICA = [
  { pattern: /\((?:in|espress[oa] in)\s+(?:grammi|chilogrammi|metri|centimetri|litri|minuti|euro|km|kg|cm|ml)\)/i,
    msg: 'unita di misura tra parentesi dopo il nome (artefatto di template: "8 burro (in grammi)" invece di "8 grammi di burro")' },
  { pattern: new RegExp(`\\b\\d+\\s+(?:${NOMI_MASSA})\\b`, 'i'),
    msg: 'numero seguito da un nome non numerabile senza unita di misura (es. "8 burro")' },
  { pattern: new RegExp(`\\bquant[ei]\\s+(?:${NOMI_MASSA})\\b`, 'i'),
    msg: 'quanti/quante davanti a un nome non numerabile (serve "quanto" o l\'unita di misura)' },
  { pattern: new RegExp(`\\bquante\\s+(?:${NOMI_MASCHILI})\\b`, 'i'), msg: 'accordo: "quante" davanti a un nome maschile' },
  { pattern: new RegExp(`\\bquanti\\s+(?:${NOMI_FEMMINILI})\\b`, 'i'), msg: 'accordo: "quanti" davanti a un nome femminile' },
  { pattern: new RegExp(`\\b(?:un|il)\\s+(?:${NOMI_FEMMINILI})\\b`, 'i'), msg: 'accordo: articolo maschile davanti a un nome femminile' },
  { pattern: new RegExp(`(?<![a-zà-ùA-ZÀ-Ù])(?:la|una|della|nella|alla|dalla|sulla)\\s+(?:${NOMI_MASCHILI})(?![a-zà-ùA-ZÀ-Ù])`, 'i'),
    msg: 'accordo: articolo o preposizione femminile davanti a un nome maschile (es. "la ghiaccio")' },
  { pattern: new RegExp(`\\bnel\\s+(?:${NOMI_FEMMINILI})\\b`, 'i'), msg: 'accordo: "nel" davanti a un nome femminile' },
  { pattern: /\b(?:un)\s+(?:zaino|zucchero|studente|spazzolino|stadio)\b/i, msg: 'serve "uno" davanti a z- o s+consonante (es. "uno zaino")' },
  // Participio maschile davanti a un soggetto femminile: stessa causa, il
  // template e' scritto per un nome maschile e il nome viene sostituito.
  { pattern: new RegExp(`\\b(?:fatto|finito|riempito|costruito|usato)\\s+(?:una|la|un')\\s*(?:${NOMI_FEMMINILI}|chiave|finestra)\\b`, 'i'),
    msg: 'accordo: participio maschile con un soggetto femminile (es. "fatto una finestra")' },
  { pattern: /\b(?:nella|della|alla|la)\s+(?:aula|arancia|automobile|entrata|isola|uscita|ora)\b/i,
    msg: "manca l'elisione davanti a vocale (es. \"nella aula\" invece di \"nell'aula\")" },
  // Trovate dal lotto di prova sulle domande a scheletro unico: participio
  // maschile dopo un nome femminile plurale nelle spiegazioni ("10 lumache
  // rimasti") e frase che inizia con un nome comune senza articolo.
  { pattern: /\b\d+\s+[a-zà-ù]{4,}e\s+(?:rimast|finit|vendut|mangiat|comprat|raccolt|usat|pres|pers|contat|distribuit|arrivat|cadut|nat|cresciut|colorat|piantat|sistemat|regalat|trovat)i\b/i,
    msg: 'accordo: participio maschile dopo un nome femminile plurale (es. "10 lumache rimasti")' },
  { pattern: /\b(?:gomme|figurine|matite|caramelle|mele|pere|banane|carote|ciliegine|fragole|farfalle|capre|penne|scatole|monete|conchiglie|palline|pagine|magliette|sciarpe)\b[^.?!]*[.?!][^.?!]*\bQuanti\s+ne\b/,
    soloDomanda: true,
    msg: 'accordo: "Quanti ne" riferito a un nome femminile (serve "Quante ne")' },
  { pattern: /^(?:Gatto|Cane|Sasso|Albero|Fiore|Sedia|Tavolo|Acqua|Pietra|Legno|Vetro|Ferro|Pesce|Nuvola|Farfalla|Uccello|Cavallo|Ape|Roccia|Neve|Pioggia|Vento|Sabbia|Erba|Foglia|Automobile|Fungo|Matita)\s+(?:è|era|ha)(?=\s|$)/,
    msg: "manca l'articolo a inizio frase (es. \"Gatto è un essere\" invece di \"Il gatto è un essere\")" },
  // In italiano una domanda non puo' finire con una preposizione: se la frase e'
  // sospesa e sono le opzioni a completarla, va chiusa con i puntini. Il corpus
  // usava entrambe le forme (374 con i puntini, 204 col punto interrogativo);
  // uniformato nella 4.12.55. La copula ("...il tempo è?") resta fuori dalla
  // regola: li' il punto interrogativo puo' essere corretto ("Che ore sono?").
  { pattern: /\b(?:in|di|dal|dalla|dallo|con|per|su|tra|fra|a|attraverso|verso|senza)\?\s*$/i,
    soloDomanda: true,
    msg: 'domanda che termina con una preposizione sospesa: usare i puntini di sospensione (es. "serve a...")' },
  // Stesse frasi sospese, altre due forme trovate col secondo lotto: chiuse con
  // un articolo o una preposizione articolata invece che con una preposizione
  // semplice, e chiuse col punto invece che col punto interrogativo. Nessuna
  // delle due puo' chiudere una frase italiana, quindi non servono eccezioni.
  // Il /i finale e' assente di proposito: "contiene il suono GLI?" cita un
  // gruppo di lettere in maiuscolo, non usa un articolo.
  // Dal lotto 37: il \b iniziale faceva scattare la regola su "agli dèi?",
  // perche' in JavaScript una lettera accentata non e' un carattere di parola
  // e fra "è" e "i" c'e' un confine: l'alternativa "i" trovava l'ultima
  // lettera di "dèi". E' la quinta volta in questa campagna che \b apre un
  // confine dentro una parola accentata. Serve il lookbehind esplicito.
  { pattern: /(?<![a-zà-ùA-ZÀ-Ù])(?:il|lo|la|i|gli|le|un|uno|una|nel|nello|nella|nei|negli|nelle|del|dello|della|dei|degli|delle|al|allo|alla|ai|agli|alle|sul|sulla|sui|sulle|col|coi)\?\s*$/,
    soloDomanda: true,
    msg: 'domanda che termina con un articolo o una preposizione articolata: usare i puntini di sospensione' },
  // Dal lotto 53: la stessa cosa con l'articolo eliso ("si forma un'?",
  // "avviene l'?"). La regola sopra elenca le forme intere e non vedeva
  // queste quattro. L'articolo deve essere preceduto da uno spazio: in
  // "la doppia 'l'?" e "il verbo 'run'?" l'apostrofo chiude una citazione.
  { pattern: /(?<=\s)(?:un|l|dell|nell|all|sull|dall|quest)['’]\s*\?\s*$/,
    soloDomanda: true,
    msg: "domanda che termina con un articolo eliso: usare i puntini di sospensione" },
  { pattern: /\b(?:a|ad|da|di|in|con|su|per|tra|fra|e|o|ma|perché|più|meno|il|lo|la|i|gli|le|un|uno|una|nel|nella|nei|nelle|del|della|dei|delle|al|alla|ai|alle|dal|dalla|verso)\.\s*$/i,
    soloDomanda: true,
    msg: 'frase sospesa chiusa con un punto: usare i puntini di sospensione' },
  // Trovate dal lotto 4: doppio punto interrogativo e domanda senza alcuna
  // punteggiatura finale ("...il tempo è" senza ne' "?" ne' puntini).
  { pattern: /\?\?/, soloDomanda: true, msg: 'doppio punto interrogativo' },
  // Dal lotto 5: pronome maschile con un soggetto femminile. La regola nomina i
  // nomi propri usati nel corpus, perche' in italiano il genere del pronome
  // dipende dal referente e nessuna regex lo deduce dal testo.
  { pattern: new RegExp(`\\b(?:${NOMI_PERSONA_F})\\b(?:(?!\\b(?:${NOMI_PERSONA_M})\\b)[\\s\\S])*\\bgli\\s+(?:${VERBI_DATIVO})\\b`),
    msg: 'pronome maschile "gli" con un soggetto femminile (es. "Sara ... gli rimane")' },
  { pattern: /\b(?:una famiglia|una bambina|una signora|una maestra|una nonna|una mamma|una ragazza|una turista)\b(?:(?!\b(?:un|il|lo)\s)[\s\S])*\bgli\s+(?:rimane|resta|restano|rimangono|serve|servono)\b/i,
    msg: 'pronome maschile "gli" con un soggetto femminile comune (es. "Una famiglia ... gli rimane")' },
  { pattern: new RegExp(`\\b\\d+\\s+(?:${NOMI_FEMMINILI_PREZZO})\\s+a\\s+[\\d,]+\\s+euro\\s+l'uno\\b`, 'i'),
    msg: `accordo: "l'uno" con un nome femminile (serve "l'una", es. "4 magliette a 18 euro l'una")` },
  // Dal lotto 93: participio maschile con un nome femminile contato ("6 api
  // rimasti").
  { pattern: /(?<![a-zà-ùA-ZÀ-Ù])(?:api|mele|pere|caramelle|figurine|palline|matite|penne|galline|arance|banane|fragole|pesche|uova|monete|foglie|scatole|torte)\s+(?:rimasti|restati|contati|venduti|mangiati|usati|distribuiti)(?![a-zà-ùA-ZÀ-Ù])/i,
    msg: 'accordo: participio maschile con un nome femminile (es. "6 api rimasti")' },
  // Dal lotto 106: spiegazione in due passi dove il primo non calcola niente,
  // ripete solo un dato della domanda ("Prima: 47 conchiglie al giorno. Poi:
  // 47 x 6 = 282"). Restano fuori i primi passi che un conto lo fanno davvero,
  // anche a parole ("dalle 20:15 alle 22:00 passano 1 ora e 45 minuti") o che
  // verificano una condizione ("verifica 47 > 30").
  { pattern: /^\s*(?:Prima|Passo 1)\s*:\s*(?!(?:[^.]*(?:passano|verifica|restano|mancano|rimangono|\d{1,2}:\d{2})))[^.=+×÷–−]*\.\s*(?:Poi|Passo 2)\s*:/,
    soloSpiegazione: true,
    msg: 'primo passo che non calcola niente: ripete un dato della domanda' },
  // Dal lotto 105: nomi non standard del complemento che risponde a "per
  // quanto tempo?". Nella grammatica scolastica i due complementi di tempo
  // sono "determinato" e "continuato": "durata" e "indeterminato" erano usati
  // nel corpus come sinonimi, con tre nomi diversi per la stessa cosa.
  { pattern: /complemento di (?:tempo indeterminato|durata)/i,
    msg: 'terminologia: il complemento di tempo si dice "continuato", non "durata" o "indeterminato"' },
  // Dal lotto 103: apertura con le virgolette doppie e chiusura con l'apice
  // ("l'articolo e' \"i'. Si dice 'i libri\"."). L'apostrofo dell'elisione non
  // conta, perche' li' l'apice e' seguito da una lettera.
  { pattern: /"[^"\n]{0,40}[a-zà-ùA-ZÀ-Ù]'(?![a-zà-ùA-ZÀ-Ù])/,
    msg: 'virgolette incrociate: aperte con " e chiuse con \'' },
  // Dal lotto 103: "per mia sorella" non e' un complemento di termine, che e'
  // introdotto da "a"; con "per" e' complemento di fine o di vantaggio.
  { pattern: /complemento di termine[\s\S]{0,120}?(?<![a-zà-ùA-ZÀ-Ù])[Pp]er\s+(?:mia|mio|il|la|lo|un|una|i|le|gli)(?![a-zà-ù])|(?<![a-zà-ùA-ZÀ-Ù])[Pp]er\s+(?:mia|mio|il|la|lo|un|una|i|le|gli)\s+[a-zà-ù]+[\s\S]{0,120}?complemento di termine/,
    msg: 'errore di contenuto: il complemento di termine e introdotto da "a", non da "per"' },
  // Dal lotto 102: "una" non elisa davanti a nome o aggettivo che inizia per
  // vocale ("una aula", "una informazione", "una enorme sfera"). Restano
  // fuori i verbi, dove "una" e' pronome ("una usa solo il blu"), e i testi
  // che mostrano di proposito le due forme, riconoscibili perche' contengono
  // anche "un'<stessa parola>".
  { pattern: /(?<![a-zà-ùA-ZÀ-Ù])una\s+(?!(?:usa|usava|ha|aveva|era|entra|esce|arriva|apre|aiuta|indica|occupa|offre|ospita|illumina|evita|elimina|esiste|inizia|impara|insegna|esprime|unisce|ordina|ama|abita)(?![a-zà-ù]))([aeiouAEIOU][a-zà-ùA-ZÀ-Ù]{3,})(?![a-zà-ùA-ZÀ-Ù])(?![\s\S]*un'\1)/,
    msg: 'elisione mancante: "una" davanti a vocale vuole l\'apostrofo (es. "un\'aula")' },
  // Dal lotto 101: "qual e' la probabilita' di ottenere testa o croce?" ha per
  // risposta 1, non 1/2: la disgiunzione copre tutti gli esiti possibili.
  { pattern: /probabilit[aà][^?.]{0,50}(?:testa\s+o\s+croce|croce\s+o\s+testa|pari\s+o\s+dispari)/i,
    soloDomanda: true,
    msg: 'errore di contenuto: la probabilita di una disgiunzione esaustiva e 1 ("testa o croce")' },
  // Dal lotto 100: "solo il quadrato ha 4 lati" e' falso, i lati di un
  // poligono non sono esclusivi di una sola figura (anche rettangolo, rombo,
  // trapezio e parallelogramma ne hanno 4).
  { pattern: /(?<![a-zà-ùA-ZÀ-Ù])[Ss]olo\s+il\s+(?:quadrato|rettangolo|rombo|trapezio|parallelogramma|triangolo)\b[^.]{0,30}\b\d+\s+lati/,
    msg: 'errore di contenuto: il numero di lati non e\' esclusivo di una sola figura ("solo il quadrato ha 4 lati")' },
  // Dal lotto 1 delle famiglie: "larga 24 m e lunga 16 m". E' la stessa cosa
  // vista nel lotto 62 ("X m di larghezza e Y m di lunghezza") e nel 93
  // ("largo X e lungo Y"), ma con l'aggettivo al femminile e l'unita' in mezzo,
  // e le due regole scritte allora non la prendevano.
  { pattern: /larg[ao]\s+(\d+)\s*m\s+e\s+lung[ao]\s+(\d+)\s*m/,
    controllo: (m) => Number(m[1]) > Number(m[2]),
    msg: 'la larghezza e maggiore della lunghezza' },
  // Dal lotto 1 delle famiglie: indice nudo lasciato nella consegna
  // ("migliorare l'osservazione n.27"). Era il numero progressivo con cui la
  // domanda e' stata generata, e per il bambino non vuol dire niente.
  { pattern: /(?<![a-zà-ù])n\.\s*\d+/,
    soloDomanda: true,
    msg: 'indice progressivo lasciato nella consegna ("osservazione n.27")' },
  // Dal lotto 99: pronome atono di genere sbagliato, ereditato da un template
  // scritto per un nome femminile ("42 biscotti. Le mette in confezioni").
  { pattern: /(?<![a-zà-ùA-ZÀ-Ù])(?:biscotti|panini|libri|quaderni|pastelli|palloni|fogli|cioccolatini|gelati|bicchieri|sassi|fiori|alberi|dolci|mattoni|lamponi|pennarelli|donuts|croissant|muffin|krapfen)\b[^.!?]{0,40}[.!?]\s*[Ll]e\s+(?:mette|divide|distribuisce|sistema|conta|dispone|ripone|confeziona)(?![a-zà-ùA-ZÀ-Ù])/,
    msg: 'accordo: pronome femminile "le" riferito a un nome maschile plurale (es. "42 biscotti. Le mette")' },
  // Dal lotto 99: "entrambi" nella spiegazione quando i due soggetti della
  // domanda sono entrambi femminili ("Giulia... e Monica... di entrambi").
  { pattern: new RegExp(`(?<![a-zà-ùA-ZÀ-Ù])(?:${NOMI_PROPRI_F})\\s+ha\\s+[^.?]{0,60}\\se\\s+(?:${NOMI_PROPRI_F})\\s+(?:ne\\s+)?ha\\s+[\\s\\S]{0,200}?(?<![a-zà-ùA-ZÀ-Ù])entrambi(?![a-zà-ùA-ZÀ-Ù])`),
    msg: 'accordo: "entrambi" con due soggetti femminili (serve "entrambe")' },
  // Dal lotto 99: "affacciarsi" regge "su", non "in"/"a".
  { pattern: /(?<![a-zà-ùA-ZÀ-Ù])(?:in|a)\s+cui\s+si\s+affacci|(?<![a-zà-ùA-ZÀ-Ù])si\s+affaccia(?:no)?\s+(?:in|a)\s+(?!cui)/i,
    msg: 'reggenza: "affacciarsi" vuole "su" ("il mare su cui si affaccia")' },
  // Dal lotto 99: preposizione articolata non ripetuta nel secondo membro del
  // coordinato ("sulle Alpi e gli Appennini"): il secondo nome resta senza
  // preposizione e si legge come un altro complemento. Solo articolo plurale:
  // al singolare ("sul tavolo e la maestra ne porta...") il secondo membro e'
  // quasi sempre il soggetto di una nuova proposizione, non un coordinato.
  // Resta un falso positivo possibile quando "le"/"i"/"gli" e' pronome e non
  // articolo ("le colora sulla mappa e le rende visibili"): capitato una volta
  // scrivendo le spiegazioni, si risolve girando la frase.
  { pattern: /(?<![a-zà-ùA-ZÀ-Ù])su(?:lle|lla|llo|gli|lo|i|l)\s+[a-zà-ùA-ZÀ-Ù][a-zà-ùA-ZÀ-Ù']+\s+e\s+(?:i|gli|le)\s+[a-zà-ùA-ZÀ-Ù]/,
    msg: 'preposizione non ripetuta nel coordinato (es. "sulle Alpi e gli Appennini")' },
  // Dal lotto 99: in italiano il verbo concorda con il soggetto nel numero e
  // nella persona, non nel genere.
  { pattern: /(?<![a-zà-ùA-ZÀ-Ù])verbo\s+(?:deve\s+)?concord[a-zà-ù]+[^.]{0,60}genere/i,
    msg: 'errore di contenuto: il verbo non concorda in genere con il soggetto' },
  // Dal lotto 98: domanda che finisce con un verbo coniugato e il punto
  // interrogativo, senza la cosa da rispondere ("Quando il corpo ha bisogno
  // di acqua, sentiamo?").
  { pattern: /,\s*(?:sentiamo|facciamo|vediamo|usiamo|diciamo|troviamo|abbiamo|succede|serve)\s*\?\s*$/i,
    soloDomanda: true,
    msg: 'domanda che finisce con un verbo senza complemento ("..., sentiamo?")' },
  // Dal lotto 98: verbo al singolare con una frazione plurale ("viene
  // mangiato 3/4 della torta": tre quarti sono plurale).
  { pattern: /(?<![a-zà-ùA-ZÀ-Ù])viene\s+[a-zà-ù]+[oa]\s+\d+\/\d+/i,
    msg: 'accordo: verbo singolare con una frazione plurale (es. "viene mangiato 3/4")' },
  // Dal lotto 92: domanda chiusa da un avverbio sospeso ("a risentirne sono
  // anche?", "quando l'acqua bolle diventa anche?"): manca la parola che
  // regge la risposta. "non cresce da solo?" resta fuori, perche' li' il
  // "solo" e' un aggettivo del soggetto.
  { pattern: /(?<![a-zà-ùA-ZÀ-Ù])(?:sono|diventa|resta|rimane|serve)\s+anche\s*\?\s*$/i,
    soloDomanda: true,
    msg: 'domanda chiusa da un avverbio sospeso ("...sono anche?")' },
  // Dal lotto 92: riferimento alla classe scolastica dentro la domanda
  // ("Studiare gli Ebrei in quarta serve a..."): la domanda parla al
  // programma, non all'alunno.
  { pattern: /(?<![a-zà-ùA-ZÀ-Ù])in (?:seconda|terza|quarta|quinta)(?![a-zà-ùA-ZÀ-Ù])/i,
    soloDomanda: true,
    msg: 'riferimento alla classe scolastica dentro la domanda' },
  // Dal lotto 89: complemento di tempo senza preposizione all'inizio della
  // frase ("La notte nel cielo si vedono le stelle" invece di "Di notte").
  { pattern: /^(?:La notte|Il giorno|La mattina|La sera|Il pomeriggio)\s+(?:in|nel|nella|sul|sulla|al|alla)(?![a-zà-ùA-ZÀ-Ù])/,
    soloDomanda: true,
    msg: 'complemento di tempo senza preposizione (es. "La notte nel cielo": serve "Di notte")' },
  // Dal lotto 86: participio passato al posto del verbo coniugato ("le strade
  // collegate tutto l'impero" invece di "collegavano"): il participio non
  // regge l'oggetto che segue.
  { pattern: /(?<![a-zà-ùA-ZÀ-Ù])(?:collegate|attraversate|governate|coperte|circondate|toccate)\s+(?:tutto|tutta|tutti|tutte|il|la|lo|i|gli|le)\s+[a-zà-ù]/,
    soloSpiegazione: true,
    msg: 'participio passato al posto del verbo coniugato (es. "le strade collegate tutto l\'impero")' },
  // Dal lotto 85: verbo pronominale privato del "si" e coordinato con un
  // intransitivo ("il muscolo abbassa e sale"): il primo verbo cosi' regge un
  // oggetto che non c'e'.
  { pattern: /(?<![a-zà-ùA-ZÀ-Ù])(?<!si )(?:abbassa|alza|solleva|muove|sposta|piega|gira|riempie|svuota)\s+e\s+(?:sale|scende|torna|risale|cade|resta)(?![a-zà-ùA-ZÀ-Ù])/i,
    msg: 'verbo pronominale senza "si" ("abbassa e sale": serve "si abbassa e si alza")' },
  // Dal lotto 79: "avere bisogno" regge "di", che nell'interrogativa sparisce
  // ("Quante ore di sonno ha bisogno un bambino?").
  { pattern: /(?<![Dd]i\s)(?<![a-zà-ùA-ZÀ-Ù])[Qq]uant[ie]\s+[a-zà-ù]+(?:\s+[a-zà-ù]+){0,3}\s+ha(?:nno)?\s+bisogno(?![a-zà-ùA-ZÀ-Ù])/,
    soloDomanda: true,
    msg: '"avere bisogno" regge "di": serve "Di quante ore ha bisogno...?"' },
  // Dal lotto 75: "Come sono i colori...?" dove la domanda chiede quali sono,
  // non come sono fatti.
  { pattern: /^Come (?:sono|è)\s+(?:i|le|gli|il|la|lo)\s+[a-zà-ù]+\s+(?:della|del|dei|delle|di)\b/,
    soloDomanda: true,
    msg: '"Come sono/è" dove la domanda chiede quali sono: usare "Quali/Quale"' },
  // Dal lotto 74: frase sospesa chiusa dal punto interrogativo invece che dai
  // puntini ("...avviene una trasformazione?" con opzioni 'fisica',
  // 'chimica'): le opzioni completano la frase, non rispondono a una
  // domanda. Il pattern nomina i verbi che introducono il nome da
  // qualificare, cosi' le centocinquanta domande vere della forma "Quale
  // parola e' un nome?" restano fuori.
  { pattern: /(?<![a-zà-ùA-ZÀ-Ù])(?:avviene|si ha|si verifica|si tratta di)\s+(?:una|un|uno)\s+[a-zà-ù]+\?\s*$/,
    soloDomanda: true,
    msg: 'frase sospesa chiusa con il punto interrogativo: usare i puntini di sospensione' },
  // Dal lotto 73: passo moltiplicativo inutile nel calcolo di una frazione
  // unitaria ("1/2 di 28: 28 / 2 = 14; poi 14 x 1 = 14"). Quaranta
  // spiegazioni. Le tabelline dell'uno e le scomposizioni tipo 19 = 20 - 1
  // restano fuori: il "x 1" li' e' il punto dell'esercizio, e infatti non
  // nominano nessuna frazione.
  { pattern: /1\/\d[\s\S]{0,120}?×\s*1\s*=/,
    soloSpiegazione: true,
    msg: 'passo "× 1" inutile nel calcolo di una frazione unitaria' },
  // Dal lotto 72: "quale e'" al posto di "qual e'". Il troncamento davanti al
  // verbo essere e' obbligatorio e non vuole apostrofo. Cinque domande.
  // L'opzione "quale e'?" di ita-4-ortografia-003 e' un distrattore voluto e
  // resta fuori: le regex di GRAMMATICA le opzioni non le vedono.
  { pattern: /(?<![a-zà-ùA-ZÀ-Ù])[Qq]uale\s+è(?![a-zà-ùA-ZÀ-Ù])/,
    msg: 'accordo: "quale è" al posto di "qual è"' },
  // Dal lotto 72: verbo al singolare con una quantita' plurale ("mi avanza 15
  // euro").
  { pattern: /(?<![a-zà-ùA-ZÀ-Ù])(?:avanza|rimane|resta|manca)\s+(?:[2-9]|\d{2,})\s+(?:euro|metri|litri|chili|grammi|centesimi|punti|pagine|giorni|ore)(?![a-zà-ùA-ZÀ-Ù])/i,
    msg: 'accordo: verbo singolare con una quantita\' plurale (es. "mi avanza 15 euro")' },
  // Dal lotto 71: risultato di un conto seguito da un nome di massa al posto
  // dell'unita' contata ("11 + 14 = 25 uva", invece di "25 acini d'uva").
  { pattern: /=\s*\d+\s+(?:uva|acqua|latte|sabbia|farina|riso|zucchero|pane)(?![a-zà-ùA-ZÀ-Ù])/i,
    soloSpiegazione: true,
    msg: 'risultato seguito da un nome di massa: manca l\'unita\' contata (es. "25 acini d\'uva")' },
  // Dal lotto 67: pronome non eliso davanti a "ho" ("Lo ho preso ieri"),
  // per giunta in una domanda che insegna i pronomi.
  { pattern: /(?<![a-zà-ùA-ZÀ-Ù])(?:lo|la)\s+ho(?![a-zà-ùA-ZÀ-Ù])/i,
    msg: 'pronome non eliso davanti a "ho": si scrive "l\'ho", non "lo ho"' },
  // Dal lotto 64: nome contenitore senza articolo dopo la preposizione
  // semplice ("estrarre un asso da mazzo di 40 carte").
  { pattern: /(?<![a-zà-ùA-ZÀ-Ù])(?:da|in|con|su)\s+(?:mazzo|sacchetto|cesto|scatola|urna|cestino|barattolo)(?![a-zà-ùA-ZÀ-Ù])/i,
    msg: 'nome contenitore senza articolo dopo la preposizione (es. "da mazzo di 40 carte")' },
  // Dal lotto 62: domanda che ne incapsula un'altra ("Alla domanda 'Dove
  // sfocia un fiume?' la risposta piu' corretta e'..."), quando basta fare la
  // domanda interna.
  { pattern: /Alla domanda\s*['‘“"]/, soloDomanda: true,
    msg: 'domanda che ne incapsula un\'altra: fare direttamente la domanda interna' },
  // Dal lotto 62: notazione oraria compatta in una spiegazione ("5h30"),
  // mentre domande e opzioni scrivono sempre "5 ore e 30 minuti".
  { pattern: /(?<![a-zà-ùA-ZÀ-Ù0-9])\d{1,2}\s*h\s*\d{2}(?:min)?(?![0-9])/,
    msg: 'notazione oraria compatta ("5h30", "2h 25min"): usare "5 ore e 30 minuti"' },
  // Dal lotto 59: "in uguale misura" vale "nella stessa proporzione", non "in
  // parti uguali". Lo usavano 35 problemi di divisione, mentre le loro stesse
  // spiegazioni dicevano gia' "in parti uguali".
  { pattern: /(?<![a-zà-ùA-ZÀ-Ù])in ugual[e]?\s+misura(?![a-zà-ùA-ZÀ-Ù])/i,
    soloDomanda: true,
    msg: `"in uguale misura" indica una proporzione: per una divisione serve "in parti uguali"` },
  // Dal lotto 59: domanda che finisce con un verbo servile e il punto
  // interrogativo ("...per non spargere i germi dovremmo?"): manca la cosa da
  // fare. E' la variante con il verbo della regola del lotto 53.
  { pattern: /(?<![a-zà-ùA-ZÀ-Ù])(?:dovremmo|dovremo|dobbiamo|possiamo|potremmo|bisogna|conviene|serve)\s*\?\s*$/i,
    soloDomanda: true,
    msg: 'domanda che finisce con un verbo servile: manca quello che si deve fare' },
  { pattern: /\bperch[ée]\?\s*$/, soloDomanda: true,
    msg: 'domanda che termina con "perché?": se sono le opzioni a completarla, usare i puntini' },
  // Dal lotto 8: il template lasciava l'alternativa di genere da risolvere e
  // nessuno la risolveva ("al senso del/della udito"). Vale solo sulla domanda:
  // in inglese le spiegazioni usano "il/la suo/sua" per spiegare che 'his' e
  // 'her' non distinguono la cosa posseduta, e li' la doppia forma e' voluta.
  { pattern: /\b(?:il|lo|la|i|gli|le|un|uno|una|del|dello|della|dei|degli|delle|nel|nello|nella|nei|negli|nelle|al|allo|alla|ai|agli|alle)\/(?:il|lo|la|i|gli|le|un|uno|una|del|dello|della|dei|degli|delle|nel|nello|nella|nei|negli|nelle|al|allo|alla|ai|agli|alle)\b/,
    soloDomanda: true,
    msg: 'alternativa di genere non risolta dal template (es. "al senso del/della udito")' },
  // Dal lotto 9: nell'aritmetica il segno di uguale era attaccato al punto
  // interrogativo in 340 domande ("27 + 10 =?").
  { pattern: /=\s*\?/, soloDomanda: true,
    msg: 'operazione chiusa con "=?": formulare la domanda per esteso ("Quanto fa 27 + 10?")' },
  // Dal lotto 9: la spiegazione cita la risposta fra apici singoli, ma il valore
  // contiene a sua volta un apostrofo e gli apici si chiudono nel punto
  // sbagliato ("La risposta corretta è 'l'euro'."). In quel caso servono le
  // virgolette doppie, che il corpus usa gia' in civica.
  { pattern: /è '[^']*'[^']*'\./,
    msg: "apici singoli chiusi male attorno a un valore che contiene un apostrofo (usare le virgolette doppie)" },
  // Dal lotto 9: i tre stem alternativi di civica erano stati incollati anche
  // sopra domande di definizione, dove non hanno senso ("Che cosa mostra più
  // rispetto quando vuoi ricordare su quale valore si fonda la Repubblica?").
  // Dal lotto 26: la regola vedeva tre dei cinque stem della famiglia. Gli
  // altri due ("Se vuoi spiegare il volontariato, qual e' il comportamento
  // corretto?", "In una situazione in cui vuoi spiegare la prudenza, cosa e'
  // meglio fare?") avevano lo stesso difetto e nessuno li guardava: 17
  // domande in nove temi, con le varianti 3-5 gia' sistemate accanto.
  { pattern: /^(?:(?:Quale scelta è più responsabile|Che cosa mostra più rispetto|Quale risposta aiuta di più la comunità|In una situazione in cui) (?:quando )?|Se )(?:vuoi|devi) (?:spiegare|ricordare|dire|indicare|descrivere|capire|collegare|riconoscere|fare un esempio)\b/,
    soloDomanda: true,
    msg: 'stem di civica incollato sopra una domanda di definizione: serve una domanda diretta' },
  // Dal lotto 11: minuscola dopo il punto. Nasce dalle riscritture della 4.12.64,
  // dove "cosa fai?" e' diventato "cosa e' meglio fare?" anche in coda a una
  // frase gia' chiusa. Le abbreviazioni di datazione ("2000 a.C. e' piu'
  // antica"), i puntini e le citazioni di punteggiatura restano fuori.
  { pattern: /(?<!\b[ad])(?<!\b[ad]\.[CcEe])(?<!\.\.)\.\s+[a-zà-ù]/,
    soloDomanda: true,
    msg: 'minuscola dopo il punto' },
  // Dal lotto 12: davanti a s+consonante, z, gn, ps si usano lo/uno/nello/dello,
  // non il/un/nel/del ("Rana vive nel stagno", "il stazione"). L'elenco delle
  // parole e' quello che compare davvero nel corpus: "sole", "sale", "sasso" e
  // gli altri nomi con s+vocale prendono "il" e non c'entrano con la regola.
  { pattern: /(?<!['’])\b(?:il|un|nel|del|al|dal|sul|col)\s+(?:s[bcdfglmnpqrtvz]|z|gn|ps|pn)[a-zà-ù]+/i,
    msg: 'serve lo/uno/nello/dello davanti a s+consonante, z, gn o ps (es. "nello stagno", non "nel stagno")' },
  // Dal lotto 13: la spiegazione mette la risposta prima della copula
  // ("Nell'acqua è la risposta corretta.", "Sia vegetali sia animali è la
  // risposta corretta."). La 4.12.64 aveva invertito solo i casi in cui la
  // risposta era una parola sola, perche' li' il problema era l'articolo
  // mancante; ne restavano 92 in cui la risposta e' un'intera espressione, e
  // l'inversione risolve anche l'accordo ("animali è").
  { pattern: /^(?!(?:La|Il|Lo|L'|Gli|Le)\s*[a-zà-ù ]*?corrett[ao][a-zà-ù ]*\s+è\b)[^.!?]+\s+è\s+(?:il|lo|la|l'|un|uno|una)?\s*(?:[a-zà-ù]+\s+){0,2}corrett[ao]\./,
    soloSpiegazione: true,
    msg: 'spiegazione con la risposta prima della copula: scrivere "La risposta corretta è \'x\'."' },
  // Dal lotto 13: clitico maschile con un oggetto femminile plurale, altro
  // effetto del template scritto per "biscotti" e riusato con "ciliegine"
  // ("Quante ciliegine riceve ogni bambino se li divide in parti uguali?").
  // Dal lotto 46: la regola cercava il clitico staccato ("se li divide") e non
  // vedeva quello attaccato al verbo ("32 palline e vuole distribuirli").
  { pattern: new RegExp(`\\b(?:${NOMI_FEMMINILI_PREZZO}|ciliegine|mele|pere|banane|carote|monete|conchiglie|palline|uova|fragole)\\b[^.?!]{0,140}(?:\\bli\\s+(?:divide|dividono|distribuisce|conta|mette)\\b|[a-zà-ù]{3,}(?:r|nd)li\\b)`, 'i'),
    msg: 'clitico maschile "li" con un oggetto femminile plurale (es. "palline ... distribuirli")' },
  // Dal lotto 14: citazione aperta con la virgoletta doppia e chiusa con
  // l'apice singolo ("Il soggetto è \"Fatima' e il predicato è 'ha comprato\".").
  // L'apostrofo vero sta fra due lettere (dell'acqua, l'ombra): qui invece
  // l'apice e' seguito da spazio o punteggiatura, quindi e' una chiusura.
  { pattern: /"[^"\n]{1,60}?[a-zà-ùA-Z?]'(?=[\s.,;:)])/,
    msg: 'citazione aperta con le virgolette doppie e chiusa con l\'apice singolo' },
  // Dal lotto 14: nome di popolo in minuscolo quando fa da sostantivo ("dei
  // greci", "gli egizi"). Come aggettivo la minuscola e' corretta ("i vasi
  // greci"), quindi la regola chiede l'articolo o la preposizione articolata
  // subito prima, che e' il segnale del sostantivo.
  // Dal lotto 29: fra l'articolo e il nome di popolo puo' esserci un aggettivo
  // ("Gli antichi egizi"), e li' la regola del lotto 14 non arrivava. La lista
  // degli aggettivi e' chiusa e contiene solo quelli che in italiano stanno
  // prima del nome: se in mezzo c'e' un sostantivo ("i mercanti fenici", "i
  // palazzi cretesi") allora e' il popolo a fare da aggettivo, e la minuscola
  // e' corretta.
  { pattern: /(?<![a-zà-ùA-ZÀ-Ù])(?:[Ii]|[Gg]li|[Dd]ei|[Dd]egli|[Aa]i|[Aa]gli|[Dd]ai|[Dd]agli|[Nn]ei|[Nn]egli|[Cc]oi)\s+(?:(?:antichi|primi|ultimi|grandi|altri|stessi|veri|nuovi|vecchi|molti|tanti|pochi|numerosi|vari|diversi|potenti|famosi|ricchi)\s+)?(?:fenici|etruschi|sumeri|egizi|greci|romani|babilonesi|assiri|micenei|cretesi|persiani|ateniesi|spartani|ebrei|mesopotamici|minoici|cartaginesi|celti|longobardi|franchi|unni)\b/,
    msg: 'nome di popolo in minuscolo usato come sostantivo (es. "gli egizi" invece di "gli Egizi")' },
  // Dal lotto 15: frase sospesa in cui "quando" o "come" sono congiunzioni, non
  // interrogativi ("L'ombra si forma quando un corpo?", "Un materiale
  // trasparente come il vetro?"). Il controllo del lotto 10 le lasciava passare
  // perche' cerca una parola interrogativa e quelle due lo sono solo a volte.
  // Il segnale che le distingue e' che dopo la congiunzione non c'e' nessun
  // verbo: "dove arriva la liberta'?" e "come si sentiva il mercante?" hanno un
  // verbo e restano fuori, "quando l'acqua?" no.
  { pattern: /\bquando\s+(?:il|lo|la|i|gli|le|un|uno|una|l'|un')\s*[a-zà-ù]+(?:\s+(?:in|di|a|da|su)\s+[a-zà-ù]+)?\s*\?\s*$|\b(?:quando|come|si)\s*\?\s*$/,
    soloDomanda: true,
    msg: 'frase sospesa con "quando" o "come" usati da congiunzione: usare i puntini' },
  // Dal lotto 16: spiegazione che finisce senza punteggiatura ("'ca-sa' è
  // divisa bene"). Le domande possono chiudersi con i puntini o col punto
  // interrogativo, ma una spiegazione e' sempre un'affermazione compiuta.
  { pattern: /[a-zà-ù0-9]$/,
    soloSpiegazione: true,
    msg: 'spiegazione senza punteggiatura finale' },
  // Dal lotto 20: "dei" come plurale di "dio" va accentato, per distinguerlo
  // dalla preposizione articolata. Il corpus usava gia' "dèi" sette volte e
  // "dei" otto. La regola chiede un quantificatore o un articolo davanti, che
  // e' il segnale del sostantivo: "dei greci" da solo resta ambiguo e fuori.
  // Dal lotto 42: la regola chiedeva un quantificatore o un articolo davanti,
  // e non vedeva l'elenco dei plurali irregolari di ita-3-morfologia-9207
  // ("uomo/uomini, dio/dei, bue/buoi"), dove la coppia con la barra e' il
  // contesto che rende "dei" un sostantivo. Resta fuori l'articolo partitivo,
  // che in ita-3-lingua-9188 e' citato correttamente senza accento.
  { pattern: /\b(?:gli|molti|tanti|questi|quegli|altri|numerosi|vari|degli|agli|dagli|sugli|negli|cogli)\s+dei\b|\bdio\s*\/\s*dei\b/i,
    msg: 'plurale di "dio" senza accento: serve "dèi" (es. "gli dèi", "dio/dèi")' },
  // Dal lotto 20: unita di superficie e volume scritte senza esponente. Il
  // corpus usa cm² 118 volte e cm2 16, m² 56 e mq 12: uniformate all'esponente.
  { pattern: /\b(?:cm2|m2|mq|cmq|kmq|cm3|dm3|mc)\b/,
    msg: 'unita di misura senza esponente (usare cm², m², cm³)' },
  // Dal lotto 27: spiegazione a due passi in cui il primo passo ripete
  // l'operazione del secondo senza aggiungere niente ("Prima: 1872 / 8. Poi:
  // 1872 / 8 = 234 km per viaggio."). Il template a due passi ha senso quando
  // il primo passo dice qualcosa in piu' — la formula, l'unita', il dato da
  // isolare ("Prima: 252 mele / 9 scatole.", "Prima: velocita' x tempo.") —
  // e quei casi restano fuori perche' il testo dei due passi non coincide.
  { pattern: /^Prima:\s*([^.=]+?)\.\s*Poi:\s*\1\s*=/,
    soloSpiegazione: true,
    msg: 'spiegazione a due passi in cui il primo ripete il calcolo del secondo senza aggiungere niente' },
  // Dal lotto 32: la faccia opposta dello stesso difetto. Qui e' il secondo
  // passo a non fare niente: "Prima: 4 x 3 = 12 biscotti. Poi: i biscotti
  // totali sono 12." Il "Poi" non contiene nessun calcolo e ripete il numero
  // gia' trovato, quindi il problema aveva un passo solo mentre l'area dice
  // due operazioni.
  { pattern: /^Prima:[^.]*\.\s*Poi:\s*[^.=]*\.?\s*$/,
    soloSpiegazione: true,
    msg: 'spiegazione a due passi in cui il secondo non contiene nessun calcolo' },
  // Dal lotto 32: frammenti di ragionamento rimasti dentro la spiegazione
  // ("Ma aspetta: sol- vs ste-", "Rivediamo: 132 - 48 = 84", "Attenzione:
  // 'mamma' e' una parola trisillaba? No, ha due sillabe"). Sono passaggi di
  // chi scriveva che correggeva se stesso: il bambino legge un ripensamento
  // invece di una spiegazione.
  { pattern: /\bMa aspetta\b|\bRivediamo\b|\bRicontrolliamo\b|\bCorreggo\b|\bAnzi,|\?\s*No,\s/,
    soloSpiegazione: true,
    msg: 'frammento di ragionamento rimasto nella spiegazione (ripensamento o autocorrezione)' },
  // Dal lotto 39: nelle sequenze la spiegazione citava il valore senza
  // virgolette ("il primo elemento è mi sveglio", "l'ultimo elemento è
  // primo giorno di scuola"). Senza gli apici la frase si legge come se il
  // valore fosse parte del discorso, e con le risposte che sono verbi non
  // sta in piedi. Il corpus cita fra apici singoli ovunque.
  { pattern: /successione corretta,\s+(?!['"])/,
    soloSpiegazione: true,
    msg: 'valore citato senza apici nella spiegazione di una sequenza' },
  // Dal lotto 39: segno di moltiplicazione scritto con la lettera x. Il
  // corpus usa il simbolo × 2.413 volte.
  { pattern: /\d\s*[xX]\s*\d/,
    msg: 'moltiplicazione scritta con la lettera x invece del simbolo ×' },
  { pattern: /…/, msg: 'puntini di sospensione in carattere unicode: usare tre punti separati' },
  { pattern: /[a-zàèéìòù]$/, soloDomanda: true,
    msg: 'domanda senza punteggiatura finale: serve "?" oppure i puntini di sospensione' },
  // Dal lotto 5 delle famiglie: la spiegazione del rombo dice "diagonale
  // maggiore × diagonale minore" e poi sostituisce i numeri nell'ordine in
  // cui stanno nella consegna, che era 13 e 18. L'area veniva giusta lo
  // stesso, ma le due etichette risultavano scambiate.
  { pattern: /maggiore\s*×\s*[^=]{0,40}?minore[^=]{0,40}=\s*\((\d+)\s*×\s*(\d+)\)/,
    controllo: (m) => Number(m[1]) < Number(m[2]),
    msg: 'la spiegazione dice "maggiore × minore" ma sostituisce prima il numero minore' },
  // Dal lotto 5 delle famiglie: "Un bicicletta costa 120 euro... Quanto costa
  // il bicicletta scontato?". Il template degli sconti pescava il nome
  // dell'oggetto da una lista e ci metteva davanti sempre l'articolo maschile.
  { pattern: /(?<![a-zà-ùA-ZÀ-Ù])(?:[Uu]n|[Ii]l|[Qq]uel|[Dd]el|[Nn]el|[Aa]l)\s+(?:bicicletta|maglietta|felpa|penna|borsa|giacca|racchetta|sciarpa|gonna|tuta|chitarra|torta|scatola|matita|gomma)(?![a-zà-ùA-ZÀ-Ù])/,
    msg: 'articolo maschile davanti a un nome femminile ("un bicicletta")' },
  // Dal lotto 29 delle istanze: "Un'auto percorre 891 km con 9 litri", cioe'
  // 99 km con un litro. Un'auto ne fa 10-25. Il rapporto fra i due numeri una
  // regex non lo sa fare da sola, quindi il confronto sta nel controllo.
  { pattern: /auto percorre (\d+) km con (\d+) litri/,
    controllo: (m) => {
      const r = Number(m[1]) / Number(m[2]);
      return r > 25 || r < 7;
    },
    msg: 'consumo impossibile per un\'automobile (10-25 km con un litro)' },
  // Dal lotto 27 delle istanze: "arrivano altri 1". Uno e' singolare e
  // vuole l'accordo al singolare: "ne arriva un altro". Il generatore
  // sostituiva il numero nel template senza guardare se era 1.
  // il numero puo' chiudere la frase ("altri 1."), quindi il punto non va
  // escluso: fuori restano solo le altre cifre e i separatori seguiti da cifra.
  { pattern: /(?<![a-zà-ù])(altri|altre|nuovi|nuove|lette|letti|usate|usati|prese|presi|mangiate|mangiati)\s+1(?!\d)(?![.,]\d)/,
    msg: 'numerale 1 con la parola al plurale ("arrivano altri 1", "ne ho lette 1")' },
  // Dal lotto 23 delle istanze: "In un cortile ci sono 15 bambine e 24
  // bambini. Quanti bambini in tutto?". La stessa parola vale prima 'i
  // maschi' e poi 'tutti quanti', e in seconda la distinzione fra bambine e
  // bambini si e' appena imparata: chi risponde 24 non ha sbagliato a leggere.
  { pattern: /\d+\s+bambine e \d+\s+bambini[^?]*\?[\s\S]{0,10}|\d+\s+bambine e \d+\s+bambini\.\s*Quant[ei] bambini/,
    soloDomanda: true,
    controllo: (m) => /Quant[ei] bambini/.test(m[0]),
    msg: 'la domanda distingue bambine e bambini e poi chiede "quanti bambini in tutto": ambiguo' },
  // Dal lotto 12 delle istanze: "10 × 70 = 10 × (70 + 0) se utile".
  // Scomporre un numero in se stesso piu' zero non e' una scomposizione:
  // la frase ha la forma di una spiegazione e il contenuto di niente.
  { pattern: /\(\s*\d+\s*\+\s*0\s*\)|\(\s*0\s*\+\s*\d+\s*\)/,
    soloSpiegazione: true,
    msg: 'scomposizione a vuoto: "+ 0" non spiega niente' },
  // Dal lotto 4 delle istanze: "Area = 209÷2 = 104,5 cm2; arrotondata a 104".
  // La spiegazione ammetteva l'arrotondamento, ma fra le quattro opzioni
  // l'area esatta non c'era: chi calcolava bene restava senza risposta.
  { pattern: /arrotondat[ao]\s+(?:a\s+\d|per (?:difetto|eccesso))|la risposta \d+ è arrotondata/,
    soloSpiegazione: true,
    msg: 'la spiegazione arrotonda il risultato: fra le opzioni manca la risposta esatta' },
  // Dal lotto 2 delle istanze: "Rettangolo: lati 20 cm e 20 cm". E' un
  // quadrato, e in seconda si sta appena imparando a distinguerli: chiamarlo
  // rettangolo insegna il contrario di quel che dice il programma.
  { pattern: /[Rr]ettangolo[^.?!]{0,40}?(?<![\d,.])(\d+)\s*cm[^.?!]{0,12}?(?<![\d,.])(\d+)\s*cm/,
    controllo: (m) => m[1] === m[2],
    msg: 'un rettangolo con i due lati uguali e un quadrato' },
  // Dal lotto 2 delle istanze: "Leggiamo il problema, identifichiamo i dati e
  // l'operazione giusta: il risultato e' 799". Non dice quale sia
  // l'operazione ne' mostra il calcolo: spiega solo di essere una spiegazione.
  { pattern: /identifichiamo i dati e l'operazione giusta/,
    soloSpiegazione: true,
    msg: 'spiegazione generica che non mostra ne l\'operazione ne il calcolo' },
  // Dal lotto 1 delle istanze: "Un campo e' lungo 21 m e largo 48 m". Stessa
  // inversione gia' vista tre volte con altri aggettivi (lotti 62, 93 e 1
  // delle famiglie), qui con lungo prima di largo: nessuna delle regole
  // scritte allora guardava quest'ordine.
  { pattern: /lung[oa]\s+(\d+)\s*m\b[^.?!]{0,12}e\s+larg[oa]\s+(\d+)\s*m\b/,
    controllo: (m) => Number(m[1]) < Number(m[2]),
    msg: 'la lunghezza e minore della larghezza' },
  // Dal lotto 5 delle famiglie: "Nel cortile di Alice ci sono 11 pesciolini",
  // "Sul prato ci sono 39 pesciolini". Il template abbinava un luogo e un
  // animale a caso, e i pesci finivano all'asciutto.
  { pattern: /(?:cortile|prato|giardino|aula|classe|bosco|cielo)[^.?!]{0,30}?pescioli/,
    msg: 'pesci in un luogo senza acqua ("nel cortile ci sono 11 pesciolini")' },
];

module.exports = {
  COMMON_MISTAKES, ACCENT_PAIRS, hasAccentedCounterpart, TYPOS, GENERATOR_META, SELF_CONTRADICTION,
  ANOMALOUS_ACCENT, DANGLING_REFERENCE, NOMI_MASSA, NOMI_MASCHILI, NOMI_FEMMINILI, NOMI_PROPRI_F,
  NOMI_PERSONA_F, NOMI_PERSONA_M, VERBI_DATIVO, NOMI_FEMMINILI_PREZZO, GRAMMATICA,
};
