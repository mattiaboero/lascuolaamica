(function () {
  'use strict';

  /*
    Il Bosco delle Lettere — mini-gioco didattico a canvas.

    Tutta la scena e' disegnata via codice: nessuno sfondo raster, nessuno sprite
    caricato da file. I colori non sono costanti nel sorgente ma token CSS letti
    da bosco.css (vedi readPalette), cosi' la modalita' accessibile Okabe-Ito
    ridipinge il bosco senza toccare questo file. Stesso meccanismo di
    js/breakout.js.
  */

  const SA = window.SA = window.SA || {};
  const KEY_MUTED = 'lascuolaamica_bosco_muted_v1';
  const KEY_CLASSE = 'lascuolaamica_bosco_classe_v1';
  const KEY_ABILITA = 'lascuolaamica_bosco_abilita_v1';
  const KEY_MODALITA = 'lascuolaamica_bosco_modalita_v1';
  const DEBUG_MODE = (() => {
    try {
      const host = window.location.hostname;
      if (host === 'localhost' || host === '127.0.0.1' || host.endsWith('.local')) return true;
      return new URLSearchParams(window.location.search).has('debug');
    } catch (e) {
      return false;
    }
  })();
  const memoryStorage = SA.memoryStorage = SA.memoryStorage || Object.create(null);

  function debugWarn(context, error) {
    if (!DEBUG_MODE) return;
    try {
      console.warn(`[La Scuola Amica][${context}]`, error);
    } catch (_) {}
  }

  function storageGet(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      debugWarn(`storageGet:${key}`, e);
      return Object.prototype.hasOwnProperty.call(memoryStorage, key) ? memoryStorage[key] : null;
    }
  }

  function storageSet(key, value) {
    const normalized = String(value);
    try {
      localStorage.setItem(key, normalized);
    } catch (e) {
      debugWarn(`storageSet:${key}`, e);
      memoryStorage[key] = normalized;
    }
  }

  /* ---------------------------------------------------------------- config */

  const W = 800;
  const H = 500;

  /*
    Banco parole. Ogni voce ha un buco `[inizio, lunghezza]` che copre un
    GRUPPO, non per forza una lettera sola: e' li' che l'ortografia italiana e'
    difficile davvero (GN, GLI, SCE, CHI, GHE, QU, CQU, doppie), mentre le
    vocali si sbagliano di rado.

    `errate` sono due errori che un bambino fa davvero, non due lettere a caso:
    RANIO e RAGNIO per ragno, FAMILIA per famiglia, AQUA per acqua, PALA per
    palla. Scegliere fra alternative confondibili e' un esercizio di
    discriminazione; scegliere fra A/E/O e' un indovinello.

    Le parole vengono dal vocabolario dei quiz di italiano del sito
    (json/italiano.json, subaree ortografia e alfabeto), cosi' il registro e'
    lo stesso delle altre pagine. Diversi distrattori qui sotto sono errori
    reali gia' presenti in quelle domande.
  */
  const PAROLE = [
    // Riscaldamento, con il disegno sul tabellone. Erano tre e ogni partita apre
    // con una di queste: dopo poche partite il bambino le conosceva a memoria.
    // Le ultime quattro riusano personaggi gia' disegnati nella radura.
    { word: 'SOLE', hole: [3, 1], errate: ['A', 'O'], skill: 'vocali', picture: 'sun', cls: 2, diff: 1, clue: 'Scalda il bosco e illumina il cielo.' },
    { word: 'MELA', hole: [1, 1], errate: ['I', 'O'], skill: 'vocali', picture: 'apple', cls: 2, diff: 1, clue: 'È un frutto, croccante e dolce.' },
    { word: 'LUNA', hole: [1, 1], errate: ['A', 'I'], skill: 'vocali', picture: 'moon', cls: 2, diff: 1, clue: 'Brilla nel cielo quando arriva la notte.' },
    { word: 'FUNGO', hole: [1, 1], errate: ['O', 'E'], skill: 'vocali', picture: 'mushroom', cls: 2, diff: 1, clue: 'Spunta nel bosco dopo la pioggia e ha il cappello.' },
    { word: 'ALBERO', hole: [3, 1], errate: ['A', 'I'], skill: 'vocali', picture: 'tree', cls: 2, diff: 1, clue: 'Ha il tronco, i rami e tante foglie.' },
    { word: 'LUMACA', hole: [3, 1], errate: ['E', 'O'], skill: 'vocali', picture: 'snail', cls: 2, diff: 1, clue: 'Va piano piano e si porta la casetta sulla schiena.' },
    { word: 'FIORE', hole: [2, 1], errate: ['A', 'U'], skill: 'vocali', picture: 'flower', cls: 2, diff: 1, clue: 'Sboccia in primavera e piace tanto alle api.' },

    { word: 'RAGNO', hole: [2, 2], errate: ['NI', 'GNI'], skill: 'gn', cls: 2, diff: 1, clue: 'Ha otto zampe e tesse la tela.' },
    { word: 'GNOMO', hole: [0, 2], errate: ['NI', 'GNI'], skill: 'gn', cls: 2, diff: 2, clue: 'Piccolo folletto del bosco col cappello a punta.' },
    { word: 'MONTAGNA', hole: [5, 2], errate: ['NI', 'GNI'], skill: 'gn', cls: 2, diff: 2, clue: 'È altissima e in cima ha la neve.' },
    { word: 'CIGNO', hole: [2, 2], errate: ['NI', 'GNI'], skill: 'gn', cls: 3, diff: 2, clue: 'Uccello bianco dal collo lungo, vive sul lago.' },
    { word: 'LEGNO', hole: [2, 2], errate: ['NI', 'GNI'], skill: 'gn', cls: 2, diff: 1, clue: 'Viene dagli alberi e serve per il fuoco.' },
    { word: 'AGNELLO', hole: [1, 2], errate: ['NI', 'GNI'], skill: 'gn', cls: 2, diff: 2, clue: 'Il piccolo della pecora.' },
    { word: 'SPUGNA', hole: [3, 2], errate: ['NI', 'GNI'], skill: 'gn', cls: 2, diff: 2, clue: 'Assorbe l’acqua e serve per lavarsi.' },
    { word: 'STAGNO', hole: [3, 2], errate: ['NI', 'GNI'], skill: 'gn', cls: 3, diff: 3, clue: 'Piccolo specchio d’acqua fermo.' },
    { word: 'GIUGNO', hole: [3, 2], errate: ['NI', 'GNI'], skill: 'gn', cls: 3, diff: 2, clue: 'Il mese in cui finisce la scuola.' },
    { word: 'LAVAGNA', hole: [4, 2], errate: ['NI', 'GNI'], skill: 'gn', cls: 2, diff: 2, clue: 'Alla parete della classe, ci si scrive col gesso.' },
    { word: 'CASTAGNA', hole: [5, 2], errate: ['NI', 'GNI'], skill: 'gn', cls: 2, diff: 2, clue: 'Frutto marrone del bosco, chiuso in un riccio.' },
    { word: 'DISEGNO', hole: [4, 2], errate: ['NI', 'GNI'], skill: 'gn', cls: 3, diff: 2, clue: 'Quello che fai con le matite colorate.' },
    { word: 'BAGNO', hole: [2, 2], errate: ['NI', 'GNI'], skill: 'gn', cls: 2, diff: 1, clue: 'La stanza con la vasca e il lavandino.' },
    { word: 'PIGNA', hole: [2, 2], errate: ['NI', 'GNI'], skill: 'gn', cls: 2, diff: 1, clue: 'Cade dal pino e ha le squame.' },
    { word: 'FOGLIA', hole: [2, 3], errate: ['LI', 'GHI'], skill: 'gli', cls: 2, diff: 1, clue: 'Cade dagli alberi in autunno.' },
    { word: 'AGLIO', hole: [1, 3], errate: ['LI', 'GHI'], skill: 'gli', cls: 2, diff: 2, clue: 'Ha un odore forte e si usa in cucina.' },
    { word: 'FAMIGLIA', hole: [4, 3], errate: ['LI', 'GHI'], skill: 'gli', cls: 2, diff: 2, clue: 'Mamma, papà e figli, tutti insieme.' },
    { word: 'CONIGLIO', hole: [4, 3], errate: ['LI', 'GHI'], skill: 'gli', cls: 3, diff: 3, clue: 'Ha le orecchie lunghe e salta.' },
    { word: 'MAGLIA', hole: [2, 3], errate: ['LI', 'GHI'], skill: 'gli', cls: 2, diff: 1, clue: 'Si mette addosso quando fa freddo.' },
    { word: 'SCOGLIO', hole: [3, 3], errate: ['LI', 'GHI'], skill: 'gli', cls: 3, diff: 3, clue: 'Roccia che spunta in mezzo al mare.' },
    { word: 'LUGLIO', hole: [2, 3], errate: ['LI', 'GHI'], skill: 'gli', cls: 3, diff: 2, clue: 'Il mese più caldo dell’estate.' },
    { word: 'FIGLIO', hole: [2, 3], errate: ['LI', 'GHI'], skill: 'gli', cls: 2, diff: 2, clue: 'Lo è un bambino per i suoi genitori.' },
    { word: 'GRIGLIA', hole: [3, 3], errate: ['LI', 'GHI'], skill: 'gli', cls: 3, diff: 3, clue: 'Ci si cuoce sopra la carne sul fuoco.' },
    { word: 'MOGLIE', hole: [2, 3], errate: ['LI', 'GHI'], skill: 'gli', cls: 3, diff: 2, clue: 'La sposa di un uomo.' },
    { word: 'PAGLIA', hole: [2, 3], errate: ['LI', 'GHI'], skill: 'gli', cls: 2, diff: 2, clue: 'Steli secchi dove dormono gli animali.' },
    { word: 'CIGLIA', hole: [2, 3], errate: ['LI', 'GHI'], skill: 'gli', cls: 3, diff: 3, clue: 'I peli sul bordo degli occhi.' },
    { word: 'TOVAGLIA', hole: [4, 3], errate: ['LI', 'GHI'], skill: 'gli', cls: 3, diff: 3, clue: 'Copre la tavola quando si mangia.' },
    { word: 'MEDAGLIA', hole: [4, 3], errate: ['LI', 'GHI'], skill: 'gli', cls: 3, diff: 3, clue: 'La si vince arrivando primi in una gara.' },
    { word: 'PESCE', hole: [2, 3], errate: ['SCIE', 'SE'], skill: 'sc', cls: 2, diff: 2, clue: 'Nuota nell’acqua e ha le pinne.' },
    { word: 'SCIMMIA', hole: [0, 3], errate: ['SCE', 'SI'], skill: 'sc', cls: 3, diff: 2, clue: 'Si arrampica sugli alberi e ama le banane.' },
    { word: 'SCENA', hole: [0, 3], errate: ['SCIE', 'SE'], skill: 'sc', cls: 3, diff: 3, clue: 'La parte di una storia che si recita a teatro.' },
    { word: 'LISCIO', hole: [2, 3], errate: ['SCE', 'SI'], skill: 'sc', cls: 3, diff: 3, clue: 'Il contrario di ruvido.' },
    { word: 'SCIARPA', hole: [0, 3], errate: ['SCE', 'SI'], skill: 'sc', cls: 2, diff: 1, clue: 'Si mette al collo quando fa freddo.' },
    { word: 'SCIVOLO', hole: [0, 3], errate: ['SCE', 'SI'], skill: 'sc', cls: 2, diff: 1, clue: 'Al parco ci si lascia andare giù.' },
    { word: 'CUSCINO', hole: [2, 3], errate: ['SCE', 'SI'], skill: 'sc', cls: 2, diff: 1, clue: 'Sta sotto la testa quando dormi.' },
    { word: 'PISCINA', hole: [2, 3], errate: ['SCE', 'SI'], skill: 'sc', cls: 2, diff: 1, clue: 'Vasca grande dove si nuota.' },
    { word: 'RUSCELLO', hole: [2, 3], errate: ['SCIE', 'SE'], skill: 'sc', cls: 3, diff: 2, clue: 'Piccolo corso d’acqua nel bosco.' },
    { word: 'USCITA', hole: [1, 3], errate: ['SCE', 'SI'], skill: 'sc', cls: 2, diff: 2, clue: 'La porta da cui si esce.' },
    { word: 'STRISCIA', hole: [4, 3], errate: ['SCE', 'SI'], skill: 'sc', cls: 3, diff: 3, clue: 'La zebra ne ha tante, bianche e nere.' },
    { word: 'NASCITA', hole: [2, 3], errate: ['SCE', 'SI'], skill: 'sc', cls: 3, diff: 3, clue: 'Il momento in cui si viene al mondo.' },
    { word: 'FASCIA', hole: [2, 3], errate: ['SCE', 'SI'], skill: 'sc', cls: 3, diff: 3, clue: 'Striscia di stoffa che avvolge.' },
    { word: 'SCIROPPO', hole: [0, 3], errate: ['SCE', 'SI'], skill: 'sc', cls: 3, diff: 2, clue: 'Medicina dolce da bere quando tossisci.' },
    { word: 'CHIAVE', hole: [0, 3], errate: ['CI', 'CHE'], skill: 'ch', cls: 2, diff: 1, clue: 'Serve per aprire la porta.' },
    { word: 'AMICHE', hole: [3, 3], errate: ['CE', 'CHI'], skill: 'ch', cls: 2, diff: 2, clue: 'Bambine che giocano sempre insieme.' },
    { word: 'VECCHIO', hole: [3, 3], errate: ['CI', 'CHE'], skill: 'ch', cls: 2, diff: 2, clue: 'Il contrario di giovane.' },
    { word: 'FISCHIO', hole: [3, 3], errate: ['CI', 'CHE'], skill: 'ch', cls: 2, diff: 3, clue: 'Il suono acuto che fa l’arbitro.' },
    { word: 'TACCHINO', hole: [3, 3], errate: ['CI', 'CHE'], skill: 'ch', cls: 3, diff: 3, clue: 'Uccello da cortile con la cresta rossa.' },
    { word: 'ORECCHIO', hole: [4, 3], errate: ['CI', 'CHE'], skill: 'ch', cls: 2, diff: 2, clue: 'Serve per sentire i suoni.' },
    { word: 'CHIESA', hole: [0, 3], errate: ['CI', 'CHE'], skill: 'ch', cls: 2, diff: 2, clue: 'Ha il campanile e le campane.' },
    { word: 'OCCHIO', hole: [2, 3], errate: ['CI', 'CHE'], skill: 'ch', cls: 2, diff: 1, clue: 'Serve per vedere.' },
    { word: 'BARCHE', hole: [3, 3], errate: ['CE', 'CHI'], skill: 'ch', cls: 2, diff: 2, clue: 'Galleggiano sull’acqua e hanno i remi.' },
    { word: 'GIOCHI', hole: [3, 3], errate: ['CI', 'CHE'], skill: 'ch', cls: 2, diff: 1, clue: 'Quelli che fai in cortile con gli amici.' },
    { word: 'CHIODO', hole: [0, 3], errate: ['CI', 'CHE'], skill: 'ch', cls: 2, diff: 2, clue: 'Si pianta nel muro col martello.' },
    { word: 'MASCHERA', hole: [3, 3], errate: ['CE', 'CHI'], skill: 'ch', cls: 2, diff: 2, clue: 'Si mette sul viso a Carnevale.' },
    { word: 'ZUCCHERO', hole: [3, 3], errate: ['CE', 'CHI'], skill: 'ch', cls: 3, diff: 3, clue: 'Dolce, si scioglie nel latte.' },
    { word: 'CHITARRA', hole: [0, 3], errate: ['CI', 'CHE'], skill: 'ch', cls: 3, diff: 2, clue: 'Strumento con sei corde da pizzicare.' },
    { word: 'PANCHINA', hole: [3, 3], errate: ['CI', 'CHE'], skill: 'ch', cls: 2, diff: 2, clue: 'Al parco, ci si siede sopra.' },
    { word: 'MACCHINA', hole: [3, 3], errate: ['CI', 'CHE'], skill: 'ch', cls: 2, diff: 1, clue: 'Ha quattro ruote e un motore.' },
    { word: 'GHIRO', hole: [0, 3], errate: ['GI', 'CHI'], skill: 'gh', cls: 2, diff: 2, clue: 'Piccolo animale che dorme tutto l’inverno.' },
    { word: 'GHIACCIO', hole: [0, 3], errate: ['GI', 'CHI'], skill: 'gh', cls: 2, diff: 2, clue: 'Acqua diventata dura per il freddo.' },
    { word: 'RIGHELLO', hole: [2, 3], errate: ['GE', 'CHE'], skill: 'gh', cls: 2, diff: 3, clue: 'Serve per tracciare righe dritte.' },
    { word: 'FUNGHI', hole: [3, 3], errate: ['GI', 'CHI'], skill: 'gh', cls: 2, diff: 2, clue: 'Crescono nel bosco dopo la pioggia.' },
    { word: 'LAGHI', hole: [2, 3], errate: ['GI', 'CHI'], skill: 'gh', cls: 3, diff: 3, clue: 'Specchi d’acqua fra le montagne.' },
    { word: 'UNGHIE', hole: [2, 3], errate: ['GI', 'CHI'], skill: 'gh', cls: 2, diff: 2, clue: 'Stanno in punta alle dita.' },
    { word: 'GHIANDA', hole: [0, 3], errate: ['GI', 'CHI'], skill: 'gh', cls: 3, diff: 2, clue: 'Il frutto della quercia.' },
    { word: 'MAGHI', hole: [2, 3], errate: ['GI', 'CHI'], skill: 'gh', cls: 2, diff: 2, clue: 'Fanno le magie con la bacchetta.' },
    { word: 'ALGHE', hole: [2, 3], errate: ['GE', 'CHE'], skill: 'gh', cls: 3, diff: 3, clue: 'Piante verdi che stanno nel mare.' },
    { word: 'BOTTEGHE', hole: [5, 3], errate: ['GE', 'CHE'], skill: 'gh', cls: 3, diff: 3, clue: 'I piccoli negozi di una volta.' },
    { word: 'QUADERNO', hole: [0, 2], errate: ['CU', 'Q'], skill: 'qu', cls: 2, diff: 1, clue: 'Ci scrivi i compiti a scuola.' },
    { word: 'CINQUE', hole: [3, 3], errate: ['CUE', 'CHE'], skill: 'qu', cls: 2, diff: 1, clue: 'Il numero che viene dopo il quattro.' },
    { word: 'QUATTRO', hole: [0, 2], errate: ['CU', 'Q'], skill: 'qu', cls: 2, diff: 2, clue: 'Il numero delle zampe del gatto.' },
    { word: 'QUADRO', hole: [0, 2], errate: ['CU', 'Q'], skill: 'qu', cls: 2, diff: 2, clue: 'Si appende al muro e ha una cornice.' },
    { word: 'AQUILA', hole: [1, 2], errate: ['CU', 'Q'], skill: 'qu', cls: 2, diff: 2, clue: 'Grande uccello che vola altissimo.' },
    { word: 'QUERCIA', hole: [0, 2], errate: ['CU', 'Q'], skill: 'qu', cls: 3, diff: 3, clue: 'Albero grande che fa le ghiande.' },
    { word: 'SQUALO', hole: [1, 2], errate: ['CU', 'Q'], skill: 'qu', cls: 2, diff: 2, clue: 'Pesce grande con i denti aguzzi.' },
    { word: 'QUADRATO', hole: [0, 2], errate: ['CU', 'Q'], skill: 'qu', cls: 2, diff: 2, clue: 'Figura con quattro lati uguali.' },
    { word: 'QUINDICI', hole: [0, 2], errate: ['CU', 'Q'], skill: 'qu', cls: 3, diff: 3, clue: 'Il numero dopo il quattordici.' },
    { word: 'LIQUIDO', hole: [2, 2], errate: ['CU', 'Q'], skill: 'qu', cls: 3, diff: 3, clue: 'L’acqua lo è, la pietra no.' },
    { word: 'AQUILONE', hole: [1, 2], errate: ['CU', 'Q'], skill: 'qu', cls: 2, diff: 1, clue: 'Vola in cielo tenuto da un filo.' },
    { word: 'QUANDO', hole: [0, 2], errate: ['CU', 'Q'], skill: 'qu', cls: 2, diff: 2, clue: 'Si chiede per sapere il momento.' },
    { word: 'ACQUA', hole: [1, 3], errate: ['QU', 'CU'], skill: 'cqu', cls: 2, diff: 2, clue: 'Si beve e riempie il mare.' },
    { word: 'ACQUARIO', hole: [1, 3], errate: ['QU', 'CU'], skill: 'cqu', cls: 3, diff: 3, clue: 'La vasca di vetro dove nuotano i pesci.' },
    { word: 'ACQUISTO', hole: [1, 3], errate: ['QU', 'CU'], skill: 'cqu', cls: 3, diff: 3, clue: 'Quello che fai quando compri qualcosa.' },
    { word: 'PALLA', hole: [2, 2], errate: ['L', 'RR'], skill: 'doppie', cls: 2, diff: 1, clue: 'È rotonda, rimbalza e si calcia.' },
    { word: 'GATTO', hole: [2, 2], errate: ['T', 'DD'], skill: 'doppie', cls: 2, diff: 1, clue: 'Fa le fusa e miagola.' },
    { word: 'STELLA', hole: [3, 2], errate: ['L', 'RR'], skill: 'doppie', cls: 2, diff: 1, clue: 'Brilla in cielo di notte.' },
    { word: 'NONNO', hole: [2, 2], errate: ['N', 'MM'], skill: 'doppie', cls: 2, diff: 2, clue: 'È il papà del tuo papà.' },
    { word: 'PENNA', hole: [2, 2], errate: ['N', 'MM'], skill: 'doppie', cls: 2, diff: 2, clue: 'Serve per scrivere e ha l’inchiostro.' },
    { word: 'FARFALLA', hole: [5, 2], errate: ['L', 'RR'], skill: 'doppie', cls: 2, diff: 2, clue: 'Ha le ali colorate e nasce dal bruco.' },
    { word: 'CAVALLO', hole: [4, 2], errate: ['L', 'RR'], skill: 'doppie', cls: 2, diff: 3, clue: 'Corre veloce e si può cavalcare.' },
    { word: 'MARTELLO', hole: [5, 2], errate: ['L', 'RR'], skill: 'doppie', cls: 3, diff: 2, clue: 'Serve per piantare i chiodi.' },
    { word: 'CASSA', hole: [2, 2], errate: ['S', 'ZZ'], skill: 'doppie', cls: 2, diff: 2, clue: 'Scatola grande di legno.' },
    { word: 'PIZZA', hole: [2, 2], errate: ['Z', 'SS'], skill: 'doppie', cls: 2, diff: 1, clue: 'Tonda, con pomodoro e mozzarella.' },
    { word: 'TORRE', hole: [2, 2], errate: ['R', 'LL'], skill: 'doppie', cls: 2, diff: 2, clue: 'Alta e stretta, come quella di Pisa.' },
    { word: 'CARRO', hole: [2, 2], errate: ['R', 'LL'], skill: 'doppie', cls: 3, diff: 3, clue: 'Lo tirano i buoi.' },
    { word: 'NOTTE', hole: [2, 2], errate: ['T', 'DD'], skill: 'doppie', cls: 2, diff: 1, clue: 'Quando è buio e si dorme.' },
    { word: 'LETTO', hole: [2, 2], errate: ['T', 'DD'], skill: 'doppie', cls: 2, diff: 1, clue: 'Ci si dorme sopra.' },
    { word: 'SACCO', hole: [2, 2], errate: ['C', 'GG'], skill: 'doppie', cls: 2, diff: 2, clue: 'Grande borsa di tela.' },
    { word: 'BOCCA', hole: [2, 2], errate: ['C', 'GG'], skill: 'doppie', cls: 2, diff: 1, clue: 'Serve per mangiare e per parlare.' },
    { word: 'FRECCIA', hole: [3, 2], errate: ['C', 'GG'], skill: 'doppie', cls: 3, diff: 2, clue: 'La scocca l’arco.' },
    { word: 'CAPPELLO', hole: [2, 2], errate: ['P', 'BB'], skill: 'doppie', cls: 2, diff: 2, clue: 'Si mette in testa.' },
    { word: 'GOMMA', hole: [2, 2], errate: ['M', 'NN'], skill: 'doppie', cls: 2, diff: 1, clue: 'Cancella i segni della matita.' },
    { word: 'MAMMA', hole: [2, 2], errate: ['M', 'NN'], skill: 'doppie', cls: 2, diff: 1, clue: 'Quella che ti ha messo al mondo.' },
    { word: 'RAGGIO', hole: [2, 2], errate: ['G', 'CC'], skill: 'doppie', cls: 3, diff: 2, clue: 'Quello di sole che entra dalla finestra.' },
    { word: 'SPIAGGIA', hole: [4, 2], errate: ['G', 'CC'], skill: 'doppie', cls: 3, diff: 2, clue: 'Sabbia in riva al mare.' },
    { word: 'FREDDO', hole: [3, 2], errate: ['D', 'TT'], skill: 'doppie', cls: 2, diff: 2, clue: 'Il contrario di caldo.' },
    { word: 'NEBBIA', hole: [2, 2], errate: ['B', 'PP'], skill: 'doppie', cls: 3, diff: 2, clue: 'Nuvola bassa che non fa vedere lontano.' },
    { word: 'GOBBA', hole: [2, 2], errate: ['B', 'PP'], skill: 'doppie', cls: 2, diff: 2, clue: 'Il cammello ne ha una sulla schiena.' },
    { word: 'BAFFI', hole: [2, 2], errate: ['F', 'VV'], skill: 'doppie', cls: 2, diff: 1, clue: 'Stanno sopra la bocca del gatto.' },
    { word: 'ZUCCA', hole: [2, 2], errate: ['C', 'GG'], skill: 'doppie', cls: 2, diff: 1, clue: 'Arancione e grande, cresce nell’orto.' },
    { word: 'ROSSO', hole: [2, 2], errate: ['S', 'ZZ'], skill: 'doppie', cls: 2, diff: 1, clue: 'Il colore del pomodoro maturo.' },
    { word: 'GROSSO', hole: [3, 2], errate: ['S', 'ZZ'], skill: 'doppie', cls: 2, diff: 2, clue: 'Il contrario di piccolo.' },
    { word: 'CASSETTO', hole: [2, 2], errate: ['S', 'ZZ'], skill: 'doppie', cls: 3, diff: 3, clue: 'Si tira fuori dal mobile.' },
    { word: 'BURRO', hole: [2, 2], errate: ['R', 'LL'], skill: 'doppie', cls: 2, diff: 2, clue: 'Giallo, si spalma sul pane.' },
    { word: 'CANNA', hole: [2, 2], errate: ['N', 'MM'], skill: 'doppie', cls: 3, diff: 3, clue: 'Il pescatore la usa per pescare.' },
    { word: 'AUTUNNO', hole: [4, 2], errate: ['N', 'MM'], skill: 'doppie', cls: 3, diff: 2, clue: 'La stagione in cui cadono le foglie.' },
    { word: 'PERCHÉ', hole: [5, 1], errate: ['È', 'E'], skill: 'accento', cls: 3, diff: 2, clue: 'Si chiede per sapere il motivo.' },
    { word: 'CAFFÈ', hole: [4, 1], errate: ['É', 'E'], skill: 'accento', cls: 3, diff: 2, clue: 'Bevanda scura e amara che bevono i grandi.' },
    { word: 'CITTÀ', hole: [4, 1], errate: ['A', 'Á'], skill: 'accento', cls: 3, diff: 2, clue: 'Un paese molto grande.' },
    { word: 'PAPÀ', hole: [3, 1], errate: ['A', 'Á'], skill: 'accento', cls: 2, diff: 1, clue: 'Un altro modo per dire babbo.' },
    { word: 'PERÒ', hole: [3, 1], errate: ['O', 'Ó'], skill: 'accento', cls: 3, diff: 3, clue: 'Vuol dire «ma».' },
    { word: 'LUNEDÌ', hole: [5, 1], errate: ['I', 'Í'], skill: 'accento', cls: 2, diff: 2, clue: 'Il primo giorno della settimana.' },
    { word: 'MARTEDÌ', hole: [6, 1], errate: ['I', 'Í'], skill: 'accento', cls: 2, diff: 2, clue: 'Il giorno dopo il lunedì.' },
    { word: 'VENERDÌ', hole: [6, 1], errate: ['I', 'Í'], skill: 'accento', cls: 3, diff: 2, clue: 'L’ultimo giorno di scuola della settimana.' },
    { word: 'GIOVEDÌ', hole: [6, 1], errate: ['I', 'Í'], skill: 'accento', cls: 3, diff: 2, clue: 'Il giorno fra il mercoledì e il venerdì.' },
    { word: 'METÀ', hole: [3, 1], errate: ['A', 'Á'], skill: 'accento', cls: 3, diff: 3, clue: 'Una delle due parti uguali.' }
  ];

  /*
    Cosa dice il gufo quando la scelta e' sbagliata. «Riprova» non insegna
    niente: il bambino ritenta a caso finche' non azzecca. Qui arriva la regola,
    sul caso concreto, subito.

    La voce pronuncia SEMPRE la parola intera e mai il gruppo isolato: la
    sintesi vocale legge "GN" come «gi enne», cioe' il nome delle lettere, che
    per la fonetica e' esattamente il contrario di quello che serve.
  */
  // Come si chiama un gruppo quando lo si scrive all'adulto che guarda.
  const ETICHETTE = {
    vocali: 'vocali',
    gn: 'GN',
    gli: 'GLI',
    sc: 'SCE e SCI',
    ch: 'CHE e CHI',
    gh: 'GHE e GHI',
    qu: 'QU',
    cqu: 'CQU',
    doppie: 'doppie',
    accento: 'accento'
  };

  const REGOLE = {
    vocali: 'Ascolta la parola e senti quale vocale manca in mezzo.',
    gn: 'Il gruppo GN si scrive con la G davanti alla N, mai con la I in mezzo.',
    gli: 'Il gruppo GLI si scrive con la G davanti a LI.',
    sc: 'Davanti a E e a I il gruppo SC si scrive senza aggiungere altre lettere.',
    ch: 'Per il suono duro della C davanti a E e a I ci vuole la H.',
    gh: 'Per il suono duro della G davanti a E e a I ci vuole la H.',
    qu: 'Il gruppo QU si scrive con la Q seguita dalla U, mai con CU.',
    cqu: 'Poche parole hanno CQU, e quasi tutte sono parenti di acqua.',
    doppie: 'Qui la consonante si sente lunga: va scritta doppia.',
    accento: 'Quando la voce batte sull’ultima vocale, l’accento va scritto: quasi sempre grave, come in città o così; acuto solo in poche parole come perché.'
  };

  // Famiglie di confusione, una per abilita': servono a scripts/check_bosco.js
  // per verificare che i distrattori del banco restino confondibili, invece di
  // scivolare verso lettere prese a caso quando si aggiungono parole.
  const CONFUSIONI = {
    vocali: ['A', 'E', 'I', 'O', 'U'],
    gn: ['GN', 'NI', 'GNI', 'NGI'],
    gli: ['GLI', 'LI', 'GHI', 'GLLI'],
    sc: ['SCE', 'SCI', 'SCIE', 'SE', 'SI', 'SCHE', 'SCHI'],
    ch: ['CHE', 'CHI', 'CE', 'CI', 'CCE', 'CCI'],
    gh: ['GHE', 'GHI', 'GE', 'GI', 'CHE', 'CHI'],
    qu: ['QU', 'CU', 'Q', 'QUE', 'CUE', 'CHE'],
    cqu: ['CQU', 'QU', 'CU', 'CCU'],
    doppie: null, // coppia scempia/doppia: verificata a parte, dipende dalla consonante
    // La vocale nuda e' l'errore piu' comune; l'accento girato dalla parte
    // sbagliata e' l'altro, e in italiano l'acuto sta solo su alcune "e".
    accento: ['À', 'Á', 'È', 'É', 'Ì', 'Í', 'Ò', 'Ó', 'A', 'E', 'I', 'O']
  };


  /*
    Parole vere che nascono infilando nel buco un gruppo sbagliato. Non sono
    refusi del banco: sono il banco che funziona. PALLA/PALA, CASSA/CASA,
    NONNO/NONO, PAPA'/PAPA sono proprio le coppie su cui l'ortografia si gioca,
    e toglierle svuoterebbe l'esercizio. Il problema era un altro: il gioco
    rispondeva "non e' questo" a chi aveva scritto una parola italiana
    verissima, semplicemente non quella dell'indizio. Qui il gufo lo riconosce
    prima di spiegare, e la scelta smette di sembrare un errore di ortografia.

    Solo parole che un bambino di seconda o terza puo' conoscere: "stela",
    "roso", "camma", "amice" restano fuori anche se esistono.
  */
  const PAROLE_VICINE = new Set([
    'SOLA', 'SOLO', 'MILA', 'MOLA', 'LANA', 'GIRO', 'MAGI', 'GIOCI',
    'PALA', 'NONO', 'PENA', 'CASA', 'CARO', 'CALLO', 'NOTE', 'CAPELLO',
    'GONNA', 'MANNA', 'BULLO', 'PERO', 'PAPA', 'META'
  ]);

  // La parola che verrebbe fuori infilando nel buco il gruppo scelto.
  function parolaCon(round, gruppo) {
    if (round.tipo === 'suono' || !round.hole) return null;
    return round.word.slice(0, round.hole[0]) + gruppo + round.word.slice(round.hole[0] + round.hole[1]);
  }

  function messaggioErrore(round, scelto) {
    const vicina = parolaCon(round, scelto);
    if (vicina && PAROLE_VICINE.has(vicina)) {
      return vicina + ' è una parola vera, ma non è questa. Senti cosa dice il gufo.';
    }
    return 'Non è questo. Senti cosa dice il gufo.';
  }

  const TILE_POSITIONS = [
    { x: 265, y: 290 },
    { x: 411, y: 254 },
    { x: 552, y: 302 }
  ];

  /*
    La radura cresce mentre si gioca. Alla prima parola si accendono le
    lucciole, alla seconda spuntano i fiori lungo il sentiero: alla terza il
    bosco e' illuminato. Prima le tre parole si somigliavano tutte — stessa
    scena dall'inizio alla fine — e non si vedeva di essere arrivati da qualche
    parte.

    Posizioni fisse e scelte a mano, non estratte a caso: cosi' la crescita e'
    la stessa a ogni partita e nessun fiore finisce sotto un cartello o dentro
    una pozza. check_bosco.js verifica le distanze, che a occhio si sbagliano.
  */
  const FIORI_CRESCITA = [
    { x: 196, y: 336, da: 2 }, { x: 208, y: 262, da: 2 }, { x: 330, y: 322, da: 2 },
    { x: 356, y: 386, da: 2 }, { x: 466, y: 300, da: 2 }, { x: 492, y: 350, da: 2 },
    { x: 596, y: 366, da: 2 }, { x: 610, y: 330, da: 2 },
    { x: 232, y: 400, da: 3 }, { x: 318, y: 358, da: 3 }, { x: 420, y: 340, da: 3 },
    { x: 455, y: 385, da: 3 }, { x: 560, y: 212, da: 3 }, { x: 640, y: 300, da: 3 }
  ];

  // Le lucciole volano sopra il terreno: possono passare ovunque, anche sopra
  // l'acqua, e non hanno bisogno dei vincoli dei fiori.
  const LUCCIOLE = [
    { x: 240, y: 240 }, { x: 300, y: 300 }, { x: 380, y: 232 }, { x: 450, y: 268 },
    { x: 520, y: 240 }, { x: 560, y: 330 }, { x: 300, y: 360 }, { x: 200, y: 290 },
    { x: 350, y: 290 }, { x: 430, y: 220 }, { x: 490, y: 320 }, { x: 600, y: 270 },
    { x: 250, y: 330 }, { x: 410, y: 300 }
  ];

  // Pozze piccole e sparse: il centro della radura resta asciutto, cosi' il
  // personaggio, il tabellone e i tre supporti delle lettere non ci finiscono sopra.
  const PUDDLES = [
    { x: 131, y: 255, rx: 30, ry: 17 },
    { x: 315, y: 213, rx: 31, ry: 16 },
    { x: 620, y: 246, rx: 34, ry: 19 },
    { x: 258, y: 367, rx: 40, ry: 23 },
    { x: 524, y: 399, rx: 44, ry: 25 },
    { x: 662, y: 424, rx: 35, ry: 19 }
  ];

  // Font 5x7 a bit-mask: una riga per pixel, un bit per colonna (16 = colonna
  // di sinistra). Serve l'alfabeto intero, non solo le lettere di tre parole:
  // le caselle del tabellone ora ospitano gruppi come GN, GLI, CQU.
  const LETTERS = {
    A: [14, 17, 17, 31, 17, 17, 17],
    B: [30, 17, 17, 30, 17, 17, 30],
    C: [14, 17, 16, 16, 16, 17, 14],
    D: [30, 17, 17, 17, 17, 17, 30],
    E: [31, 16, 16, 30, 16, 16, 31],
    F: [31, 16, 16, 30, 16, 16, 16],
    G: [14, 17, 16, 23, 17, 17, 15],
    H: [17, 17, 17, 31, 17, 17, 17],
    I: [31, 4, 4, 4, 4, 4, 31],
    L: [16, 16, 16, 16, 16, 16, 31],
    M: [17, 27, 21, 21, 17, 17, 17],
    N: [17, 25, 25, 21, 19, 19, 17],
    O: [14, 17, 17, 17, 17, 17, 14],
    P: [30, 17, 17, 30, 16, 16, 16],
    Q: [14, 17, 17, 17, 21, 18, 13],
    R: [30, 17, 17, 30, 20, 18, 17],
    S: [15, 16, 16, 14, 1, 1, 30],
    T: [31, 4, 4, 4, 4, 4, 4],
    U: [17, 17, 17, 17, 17, 17, 14],
    V: [17, 17, 17, 17, 17, 10, 4],
    Z: [31, 1, 2, 4, 8, 16, 31],
    /*
      Vocali accentate: l'accento sta nella prima riga e la lettera si stringe in
      sei righe invece di sette. Su cinque pixel la PENDENZA del segno non si
      distingue — provato, a schermo É ed È sembravano identici — quindi la
      direzione la dice la POSIZIONE: grave a sinistra (11000), acuto a destra
      (00011). Distinguere i due accenti e' esattamente cio' che questa famiglia
      di parole deve insegnare, quindi deve leggersi a colpo d'occhio.
    */
    'À': [24, 14, 17, 31, 17, 17, 17],
    'Á': [3, 14, 17, 31, 17, 17, 17],
    'È': [24, 31, 16, 30, 16, 16, 31],
    'É': [3, 31, 16, 30, 16, 16, 31],
    'Ì': [24, 31, 4, 4, 4, 4, 31],
    'Í': [3, 31, 4, 4, 4, 4, 31],
    'Ò': [24, 14, 17, 17, 17, 17, 14],
    'Ó': [3, 14, 17, 17, 17, 17, 14],
    '?': [14, 17, 1, 2, 4, 0, 4],
    '!': [4, 4, 4, 4, 4, 0, 4],
    '+': [0, 4, 4, 31, 4, 4, 0]
  };

  /* ------------------------------------------------------- memoria e classe */

  /*
    Cosa il bambino ha gia' fatto, per gruppo: {skills: {gn: {visti, ok}}, ripassa}.
    Serve a decidere COSA chiedere, mai quanto essere severi: niente timer, niente
    punteggio, niente vite. L'adattamento cambia il contenuto della partita, non
    la pressione.
  */
  function leggiAbilita() {
    try {
      const raw = storageGet(KEY_ABILITA);
      const dati = raw ? JSON.parse(raw) : null;
      if (!dati || typeof dati !== 'object' || typeof dati.skills !== 'object' || !dati.skills) {
        return { skills: {}, ripassa: null };
      }
      return { skills: dati.skills, ripassa: dati.ripassa || null };
    } catch (e) {
      debugWarn('leggiAbilita', e);
      return { skills: {}, ripassa: null };
    }
  }

  function scriviAbilita(dati) {
    storageSet(KEY_ABILITA, JSON.stringify(dati));
  }

  // Una risposta sbagliata segna il gruppo da ripassare; indovinarlo lo libera.
  function registraRisposta(skill, giusta) {
    const dati = leggiAbilita();
    const voce = dati.skills[skill] || { visti: 0, ok: 0 };
    voce.visti++;
    if (giusta) voce.ok++;
    dati.skills[skill] = voce;
    if (giusta) {
      if (dati.ripassa === skill) dati.ripassa = null;
    } else {
      dati.ripassa = skill;
    }
    scriviAbilita(dati);
    return dati;
  }

  function precisione(skill, dati) {
    const voce = dati.skills[skill];
    if (!voce || !voce.visti) return null;
    return voce.ok / voce.visti;
  }

  // Quanto spesso un gruppo deve ricomparire. Mai visto: va proposto. Sbagliato
  // spesso: torna piu' spesso. Consolidato: si fa da parte per lasciare posto
  // agli altri, senza sparire del tutto.
  function peso(skill, dati) {
    const acc = precisione(skill, dati);
    if (acc === null) return 3;
    if (acc < 0.5) return 5;
    if (acc < 0.7) return 4;
    if (acc < 0.9) return 2;
    return 1;
  }

  function pescaPesata(lista, dati) {
    if (!lista.length) return null;
    const pesi = lista.map(function (w) { return peso(w.skill, dati); });
    const totale = pesi.reduce(function (a, b) { return a + b; }, 0);
    let soglia = Math.random() * totale;
    for (let i = 0; i < lista.length; i++) {
      soglia -= pesi[i];
      if (soglia <= 0) return lista[i];
    }
    return lista[lista.length - 1];
  }

  function classeScelta() {
    return Number(storageGet(KEY_CLASSE)) === 3 ? 3 : 2;
  }

  function modalitaScelta() {
    return storageGet(KEY_MODALITA) === 'suono' ? 'suono' : 'parola';
  }

  // I gruppi su cui il bambino e' sotto il 70%, dopo almeno due tentativi: due
  // tentativi sono pochi per una statistica, ma abbastanza per non dire a un
  // adulto che il figlio "deve ripassare GN" dopo un solo errore.
  function daRipassare(dati) {
    return Object.keys(dati.skills)
      .filter(function (skill) {
        const voce = dati.skills[skill];
        return skill !== 'vocali' && voce.visti >= 2 && voce.ok / voce.visti < 0.7;
      })
      .sort(function (a, b) { return precisione(a, dati) - precisione(b, dati); });
  }

  const PUDDLE_W = 48;
  const PUDDLE_H = 32;
  const SPEED = 94;

  /* ------------------------------------------------------------------ tinte */

  function clamp(value, min, max) {
    return value < min ? min : (value > max ? max : value);
  }

  function hexToRgb(hex) {
    const raw = String(hex || '').replace('#', '').trim();
    const v = raw.length === 3 ? raw.split('').map(function (c) { return c + c; }).join('') : raw;
    const num = parseInt(v, 16) || 0;
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }

  function toCss(rgb) {
    return 'rgb(' + rgb.map(function (c) { return Math.round(clamp(c, 0, 255)); }).join(',') + ')';
  }

  // Schiarisce (amt>0) o scurisce (amt<0) un token, amt in [-1, 1]. Parte sempre
  // dal valore CSS attuale (Wada o Okabe): nessun colore derivato e' cablato qui.
  function shade(hex, amt) {
    const rgb = hexToRgb(hex);
    return toCss(amt >= 0
      ? rgb.map(function (c) { return c + (255 - c) * amt; })
      : rgb.map(function (c) { return c * (1 + amt); }));
  }

  function mix(a, b, t) {
    const ra = hexToRgb(a);
    const rb = hexToRgb(b);
    return toCss(ra.map(function (c, i) { return c + (rb[i] - c) * t; }));
  }

  const PALETTE_VARS = {
    ground: ['--bosco-ground', '#dda96b'],
    clearing: ['--bosco-clearing', '#f0be83'],
    leafDark: ['--bosco-leaf-dark', '#164c45'],
    leafLight: ['--bosco-leaf-light', '#94b24c'],
    trunk: ['--bosco-trunk', '#614d2d'],
    water: ['--bosco-water', '#ae99c0'],
    waterEdge: ['--bosco-water-edge', '#deb6c2'],
    wood: ['--bosco-wood', '#ad773c'],
    tile: ['--bosco-tile', '#ffe8ac'],
    ink: ['--bosco-ink', '#49331e'],
    glow: ['--bosco-glow', '#ffc76c'],
    accent: ['--bosco-accent', '#dd6347'],
    hood: ['--bosco-hero-hood', '#edb33e'],
    body: ['--bosco-hero-body', '#29887a'],
    skin: ['--bosco-hero-skin', '#f4c58a']
  };

  // Token grezzi (hex) + tinte derivate, ricalcolati a ogni cambio palette.
  // getComputedStyle e' troppo costoso per chiamarlo a ogni frame.
  const raw = {};
  const paint = {};

  function readPalette() {
    const styles = window.getComputedStyle(document.body);
    Object.keys(PALETTE_VARS).forEach(function (key) {
      const entry = PALETTE_VARS[key];
      raw[key] = styles.getPropertyValue(entry[0]).trim() || entry[1];
    });

    // Rampa a 7 stop per le chiome: dal verde in ombra a quello in piena luce.
    paint.canopy = [];
    for (let i = 0; i < 7; i++) paint.canopy.push(mix(raw.leafDark, raw.leafLight, i / 6));

    paint.ground = raw.ground;
    paint.groundMid = shade(raw.ground, 0.12);
    paint.clearing = raw.clearing;
    paint.specks = [-0.06, 0, 0.06, -0.12, 0.12].map(function (a) { return shade(raw.clearing, a); });
    paint.moss = [0, -0.2, 0.16, -0.32, 0.3].map(function (a) { return shade(raw.leafLight, a); });
    paint.blooms = [raw.glow, raw.accent, raw.tile, raw.water];
    paint.trunk = raw.trunk;
    paint.trunkLight = shade(raw.trunk, 0.22);
    paint.trunkShadow = shade(raw.trunk, -0.25);
    paint.stone = shade(raw.ground, 0.18);
    paint.stoneLight = shade(raw.ground, 0.42);
    paint.stoneShadow = shade(raw.ground, -0.18);
    paint.stoneLit = shade(raw.glow, -0.12);
    paint.stoneLitTop = shade(raw.glow, 0.35);
    paint.wood = raw.wood;
    paint.woodDark = shade(raw.wood, -0.3);
    paint.woodLight = shade(raw.wood, 0.24);
    paint.tile = raw.tile;
    paint.tileLight = shade(raw.tile, 0.4);
    paint.ink = raw.ink;
    paint.glow = raw.glow;
    paint.glowSoft = shade(raw.glow, 0.4);
    paint.accent = raw.accent;
    paint.hood = raw.hood;
    paint.hoodDark = shade(raw.hood, -0.28);
    paint.body = raw.body;
    paint.bodyDark = shade(raw.body, -0.32);
    paint.skin = raw.skin;
    paint.waterRgb = hexToRgb(raw.water);
    paint.waterEdgeRgb = hexToRgb(raw.waterEdge);
    paint.confetti = [raw.glow, raw.accent, paint.tileLight, paint.canopy[6], paint.canopy[3]];

    scene.background = null;
    scene.foreground = null;
  }

  /* ----------------------------------------------------------------- utilita' */

  // true se l'utente ha chiesto meno animazioni (toggle del sito o preferenza di
  // sistema): spegne solo gli effetti decorativi, mai il movimento di gioco.
  function motionReduced() {
    const mode = document.documentElement.getAttribute('data-motion');
    if (mode === 'reduce') return true;
    if (mode === 'full') return false;
    try {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (e) {
      return false;
    }
  }

  function random(seed) {
    return function () {
      seed |= 0;
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function nearPuddle(puddle, x, y) {
    return ((x - puddle.x) / (puddle.rx + 12)) ** 2 + ((y - puddle.y) / (puddle.ry + 12)) ** 2 < 1;
  }

  function isCorrect(round, group) {
    return group === round.answer;
  }

  // Le celle del tabellone: una per lettera, tranne il buco che ne occupa una
  // sola largha quanto il gruppo che ci va dentro.
  function cellsOf(round) {
    const cells = [];
    if (round.tipo === 'suono') {
      return round.target.split('').map(function (ch) {
        return { text: ch, hole: false, units: 1 };
      });
    }
    const word = round.word;
    for (let i = 0; i < word.length;) {
      if (i === round.hole[0]) {
        cells.push({ text: word.slice(i, i + round.hole[1]), hole: true, units: round.hole[1] });
        i += round.hole[1];
      } else {
        cells.push({ text: word[i], hole: false, units: 1 });
        i++;
      }
    }
    return cells;
  }

  function shuffle(list) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = list[i];
      list[i] = list[j];
      list[j] = tmp;
    }
    return list;
  }

  function buildRound(entry) {
    const answer = entry.word.slice(entry.hole[0], entry.hole[0] + entry.hole[1]);
    return Object.assign({}, entry, {
      answer: answer,
      choices: shuffle([answer].concat(entry.errate))
    });
  }

  /*
    Caccia al suono: nella radura ci sono tre PAROLE intere e sul tabellone il
    gruppo da trovare. Il compito e' rovesciato rispetto all'altra modalita' —
    li' si va dal suono al segno, qui dal segno al suono — e allena il
    riconoscimento del gruppo dentro una parola invece della sua scrittura.

    I distrattori sono parole del banco che quel gruppo non ce l'hanno: cosi'
    restano parole vere, gia' controllate, e non stringhe inventate.
  */
  function buildRoundSuono(entry, distrattori) {
    return {
      tipo: 'suono',
      skill: entry.skill,
      target: entry.word.slice(entry.hole[0], entry.hole[0] + entry.hole[1]),
      word: entry.word,
      cls: entry.cls,
      diff: entry.diff,
      clue: entry.clue,
      answer: entry.word,
      choices: shuffle([entry.word].concat(distrattori.map(function (w) { return w.word; })))
    };
  }

  function buildSessionSuono(eleggibili, dati) {
    const rest = eleggibili.filter(function (w) { return w.skill !== 'vocali'; });
    const session = [];
    const usati = [];

    for (let giro = 0; giro < 3; giro++) {
      const candidati = shuffle(rest.filter(function (w) {
        return usati.indexOf(w.skill) === -1 && (giro === 0 ? w.diff <= 2 : true);
      }));
      const scelta = pescaPesata(candidati.length ? candidati : shuffle(rest), dati);
      const target = scelta.word.slice(scelta.hole[0], scelta.hole[0] + scelta.hole[1]);
      usati.push(scelta.skill);

      const altri = shuffle(eleggibili.filter(function (w) {
        return w.word !== scelta.word && w.word.indexOf(target) === -1;
      }));
      session.push(buildRoundSuono(scelta, altri.slice(0, 2)));
    }
    return session;
  }

  /*
    Una partita: riscaldamento con il disegno, poi due gruppi ortografici di
    abilita' diverse e difficolta' crescente.

    Cosa esce non e' piu' casuale uniforme. La classe filtra le parole; i gruppi
    piu' deboli pesano di piu'; e il gruppo sbagliato l'ultima volta torna nella
    partita SUCCESSIVA, non subito dopo l'errore: ripetere una cosa appena
    sbagliata allena la memoria a breve, ripeterla dopo una pausa la fissa.
  */
  /*
    Il riscaldamento si pesca a mazzo: tutte le parole una volta, poi si
    rimescola. Estratto a caso e senza memoria, tornava uguale due partite di
    fila (MELA, MELA, SOLE, SOLE...). Fra un mazzo e l'altro l'ultima uscita non
    va in cima, altrimenti ricomparirebbe subito.
  */
  let mazzoRiscaldamento = [];
  let ultimoRiscaldamento = null;

  function pescaRiscaldamento(warmups) {
    mazzoRiscaldamento = mazzoRiscaldamento.filter(function (w) { return warmups.indexOf(w) !== -1; });
    if (!mazzoRiscaldamento.length) {
      mazzoRiscaldamento = shuffle(warmups.slice());
      const cima = mazzoRiscaldamento.length - 1;
      if (cima > 0 && mazzoRiscaldamento[cima] === ultimoRiscaldamento) {
        mazzoRiscaldamento.unshift(mazzoRiscaldamento.pop());
      }
    }
    ultimoRiscaldamento = mazzoRiscaldamento.pop();
    return ultimoRiscaldamento;
  }

  function buildSession(opts) {
    const o = opts || {};
    const classe = o.classe || classeScelta();
    const dati = o.stats || leggiAbilita();

    const eleggibili = PAROLE.filter(function (w) { return w.cls <= classe; });
    if ((o.modalita || modalitaScelta()) === 'suono') return buildSessionSuono(eleggibili, dati);

    const warmups = eleggibili.filter(function (w) { return w.skill === 'vocali'; });
    const rest = eleggibili.filter(function (w) { return w.skill !== 'vocali'; });
    const session = [pescaRiscaldamento(warmups)];

    let primo = null;
    if (dati.ripassa) {
      const stessoGruppo = rest.filter(function (w) { return w.skill === dati.ripassa; });
      const facili = stessoGruppo.filter(function (w) { return w.diff <= 2; });
      const scelta = facili.length ? facili : stessoGruppo;
      if (scelta.length) primo = scelta[Math.floor(Math.random() * scelta.length)];
    }
    if (!primo) {
      primo = pescaPesata(shuffle(rest.filter(function (w) { return w.diff <= 2; })), dati);
    }
    session.push(primo);

    const diversi = rest.filter(function (w) { return w.skill !== primo.skill; });
    const difficili = diversi.filter(function (w) { return w.diff >= 2; });
    session.push(pescaPesata(shuffle(difficili.length ? difficili : diversi), dati));

    return session.map(buildRound);
  }

  function clampPosition(x, y) {
    return {
      x: Math.max(122, Math.min(682, x)),
      y: Math.max(202, Math.min(433, y))
    };
  }

  /* ------------------------------------------------------------------ acqua */

  // Equazione d'onda alle differenze finite. Ogni perturbazione si propaga ai
  // vicini, rimbalza sulla riva e perde energia con lo smorzamento.
  function Water(width, height) {
    this.width = width;
    this.height = height;
    this.front = new Float32Array(width * height);
    this.back = new Float32Array(width * height);
    this.mask = new Uint8Array(width * height);
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const nx = (x - width / 2) / (width / 2 - 4);
        const ny = (y - height / 2) / (height / 2 - 5);
        const angle = Math.atan2(ny, nx);
        this.mask[y * width + x] =
          nx * nx + ny * ny < 1 + 0.065 * Math.sin(angle * 7) + 0.035 * Math.cos(angle * 11) ? 1 : 0;
      }
    }
  }

  Water.prototype.disturb = function (x, y, force, radius) {
    const f = force === undefined ? 4 : force;
    const r = radius === undefined ? 3 : radius;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const px = Math.round(x + dx);
        const py = Math.round(y + dy);
        if (px < 1 || py < 1 || px >= this.width - 1 || py >= this.height - 1) continue;
        const i = py * this.width + px;
        const distance = Math.hypot(dx, dy);
        if (this.mask[i] && distance <= r) this.front[i] += f * (1 - distance / (r + 1));
      }
    }
  };

  Water.prototype.step = function () {
    const w = this.width;
    const a = this.front;
    const b = this.back;
    for (let i = w + 1; i < a.length - w - 1; i++) {
      b[i] = this.mask[i]
        ? Math.max(-18, Math.min(18, ((a[i - 1] + a[i + 1] + a[i - w] + a[i + w]) * 0.5 - b[i]) * 0.972))
        : 0;
    }
    this.front = b;
    this.back = a;
  };

  /* --------------------------------------------------------------- primitive */

  function rect(c, x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function oval(c, x, y, rx, ry, color, step) {
    const s = step === undefined ? 3 : step;
    c.fillStyle = color;
    for (let yy = -ry; yy < ry; yy += s) {
      const xx = Math.sqrt(Math.max(0, 1 - ((yy + s / 2) / ry) ** 2)) * rx;
      c.fillRect(
        Math.round((x - xx) / s) * s,
        Math.round((y + yy) / s) * s,
        Math.round((xx * 2) / s) * s,
        s
      );
    }
  }

  function glyph(c, letter, x, y, size, color) {
    const s = size === undefined ? 4 : size;
    (LETTERS[letter] || LETTERS['?']).forEach(function (row, iy) {
      for (let ix = 0; ix < 5; ix++) {
        if (row & (1 << (4 - ix))) rect(c, x + ix * s, y + iy * s, s, s, color || paint.ink);
      }
    });
  }

  function star(c, x, y, r, color) {
    rect(c, x - 1, y - r, 2, r * 2, color);
    rect(c, x - r, y - 1, r * 2, 2, color);
  }

  function glow(c, x, y, r, color, strength) {
    c.save();
    c.globalAlpha = strength === undefined ? 1 : strength;
    c.globalCompositeOperation = 'screen';
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'transparent');
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
    c.restore();
  }

  function flower(c, x, y, color, s) {
    const u = s === undefined ? 2 : s;
    rect(c, x, y + u, u, u * 3, paint.canopy[4]);
    rect(c, x - u * 2, y, u * 2, u, color);
    rect(c, x + u, y, u * 2, u, color);
    rect(c, x, y - u * 2, u, u * 2, color);
    rect(c, x, y + u, u, u, color);
    rect(c, x, y, u, u, paint.tileLight);
  }

  function tree(c, x, y, size, seed) {
    const r = random(seed);
    const palette = paint.canopy;
    oval(c, x + 10, y + 12, size * 0.9, size * 0.26, paint.trunkShadow);
    rect(c, x - 9, y - size * 0.7, 20, size * 0.8, paint.trunk);
    rect(c, x - 4, y - size * 0.7, 6, size * 0.75, paint.trunkLight);
    rect(c, x - 15, y, 31, 5, shade(raw.trunk, 0.1));
    oval(c, x, y - size * 0.63, size, size * 0.76, palette[0]);
    for (let i = 0; i < 24; i++) {
      const angle = r() * Math.PI * 2;
      const d = Math.sqrt(r()) * size * 0.7;
      const px = x + Math.cos(angle) * d;
      const py = y - size * 0.74 + Math.sin(angle) * d * 0.8;
      const light = Math.max(1, Math.min(5, Math.floor(3 - (px - x) / size - ((py - (y - size * 0.74)) / size) * 2)));
      oval(c, px, py, size * (0.2 + r() * 0.22), size * (0.15 + r() * 0.22), palette[light]);
    }
    for (let i = 0; i < size * 5; i++) {
      const px = (r() * 2 - 1) * size;
      const py = (r() * 2 - 1) * size * 0.66;
      if ((px * px) / (size * size) + (py * py) / (size * 0.66) ** 2 > 0.82) continue;
      const light = Math.max(1, Math.min(6, Math.floor(3 - px / size - (py / size) * 2 + r() * 2)));
      rect(
        c,
        x + px,
        y - size * 0.72 + py,
        2 + Math.floor(r() * 3) * 2,
        2 + Math.floor(r() * 2) * 2,
        palette[light]
      );
    }
  }

  function lantern(c, x, y) {
    rect(c, x - 3, y - 42, 6, 45, paint.trunk);
    rect(c, x - 5, y + 1, 10, 5, paint.trunkLight);
    rect(c, x - 7, y - 45, 26, 5, shade(raw.wood, -0.2));
    rect(c, x + 12, y - 40, 2, 9, paint.trunkShadow);
    rect(c, x + 4, y - 32, 18, 25, paint.trunk);
    rect(c, x + 7, y - 29, 12, 19, shade(raw.glow, -0.15));
    rect(c, x + 10, y - 28, 6, 17, paint.glowSoft);
    rect(c, x + 2, y - 35, 22, 5, paint.trunkShadow);
    rect(c, x + 4, y - 10, 18, 4, paint.wood);
  }

  function mushroom(c, x, y, scale) {
    const s = scale === undefined ? 1 : scale;
    rect(c, x - 2 * s, y - 8 * s, 5 * s, 10 * s, paint.tileLight);
    oval(c, x, y - 10 * s, 9 * s, 6 * s, paint.accent);
    rect(c, x - 4 * s, y - 14 * s, 4 * s, 3 * s, shade(raw.tile, 0.25));
    rect(c, x + 3 * s, y - 11 * s, 3 * s, 2 * s, paint.tileLight);
  }

  function stone(c, x, y, r, lit) {
    const rr = r === undefined ? 17 : r;
    oval(c, x + 2, y + 4, rr + 3, rr * 0.55, paint.stoneShadow);
    oval(c, x, y, rr, rr * 0.55, lit ? paint.stoneLit : paint.stone);
    oval(c, x - 2, y - 2, rr - 3, rr * 0.45, lit ? paint.stoneLitTop : paint.stoneLight);
    rect(c, x - rr + 7, y - 5, rr * 0.7, 2, lit ? shade(raw.glow, 0.55) : shade(raw.ground, 0.5));
  }

  function picture(c, kind, x, y) {
    if (kind === 'mushroom') {
      mushroom(c, x, y + 20, 3);
    } else if (kind === 'tree') {
      // Non l'albero della radura: rimpicciolito perde il tronco e sembra un
      // cespuglio. Qui tronco e chioma devono leggersi subito.
      rect(c, x - 4, y + 4, 9, 20, paint.trunk);
      rect(c, x - 4, y + 4, 3, 20, paint.trunkLight);
      oval(c, x, y - 6, 22, 18, paint.canopy[2]);
      oval(c, x - 4, y - 10, 15, 12, paint.canopy[4]);
      oval(c, x - 8, y - 14, 6, 5, paint.canopy[6]);
    } else if (kind === 'snail') {
      // Scala intera: i blocchi restano netti come nel resto del disegno.
      c.save();
      c.translate(Math.round(x), Math.round(y));
      c.scale(2, 2);
      snail(c, 1, 8);
      c.restore();
    } else if (kind === 'flower') {
      rect(c, x - 2, y + 2, 4, 24, paint.canopy[3]);
      oval(c, x + 8, y + 16, 7, 4, paint.canopy[4]);
      [[0, -14], [13, -5], [8, 9], [-8, 9], [-13, -5]].forEach(function (d) {
        oval(c, x + d[0], y - 3 + d[1], 8, 8, paint.accent);
      });
      oval(c, x, y - 3, 7, 7, paint.glow);
      rect(c, x - 3, y - 6, 3, 3, paint.glowSoft);
    } else if (kind === 'sun') {
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        rect(c, x + Math.cos(a) * 29 - 2, y + Math.sin(a) * 29 - 2, 5, 7, shade(raw.glow, -0.2));
        rect(c, x + Math.cos(a) * 29 - 2, y + Math.sin(a) * 29 - 3, 4, 6, paint.glowSoft);
      }
      oval(c, x, y, 21, 21, shade(raw.glow, -0.25));
      oval(c, x, y - 2, 19, 19, paint.glow);
      rect(c, x - 12, y - 14, 10, 3, paint.glowSoft);
      rect(c, x - 8, y - 4, 3, 4, paint.ink);
      rect(c, x + 6, y - 4, 3, 4, paint.ink);
      rect(c, x - 3, y + 7, 7, 2, paint.ink);
      rect(c, x - 5, y + 5, 2, 2, paint.ink);
    } else if (kind === 'apple') {
      rect(c, x, y - 26, 4, 11, paint.trunkLight);
      oval(c, x + 10, y - 23, 9, 4, paint.canopy[4]);
      oval(c, x - 8, y, 16, 20, shade(raw.accent, -0.2));
      oval(c, x + 8, y, 16, 20, paint.accent);
      oval(c, x - 8, y - 7, 9, 10, shade(raw.accent, 0.25));
      rect(c, x - 13, y - 13, 5, 7, paint.tileLight);
    } else if (kind === 'moon') {
      oval(c, x, y, 24, 24, shade(raw.tile, -0.15));
      oval(c, x, y - 2, 22, 23, paint.tileLight);
      oval(c, x + 11, y - 10, 19, 21, paint.trunkLight);
      rect(c, x - 10, y + 2, 3, 4, paint.ink);
      rect(c, x - 3, y + 10, 6, 2, paint.ink);
      star(c, x + 30, y - 12, 5, paint.glow);
    }
  }

  // Rasterizza sulla griglia locale dello sprite, poi lo sposta come un blocco
  // rigido: snappare in coordinate mondo faceva scivolare gli ovali da 3px contro
  // i dettagli del viso da 1px.
  function hero(c, x, y, phase, dir, carry) {
    c.save();
    c.translate(Math.round(x), Math.round(y));
    const shift = dir === 'left' ? -3 : (dir === 'right' ? 3 : 0);
    oval(c, 0, 2, 14, 5, 'rgba(70,60,80,0.45)');
    const frame = Math.floor(phase / (Math.PI / 2)) % 4;
    c.translate(0, frame % 2 ? -1 : 0);
    const step = [0, 2, 0, -2][frame];
    rect(c, -8, -7 + step, 6, 9, paint.trunkShadow);
    rect(c, 3, -7 - step, 6, 9, paint.trunkShadow);
    rect(c, -10, -23, 20, 19, paint.bodyDark);
    rect(c, -7, -23, 14, 18, paint.body);
    rect(c, -10, -8, 20, 4, shade(raw.body, -0.15));
    rect(c, -15, -25, 6, 15, shade(raw.skin, -0.12));
    rect(c, 10, -25, 6, 14, paint.skin);
    oval(c, 0, -36, 19, 19, paint.hoodDark);
    oval(c, 0, -38, 18, 18, paint.hood);
    oval(c, -4, -41, 13, 13, shade(raw.hood, 0.18));
    rect(c, -12, -50, 11, 3, shade(raw.hood, 0.45));
    if (dir !== 'up') {
      oval(c, shift, -33, 12, 12, paint.trunkLight);
      oval(c, shift, -31, 11, 10, paint.skin);
      rect(c, -6 + shift, -36, 4, 6, paint.ink);
      rect(c, 4 + shift, -36, 4, 6, paint.ink);
      rect(c, -3, -26, 6, 2, shade(raw.accent, -0.1));
      rect(c, -8, -23, 3, 12, paint.hood);
      rect(c, 5, -23, 3, 12, paint.hood);
      rect(c, -7, -16, 2, 2, shade(raw.hood, 0.45));
      rect(c, 6, -16, 2, 2, shade(raw.hood, 0.45));
      rect(c, -15, -21, 6, 12, paint.accent);
    } else {
      rect(c, -10, -24, 20, 16, shade(raw.accent, -0.2));
      rect(c, -8, -24, 16, 12, paint.accent);
      rect(c, -5, -17, 10, 7, shade(raw.accent, 0.2));
      rect(c, -2, -16, 4, 2, paint.tileLight);
    }
    if (carry) {
      const size = carry.length > 1 ? 3 : 4;
      const half = Math.round(Math.max(32, groupWidth(carry, size) + 14) / 2);
      rect(c, -half, -88, half * 2, 34, paint.woodDark);
      rect(c, -half + 1, -88, half * 2 - 2, 30, paint.tile);
      drawGroup(c, carry, -groupWidth(carry, size) / 2, -83, size, paint.ink);
      glow(c, 0, -74, 40, paint.glow, 0.4);
    }
    c.restore();
  }

  function owl(c, x, y, t) {
    oval(c, x, y + 4, 23, 10, paint.trunkShadow);
    rect(c, x - 18, y - 5, 36, 15, paint.trunkLight);
    oval(c, x, y - 5, 20, 8, shade(raw.trunk, 0.45));
    oval(c, x, y - 25, 17, 23, paint.trunkLight);
    oval(c, x, y - 21, 12, 16, shade(raw.trunk, 0.5));
    rect(c, x - 15, y - 46, 6, 10, paint.trunkLight);
    rect(c, x + 9, y - 46, 6, 10, paint.trunkLight);
    oval(c, x - 8, y - 33, 9, 11, paint.tileLight);
    oval(c, x + 8, y - 33, 9, 11, paint.tileLight);
    /*
      Il gufo guarda il bambino. Le pupille seguono il giocatore di un paio di
      pixel: basta pochissimo perche' smetta di sembrare un disegno appeso e
      cominci a sembrare qualcuno che ti sta accanto. Prima si limitava a
      sbattere le palpebre una volta ogni tanto, e apriva bocca solo per dire
      che avevi sbagliato.
    */
    const verso = clamp((state.player.x - x) / 260, -1, 1);
    const dx = Math.round(verso * 2);
    const dy = Math.round(clamp((state.player.y - y) / 300, -1, 1) * 2);
    // Due battiti ravvicinati ogni circa otto secondi, come un occhio vero.
    const ciclo = (t % 8.2);
    const blink = ciclo < 0.12 || (ciclo > 0.3 && ciclo < 0.42);
    rect(c, x - 10 + dx, y - 36 + (blink ? 2 : dy), 4, blink ? 2 : 6, paint.ink);
    rect(c, x + 6 + dx, y - 36 + (blink ? 2 : dy), 4, blink ? 2 : 6, paint.ink);
    rect(c, x - 2, y - 28, 4, 5, paint.glow);
    rect(c, x - 10, y - 5, 5, 4, paint.glow);
    rect(c, x + 5, y - 5, 5, 4, paint.glow);
  }

  /*
    Lo scoiattolo arriva quando la radura ha gia' due parole: non e' un premio
    da sbloccare e non chiede niente, sta li' e guarda. Serve a far sentire il
    bambino accompagnato invece che esaminato — il gufo, l'unico personaggio che
    c'era, compare solo quando si sbaglia.

    Sta fuori dalla zona calpestabile (clampPosition ferma il giocatore a 682),
    cosi' non finisce mai sotto ai piedi ne' copre un cartello.
  */
  // Dalla seconda parola in poi. Regola in una funzione perche' il controllo la
  // possa interrogare senza disegnare niente.
  function ospiteVisibile(risolte) {
    return risolte >= 2;
  }

  /*
    Sul bordo della radura, dove la terra e' ancora chiara. Il primo posto che
    avevo scelto era piu' in fuori, sul sottobosco scuro: lo scoiattolo veniva
    disegnato — 966 pixel cambiavano — ma marrone su marrone non lo vedeva
    nessuno. Un personaggio che non si vede non e' un personaggio.
  */
  const POSTO_OSPITE = { x: 663, y: 214 };

  function squirrel(c, x, y, t, festeggia) {
    const salto = festeggia ? Math.abs(Math.sin(t * 6)) * 7 : 0;
    const b = y - salto;
    const pelo = shade(raw.trunk, 0.25);
    const peloScuro = shade(raw.trunk, -0.1);

    oval(c, x, y + 3, 13, 4, paint.trunkShadow);
    // Coda: tre ovali sovrapposti che salgono dietro la schiena.
    const guizzo = festeggia ? Math.sin(t * 8) * 4 : Math.sin(t * 1.4) * 2;
    oval(c, x + 11, b - 6, 6, 8, peloScuro);
    oval(c, x + 14 + guizzo * 0.4, b - 16, 7, 9, pelo);
    oval(c, x + 12 + guizzo, b - 26, 6, 7, pelo);
    // Corpo e testa.
    oval(c, x, b - 8, 9, 11, pelo);
    oval(c, x - 1, b - 6, 5, 7, paint.tileLight);
    oval(c, x - 2, b - 20, 8, 8, pelo);
    rect(c, x - 8, b - 27, 3, 5, pelo);
    rect(c, x - 1, b - 28, 3, 5, pelo);
    rect(c, x - 5, b - 21, 3, 3, paint.ink);
    rect(c, x - 8, b - 19, 3, 2, shade(raw.accent, -0.1));
    rect(c, x - 3, b - 12, 4, 4, paint.tileLight);
  }

  function snail(c, x, y) {
    oval(c, x, y + 2, 19, 5, paint.stoneShadow);
    oval(c, x, y - 3, 17, 7, paint.stoneLight);
    oval(c, x - 13, y - 9, 6, 10, paint.tileLight);
    rect(c, x - 18, y - 24, 2, 11, paint.stone);
    rect(c, x - 10, y - 23, 2, 10, paint.stone);
    rect(c, x - 19, y - 25, 4, 4, paint.tileLight);
    rect(c, x - 11, y - 24, 4, 4, paint.tileLight);
    rect(c, x - 16, y - 13, 2, 3, paint.ink);
    oval(c, x + 4, y - 12, 13, 14, shade(raw.water, -0.35));
    oval(c, x + 3, y - 14, 11, 12, raw.water);
    oval(c, x + 4, y - 14, 7, 8, shade(raw.water, -0.3));
    oval(c, x + 4, y - 14, 4, 5, shade(raw.water, 0.3));
    rect(c, x + 2, y - 15, 4, 3, shade(raw.water, -0.2));
  }

  /* ------------------------------------------------------------------ scena */

  const scene = {
    background: null,
    foreground: null,
    waterCanvas: null,
    waterCtx: null,
    waterImage: null
  };

  function paintBackground() {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const c = canvas.getContext('2d');
    const r = random(927);

    rect(c, 0, 0, W, H, paint.ground);
    oval(c, 400, 270, 325, 258, paint.groundMid);
    oval(c, 415, 297, 295, 188, paint.clearing);

    for (let i = 0; i < 13000; i++) {
      rect(c, r() * W, r() * H, 2 + r() * 5, 1 + r() * 3, paint.specks[Math.floor(r() * 5)]);
    }

    // Muschio, erbe e fiori solo ai margini: tengono leggibile lo spazio di gioco.
    for (let i = 0; i < 2400; i++) {
      const x = r() * W;
      const y = r() * H;
      const edge = Math.min(x, W - x, y * 0.95, (H - y) * 1.5);
      if (edge > 78 + r() * 30) continue;
      rect(c, x, y, 3 + r() * 9, 2 + r() * 5, paint.moss[Math.floor(r() * 5)]);
    }
    for (let i = 0; i < 190; i++) {
      const x = r() * W;
      const y = r() * H;
      if (x > 170 && x < 631 && y > 160 && y < 400) continue;
      flower(c, x, y, paint.blooms[Math.floor(r() * 4)], 1 + r() * 1.3);
    }
    for (let i = 0; i < 80; i++) {
      const x = r() * W;
      const y = r() * H;
      if (x > 190 && x < 620 && y > 60 && y < 413) continue;
      oval(c, x, y, 2 + r() * 3, 2, paint.stone);
      rect(c, x - 2, y - 2, 4, 2, paint.stoneLight);
    }

    // I sentieri di pietre incorniciano la radura aperta.
    for (let i = 0; i < 9; i++) {
      stone(c, 131 + i * 8 + Math.sin(i * 0.35) * 23, 443 - i * 26, 14 + i * 0.3, true);
    }
    for (let i = 0; i < 6; i++) stone(c, 601 + i * 7, 364 - i * 24, 12);

    for (let i = 0; i < 12; i++) tree(c, i * 72 - 15, 68 + Math.sin(i) * 17, 53 + r() * 15, 300 + i);
    for (let i = 0; i < 6; i++) {
      tree(c, 20 + Math.sin(i) * 20, 130 + i * 69, 49 + r() * 16, 450 + i);
      tree(c, 789 + Math.sin(i) * 20, 138 + i * 68, 61 + r() * 12, 470 + i);
    }
    tree(c, 118, 100, 43, 772);
    tree(c, 674, 104, 50, 993);
    tree(c, 712, 207, 35, 194);
    mushroom(c, 96, 333, 1.4);
    mushroom(c, 706, 382, 1.8);
    mushroom(c, 125, 145, 1);
    mushroom(c, 92, 435, 1.2);
    lantern(c, 159, 181);
    lantern(c, 617, 177);
    lantern(c, 682, 390);

    return canvas;
  }

  function paintForeground() {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const f = canvas.getContext('2d');
    [
      [15, 532, 83, 123],
      [91, 546, 68, 124],
      [204, 558, 71, 125],
      [291, 571, 70, 126],
      [561, 574, 82, 127],
      [682, 552, 79, 128],
      [780, 527, 77, 129]
    ].forEach(function (t) {
      tree(f, t[0], t[1], t[2], t[3]);
    });
    [[105, 483], [191, 490], [609, 488], [724, 476]].forEach(function (p) {
      flower(f, p[0], p[1], paint.glowSoft, 3);
    });
    return canvas;
  }

  /* ------------------------------------------------------------------ stato */

  const state = {
    session: [],
    roundIndex: 0,
    solved: 0,
    mode: 'playing',
    carry: null,
    carryFrom: -1,
    sostaPiazzola: 0,
    target: null,
    arrivedAt: -1,
    wrong: -1,
    wrongUntil: 0,
    hover: -1,
    time: 0,
    last: 0,
    acc: 0,
    lastStep: 0,
    winTime: 0,
    paused: false,
    helpOpen: false,
    // Falso finche' non si preme «Entra nel bosco» (entra()).
    inGioco: false,
    player: { x: 410, y: 378, phase: 0, dir: 'up' },
    keys: new Set(),
    particles: [],
    rings: [],
    puddles: []
  };

  let canvas = null;
  let ctx = null;
  let raf = 0;
  let muted = storageGet(KEY_MUTED) === '1';

  function round() {
    return state.session[state.roundIndex];
  }

  /* ------------------------------------------------------------------ audio */

  let audioCtx = null;

  function tone(hz, duration, delay, type) {
    if (muted) return;
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return;
      if (!audioCtx) audioCtx = new Ctor();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const at = audioCtx.currentTime + (delay || 0);
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type || 'sine';
      osc.frequency.value = hz;
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(0.065, at + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, at + (duration || 0.14));
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(at);
      osc.stop(at + (duration || 0.14));
    } catch (e) {
      // audio non disponibile: il gioco resta giocabile
    }
  }

  function plip() {
    if (muted || !audioCtx) return;
    try {
      const at = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420 + Math.random() * 130, at);
      osc.frequency.exponentialRampToValueAtTime(180, at + 0.1);
      gain.gain.setValueAtTime(0.012, at);
      gain.gain.exponentialRampToValueAtTime(0.001, at + 0.12);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(at);
      osc.stop(at + 0.13);
    } catch (e) {
      // audio non disponibile
    }
  }

  // Sentire la parola intera e' lo scaffolding del gioco, non un aiuto di
  // troppo: il compito non e' indovinare quale parola sia, ma scegliere come si
  // scrive il gruppo che si sente. Solo con una voce installata sul
  // dispositivo (SA.voice in shared.js): senza, «Ascolta» resta nascosto.
  function voceIt() {
    return !!(SA.voice && SA.voice.available('it'));
  }

  function say(text, rate) {
    if (SA.voice) SA.voice.speak(text, { lang: 'it', rate: rate || 0.8 });
  }

  function speak() {
    const r = round();
    // Nella caccia al suono legge le tre parole in fila: chi non sa ancora
    // leggere puo' comunque sentire quale contiene il gruppo. Non pronuncia il
    // gruppo da solo, che la sintesi vocale direbbe come nome di lettere.
    if (r.tipo === 'suono') {
      say(r.choices.join('. ') + '.', 0.75);
      return;
    }
    say(r.word.toLowerCase() + '. ' + r.clue, 0.8);
  }

  /* -------------------------------------------------------------------- DOM */

  const dom = {};

  function announce(message) {
    if (dom.status) dom.status.textContent = message;
  }

  /*
    Il gufo spiega. La regola compare scritta (puo' contenere i gruppi: GN, CQU)
    mentre la voce pronuncia soltanto la parola intera, rallentata: la sintesi
    vocale legge "GN" come «gi enne», cioe' il nome delle lettere, che per la
    fonetica e' il contrario di quello che serve al bambino.
  */
  function owlTeach(round, scelto) {
    if (!dom.owl) return;
    const regola = REGOLE[round.skill];
    if (!regola) return;
    // Nella caccia al suono si pronuncia la parola SCELTA, non quella giusta:
    // dirla svelerebbe la risposta invece di spiegare l'errore.
    const parola = (round.tipo === 'suono' ? scelto : round.word).toLowerCase();
    // Se la scelta forma comunque una parola italiana, il gufo lo dice prima
    // della regola: chi ha scritto CASA al posto di CASSA non ha sbagliato a
    // scrivere, ha scritto un'altra parola, e sentirsi rispondere solo "non e'
    // questo" e' la cosa che fa perdere fiducia nel gioco.
    const vicina = parolaCon(round, scelto);
    const premessa = vicina && PAROLE_VICINE.has(vicina)
      ? vicina.charAt(0) + vicina.slice(1).toLowerCase() + ' esiste davvero, ma l’indizio dice un’altra cosa. '
      : '';
    const testo = round.tipo === 'suono'
      ? 'In ' + parola + ' il gruppo ' + (ETICHETTE[round.skill] || round.target) + ' non c’è. ' + regola
      : premessa + regola + ' Ascolta: ' + parola + '.';
    dom.owlText.textContent = testo;
    dom.owl.hidden = false;
    announce(testo);
    if (!muted) say(parola, 0.65);
  }

  function owlHush() {
    if (dom.owl) dom.owl.hidden = true;
  }

  /*
    Il gufo saluta a inizio partita. Non dice niente della parola — sarebbe un
    aiuto e soprattutto un anticipo — dice solo che c'e' e che lo si puo'
    interrogare. Prima l'unica volta in cui apriva bocca era per dire che avevi
    sbagliato: un personaggio che parla solo per correggerti non e' compagnia.
  */
  const SALUTO_GUFO = 'Sono il gufo del bosco. Se una parola non ti torna, sbaglia pure: te la spiego io.';

  function owlSaluta() {
    if (!dom.owl || !dom.owlText) return;
    dom.owlText.textContent = SALUTO_GUFO;
    dom.owl.hidden = false;
  }

  // Riga per l'adulto che guarda: quali gruppi il bambino sta sbagliando.
  // Non e' un punteggio e non compare al bambino come giudizio.
  // I premi vivono in js/rewards.js, condivisi con i quiz e con Spacca-Muri:
  // una sola bacheca, non una contabilita' separata per ogni gioco.
  function premi(evento) {
    if (window.SA && SA.rewards && typeof SA.rewards.recordBosco === 'function') {
      SA.rewards.recordBosco(evento);
    }
  }

  function aggiornaRipasso() {
    if (!dom.ripasso) return;
    const gruppi = daRipassare(leggiAbilita()).slice(0, 3).map(function (s) { return ETICHETTE[s] || s; });
    dom.ripasso.hidden = gruppi.length === 0;
    dom.ripasso.textContent = gruppi.length ? 'Da ripassare: ' + gruppi.join(', ') + '.' : '';
  }

  function scegliModalita(modalita) {
    storageSet(KEY_MODALITA, modalita);
    aggiornaBottoniModalita();
    restart();
  }

  function aggiornaBottoniModalita() {
    const attuale = modalitaScelta();
    dom.modalita.forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-modalita') === attuale ? 'true' : 'false');
    });
  }

  function scegliClasse(classe) {
    storageSet(KEY_CLASSE, String(classe));
    aggiornaBottoniClasse();
    restart();
  }

  function aggiornaBottoniClasse() {
    const attuale = classeScelta();
    dom.classe.forEach(function (btn) {
      btn.setAttribute('aria-pressed', Number(btn.getAttribute('data-classe')) === attuale ? 'true' : 'false');
    });
  }

  function setMessage(text) {
    if (dom.message) dom.message.textContent = text;
    announce(text);
  }

  function renderWord() {
    const r = round();
    const done = state.mode === 'solved' || state.mode === 'complete';
    if (!dom.word) return;
    dom.word.textContent = '';
    const spoken = [];
    // Le lineette sono solo per l'occhio: il lettore di schermo legge la
    // versione parlata (un aria-label su un div senza ruolo veniva ignorato).
    cellsOf(r).forEach(function (cell) {
      const span = document.createElement('span');
      const hidden = cell.hole && !done;
      span.textContent = hidden ? '_'.repeat(cell.units) : cell.text;
      span.setAttribute('aria-hidden', 'true');
      if (cell.hole) span.className = 'missing';
      dom.word.appendChild(span);
      spoken.push(hidden ? 'spazio vuoto' : cell.text);
    });
    const parlata = document.createElement('span');
    parlata.className = 'sr-only';
    parlata.textContent = spoken.join(' ');
    dom.word.appendChild(parlata);
  }

  function renderChoices() {
    if (!dom.choices) return;
    dom.choices.textContent = '';
    if (state.mode !== 'playing') return;
    round().choices.forEach(function (letter, index) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = letter;
      button.setAttribute('aria-label', 'Scegli ' + letter);
      button.disabled = state.paused;
      button.addEventListener('click', function () {
        choose(index);
      });
      dom.choices.appendChild(button);
    });
  }

  // Raccolta, consegna e «La prossima parola» tolgono o nascondono il pulsante
  // che ha il focus: senza questo il focus finiva su BODY. Si sposta sul
  // comando che serve adesso.
  function seguiIlFocus(prima) {
    if (prima.isConnected && !prima.hidden && !prima.disabled) return;
    const dopo = [dom.deliver, dom.next, dom.choices && dom.choices.querySelector('button')]
      .find(function (b) { return b && !b.hidden && !b.disabled; });
    if (dopo) dopo.focus();
  }

  function render() {
    const r = round();
    const won = state.mode === 'solved';
    const done = state.mode === 'complete';
    const prima = document.activeElement;
    const eraSuUnComando = !!prima && ((dom.choices && dom.choices.contains(prima)) || prima === dom.deliver || prima === dom.next);

    renderWord();
    renderChoices();

    if (dom.label) {
      dom.label.textContent = done
        ? 'Avventura completata'
        : (won
          ? 'Che bella scoperta!'
          : (state.carry
            ? 'Portalo al tabellone'
            : (r.tipo === 'suono' ? 'Quale parola contiene ' + r.target + '?' : 'Quale gruppo manca?')));
    }
    if (dom.note) {
      dom.note.textContent = done
        ? 'Tre parole, tante scoperte.'
        : (won
          ? 'La radura brilla grazie a te.'
          : (state.carry
            ? 'Segui la luce dorata.'
            : (!voceIt()
              ? (r.tipo === 'suono' ? 'Leggi le tre parole.' : (r.picture ? 'Guarda il disegno ed esplora.' : 'Leggi l’indizio ed esplora.'))
              : (r.tipo === 'suono'
                ? 'Premi «Ascolta» e senti le tre parole.'
                : (r.picture ? 'Guarda il disegno, ascolta ed esplora.' : 'Premi «Ascolta» e senti come suona.')))));
    }
    if (dom.listen) dom.listen.hidden = won || done || !voceIt();
    if (dom.deliver) dom.deliver.hidden = !state.carry;
    if (dom.next) dom.next.hidden = !won;
    if (dom.pause) dom.pause.disabled = done || state.paused;

    (dom.steps || []).forEach(function (node, i) {
      node.className = 'bosco-step' + (i < state.solved ? ' finished' : (i === state.solved ? ' current' : ''));
      node.textContent = i < state.solved ? '✓' : String(i + 1);
    });

    if (dom.wordAria) {
      dom.wordAria.textContent = state.solved + (state.solved === 1 ? ' parola completata' : ' parole completate') + ' su 3';
    }
    if (eraSuUnComando) seguiIlFocus(prima);
    if (canvas) {
      canvas.dataset.playerX = state.player.x.toFixed(1);
      canvas.dataset.playerY = state.player.y.toFixed(1);
      canvas.dataset.state = state.mode;
    }
  }

  /* --------------------------------------------------------------- overlay */

  // Chi aveva il focus prima che la finestra si aprisse: alla chiusura il
  // focus torna li' (prima restava sul pulsante nascosto della finestra e il
  // Tab ripartiva da inizio pagina). Se non c'e' piu', va al titolo.
  let overlayOpener = null;

  function openOverlay(title, lines, buttonLabel) {
    if (!dom.overlay) return;
    if (!dom.overlay.classList.contains('open') && !dom.overlay.contains(document.activeElement)) {
      overlayOpener = document.activeElement;
    }
    dom.overlayTitle.textContent = title;
    dom.overlayBody.textContent = '';
    lines.forEach(function (line) {
      const p = document.createElement('p');
      p.textContent = line;
      dom.overlayBody.appendChild(p);
    });
    dom.overlayBtn.textContent = buttonLabel;
    dom.overlay.classList.add('open');
    // show(), non showModal(): la finestra copre solo la scena e il resto della
    // pagina (testo sotto, intestazione) resta leggibile e navigabile. Inerti
    // diventano solo i controlli sotto il velo.
    if (!dom.overlay.open) dom.overlay.show();
    setBehindInert(true);
    // Il cancello si apre gia' al caricamento: senza preventScroll la pagina
    // salterebbe giu' fino al bosco prima che si sia letto il titolo.
    dom.overlayBtn.focus({ preventScroll: true });
  }

  // Sotto il velo (scena, Pausa, Ricomincia, Ascolta) niente Tab: fino alla
  // 4.27.26 il focus finiva su controlli coperti dal cancello.
  function setBehindInert(on) {
    const parent = dom.overlay.parentElement;
    if (!parent) return;
    Array.from(parent.children).forEach(function (el) {
      if (el !== dom.overlay) el.inert = on;
    });
  }

  function closeOverlay() {
    if (!dom.overlay) return;
    const wasOpen = dom.overlay.classList.contains('open');
    dom.overlay.classList.remove('open');
    if (dom.overlay.open) dom.overlay.close();
    setBehindInert(false);
    if (!wasOpen) return;
    const active = document.activeElement;
    if (active && active !== document.body && !dom.overlay.contains(active)) return;
    const opener = overlayOpener;
    overlayOpener = null;
    if (opener && opener !== document.body && opener.isConnected && opener.getClientRects().length && typeof opener.focus === 'function') {
      opener.focus({ preventScroll: true });
      return;
    }
    const heading = document.querySelector('main h1, h1');
    if (!heading) return;
    if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
    heading.focus({ preventScroll: true });
  }

  const HELP_LINES = [
    '1. Muoviti con le frecce o WASD. Puoi anche toccare un punto nella radura.',
    '2. Guarda il disegno e scegli il gruppo di lettere che completa la parola.',
    '3. Porta il cartello al tabellone. E guarda le pozze incresparsi vicino a te!'
  ];

  function showPauseOverlay() {
    if (state.helpOpen) openOverlay('Un passo, una scoperta', HELP_LINES, 'Torniamo a esplorare');
    else if (!state.inGioco) openOverlay('Il Bosco delle Lettere', ['Tre parole da scoprire, un passo alla volta. Qui non c’è fretta.'], 'Entra nel bosco');
    else openOverlay('Il bosco ti aspetta', ['Riparti quando vuoi. Qui non c’è fretta.'], 'Torniamo a esplorare');
  }

  // Elenco all'italiana: "SOLE, MELA e LUNA".
  function elencoParole(parole) {
    const lista = (parole || []).filter(Boolean);
    if (!lista.length) return '';
    if (lista.length === 1) return lista[0];
    return lista.slice(0, -1).join(', ') + ' e ' + lista[lista.length - 1];
  }

  /*
    Il finale nomina le parole della partita appena giocata. Prima erano tre
    parole fisse nel sorgente, SOLE MELA e LUNA, mentre la partita le estrae a
    caso: quasi ogni bambino chiudeva sentendosi elencare parole che non aveva
    mai visto. Il finale che dice le TUE parole vale piu' di qualunque effetto.
  */
  function showVictoryOverlay() {
    const parole = state.session.map(function (r) { return r.word; });
    const righe = [];
    const elenco = elencoParole(parole);
    if (elenco) righe.push(elenco + ': ogni lettera ha trovato il suo posto.');
    righe.push(parole.length === 1
      ? 'Una parola scoperta in una passeggiata.'
      : parole.length + ' parole scoperte in una sola passeggiata.');
    openOverlay('Hai illuminato il bosco!', righe, 'Giochiamo ancora');
  }

  /* ------------------------------------------------------------------ gioco */

  /*
    Stesso controllo dei quiz materia e di Spacca-Muri: con il timer di gioco
    acceso (pannello Info) durante la pausa non si entra. Il bosco si apre in
    pausa, con il pulsante «Entra nel bosco»: e' il gesto che fa partire la
    sessione del timer e quello che il browser vuole prima di lasciar suonare
    l'audio.
  */
  function ensurePlayWindow() {
    const api = SA.playWindow;
    if (!api || typeof api.ensureActive !== 'function') return Promise.resolve(true);
    return api.ensureActive();
  }

  async function entra() {
    const allowed = await ensurePlayWindow();
    // Due clic mentre la conferma e' aperta risolvono entrambi: entra il primo.
    if (!allowed || state.inGioco) return;
    state.inGioco = true;
    setPaused(false);
  }

  // Le parole giocate sono gia' nella bacheca: premi() le registra una a
  // una, quindi chiudere la partita a meta' non perde niente.
  function onPlayWindowExpired() {
    if (!state.inGioco) return;
    state.inGioco = false;
    restart();
    announce('I 30 minuti di gioco sono terminati.');
    if (SA.ui && typeof SA.ui.alert === 'function') {
      SA.ui.alert(SA.playWindow.pauseMessage(), {
        title: 'Tempo di gioco terminato',
        okLabel: 'Va bene'
      });
    }
  }

  function setPaused(value) {
    if (state.mode === 'complete') return;
    if (!value && !state.inGioco) {
      entra();
      return;
    }
    state.paused = value;
    state.keys.clear();
    state.target = null;
    if (value) {
      showPauseOverlay();
      setMessage('Il bosco ti aspetta.');
    } else {
      state.helpOpen = false;
      closeOverlay();
      setMessage(state.mode === 'carrying'
        ? 'Eccola! Portala al tabellone luminoso.'
        : (state.mode === 'solved'
          ? 'Hai scritto ' + round().word + '!'
          : 'Esplora la radura e scegli il gruppo mancante.'));
    }
    render();
    ridisegna();
  }

  function toggleHelp() {
    state.helpOpen = !state.helpOpen;
    // Chiudere l'aiuto prima di entrare riporta al cancello, non lo apre.
    setPaused(state.helpOpen || !state.inGioco);
  }

  function toggleMute() {
    muted = !muted;
    storageSet(KEY_MUTED, muted ? '1' : '0');
    if (dom.mute) {
      dom.mute.textContent = muted ? '🔇 Audio' : '🔊 Audio';
      dom.mute.setAttribute('aria-pressed', muted ? 'true' : 'false');
    }
    if (!muted) tone(523, 0.12);
  }

  function ripplePuddle(index, x, y, force, golden) {
    const p = state.puddles[index];
    const water = p.water;
    // Proietta i passi vicini appena dentro la riva: nulla viene disegnato
    // sul terreno asciutto.
    const nx = (x - p.x) / p.rx;
    const ny = (y - p.y) / p.ry;
    const distance = Math.hypot(nx, ny);
    const scale = distance > 0.65 ? 0.65 / distance : 1;
    const wx = water.width * (0.5 + nx * scale * 0.5);
    const wy = water.height * (0.5 + ny * scale * 0.5);
    water.disturb(wx, wy, force, 2);
    state.rings.push({ puddle: index, x: wx, y: wy, age: 0, golden: !!golden });
  }

  function splash(x, y, force) {
    let touched = false;
    state.puddles.forEach(function (p, index) {
      if (nearPuddle(p, x, y)) {
        ripplePuddle(index, x, y, force === undefined ? 0.65 : force, false);
        touched = true;
      }
    });
    if (touched) plip();
  }

  /*
    Sull'acqua il passo si vedeva (le pozze si increspano), sull'asciutto no: il
    personaggio scivolava sul terreno senza lasciare traccia. Due granelli di
    terra per passo bastano a dare peso ai piedi.
  */
  function polvere(x, y) {
    if (motionReduced()) return;
    for (let i = 0; i < 2; i++) {
      state.particles.push({
        x: x + (Math.random() - 0.5) * 8,
        y: y - 2,
        vx: (Math.random() - 0.5) * 26,
        vy: -12 - Math.random() * 14,
        age: 0,
        life: 0.35 + Math.random() * 0.25,
        color: i ? paint.groundMid : shade(raw.ground, -0.12),
        size: 2
      });
    }
  }

  function celebratePuddles() {
    state.puddles.forEach(function (p, index) {
      ripplePuddle(index, p.x, p.y, 0.85, true);
    });
  }

  function burst(x, y, count) {
    let n = count;
    if (motionReduced()) n = Math.ceil(count * 0.3);
    for (let i = 0; i < n; i++) {
      state.particles.push({
        x: x,
        y: y,
        vx: (Math.random() - 0.5) * 150,
        vy: -25 - Math.random() * 100,
        age: 0,
        life: 1.2 + Math.random() * 1.6,
        color: paint.confetti[i % paint.confetti.length],
        size: 2 + Math.random() * 3
      });
    }
  }

  function choose(index) {
    if (state.mode !== 'playing' || state.paused) return;
    state.arrivedAt = -1;
    state.target = { x: TILE_POSITIONS[index].x, y: TILE_POSITIONS[index].y, tile: index };
  }

  function tap(x, y) {
    if (state.paused || state.mode === 'complete' || state.mode === 'solved') return;
    splash(x, y, 0.7);
    const index = TILE_POSITIONS.findIndex(function (p, i) {
      return onTile(i, x, y) || Math.hypot(p.x - x, p.y - y) < 33;
    });
    if (index >= 0 && state.mode === 'playing') {
      choose(index);
      return;
    }
    if (state.mode === 'carrying' && x > 250 && x < 550 && y < 194) {
      state.target = { x: 400, y: 208 };
      return;
    }
    state.target = clampPosition(x, y);
    state.arrivedAt = -1;
  }

  /*
    Si raccoglie qualunque cartello, giusto o sbagliato. Prima il gioco lasciava
    prendere solo quello esatto: chi ci passava sopra o rimbalzava via o se lo
    ritrovava in mano, e bastava camminare sui tre supporti per sapere qual era
    la risposta senza guardare la parola. In piu' la meta' delle regole gia'
    scritte — l'impronta a terra su cui si rimette giu' il cartello, il pulsante
    "Al tabellone", il ripensamento — erano irraggiungibili, perche' in mano non
    poteva finire niente di sbagliato. La scelta ora si dichiara consegnando.
  */
  function collect(index) {
    if (state.mode !== 'playing' || state.arrivedAt === index) return;
    state.arrivedAt = index;
    state.carry = round().choices[index];
    state.carryFrom = index;
    state.mode = 'carrying';
    state.target = null;
    state.wrong = -1;
    tone(659);
    burst(state.player.x, state.player.y - 32, 14);
    owlHush();
    setMessage('Portala al tabellone luminoso. Se cambi idea, rimettila sulla sua impronta.');
    render();
  }

  /*
    La consegna e' la risposta. Sbagliando, il cartello torna sulla sua piazzola
    e il gufo spiega: il round non si chiude e non si perde niente, si riprova.
  */
  function consegna() {
    const scelto = state.carry;
    if (!scelto) return;
    if (isCorrect(round(), scelto)) {
      complete();
      return;
    }
    const tornaA = state.carryFrom;
    state.carry = null;
    state.carryFrom = -1;
    state.mode = 'playing';
    state.arrivedAt = -1;
    state.target = null;
    state.wrong = tornaA;
    state.wrongUntil = state.time + 1.5;
    tone(392, 0.18);
    registraRisposta(round().skill, false);
    aggiornaRipasso();
    premi({ skill: round().skill, giusta: false });
    setMessage(messaggioErrore(round(), scelto));
    owlTeach(round(), scelto);
    render();
  }

  // Tornare sulla propria piazzola rimette giu' il cartello. Serve a chi si
  // accorge di aver sbagliato: senza, l'unico modo di disfare la scelta sarebbe
  // portare al tabellone un gruppo che si e' capito essere sbagliato.
  function riposiziona() {
    const index = state.carryFrom;
    if (index < 0) return;
    state.arrivedAt = index;
    state.carry = null;
    state.carryFrom = -1;
    state.sostaPiazzola = 0;
    state.mode = 'playing';
    state.target = null;
    tone(392, 0.1);
    splash(state.player.x, state.player.y, 0.5);
    setMessage('Rimesso a posto. Puoi sceglierne un altro.');
    render();
  }

  function complete() {
    const primaDaRipassare = leggiAbilita().ripassa === round().skill;
    registraRisposta(round().skill, true);
    aggiornaRipasso();
    premi({ skill: round().skill, giusta: true, recuperato: primaDaRipassare });
    state.solved++;
    state.carry = null;
    state.carryFrom = -1;
    state.mode = state.solved === state.session.length ? 'complete' : 'solved';
    state.target = null;
    state.winTime = state.time;
    premi({
      parolaCompletata: true,
      skill: round().skill,
      modalita: modalitaScelta(),
      final: state.mode === 'complete'
    });
    burst(400, 126, 75);
    celebratePuddles();
    [523, 659, 784, 1047].forEach(function (note, i) {
      tone(note, 0.4, i * 0.12);
    });
    setMessage(state.mode === 'complete'
      ? 'Hai illuminato tutto il bosco!'
      : 'Hai scritto ' + round().word + '!');
    render();
    if (state.mode === 'complete') showVictoryOverlay();
  }

  function next() {
    if (state.mode !== 'solved') return;
    state.roundIndex++;
    state.mode = 'playing';
    state.carry = null;
    state.carryFrom = -1;
    state.target = null;
    state.arrivedAt = -1;
    state.wrong = -1;
    owlHush();
    setMessage('Esplora la radura e scegli il gruppo mancante.');
    render();
  }

  function restart() {
    state.session = buildSession();
    state.roundIndex = 0;
    state.solved = 0;
    state.mode = 'playing';
    state.carry = null;
    state.carryFrom = -1;
    state.target = null;
    state.arrivedAt = -1;
    state.wrong = -1;
    // Fuori dal cancello (apertura della pagina, 30 minuti scaduti) la partita
    // nuova resta ferma sotto «Entra nel bosco».
    state.paused = !state.inGioco;
    state.helpOpen = false;
    state.keys.clear();
    state.particles = [];
    state.rings = [];
    state.player = { x: 410, y: 378, phase: 0, dir: 'up' };
    state.puddles.forEach(function (p) {
      p.water.front.fill(0);
      p.water.back.fill(0);
    });
    if (state.inGioco) closeOverlay();
    else showPauseOverlay();
    owlSaluta();
    aggiornaRipasso();
    setMessage('Esplora la radura e scegli il gruppo mancante.');
    render();
    ridisegna();
  }

  /* --------------------------------------------------------------- update */

  // Davanti al tabellone: qui il cartello in mano diventa una risposta.
  function allaConsegna(x, y) {
    return y < 220 && Math.abs(x - 400) < 123;
  }

  function update(dt) {
    state.time += dt;
    state.acc += dt;
    let steps = 0;
    while (state.acc >= 1 / 60 && steps++ < 4) {
      state.puddles.forEach(function (p) {
        p.water.step();
      });
      state.acc -= 1 / 60;
    }

    if (state.mode !== 'solved' && state.mode !== 'complete') {
      const keys = state.keys;
      let dx = (keys.has('ArrowRight') || keys.has('d') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('a') ? 1 : 0);
      let dy = (keys.has('ArrowDown') || keys.has('s') ? 1 : 0) - (keys.has('ArrowUp') || keys.has('w') ? 1 : 0);
      if (dx || dy) state.target = null;
      if (state.target && !dx && !dy) {
        dx = state.target.x - state.player.x;
        dy = state.target.y - state.player.y;
        if (Math.hypot(dx, dy) < 3) {
          state.target = null;
          dx = 0;
          dy = 0;
        }
      }
      const length = Math.hypot(dx, dy);
      if (length) {
        const travel = state.target ? Math.min(SPEED * dt, length) : SPEED * dt;
        const moved = clampPosition(
          state.player.x + (dx / length) * travel,
          state.player.y + (dy / length) * travel
        );
        state.player.x = moved.x;
        state.player.y = moved.y;
        state.player.phase += dt * 12;
        state.player.dir = Math.abs(dx) > Math.abs(dy)
          ? (dx > 0 ? 'right' : 'left')
          : (dy > 0 ? 'down' : 'up');
        if (state.time - state.lastStep > 0.35) {
          splash(state.player.x, state.player.y, 0.55);
          polvere(state.player.x, state.player.y);
          state.lastStep = state.time;
        }
      }

      if (state.arrivedAt >= 0 && !onTile(state.arrivedAt, state.player.x, state.player.y)) {
        state.arrivedAt = -1;
      }

      /*
        Sotto il tabellone la zona di consegna e la cima del cartello di mezzo
        si toccano (y fra 208 e 220). Raccogliere li' voleva dire consegnare
        nello stesso frame: col gruppo sbagliato il cartello tornava giu', si
        rialzava al frame dopo, e cosi' a ogni frame, con coriandoli, bip, voce
        del gufo e un errore registrato ogni volta. Succedeva soprattutto alla
        parola nuova, quando l'omino e' ancora fermo dove ha consegnato. Al
        tabellone si consegna e basta: per raccogliere si scende sul cartello.
      */
      if (state.mode === 'playing' && !allaConsegna(state.player.x, state.player.y)) {
        TILE_POSITIONS.forEach(function (p, i) {
          const targeted = !state.target || state.target.tile === undefined || state.target.tile === i;
          if (targeted && onTile(i, state.player.x, state.player.y)) collect(i);
        });
      } else if (state.mode === 'carrying' && state.carryFrom >= 0
                 && onTile(state.carryFrom, state.player.x, state.player.y)) {
        /*
          Rimettere giu' il cartello vuole una sosta, non un passaggio. Il
          supporto di mezzo sta proprio sulla strada fra la radura e il
          tabellone: raccogliendo quello e portandolo su, attraversare la sua
          piazzola lo faceva ricadere a terra da solo. Fermarsi e' un gesto
          deliberato, camminare no.
        */
        state.sostaPiazzola = length ? 0 : state.sostaPiazzola + dt;
        if (state.sostaPiazzola > 0.35) riposiziona();
      } else {
        state.sostaPiazzola = 0;
      }

      if (state.mode === 'carrying' && allaConsegna(state.player.x, state.player.y)) {
        consegna();
      }
    }

    state.rings = state.rings.filter(function (r) {
      r.age += dt;
      return r.age < 1.4;
    });
    state.particles = state.particles.filter(function (p) {
      p.age += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 42 * dt;
      return p.age < p.life;
    });

    if (state.mode === 'complete' && state.time - state.winTime < 4 && Math.random() < dt * 7) {
      burst(200 + Math.random() * 400, 100 + Math.random() * 100, 10);
    }
  }

  /* ---------------------------------------------------------------- disegno */

  function drawWater(t) {
    const image = scene.waterImage;
    const wc = scene.waterCtx;
    const base = paint.waterRgb;
    const edge = paint.waterEdgeRgb;

    state.puddles.forEach(function (puddle, index) {
      const water = puddle.water;
      const w = water.width;
      const h = water.height;
      const d = image.data;
      const a = water.front;

      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = y * w + x;
          const pixel = i * 4;
          if (!water.mask[i]) {
            d[pixel + 3] = 0;
            continue;
          }
          const slope = (a[i + 1] || 0) - (a[i - 1] || 0) + ((a[i + w] || 0) - (a[i - w] || 0)) * 0.65;
          const depth = 1 - ((x - w / 2) / (w / 2)) ** 2 - ((y - h / 2) / (h / 2)) ** 2;
          const shimmer = Math.sin(x * 0.16 + y * 0.25 + t * 0.35 + index) * 2;
          const light = Math.max(-9, Math.min(18, slope * 12));
          d[pixel] = base[0] + depth * 9 + shimmer + light;
          d[pixel + 1] = base[1] + depth * 10 + shimmer + light;
          d[pixel + 2] = base[2] + depth * 14 + shimmer + light * 0.6;
          d[pixel + 3] = 255;
          if (!water.mask[i - 1] || !water.mask[i + 1] || !water.mask[i - w] || !water.mask[i + w]) {
            d[pixel] = edge[0];
            d[pixel + 1] = edge[1];
            d[pixel + 2] = edge[2];
          }
        }
      }

      wc.putImageData(image, 0, 0);
      // source-atop tiene anelli e riflessi dentro la maschera di questa pozza.
      wc.save();
      wc.globalCompositeOperation = 'source-atop';
      state.rings.forEach(function (ring) {
        if (ring.puddle !== index) return;
        wc.globalAlpha = Math.max(0, (1 - ring.age / 1.4) * 0.45);
        wc.strokeStyle = ring.golden ? paint.glowSoft : shade(raw.waterEdge, 0.3);
        wc.lineWidth = 0.8;
        wc.beginPath();
        wc.ellipse(ring.x, ring.y, 2 + ring.age * 10, 1 + ring.age * 6, 0, 0, Math.PI * 2);
        wc.stroke();
      });
      wc.globalAlpha = 0.4;
      rect(wc, 11, 12, 7, 1, shade(raw.waterEdge, 0.45));
      rect(wc, 16, 10, 4, 1, shade(raw.waterEdge, 0.45));
      wc.restore();

      ctx.drawImage(
        scene.waterCanvas,
        puddle.x - puddle.rx,
        puddle.y - puddle.ry,
        puddle.rx * 2,
        puddle.ry * 2
      );
    });
  }

  // Larghezza del glifo scelta in base allo spazio della cella: le parole vanno
  // da 4 a 8 lettere e il buco puo' occupare fino a 3 caratteri, quindi il
  // passo fisso da 68 pixel del vecchio tabellone a quattro caselle non basta.
  const BOARD_X = 258;
  const BOARD_W = 284;

  function glyphSize(unit) {
    return Math.max(2, Math.min(5, Math.floor((unit - 12) / 5)));
  }

  function drawGroup(c, text, x, y, size, color) {
    for (let i = 0; i < text.length; i++) {
      glyph(c, text[i], x + i * size * 6, y, size, color);
    }
  }

  function groupWidth(text, size) {
    return text.length * size * 6 - size;
  }

  // Nella caccia al suono i cartelli portano parole intere, non gruppi di due o
  // tre lettere: senza rimpicciolire il glifo due cartelli si sovrapporrebbero.
  function groupSize(group) {
    if (group.length >= 5) return 2;
    return group.length > 1 ? 3 : 4;
  }

  // Mezza larghezza del cartello. La usano sia il disegno sia la raccolta: con
  // due formule separate il cartello di SCIE diventava largo 86 pixel mentre
  // l'area di raccolta restava un cerchio da 19, e ci si passava attraverso.
  function tileHalf(group) {
    return Math.round(Math.max(40, groupWidth(group, groupSize(group)) + 16) / 2);
  }

  // Il cartello e' un rettangolo, non un punto: si raccoglie dove lo si vede.
  // La banda verticale copre l'insegna sospesa e la pietra sotto.
  function onTile(index, x, y) {
    const p = TILE_POSITIONS[index];
    const group = round().choices[index];
    if (!group) return false;
    const dy = y - p.y;
    return Math.abs(x - p.x) <= tileHalf(group) && dy >= -46 && dy <= 30;
  }

  function drawBoard(t) {
    const c = ctx;
    const r = round();
    const won = state.mode === 'solved' || state.mode === 'complete';
    const cells = cellsOf(r);
    const unit = BOARD_W / r.word.length;
    const size = glyphSize(unit);

    oval(c, 401, 173, 151, 17, paint.stoneShadow);
    rect(c, 265, 109, 13, 73, paint.woodDark);
    rect(c, 522, 109, 13, 73, paint.woodDark);
    oval(c, 400, 70, 62, 40, shade(raw.wood, -0.35));
    oval(c, 400, 66, 59, 38, paint.wood);
    oval(c, 400, 67, 54, 34, paint.woodLight);
    rect(c, 250, 90, 300, 79, shade(raw.wood, -0.4));
    rect(c, 254, 87, 292, 76, paint.wood);
    rect(c, 258, 91, 284, 67, shade(raw.wood, -0.22));
    rect(c, 253, 88, 295, 4, shade(raw.wood, 0.3));
    rect(c, 254, 160, 292, 6, paint.woodLight);

    let cursor = BOARD_X;
    cells.forEach(function (cell) {
      const w = unit * cell.units;
      const x = cursor;
      cursor += w;
      const isMissing = cell.hole && !won;

      rect(c, x + 1, 98, w - 2, 59, shade(raw.wood, -0.5));
      rect(c, x + 3, 98, w - 6, 55, isMissing ? shade(raw.wood, -0.28) : shade(raw.tile, -0.18));
      if (!isMissing) {
        rect(c, x + 5, 100, w - 10, 49, paint.tile);
        rect(c, x + 6, 101, w - 12, 3, paint.tileLight);
        drawGroup(c, cell.text, x + (w - groupWidth(cell.text, size)) / 2, 111, size, paint.ink);
      } else {
        rect(c, x + 5, 102, w - 10, 47, shade(raw.wood, -0.45));
        c.save();
        c.globalAlpha = 0.6 + Math.sin(t * 2) * 0.2;
        glyph(c, '?', x + w / 2 - size * 2.5, 115, size, shade(raw.glow, -0.2));
        c.restore();
        if (state.mode === 'carrying') glow(c, x + w / 2, 128, 58, paint.glow, 0.65);
      }
    });

    // Il disegno c'e' solo per le parole di riscaldamento: le altre si
    // riconoscono dall'indizio, letto ad alta voce da «Ascolta».
    if (r.picture && r.tipo !== 'suono') picture(c, r.picture, 400, 57);
    else {
      // Senza disegno l'arco tiene una lanterna accesa. Un secondo "?" sopra il
      // tabellone duplicherebbe quello gia' presente nella casella vuota.
      oval(c, 400, 60, 15, 15, shade(raw.wood, -0.3));
      oval(c, 400, 58, 12, 12, paint.glowSoft);
      glow(c, 400, 58, 34, paint.glow, 0.45);
    }

    if (won) {
      glow(c, 400, 125, 150, paint.glow, 0.38);
      for (let i = 0; i < 6; i++) {
        star(c, 270 + i * 47, 88 + Math.sin(t * 2 + i) * 5, 3, paint.glowSoft);
      }
    }
    if (state.mode === 'carrying') {
      const y = 193 + Math.sin(t * 4) * 3;
      rect(c, 396, y, 8, 8, paint.glow);
      rect(c, 393, y + 3, 14, 3, paint.glow);
      glow(c, 400, 205, 25, paint.glow, 0.5);
    }
  }

  /*
    L'impronta a terra: la piazzola dove il cartello stava. Resta visibile anche
    quando il cartello e' in mano, perche' e' li' che si torna per rimetterlo
    giu'. Senza un segno, un bambino che capisce di aver preso il gruppo
    sbagliato non ha modo di disfare la scelta se non finendo la parola.
  */
  function drawPad(c, p, vuota, t) {
    // Terra battuta piu' larga della pietra, se no la pietra la coprirebbe e
    // l'impronta non si vedrebbe.
    const half = 38;
    oval(c, p.x, p.y + 10, half, half * 0.40, shade(raw.ground, -0.22));
    oval(c, p.x, p.y + 8, half - 3, half * 0.35, shade(raw.ground, -0.05));
    oval(c, p.x, p.y + 7, half - 8, half * 0.28, shade(raw.ground, 0.10));
    if (!vuota) return;
    // Piazzola libera: alone che respira, per farsi notare da lontano.
    const pulse = motionReduced() ? 0.55 : 0.44 + Math.sin(t * 2.4) * 0.14;
    c.save();
    c.globalAlpha = pulse;
    c.strokeStyle = paint.glowSoft;
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(p.x, p.y + 8, half - 2, (half - 2) * 0.38, 0, 0, Math.PI * 2);
    c.stroke();
    c.restore();
    glow(c, p.x, p.y + 8, 42, paint.glow, 0.28);
  }

  function drawTile(index, t) {
    if (state.mode === 'solved' || state.mode === 'complete') return;
    const c = ctx;
    const p = TILE_POSITIONS[index];
    const collected = state.carryFrom === index;

    drawPad(c, p, collected, t);
    stone(c, p.x, p.y + 7, 26, collected);
    if (collected) return;

    const group = round().choices[index];
    const size = groupSize(group);
    const half = tileHalf(group);
    const lift = Math.sin(t * 1.7 + index * 2) * 2;
    const y = p.y - 38 + lift;
    const highlight = state.hover === index || (state.target && state.target.tile === index);
    if (highlight) glow(c, p.x, p.y - 15, 40, paint.glowSoft, 0.45);
    rect(c, p.x - half, y + 3, half * 2, 43, paint.woodDark);
    rect(c, p.x - half, y, half * 2, 39, shade(raw.tile, -0.22));
    rect(c, p.x - half + 3, y + 2, half * 2 - 6, 33, paint.tile);
    rect(c, p.x - half + 4, y + 3, half * 2 - 8, 3, paint.tileLight);
    drawGroup(c, group, p.x - groupWidth(group, size) / 2, y + 9, size, paint.ink);
    if (index === state.wrong && state.time < state.wrongUntil) {
      c.strokeStyle = paint.glowSoft;
      c.lineWidth = 2;
      c.strokeRect(p.x - half - 3, y - 3, half * 2 + 6, 46);
    }
    star(c, p.x + 14, p.y - 49 + Math.sin(t * 2 + index) * 3, 2, paint.glowSoft);
  }

  // Fiori a terra: stanno sotto ai personaggi, come il resto del terreno.
  function drawFioriCrescita(c, t, calm) {
    if (state.solved < 2) return;
    FIORI_CRESCITA.filter(function (f) { return state.solved >= f.da; }).forEach(function (f, i) {
      const dondolo = calm ? 0 : Math.sin(t * 1.6 + i) * 0.6;
      // Un ciuffo, non un fiore solo: a misura singola la crescita cambiava
      // trecento pixel su quattrocentomila e nessun bambino la notava.
      flower(c, f.x + dondolo, f.y, paint.blooms[i % paint.blooms.length], 3);
      flower(c, f.x + 11 + dondolo, f.y + 6, paint.blooms[(i + 2) % paint.blooms.length], 2);
      flower(c, f.x - 9 + dondolo, f.y + 4, paint.blooms[(i + 1) % paint.blooms.length], 2);
    });
  }

  // Lucciole: volano, quindi si disegnano davanti a tutto. Con "riduci
  // animazioni" restano ferme sul loro punto invece di sparire: la radura deve
  // crescere anche per chi le animazioni non le vuole.
  function drawLucciole(c, t, calm) {
    if (state.solved < 1) return;
    const quante = Math.min(LUCCIOLE.length, state.solved * 5);
    for (let i = 0; i < quante; i++) {
      const l = LUCCIOLE[i];
      const x = calm ? l.x : l.x + Math.sin(t * 0.9 + i * 1.7) * 16;
      const y = calm ? l.y : l.y + Math.cos(t * 0.7 + i * 2.3) * 11;
      const pulsa = calm ? 0.5 : 0.32 + (Math.sin(t * 3 + i) + 1) * 0.24;
      c.save();
      c.globalAlpha = pulsa;
      glow(c, x, y, 22, paint.glow, 0.62);
      star(c, x, y, 3, paint.glowSoft);
      c.restore();
    }
  }

  function draw() {
    const c = ctx;
    const calm = motionReduced();
    // Con meno animazioni il tempo delle decorazioni resta fermo: cartelli,
    // «?», freccia, polline, coda e stelle non oscillano. 1 e non 0: a t = 0
    // il gufo avrebbe gli occhi sempre chiusi (owl, battito a inizio ciclo).
    const t = calm ? 1 : state.time;

    if (!scene.background) scene.background = paintBackground();
    if (!scene.foreground) scene.foreground = paintForeground();

    c.imageSmoothingEnabled = false;
    c.drawImage(scene.background, 0, 0);
    drawWater(t);
    drawBoard(t);
    owl(c, 161, 230, t);
    snail(c, 643, 312);
    if (ospiteVisibile(state.solved)) {
      squirrel(c, POSTO_OSPITE.x, POSTO_OSPITE.y, t, state.mode === 'complete');
    }
    drawFioriCrescita(c, t, calm);

    const actors = TILE_POSITIONS.map(function (p, i) {
      return { y: p.y, draw: function () { drawTile(i, t); } };
    });
    actors.push({
      y: state.player.y,
      draw: function () {
        glow(c, state.player.x, state.player.y - 12, 63, paint.glow, 0.12);
        hero(c, state.player.x, state.player.y, state.player.phase, state.player.dir, state.carry);
      }
    });
    actors.sort(function (a, b) { return a.y - b.y; }).forEach(function (a) { a.draw(); });

    if (state.target && state.target.tile === undefined) {
      c.save();
      c.globalAlpha = 0.6;
      c.strokeStyle = paint.tileLight;
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(state.target.x, state.target.y, 7, 3, 0, 0, Math.PI * 2);
      c.stroke();
      c.restore();
    }

    state.particles.forEach(function (p) {
      c.save();
      c.globalAlpha = Math.min(1, (p.life - p.age) * 2);
      rect(c, p.x, p.y, p.size, p.size * 0.7, p.color);
      c.restore();
    });

    [[172, 159], [630, 155], [695, 368]].forEach(function (p) {
      glow(c, p[0], p[1], 86, paint.glow, 0.46 + Math.sin(t * 2 + p[0]) * 0.04);
      star(c, p[0], p[1], 3, paint.glowSoft);
    });

    // Polline caldo e pozze di luce incorniciano il mondo.
    for (let i = 0; i < 20; i++) {
      const x = 120 + ((i * 67) % 562) + Math.sin(t * 0.35 + i) * 12;
      const y = 98 + ((i * 43) % 320) + Math.sin(t * 0.5 + i) * 8;
      c.save();
      c.globalAlpha = 0.3 + (Math.sin(t + i) + 1) * 0.23;
      star(c, x, y, i % 4 === 0 ? 3 : 1, paint.glowSoft);
      c.restore();
    }
    for (let i = 0; i < 6; i++) {
      glow(c, 140 + i * 13, 434 - i * 25, 27, paint.glow, 0.31);
    }

    drawLucciole(c, t, calm);

    c.drawImage(scene.foreground, 0, 0);
    if (!calm) {
      glow(c, 285, 42, 245, paint.glowSoft, 0.09);
      glow(c, 481, 310, 170, shade(raw.accent, 0.5), 0.075);
    }
    // Terza parola: la radura e' illuminata davvero, non solo festeggiata.
    if (state.solved >= 3) {
      glow(c, 400, 300, 300, paint.glow, calm ? 0.1 : 0.14);
    }
  }

  // In pausa (anche davanti a «Entra nel bosco») la scena non cambia, e fuori
  // schermo non si vede: un fotogramma e poi niente, finche' ridisegna() non
  // riparte. Prima erano 60 disegni uguali al secondo dall'apertura.
  let visibile = true;
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.04, (now - (state.last || now)) / 1000);
    state.last = now;
    if (!state.paused) update(dt);
    draw();
    if (!state.paused && visibile) raf = requestAnimationFrame(frame);
  }

  // raf -1 dopo SA.bosco.stop(): non riparte piu'.
  function ridisegna() {
    if (raf) return;
    state.last = 0;
    raf = requestAnimationFrame(frame);
  }

  /* ------------------------------------------------------------------ input */

  function pointFromEvent(event) {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - r.left) / r.width) * W,
      y: ((event.clientY - r.top) / r.height) * H
    };
  }

  function bindInput() {
    canvas.addEventListener('pointerdown', function (event) {
      canvas.focus({ preventScroll: true });
      const p = pointFromEvent(event);
      tap(p.x, p.y);
    });

    canvas.addEventListener('pointermove', function (event) {
      const p = pointFromEvent(event);
      state.hover = TILE_POSITIONS.findIndex(function (q, i) {
        return onTile(i, p.x, p.y) || Math.hypot(q.x - p.x, q.y - p.y) < 39;
      });
      ridisegna();
    });

    canvas.addEventListener('pointerleave', function () {
      state.hover = -1;
      ridisegna();
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (voci) {
        visibile = voci[voci.length - 1].isIntersecting;
        if (visibile) ridisegna();
      }).observe(canvas);
    }

    window.addEventListener('keydown', function (event) {
      const target = event.target;
      const tag = target && target.tagName ? target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      // Con Cmd, Ctrl o Alt il tasto e' del browser (Ctrl+A, Cmd+S, Cmd+D).
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;

      if (key === 'Escape') {
        event.preventDefault();
        // Prima di entrare Esc chiude solo «Come si gioca» e riporta al
        // cancello; il cancello resta finche' non si entra.
        if (!state.inGioco && state.helpOpen) {
          toggleHelp();
          return;
        }
        if (state.mode === 'complete' || !state.inGioco) return;
        state.helpOpen = false;
        setPaused(!state.paused);
        return;
      }
      if (state.paused) return;
      // Frecce, WASD e 1-3 muovono il gioco, ma non da un link, un pulsante o
      // un riepilogo fuori dalla radura (WCAG 2.1.4): li' le frecce scorrono
      // la pagina come sempre.
      if (target && target.closest && !target.closest('.bosco-stage') && target.closest('a[href], button, summary')) return;

      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'].includes(key)) {
        // Un primo passo immediato: una pressione molto breve cadrebbe altrimenti
        // fra due frame senza spostare nulla.
        event.preventDefault();
        state.keys.add(key);
        if (!event.repeat) update(1 / 60);
      }
      if (['1', '2', '3'].includes(key) && !event.repeat) choose(Number(key) - 1);
    });

    window.addEventListener('keyup', function (event) {
      state.keys.delete(event.key.length === 1 ? event.key.toLowerCase() : event.key);
    });

    window.addEventListener('blur', function () {
      state.keys.clear();
    });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden && state.mode !== 'complete' && !state.paused) setPaused(true);
    });

    // shared.js arriva dopo questo file: se SA.playWindow non c'e' ancora, il
    // nome dell'evento e' quello che shared.js usera'.
    const playWindowEvent = (SA.playWindow && SA.playWindow.eventName) || 'sa:play-window-change';
    document.addEventListener(playWindowEvent, function (event) {
      if (!event || !event.detail || !event.detail.expired) return;
      onPlayWindowExpired();
    });

    new MutationObserver(readPalette).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-palette']
    });
  }

  function bindActions() {
    document.querySelectorAll('[data-action]').forEach(function (node) {
      node.addEventListener('click', function () {
        const action = node.getAttribute('data-action');
        if (action === 'toggle-mute') toggleMute();
        else if (action === 'toggle-pause') setPaused(!state.paused);
        else if (action === 'toggle-help') toggleHelp();
        else if (action === 'resume') {
          if (state.mode === 'complete') restart();
          else setPaused(false);
        } else if (action === 'play-again') restart();
        else if (action === 'listen') speak();
        else if (action === 'deliver') tap(400, 170);
        else if (action === 'next-word') next();
      });
    });
  }

  /* ------------------------------------------------------------------- init */

  function init() {
    canvas = document.getElementById('boscoCanvas');
    if (!canvas) return;
    ctx = canvas.getContext('2d', { alpha: false });
    canvas.width = W;
    canvas.height = H;

    dom.status = document.getElementById('gameStatus');
    dom.message = document.getElementById('boscoMessage');
    dom.label = document.getElementById('boscoLabel');
    dom.word = document.getElementById('boscoWord');
    dom.note = document.getElementById('boscoNote');
    dom.choices = document.getElementById('boscoChoices');
    dom.listen = document.getElementById('boscoListen');
    dom.deliver = document.getElementById('boscoDeliver');
    dom.next = document.getElementById('boscoNext');
    dom.pause = document.getElementById('boscoPause');
    dom.mute = document.getElementById('boscoMute');
    dom.ripasso = document.getElementById('boscoRipasso');
    dom.classe = Array.prototype.slice.call(document.querySelectorAll('[data-classe]'));
    dom.modalita = Array.prototype.slice.call(document.querySelectorAll('[data-modalita]'));
    dom.owl = document.getElementById('boscoOwl');
    dom.owlText = document.getElementById('boscoOwlText');
    dom.overlay = document.getElementById('boscoOverlay');
    dom.overlayTitle = document.getElementById('boscoOverlayTitle');
    dom.overlayBody = document.getElementById('boscoOverlayBody');
    dom.overlayBtn = document.getElementById('boscoOverlayBtn');
    dom.wordAria = document.getElementById('boscoJourneyLabel');
    dom.steps = Array.prototype.slice.call(document.querySelectorAll('.bosco-step'));

    state.puddles = PUDDLES.map(function (p) {
      return { x: p.x, y: p.y, rx: p.rx, ry: p.ry, water: new Water(PUDDLE_W, PUDDLE_H) };
    });

    scene.waterCanvas = document.createElement('canvas');
    scene.waterCanvas.width = PUDDLE_W;
    scene.waterCanvas.height = PUDDLE_H;
    scene.waterCtx = scene.waterCanvas.getContext('2d');
    scene.waterImage = scene.waterCtx.createImageData(PUDDLE_W, PUDDLE_H);

    readPalette();
    bindInput();
    bindActions();
    aggiornaBottoniClasse();
    aggiornaBottoniModalita();
    aggiornaRipasso();
    dom.modalita.forEach(function (btn) {
      btn.addEventListener('click', function () {
        scegliModalita(btn.getAttribute('data-modalita'));
      });
    });
    dom.classe.forEach(function (btn) {
      btn.addEventListener('click', function () {
        scegliClasse(Number(btn.getAttribute('data-classe')));
      });
    });

    if (muted && dom.mute) {
      dom.mute.textContent = '🔇 Audio';
      dom.mute.setAttribute('aria-pressed', 'true');
    }

    restart();
    // shared.js arriva dopo questo file: SA.voice esiste solo da questo evento.
    document.addEventListener('sa:voices-change', render);
    ridisegna();
  }

  SA.bosco = {
    state: state,
    parole: PAROLE,
    confusioni: CONFUSIONI,
    regole: REGOLE,
    buildRound: buildRound,
    buildSession: buildSession,
    modalitaScelta: modalitaScelta,
    leggiAbilita: leggiAbilita,
    registraRisposta: registraRisposta,
    daRipassare: daRipassare,
    peso: peso,
    cellsOf: cellsOf,
    tileHalf: tileHalf,
    groupWidth: groupWidth,
    groupSize: groupSize,
    puddles: PUDDLES,
    tiles: TILE_POSITIONS,
    Water: Water,
    isCorrect: isCorrect,
    PAROLE_VICINE: PAROLE_VICINE,
    parolaCon: parolaCon,
    messaggioErrore: messaggioErrore,
    elencoParole: elencoParole,
    ospiteVisibile: ospiteVisibile,
    POSTO_OSPITE: POSTO_OSPITE,
    SALUTO_GUFO: SALUTO_GUFO,
    FIORI_CRESCITA: FIORI_CRESCITA,
    LUCCIOLE: LUCCIOLE,
    readPalette: readPalette,
    collect: collect,
    consegna: consegna,
    update: update,
    allaConsegna: allaConsegna,
    nearPuddle: nearPuddle,
    clampPosition: clampPosition,
    choose: choose,
    tap: tap,
    restart: restart,
    entra: entra,
    scadenza: onPlayWindowExpired,
    stop: function () {
      cancelAnimationFrame(raf);
      raf = -1;
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
