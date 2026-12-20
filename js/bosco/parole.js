// Banco parole del Bosco delle Lettere, con etichette, regole, confusioni e
// messaggi d'errore. js/bosco.js lo carica prima di se' e legge
// SA.boscoParole: i nomi e il comportamento sono quelli del gioco.
(function () {
  'use strict';

  const SA = window.SA = window.SA || {};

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

  SA.boscoParole = { PAROLE, ETICHETTE, REGOLE, CONFUSIONI, PAROLE_VICINE, parolaCon, messaggioErrore };
})();
