# Changelog Repo

## 4.36.0 - 2026-12-30

**Il finto social per fare pratica: usare i social sapendo che cosa può
succedere, a sé e agli altri.**

### Added
- `/finto-social`: simulazione di un social in quattro percorsi, bambini (6
  episodi), ragazzi (9), genitori (4, più 3 schede), nonni (6, più 6 schede).
  Motore in `js/finto-social.js`, episodi in `js/finto-social/<percorso>.json`, stile in
  `finto-social.css`, illustrazioni in `assets/finto-social/`. Alla fine di ogni episodio
  si rivedono gli indizi e l'effetto delle proprie scelte sulle altre persone.
  Il browser salva solo l'elenco degli episodi finiti
  (`scuolaAmica_finto_social_v1`).
- `sw.js`: al cambio di versione tornano nella cache nuova anche gli episodi del
  finto social già aperti, come i JSON delle materie.
- `check:finto-social`, dentro `verify`: percorre ogni strada di ogni episodio e
  controlla scene, segnali, casi coperti, testi alternativi e immagini.
- `test:e2e:finto-social`: gioca tutti gli episodi nel browser, in tre modi e a tre
  larghezze, con axe a ogni schermata. Gira in CI nel job `smoke`.
- Scheda in home e link in Per genitori, Per insegnanti, Cookie, Informazioni
  AI, `llms.txt` e sitemap.

## 4.35.6 - 2026-12-30

**Testi per adulti più grandi e larghi quanto il riquadro.**

### Changed
- Riquadri per genitori e insegnanti nelle otto materie, in `/breakout`,
  `/bosco`, `/gioco-tabelline` e `/sistema-solare`: il testo passa da 14 px a
  16 px sul telefono e a 18 px sul computer, con la larghezza delle pagine
  informative (68ch, erano 56ch). A 1280 px riempiva metà riquadro. Da 900 px
  in su gli elenchi sono su due colonne.
- Testo in fondo alla home: stesso corpo e stessa larghezza.
- «Esplora altre materie» ha margini e titolo come i riquadri sopra.
- `inglese.css`: tolte le regole che ripetevano quelle del foglio comune.
- `_headers`: `X-Robots-Tag: noindex` su `lascuolaamica.pages.dev`, che
  serviva lo stesso sito di lascuolaamica.it senza noindex. Le anteprime dei
  rami lo avevano già, il dominio .it non cambia.

## 4.35.5 - 2026-12-29

**Pulsanti di `/everest/` e date delle pagine in cartella nella sitemap.**

### Changed
- `sitemap.xml`: per una pagina in cartella il `<lastmod>` segue tutti i file
  della cartella, non solo `index.html`. Prima, se cambiavano solo script o
  fogli di stile, la data restava ferma e IndexNow non segnalava la pagina.
- `test:e2e:a11y` prova anche `/everest/` con la rotazione accesa e controlla
  che i pulsanti della rotazione di `/everest/`, `/cellula-umana/` e
  `/fiume-dalla-montagna-al-mare/` cambino nome e non abbiano `aria-pressed`.
  In `/everest/` lo controlla anche su Pausa/Riprendi.

### Fixed
- `/everest/`: il pulsante della rotazione non ha più `aria-pressed`. Il nome
  cambia già con il testo («Ruota il modello», «Ferma la rotazione») e un
  lettore di schermo poteva dire «Ferma la rotazione, premuto». Lo stile da
  acceso passa alla classe `on`, come nella cellula e nel fiume.
- `/everest/`: stessa correzione per il pulsante Pausa/Riprendi delle schede
  che scorrono da sole, che poteva dire «Riprendi lo scorrimento automatico,
  premuto».

## 4.35.4 - 2026-12-28

**Righe di testo più corte e colori ricorrenti in variabili.**

### Changed
- Testo in fondo alla home e riquadri per adulti nelle materie, in
  `/breakout`, `/bosco` e `/gioco-tabelline`: circa 80 caratteri per riga
  (erano 133 in home, 105-110 altrove). Da 900px in su gli elenchi della home
  sono su due colonne.
- `subject-quiz-theme.css`: i 53 colori che ricorrono nel foglio sono in
  variabili (`--q-*`, `--ws-*`). Gli esadecimali scritti nelle regole passano
  da 363 a 240: bianco, nero e tinte usate una volta sola. I colori a schermo
  restano uguali in tutte e due le palette.

## 4.35.3 - 2026-12-28

**Pagine in cartella: ritorno al sito, testi e pulsanti sul telefono, «Meno animazioni», file più leggeri.**

### Added
- Ritorno a La Scuola Amica nelle sette pagine 3D: icona della casa, con il
  nome del sito sugli schermi larghi.
- `js/shared/movimento.js`: la scelta «Meno animazioni» del pannello Info vale
  anche nelle dieci pagine in cartella, che non caricano `shared.js`. In Maple
  Farm vale a ogni apertura; dal menu del gioco si possono riaccendere.
- `scripts/cartelle_smoke.js` (dentro `test:e2e:a11y`): «Meno animazioni»,
  ritorno al sito, testo da 12px in su e comandi da 44x44px a 390px.

### Changed
- `/everest/`: `rilievo.z` (4,6 MB) sostituito da `rilievo.bin` (1,1 MB) e
  `rilievo-leggero.bin` (0,5 MB, telefono). Contengono solo i nodi che la mesh
  legge: ogni vertice resta identico, e il build lo verifica. Fra un nodo e
  l'altro la quota si interpola.
- `/piramide-di-cheope/`: Libre Baskerville in WOFF2, da 301 a 109 KB.
- Pagine 3D e Maple Farm sul telefono: testo da 12px in su, comandi da 44x44px.
  Le etichette sul modello hanno un'area di tocco più grande di quella visibile.
- `qa_pagine.js`, `check_contrasti.js` e Lighthouse coprono anche le cartelle.

### Fixed
- Contrasti sotto soglia trovati dai controlli estesi: numeri e campo di
  ricerca delle due cartine, suggerimento del fiore, numeri della legenda di
  cellula e fiume, anello di focus nella piramide e in Maple Farm.

## 4.35.2 - 2026-12-28

**Voce del fiore, contrasti delle materie e nomi dei pulsanti.**

### Fixed
- `/il-fiore/`: «Ascolta la scheda» usa `js/shared/voce.js`, quindi solo voci
  con `localService`. Prima, senza una voce italiana installata, ripiegava
  sulla prima disponibile, anche di rete, e il testo della scheda poteva uscire
  dal dispositivo. Senza voce locale il pulsante non compare.
- Schermata iniziale delle otto materie, solo palette standard: sottotitoli di
  classe e ambito a colore pieno (erano a opacità 0,7, circa 3,1:1 da 768px in
  su), link alle altre materie con `--accent-1` (4,2:1) ed etichette di
  `/inglese` con il blu più scuro della regola di base (4,28:1).
- Nomi accessibili che contengono il testo visibile (WCAG 2.5.3): rotazione in
  `/cellula-umana/` e `/fiume-dalla-montagna-al-mare/`, elenco dei luoghi in
  `/everest/`, titolo di `/tour-eiffel/`, livelli della mappa nelle due
  cartine. Il pulsante della rotazione avvia e ferma: il nome cambia con il
  testo («Ruota la cellula», «Pausa: ferma la cellula») e non ha più
  `aria-pressed`.
- `/il-fiore/`: `aria-pressed` non finisce più su `<body>` (WCAG 4.1.2).
- `/everest/` e `/piramide-di-cheope/`: il contenitore delle etichette ha
  `role="group"`; senza ruolo il suo `aria-label` non valeva (WCAG 4.1.2).

### Changed
- `check:speech`, `test:e2e:voci` e `test:e2e:a11y` coprono anche le pagine in
  cartella (elenco in `scripts/lib/cartelle.js`); `check_contrasti.js` misura
  anche la schermata iniziale delle materie.
- Le correzioni alle pagine 3D stanno nei build in `scripts/`: i sorgenti dei
  progetti non cambiano.

## 4.35.1 - 2026-12-28

**Link di `/ai-info` con un testo descrittivo.**

### Fixed
- `ai-info.html`: i link a `/faq` e `/chi-siamo` in «Riferimenti utili» hanno
  un testo descrittivo («Domande frequenti», «Chi siamo») al posto dell'URL.
  Lighthouse 13.9.0, arrivato con `@lhci/cli` 0.18, segnala i link che hanno
  un URL completo come testo: la SEO della pagina era scesa a 0,92 e il run
  giornaliero falliva dal 20/12/2026.

## 4.35.0 - 2026-12-26

**`/maple-farm/`: un gioco di inglese per le classi 2ª-5ª.**

### Added
- `maple-farm/`: il videogioco «Maple Farm» (canvas 2D e JavaScript senza
  librerie). Una fattoria per classe, con 48 esercizi, 6 frasi a voce alta,
  8 lettere e 8 ricerche ciascuna, e 475 registrazioni in inglese.
- `scripts/build_maple_farm.mjs <cartella upload del progetto>` la costruisce.
  I sorgenti del progetto non cambiano; le differenze sono nel build:
  - testa SEO (`scripts/maple-farm-head.html`), `<h1>`, `<noscript>` e testo
    statico (`scripts/maple-farm-info.html`), che si legge anche dal menu;
  - nel menu, il ritorno alla home;
  - immagini in WebP e font in WOFF2: da 7,8 a 2,3 MB al primo caricamento;
  - i 19 effetti sonori sono sintetizzati da `scripts/suoni_maple_farm.py`.
    Quelli del progetto vengono da Epidemic Sound e la licenza per un gioco
    sul web non risulta verificata;
  - contrasto dei pulsanti verdi oltre 4,5:1 e nomi accessibili uguali al
    testo visibile;
  - la guida per adulti non cita il D.M. 221/2025: il confronto con le nuove
    Indicazioni non è ancora stato fatto.
- Il timer di gioco facoltativo vale anche qui (`scripts/maple-farm-pausa.js`,
  che riusa `js/shared/timer-gioco.js`). Lo prova `test:e2e:timer`.
- Home: «Maple Farm» è la prima scheda dei giochi, con la voce nell'elenco e
  `hasPart` nel JSON-LD.
- `_headers` con la CSP degli atlanti 3D più `media-src blob:`, per le
  registrazioni importate da «Voci inglesi»; export, sitemap e
  `prepublish-check.sh` includono la cartella; niente precache. Le voci non
  passano dal service worker: senza rete il gioco resta leggibile.

### Changed
- Cookie Policy e Privacy: la partita (`MapleFarm.1`) e l'archivio IndexedDB
  delle registrazioni (`MapleFarmEnglish`).

### Fixed
- «Cancella dati locali» lasciava i progressi di Nina e le isole del vento
  (`nina.isole.v1`). Ora toglie quelli e i dati di Maple Farm.

## 4.34.0 - 2026-12-24

**`/tour-eiffel/` ed `/everest/`: due nuovi approfondimenti in 3D.**

### Added
- `tour-eiffel/`: il progetto di `/Volumes/SSD 2TB/TOUR EIFFEL WEB` (Three.js
  0.185.1, font Inter). La torre del 1889 con 21 strutture, 14 episodi di
  storia con le fonti e un archivio di 6 fotografie e 7 tavole.
- `everest/`: il progetto di `/Volumes/SSD 2TB/EVEREST` (Three.js 0.185.1,
  fflate 0.8.3, font Inter). 32 luoghi, visita guidata, via sud e via nord,
  vista delle quote e sei approfondimenti con le fonti.
- `scripts/build_atlante_3d.mjs eiffel|everest <cartella>` le costruisce in
  file separati, con la testa SEO di `scripts/tour-eiffel-head.html` e
  `scripts/everest-head.html` e il testo statico in una finestra chiusa.
  I sorgenti dei progetti non cambiano; le differenze sono nel build:
  - Tour Eiffel: di Three.js entrano solo le classi usate; schede e archivio
    mostrano anteprime WebP da 800 px, la scansione intera (fino a 1,4 MB) si
    scarica solo aprendo il documento; aggiunti `<h1>` e `<noscript>`.
  - Everest: il rilievo compresso (4,6 MB) è un file a parte, `rilievo.z`,
    invece che in base64 dentro la pagina.
- Home: schede «Tour Eiffel in 3D» dopo il Colosseo ed «Everest in 3D» dopo il
  fiume, voci nell'elenco e `hasPart` nel JSON-LD.
- `_headers` con la CSP degli altri atlanti 3D; export, sitemap e
  `prepublish-check.sh` includono le cartelle; niente precache.

## 4.33.1 - 2026-12-23

**Esercizi su cinque pagine tabellina, come prova.**

### Added
- `/tabellina-del-16`, `-17`, `-22`, `-28` e `-48`: sezione «Esercizi sulla
  tabellina del N» con otto domande (sei moltiplicazioni e due con il fattore
  che manca) e la soluzione dentro `<details>`, senza JavaScript. Titolo e
  description nominano gli esercizi. Le genera
  `scripts/build_tabelline_pagine.py` (`PROVA_ESERCIZI`).
- `info-pages.css`: nelle pagine tabellina le domande degli esercizi sono
  grandi e in grassetto come il resto del testo.
- Il motivo: da fine ottobre queste pagine hanno migliaia di impressioni e CTR
  dello 0,1-0,2%, perché la tabella si legge già nel risultato di Google. Si
  confrontano i clic con le altre pagine tabellina dopo quattro settimane, poi
  si estende la sezione a tutte o si toglie.

## 4.33.0 - 2026-12-22

**`/il-fiore/`: il fiore in 3D.**

### Added
- Nuova pagina in `il-fiore/`: il progetto «Il fiore» di `/Volumes/SSD
  2TB/FIORI/Sorgenti` (Three.js 0.186.1, font Nunito e Fredoka), con 16
  schede sulle parti del fiore, le viste intero, sezione e scomposto, il
  ciclo di vita in cinque tappe e un ripasso di nove domande. Senza WebGL 2
  usa il renderer software del progetto.
- `scripts/build_atlante_3d.mjs fiore <cartella>` la costruisce in file
  separati (`app.js`, `style.css`, sei `.woff2`) con la testa SEO di
  `scripts/il-fiore-head.html`; il testo statico per i motori va nella
  finestra `#modalContent`, che l'app riempie a ogni apertura. Licenze di
  Three.js, Nunito e Fredoka in `LICENSE.txt`. `og-image.png` è uno
  screenshot della pagina a 1200x630.
- Dalla guida della pagina è tolta la sezione «Da dove viene la lezione»
  (pagine 20 e 21 del libro di scienze, appunti a matita e quattro link a
  fonti in inglese); il pulsante «Guida e fonti» diventa «Guida». Lo fa il
  build (`guida-senza-fonti`), non i sorgenti del progetto.
- Home: scheda «Il fiore in 3D» (`.card-fiore`, verde scuro della pagina)
  subito dopo il Sistema Solare, voce nell'elenco delle pagine e `hasPart`
  nel JSON-LD.
- `_headers` con la CSP degli altri atlanti 3D; export, sitemap e
  `prepublish-check.sh` includono la cartella; niente precache.

## 4.32.3 - 2026-12-22

### Changed
- `/piramide-di-cheope/`: ricostruita con `scripts/build_atlante_3d.mjs`
  da `src/` del progetto aggiornato in `/Volumes/SSD 2TB/PIRAMIDE`. Cambiano
  solo `index.html` e `app.js`, nei testi: tolta la scritta «ATLANTE 3D» dal
  pulsante del logo e il prefisso «Atlante 3D · » dai sottotitoli con il
  numero di schede e con Giza.

## 4.32.2 - 2026-12-22

### Fixed
- Home: fra il titolo delle schede e le etichette sotto c'erano 25px se il
  titolo stava su una riga e 6px se andava su due o tre (lo spazio della
  descrizione, nascosta nella 4.32.1, non c'era piu'). `.card-title` in
  `index.css` e nel CSS critico di `index.html` ha ora `align-items:flex-end`
  e `margin-bottom:25px`: 25px per tutte le 20 schede, misurati a 1280px.
  I titoli su una riga scendono in fondo al loro riquadro.

## 4.32.1 - 2026-12-22

### Changed
- Home: la riga di descrizione sotto il titolo delle schede di materie e
  giochi (`.card-desc`) non si vede piu', su nessuna larghezza. Le regole di
  `index.css` e del CSS critico in `index.html` sono quelle di `.sr-only`: il
  testo resta nell'HTML e nel nome del link, quindi i lettori di schermo lo
  leggono anche sotto i 768px, dove prima era `display:none`. Le regole
  hanno `!important`, perche' il padding della regola Okabe su `.card-desc`
  allargava il blocco da 1px.
- `scripts/lib/qa_regole.js`, regola `testo-tagliato`: il testo dentro un
  blocco da 1x1px (`.sr-only`) non conta piu' come tagliato quando il
  contenitore con `overflow:hidden` sborda per altri motivi. Prima ogni card
  della home dava errore a 1280 e 1440px. `qa_regole_autotest.js` ha il caso
  nella parte pulita.

## 4.32.0 - 2026-12-22

### Added
- `/fiume-dalla-montagna-al-mare/`: la card 3D di geografia per la 3ª
  approvata il 20/12, un plastico con un fiume immaginario dal ghiacciaio al
  mare, 18 schede, quattro percorsi, «Segui la goccia», il taglio in sezione e
  un quiz. Si costruisce con `scripts/build_fiume.mjs` dal progetto in
  `/Volumes/SSD 2TB/fiume dalla montagna al mare`, come la cellula.
- `/colosseo/` e `/piramide-di-cheope/`: i due atlanti 3D in Three.js
  (Colosseo all'inizio del II secolo d.C., 29 schede e quiz a tre livelli;
  Grande Piramide di Giza, 31 schede e visita in 13 tappe). Il nuovo
  `scripts/build_atlante_3d.mjs` divide l'HTML unico dei progetti in
  `index.html`, `app.js`, `style.css`, font e immagini in file separati, cosi'
  reggono `script-src 'self'` e `font-src 'self'`. Come per la cellula,
  `generateUUID` di three usa `crypto.getRandomValues` e il testo delle schede
  va nel pannello nascosto per i motori di ricerca.
- `/storia-di-torino`: pagina del video «La storia di Torino in 3D» con la
  copertina in locale e il tasto play. Il link apre YouTube: la pagina non
  incorpora il lettore e non fa richieste a YouTube. Ha i 46 capitoli con i
  tempi, le fonti e un `VideoObject` nei dati strutturati. Sotto i 900px il
  footer non mostra i social, come in `/tabelline`.
- Le tre cartelle 3D hanno in `_headers` la stessa CSP della cellula e sono
  nell'export, nella sitemap, in `llms.txt` e fuori dal grep dei pattern
  pericolosi di `prepublish-check.sh`. `/storia-di-torino` entra nei controlli
  di contrasto.

### Changed
- In home le card dei giochi sono su tre righe da quattro: cartina
  dell'Italia, cartina del Piemonte, video su Torino, cellula; piramide,
  Colosseo, Sistema Solare, fiume; Spacca-Muri, Tabelline, Nina, Bosco.

## 4.31.6 - 2026-12-21

### Changed
- Il motore di Cervellino Spacca-Muri è diviso in più file senza cambiare
  comportamento. `js/breakout.js` passa da 1.557 a 626 righe e tiene
  configurazione, stato, ciclo dei fotogrammi, HUD, partita, input e
  `SA.breakout`. Cinque pezzi in `js/breakout/`: `audio.js` (bip),
  `domande.js` (pool di domande per classe, finestra della domanda,
  salvataggio della pallina e bonus), `bonus.js` (capsule, bonus attivi,
  mattoni di un colore, progressi dei trofei), `simulazione.js` (muro,
  barra, pallina e passo di gioco) e `disegno.js` (colori, sprite,
  particelle e scena sul canvas). Le righe spostate sono identiche.
  `breakout.html` carica i pezzi con `defer` prima del motore e `sw.js` li
  mette nel precache.

## 4.31.5 - 2026-12-21

### Changed
- `shared.js`, caricato da tutte le 50 pagine, è diviso in più file senza
  cambiare comportamento. Passa da 1.833 a 315 righe e tiene costanti,
  registrazione del service worker, avvio dell'interfaccia comune e
  superficie pubblica (`SA.motion`, `SA.ui`, `SA.playWindow`, `SA.voice`,
  `SA.version`, `SA.urlVersione`). Sei pezzi in `js/shared/`:
  `archivio.js` (URL con la versione, localStorage con riserva in memoria,
  pulizia dei dati), `voce.js` (sintesi vocale con voci locali),
  `timer-gioco.js`, `tema.js` (palette, movimento ridotto, theme-color,
  stili degli interruttori), `modali.js` (finestre, focus di ritorno,
  dialoghi in coda) e `pannelli.js` (Aggiornamenti, Progetto, hub Info del
  footer). Le righe spostate sono identiche. Le pagine caricano i pezzi con
  `defer` prima di `shared.js` e `sw.js` li mette nel precache.
  `check_storage_helpers` e `check_speech_local` leggono i nuovi file.
  `sync_csp_hashes.py` cerca gli stili iniettati anche nelle sottocartelle
  di `js/`: lo stile degli interruttori dell'hub Info ora vive in
  `js/shared/tema.js` e senza il suo hash la CSP lo bloccava.

## 4.31.4 - 2026-12-20

### Changed
- Il motore WebGL del Sistema Solare 3D è diviso in più file, senza
  cambiare comportamento. `js/sistema-solare-motore.js` passa da 1.878
  a 480 righe e tiene la preparazione di WebGL, il ciclo dei fotogrammi
  e l'oggetto restituito da `SA.SistemaMotore.crea()`. Sei pezzi in
  `js/sistema-solare-motore/`: `calcolo.js` (tempo, vettori, matrici,
  orbite, scale) e `gpu.js` (shader GLSL, `compila`, mesh), senza stato;
  `texture.js` (mappe in due livelli), `geometria.js` (posizioni, ancore
  del film, orbite, fasce, confronto), `camera.js` e `disegno.js`, che
  `crea()` chiama con il contesto WebGL e lo stato della scena. Le righe
  spostate sono identiche; il motore legge `texInArrivo` e `fasce` con
  `getTexInArrivo()` e `getFasce()`. `sistema-solare.html` carica i pezzi
  con `defer` prima del motore, `sw.js` li mette nel precache e
  `scripts/check_sistema_solare.js` carica `calcolo.js` e `gpu.js`.

## 4.31.3 - 2026-12-20

### Changed
- L'interfaccia del Sistema Solare 3D è divisa in più file, senza cambiare
  comportamento. Da `js/sistema-solare.js` (2.421 righe, ora 1.495) escono
  sei pezzi in `js/sistema-solare/`: `strumenti.js` (DOM, numeri e date,
  annunci, movimento ridotto, memoria nel browser), `testi.js` (tipi,
  distanze, durate, tempo della luce, temperature, assi inclinati),
  `ascolto.js` (pulsanti «Ascolta»), `schede.js` (schede di corpi, sciami
  e concetti, calcolatore «Tu su…»), `cartellino.js` (cartellino e
  curiosità) e `missioni.js` (missioni e passaporto). Ogni pezzo espone
  una funzione su `window.SA` che il core chiama con dati e helper. I
  corpi delle funzioni sono gli stessi, tranne cinque letture di stato che
  passano da una funzione: tre di `pesoTerra` (`getPesoTerra()`) e due di
  `motore` nel cartellino (`getMotore()`). `sistema-solare.html` carica i
  pezzi con `defer` prima del core, `sw.js` li mette nel precache e
  `scripts/sw_versioni_smoke.js` rinomina `DATI.corpi` anche nei pezzi.
- Solo sviluppo, nessun file in produzione: `scripts/lint_content.js` è
  diviso in più file, con gli stessi errori e avvisi. Da 2.366 righe passa
  a 149 (`checkQuestion`, `processSubject`, `main`). In
  `scripts/lint_content/` vanno `regole.js` (errori comuni, regex, liste di
  nomi, `GRAMMATICA`) e otto gruppi di controlli per argomento: `base`,
  `testo`, `grammatica`, `consegna`, `opzioni`, `spiegazioni`, `matematica`
  e `inglese`. I 101 controlli passano senza modifiche. Raggruppati per
  argomento, i messaggi di una stessa domanda possono uscire in un ordine
  diverso; numero di errori, avvisi e codice di uscita restano uguali.
  `scripts/check_grammar_rules.js` prende `GRAMMATICA` con `require` da
  `regole.js` invece di eseguire con `vm` la testa di `lint_content.js`,
  e cerca lì le liste `NOMI_PERSONA_F` e `NOMI_PERSONA_M`. Esce con la
  4.31.3 ma non tocca nessun file del sito.

## 4.31.2 - 2026-12-20

### Changed
- Il gioco del bosco è diviso in più file, senza cambiare comportamento.
  Da `js/bosco.js` (2.691 righe, ora 1.711) escono cinque pezzi in
  `js/bosco/`: `parole.js` (banco parole, etichette, regole, confusioni,
  messaggi d'errore), `tinte.js` (palette letta da `bosco.css`),
  `acqua.js` (onde delle pozzanghere), `sessione.js` (memoria delle
  abilità, round e partita) e `figure.js` (font a pixel, primitive di
  disegno e personaggi). Ogni pezzo espone un oggetto o una funzione su
  `window.SA`; `SA.bosco` espone gli stessi nomi di prima. `bosco.html`
  carica i pezzi con `defer` prima del motore, `sw.js` li mette nel
  precache e `scripts/check_bosco.js` li carica prima del core e cerca il
  font in `js/bosco/figure.js`. Il canvas del bosco, a parità di parole
  e tempo dei frame, ha gli stessi pixel di prima in palette standard e
  Okabe-Ito.

## 4.31.1 - 2026-12-19

### Changed
- Il motore dei quiz è diviso in più file, senza cambiare comportamento.
  Da `subject-quiz-core.js` (3.427 righe, ora 2.801) escono cinque pezzi in
  `js/quiz/`: `risposte.js` (confronto risposte, opzioni numeriche, testo
  di domanda e pulsanti), `scelta.js` (firme, scelta pesata, softmax,
  mescolamento, misure di sessione), `audio.js` (suoni e pulsante Audio),
  `ascolta.js` («Ascolta») e `riepilogo.js` (finestra «Progressi»). Ogni
  pezzo espone una funzione su `window.SA` che il core chiama con la sua
  config e i suoi helper; i corpi delle funzioni sono gli stessi, tranne
  due righe di `ascolta.js` che leggono classe ed esito con una funzione.
  Le 8 pagine materia caricano i pezzi con `defer` prima del core e
  `sw.js` li mette nel precache. `prepublish-check.sh` vieta i rami per
  materia (`cfg.subject ===`) anche in `js/quiz/`.
- Solo sviluppo: `scripts/indexnow.js` esclude anche le pagine con
  `noindex` nel meta `bingbot`, oltre che nel meta `robots`. Niente bump
  di versione.
- Solo sviluppo, nessun file in produzione: `scripts/indexnow.js` invia
  solo quando la produzione serve la release locale. Prima di inviare
  confronta la `APP_VERSION` del repo con `app-version.js` in produzione e
  riprova ogni 30 secondi per 15 minuti; allo scadere esce con 1 senza
  inviare. Poi controlla ogni URL: risposta 200 senza redirect verso altro,
  nessun `noindex` (header `X-Robots-Tag` o meta robots), canonical uguale
  all'URL. Gli URL che non passano restano fuori con il motivo e lo script
  esce con 1 dopo aver inviato gli altri. `--dry` fa le stesse verifiche;
  `--senza-verifica` le salta con un avviso. Il 19/12/2026 IndexNow era
  partito alle 19:40, prima del deploy della 4.31.0 (19:49): Bing ha letto
  la 404 di `/cellula-umana/` e l'ha segnata come non indicizzabile. Test
  senza rete in `scripts/check_indexnow.js`; regola nel punto 7 di
  `docs/wiki/Runbook-Release.md`. Niente bump di versione.
- Solo sviluppo, nessun file in produzione: `@lhci/cli` da 0.16 a 0.18.
  La 0.18 usa `chrome-launcher` 1.x, che non dipende più da `rimraf` 3 e
  quindi da `glob` 7.2.3 (avviso Dependabot 19, GHSA-c6wh-w8c3-cv3g,
  gravità media). Nel lockfile non resta nessun `glob`; `npm audit` passa
  da 4 avvisi moderati a 0. Niente bump di versione.

## 4.31.0 - 2026-12-19

**`/cellula-umana/`: la cellula umana in 3D.**

### Added
- Nuova pagina in `cellula-umana/`: l'atlante 3D «Cellula umana» (Three.js,
  font Inter), con 18 schede, quattro percorsi guidati, un quiz di sei
  domande e una vista 2D quando manca WebGL 2. Il progetto originale fa un
  solo `index.html` con tutto in linea; `scripts/build_cellula_umana.mjs` lo
  ricostruisce in file separati (`app.js`, `style.css`, `inter.woff2`,
  `poster.webp`) con la testa SEO di `scripts/cellula-umana-head.html`.
  Licenze di Three.js e Inter in `LICENSE.txt`. `og-image.png` viene da
  `Anteprima.png` del progetto.
- Testo statico per i motori di ricerca nel pannello nascosto (`#body`):
  le 18 strutture con la loro introduzione, i quattro percorsi e i link a
  home, scienze e Sistema Solare. L'app lo sostituisce alla prima apertura.
- Home: scheda «Cellula umana 3D» (`.card-cellula`, blu notte e viola)
  subito dopo il Sistema Solare, voce nell'elenco delle pagine e `hasPart`
  nel JSON-LD.
- `_headers`: CSP propria come le cartine (`style-src 'unsafe-inline'` per
  gli attributi `style` scritti dal codice). Export, sitemap e
  `prepublish-check.sh` includono la cartella; niente precache.

## 4.30.1 - 2026-12-19

**Home: nuovo ordine delle schede dei giochi.**

### Changed
- Nella sezione «Giochi e video educativi» l'ordine è: Cartina dell'Italia,
  Cartina del Piemonte, Sistema Solare 3D, Cervellino Spacca-Muri,
  Tabelline, Nina e le isole del vento, Il Bosco delle Lettere. Solo
  spostamento dei blocchi in `index.html`, testi e stili invariati.

## 4.30.0 - 2026-12-19

**`/piemonte-interattivo/`: la cartina interattiva del Piemonte.**

### Added
- Nuova pagina per adulti in `piemonte-interattivo/`: lo stesso motore di
  `/italia-interattiva/` (italciv, da usaciv di Andrej Karpathy, MIT) sulla
  mappa del solo Piemonte, con esagoni da 2 km di lato invece di 6. Copiata
  da `italciv-piemonte/web/` (branch `piemonte-interattivo`) senza `dev/`.
  Le città sono i 47 comuni con almeno 15.000 abitanti, tutti i 1.180 comuni
  hanno un esagono, le meraviglie sono 16 (parchi nazionali, musei statali,
  atenei e siti UNESCO della regione). Dati: 2,5 MB.
- Guida statica (`#guida`) con i limiti dei dati: PIL delle città stimato,
  disoccupazione, laureati e pendolari dal censimento 2011.
- Con una sola regione la mappa non scrive più il nome «Piemonte» sugli
  esagoni (finiva in Val di Susa).
- Chiavi di `localStorage` separate da quelle della cartina dell'Italia
  (`piemonte.*`, `piemonte-interattivo:guida-vista`): stesso dominio, città
  con id diversi.
- Home: scheda «Cartina del Piemonte» accanto a quella dell'Italia
  (`.card-piemonte`, verde abete), voce nell'elenco delle pagine e
  `hasPart` nel JSON-LD. Spacca-Muri passa prima della cartina dell'Italia,
  così le due cartine stanno sulla stessa riga a 4 e a 2 colonne.
- `_headers`: la CSP di `/italia-interattiva/*` vale anche per
  `/piemonte-interattivo/*`. Export, sitemap, `check_export.js` e
  `prepublish-check.sh` trattano la cartella come quella dell'Italia;
  niente precache.

## 4.29.3 - 2026-12-16

**`/sistema-solare` senza WebGL: niente più salto della pagina.**

### Fixed
- Quando il motore 3D non parte, la pagina resta nella vista a tutto schermo
  e mostra il messaggio al centro della scena, con il pulsante «Vai alle
  schede» (`data-ss="esci"`). Prima passava da sola alla vista con le schede
  dopo il primo disegno: Lighthouse con WebGL spento misurava CLS 0,374-0,725
  (in CI 0,72 su `perf-locale`, quando SwiftShader non crea il contesto).
  Ora 0,001, e con WebGL acceso FCP, LCP e CLS non cambiano.
- Senza WebGL il dock resta al suo posto ma invisibile (`.ss-spento`), così
  il carosello non si sposta; lo zoom si nasconde.
- Nella vista con le schede, senza canvas la scena tiene le proporzioni 4:3:
  prima si schiacciava e missione, messaggio e carosello si sovrapponevano.

Scartato un controllo WebGL prima del primo disegno: con SwiftShader il FCP
saliva da 1,95 a 4,4-5 s.

## 4.29.2 - 2026-12-16

**Home: schede per Nina e per la cartina dell'Italia.**

### Changed
- Nella sezione «Giochi e video educativi» della home due schede nuove:
  «Nina e le isole del vento» (`/gioco-tabelline`, al posto del riquadro
  testuale sotto i giochi) e «Cartina dell'Italia» (`/italia-interattiva/`).
  Colori in `index.css` (`.card-nina` blu, `.card-italia` rosso mattone),
  uguali nelle due palette come le altre schede dei giochi.
- JSON-LD della home: `hasPart` include `/italia-interattiva/#risorsa`.

## 4.29.1 - 2026-12-16

**`/italia-interattiva/`: testo, crediti e dati strutturati per i motori di ricerca.**

### Added
- Guida visibile nella pagina (`#guida`, `js/guida.js`, `css/guida.css`):
  cos'è la cartina, come usarla in classe, le città, le fonti e i crediti
  («Adattamento all'Italia di Mattia Boero per La Scuola Amica», da usaciv di
  Andrej Karpathy, licenza MIT). Si apre alla prima visita senza hash nell'URL
  e dal pulsante «Guida»; Esc chiude, fuoco intrappolato, i tasti non arrivano
  alle scorciatoie della mappa. Prima l'HTML aveva 25 parole.
- JSON-LD `LearningResource` (creator `/chi-siamo#author`, `isBasedOn` usaciv)
  e `BreadcrumbList`.
- Link da `/geografia` (sezione «Geografia dell'Italia») e dalla home.

### Changed
- Titolo «Cartina interattiva dell'Italia | La Scuola Amica» e description
  senza gergo da gioco: Google Trends (Italia, 12 mesi) dà «cartina italia»
  68 e «regioni italiane» 32 di media, «mappa interattiva italia» 0.
- Aiuto e Almanacco citano l'adattamento di Mattia Boero.

## 4.29.0 - 2026-12-16

**Nuova pagina per adulti: `/italia-interattiva/`.**

### Added
- `italia-interattiva/`: italciv, adattamento all'Italia di usaciv di Andrej
  Karpathy (MIT, `LICENSE.txt` nella cartella). Mappa a esagoni da dati
  pubblici (ISTAT, Eurostat, MEF, INGV, ISPRA, OpenStreetMap), moduli ES e
  Canvas 2D, nessuna richiesta esterna. Copiata da `web/` del progetto senza
  `dev/` (galleria e trailer) e senza lo zip dei sorgenti: l'aiuto rimanda a
  GitHub e alla licenza, e ha un link per tornare al sito.
- Link da `/per-insegnanti` e `/per-genitori`; voce in sitemap e `llms.txt`.

### Changed
- `_headers`: CSP propria per `/italia-interattiva/*`. italciv scrive l'HTML
  con `innerHTML` e usa attributi `style`: niente Trusted Types e stili inline
  permessi; resta `script-src 'self'` senza inline né `eval`. La CSP di `/*`
  si toglie con `! Content-Security-Policy`.
- `prepublish-check.sh`: la cartella è fuori solo dal grep su `innerHTML`.
- `export_for_cloudflare.sh` pubblica la cartella; `check_export.js` controlla
  la sintassi dei suoi moduli ES con esbuild (`vm.Script` non li accetta).
- `generate_sitemap.py`: una pagina in una cartella conta solo il suo HTML
  per il lastmod.
- `check_titoli.js` legge `<cartella>/index.html` per gli URL che finiscono
  con `/`; `check_sw_precache.js` non chiede il precache di quella pagina
  (~90 moduli e 15 MB di dati): offline solo dopo la prima visita.

## 4.28.28 - 2026-12-16

**Pagine materia: l'audio non pesa più sul primo tocco di risposta.**

### Fixed
- `subject-quiz-core.js`: l'AudioContext nasce dopo «Inizia!» (anche nel
  ripasso e quando si riattiva l'audio), con `requestIdleCallback` o un
  `setTimeout` di 300 ms dove manca. Prima nasceva al primo clic su una
  risposta e il suo avvio (150-250 ms in laboratorio, Moto G4 con CPU 4x)
  finiva nell'INP di quel clic. Audit SEO del 15/12: INP p75 di campo di
  `/matematica` a 184-190 ms, a 10-16 ms dalla soglia. Safari lo crea
  sospeso fuori da un gesto: `note()` chiama `resume()` al clic.

## 4.28.27 - 2026-12-15

**Hub `/tabelline`: le righe con una pagina propria portano solo alla pagina.**

### Changed
- `/tabelline`, elenco dall'11 al 100: per i 25 numeri con una pagina
  `/tabellina-del-N` la riga ha solo il link, senza i dieci multipli; la
  risposta della FAQ «Qual è la tabellina del 27?» (testo e JSON-LD) rimanda
  alla pagina invece di elencarli. Dal 05-08/11 Google mostrava l'hub (pos.
  ~6, CTR 0,03%) al posto di 14 di quelle pagine per «tabellina del N»
  (audit SEO del 15/12). Generatore: `scripts/build_tabelline.py`.
- `tabelline_smoke.js`: le righe con link non devono avere i multipli.

## 4.28.26 - 2026-12-15

**Contrasto di anelli di focus, campi e testo nei pseudo-elementi.**

### Fixed
- Anelli di focus sotto 3:1 (WCAG 1.4.11): con la palette Okabe-Ito
  l'arancione `#E69F00` sugli sfondi chiari staccava 1,1-2,2:1 (skip link,
  Indietro, briciole, risposte del quiz, footer); ora ha attorno un anello
  scuro da 2 px (`box-shadow: 0 0 0 2px var(--dark)`), e l'arancione resta.
  In palette standard: link dell'header della home con anello bianco sul
  gradiente (era blu, 1,16:1), carte dei premi con anello scuro sul beige
  (era giallo, 1,14:1).
- Campo del calcolatore delle tabelline: bordo `var(--page-muted)` al posto
  di `#c8daef`, che sul campo bianco dentro il riquadro bianco staccava
  1,40:1.

### Changed
- `check_contrasti.js` misura anche: testo e simboli in `::before` e
  `::after` (lettere come testo, ✓ ✕ + - a 3:1); valore e segnaposto dei
  campi, e il bordo quando lo sfondo del campo non stacca da quello attorno;
  a 1280 px l'anello di focus di ogni elemento raggiunto con Tab, a
  transizione finita, contro lo sfondo sotto (un secondo anello pieno in
  `box-shadow` conta). L'anello del browser (`outline-style: auto`) non si
  misura. Col CSS della 4.28.25 il controllo torna rosso su tutti i casi
  corretti qui.

## 4.28.25 - 2026-12-15

**Opzioni delle domande sui percorsi di 1ª (seguito della 4.28.24).**

### Fixed
- Una seconda maestra ha riletto le 15 domande dei percorsi: in 11 delle
  12 numeriche le opzioni erano quattro numeri consecutivi e la giusta non
  era mai la più piccola né la più grande (8 volte la seconda più grande).
  Sette domande riscritte (206, 208, 209, 214, 215, 287, 290): ogni
  distrattore è un errore vero di conteggio sulla figura, niente serie di
  quattro; 208 e 214 chiedono «Verso dove punta…» con opzioni «In alto»,
  «A destra», e la 208 dice di partire dal pallino. Tre giri di lettura
  (risolutore alla cieca e maestra nuovi a ogni giro): 15 domande attive e
  promosse, nessuna spenta.

### Changed
- `revisione_domande.js verdetti`: la domanda si spegne alla terza
  bocciatura (voci di `storia`), non alla terza lettura. Prima una
  rilettura promossa contava come un giro: le cinque domande alla prima
  bocciatura venivano spente subito.

## 4.28.24 - 2026-12-14

**Figure dei percorsi di 1ª (sezione 3 dell'audit Modern Web Guidance del 13/12).**

### Fixed
- Le righe interne della griglia di `c1-percorso-*` erano `#d9d2c5` su
  bianco: 1,50:1 misurato nel browser (1,39:1 a 260px su schermo 1x),
  sotto il 3:1 di WCAG 1.4.11, e servono per contare le caselle. Ora sono
  `#7d746b`: 4,58:1, almeno 3,26:1 con l'antialiasing. Dieci figure nuove
  `c1-percorso-…-v2` (gli asset sono `immutable`), quindici domande attive
  aggiornate e rilette (risolutore alla cieca e maestra, con la figura
  renderizzata).

### Changed
- `verifica_figure_classe_prima.py` entra in `verify:dati`, quindi anche
  in CI, come `check:figure-c1`: prima non lo lanciava nessuno. Blocca una
  domanda attiva con un percorso in grigio chiaro; ai 40 SVG fatti a mano
  applica cartoncino, palette, testo e divieti (non la geometria: i loro
  path usano archi).
- `revisione_domande.js lotto --ids` prende anche le domande già promosse:
  l'impronta non copre la figura, e cambiarla chiede una rilettura.

### Non cambiato
- Croce dei quadranti, pavimento delle posizioni e separatori
  dell'ideogramma restano in grigio chiaro: sono decorazioni, le lettere
  A-D e le gambe del tavolo bastano a rispondere.
- Le figure vecchie restano pubblicate per il ripasso salvato nel browser.

## 4.28.23 - 2026-12-14

**Service worker (sezione 3 dell'audit Modern Web Guidance del 13/12).**

### Fixed
- Pagine salvate col solo percorso: `/storia?fbclid=…` (link dai social),
  `?utm_…` o `?palette=…` erano una copia in più della stessa pagina,
  riportata a ogni versione per sempre. Ora la chiave è senza query, e
  offline la pagina si apre con qualunque query. Le copie con query delle
  versioni precedenti non si portano più nella cache nuova.
- Immagini e font (cache stabile) salvati senza query.
- `cache.put` dentro `event.waitUntil`: il browser poteva fermare il
  worker subito dopo la risposta e perdere il salvataggio.
- Nome della cache con i trattini (`lascuolaamica-v4-28-23`): togliendo i
  punti, 4.31.0 e 4.3.10 davano lo stesso nome (`lascuolaamica-v4310`). Le
  cache col vecchio formato si cancellano come ogni versione precedente.

### Non cambiato
- CSS e JS restano con la loro `?v=` nella cache della versione.
- Popup «Ultimi aggiornamenti»: solo la data.

## 4.28.22 - 2026-12-14

**CSP e server dei test (sezione 3 dell'audit Modern Web Guidance del 13/12).**

### Security
- CSP: `img-src 'self'` e `font-src 'self'` senza `data:` (il sito non usa
  URI `data:`, controllato anche sull'`export/` minificato), `base-uri
  'none'` (nessuna pagina ha `<base>`).

### Changed
- I server locali di `qa_pagine`, `qa_stati` e `inizia_smoke` mandano la
  CSP di `_headers` sulle pagine HTML (senza `upgrade-insecure-requests`,
  sono http): una violazione diventa un errore di console, che i test
  raccolgono, invece di vedersi solo in produzione. Provato al contrario:
  un'immagine `data:` aggiunta a mano viene bloccata e segnalata.
- `verifica_produzione.js` confronta il valore della CSP servita con
  `_headers`, non solo la presenza dell'header.

### Non cambiato
- Popup «Ultimi aggiornamenti»: solo la data, la modifica non si vede.

## 4.28.21 - 2026-12-14

**Sistema Solare (sezione 3 dell'audit Modern Web Guidance del 13/12).**

### Fixed
- Foto del viaggio delle Voyager: `width` e `height` nel markup e, a ogni
  capitolo, impostati dal JS prima di `src` (misure nuove in
  `docs/sistema-solare/voyager-foto.json`): il pannello tiene lo spazio
  invece di saltare quando la foto arriva. CSS `height: auto`; a 1280 px
  il riquadro resta 384×220 come prima.
- `misuraBasso` riscrive `--ss-basso`, `--ss-alto` e `--ss-destra` solo
  quando cambiano: un valore uguale riscritto invalidava il layout a ogni
  misura.

## 4.28.20 - 2026-12-14

**Giochi (sezione 3 dell'audit Modern Web Guidance del 13/12).**

### Fixed
- Spacca-Muri: dopo la risposta compare sempre l'esito in parole
  («Giusto!» o «Non è questa: la risposta giusta è «…».») prima della
  spiegazione; «Continua», che prende il focus, lo annuncia con
  `aria-describedby`. ✓ e ✕ sulle opzioni, non solo verde e rosso.
- Nina e le Nuvole: Tab durante l'assegnazione di un tasto la annulla
  invece di restare intrappolato; Esc chiude pannelli e conferme; Tab non
  è più un comando del gioco. «1 cuore» al singolare; icone del pannello
  `aria-hidden` con etichetta nascosta; barra di caricamento con nome;
  comandi touch come `role="group"` invece di un secondo `<nav>`.
- Bosco: Ctrl, Cmd e Alt con un tasto non vengono più presi dal gioco
  (Cmd+R, Ctrl+F tornano al browser); i tasti del gioco non scattano
  mentre il focus è su un link o un pulsante fuori dalla scena.

### Changed
- `String.prototype.substr` (deprecato) → `slice` nel Bosco e in
  `check_bosco.js`.

## 4.28.19 - 2026-12-14

**Parti comuni (sezione 3 dell'audit Modern Web Guidance del 13/12).**

### Fixed
- «Ultimi aggiornamenti»: una risposta d'errore di `changelog.json` (404,
  500) non resta più in memoria come elenco vuoto; si controlla `res.ok`
  e alla prossima apertura si riprova.
- Contrasto elevato di Windows (`forced-colors`): i pulsanti attivi di
  palette, testo e animazioni hanno un contorno `Highlight`, perché lì lo
  sfondo colorato sparisce.
- Pannello Info: pulsanti alti almeno 44 px (WCAG 2.5.5, prima 38).
- Bacheca dei premi: il salvataggio usa `canvas.toBlob` e un URL di
  oggetto (revocato dopo 10 s) invece di `toDataURL`, che codificava
  1600 px tenendo ferma la pagina. Provati PNG e JPEG.

## 4.28.18 - 2026-12-14

**Quiz (sezione 3 dell'audit Modern Web Guidance del 13/12).**

### Fixed
- Pallini dell'avanzamento: ✓ e ✕ dentro il pallino (`::after` con testo
  alternativo vuoto, contenitore `aria-hidden`), non solo verde e rosso
  (WCAG 1.4.1). Stesso segno nelle due palette; colori invariati.
- Livello bloccato: il motivo («Livello non disponibile per…») si legge
  sulla scheda al posto degli argomenti, non più solo nel `title`.
- Classifica: «Base · Bonus · classe» sotto il punteggio, non più solo nel
  `title` della cella (lo vedeva solo chi usa il mouse).
- Le due tabelle (classifica, ultime partite) hanno un `<caption>`
  visivamente nascosto.

### Removed
- `aria-disabled` accanto a `disabled` sulle schede dei livelli: ridondante.

### Non cambiato
- `textContent = ''` + `appendChild` → `replaceChildren`: nessun effetto
  per chi gioca, si cambia quando si tocca quella funzione.

## 4.28.17 - 2026-12-14

**Pagine (sezione 3 dell'audit Modern Web Guidance del 13/12).**

### Fixed
- `/storia`, tabella dei periodi: il nome del periodo è `<th scope="row">`,
  come nelle tabelle di `/matematica` (stesso stile delle intestazioni).
- `tabellina-del-N` (25 pagine, generatore `build_tabelline_pagine.py`): le
  due tabelle a due colonne perdono `tabindex="0"` e `role="region"`. Non
  scorrono mai (misurate a 320, 375 e 768 px): erano due fermate di Tab
  vuote. Resta tutto sulla tabella 2-10 di `/tabelline`, che scorre.
- Calcolatore di `/tabelline`: `enterkeyhint="go"`, l'Invio mostra la
  tabellina.

### Removed
- `.sr-only` dichiarata due volte sulle pagine materia: resta quella di
  `utilities.css`.

### Non cambiato
- Skip link verso `<main>` senza `tabindex="-1"`: i browser spostano già il
  punto di partenza del focus; con `tabindex="-1"` un clic dentro `<main>`
  lo riporterebbe all'inizio (guida accessibilità di Modern Web Guidance).

## 4.28.16 - 2026-12-14

**Lavoro a vuoto (tema 2.13 dell'audit Modern Web Guidance del 13/12).**

### Changed
- Bosco, Spacca-Muri e Nina: con la scena ferma (pausa, «Entra nel bosco»,
  menu, domanda aperta) o con il canvas fuori schermo (`IntersectionObserver`)
  un fotogramma e poi niente, finché un cambio di stato non riparte. Prima
  60 disegni uguali al secondo: il Bosco dall'apertura della pagina.
  Misurato con Playwright in 1,5 s: 0 fotogrammi da fermi (prima ~90), ~90
  in gioco e alla ripresa; fuori schermo il gioco resta dov'era e riparte
  quando torna visibile.
- Motore del Sistema Solare: il ciclo dei fotogrammi gira solo con qualcosa
  da muovere o ridisegnare; ogni `stato.sporco = true` (API, input, mappe
  arrivate, `ResizeObserver` sul canvas) lo risveglia. A scena ferma, 2 s:
  0 fotogrammi (produzione 120, ciascuno con una lettura di `clientWidth`);
  in moto uguale alla produzione.
- Sistema Solare: il riquadro «📡 Il …» si riscrive solo se il testo cambia,
  e il controllo di ogni secondo salta con la scheda nascosta.
- Nina: `touchmove` con `passive: false` registrato solo durante il gioco;
  posizione della stazione delle domande e suggerimento in basso riscritti
  solo se cambiano (prima a ogni fotogramma).
- Misurato e lasciato com'è: `paintBackground()` del Bosco è un solo task
  all'apertura (sotto i 50 ms, 64 ms a CPU 4x); non si ripete, la palette si
  legge solo all'avvio.

## 4.28.15 - 2026-12-14

**Hint di rete (tema 2.12 dell'audit Modern Web Guidance del 13/12).**

### Removed
- `<link rel="dns-prefetch">` e `<link rel="preconnect" crossorigin>` verso
  `https://lascuolaamica.it` in 45 pagine e nel generatore
  `build_tabelline_pagine.py`: puntavano all'origine stessa della pagina,
  senza effetto in produzione; sulle anteprime `*.pages.dev` aprivano una
  connessione inutile verso la produzione.

### Changed
- `_headers`: `X-DNS-Prefetch-Control: off` (era `on`). Il browser non
  risolve più in anticipo i domini dei link esterni (Instagram, Facebook,
  YouTube) di chi non li tocca.

## 4.28.14 - 2026-12-14

**Unità e layout (tema 2.11 dell'audit Modern Web Guidance del 13/12).**

### Fixed
- `min-height: 100vh` → anche `100svh` (8 regole: corpo delle pagine
  materia, info, home, `/link`, 404): sui telefoni la pagina non è più
  alta della parte visibile sotto la barra degli indirizzi. Finestre
  `max-height: 85vh` → anche `85dvh` (home, info, materie). `vh` resta
  come prima dichiarazione per i browser più vecchi.
- `calc(100vw - Npx)` → `calc(100% - Npx)` (`rewards.css` ×2, feedback del
  quiz): con la barra di scorrimento visibile sforava della sua larghezza.
- Tolti `overflow-x: clip` su `html` e `body` delle pagine materia: il
  cerchio decorativo della card della domanda (`.q-card::before`, sporgeva
  di 33 px sopra e 23 px a destra con `.q-card-main` a `overflow: visible`)
  ha ora un box tutto dentro la card e il cerchio, stesso centro e raggio, è
  disegnato nel box (come strato dello sfondo della card il controllo dei
  contrasti lo leggeva sotto tutto il testo).
  Gli sconfinamenti veri tornano visibili ai controlli (WCAG 1.4.10):
  `qa` 468 giri e 50 partite senza scroll orizzontale.
- Classe e argomento scelti: niente più bordo da 3 a 4 px che spostava le
  schede vicine. La scelta resta riconoscibile da colore del bordo, anello,
  sollevamento e ✓ (classe). Un `outline` interno al posto del quarto pixel
  è stato provato e tolto: `css-critico` lo vedeva diverso di 1-3/255 su 4
  pixel fra CSS critico e fogli completi (anche in CI).
- Bosco: `touch-action: manipulation` sul canvas (usa solo tocchi singoli:
  la pagina ora scorre anche partendo dal disegno); pulsanti delle scelte
  con `min-height` invece di `height`.
- `link.css`: `font-size: 17px` → `1.0625rem`, segue la dimensione del testo
  scelta nel browser.

## 4.28.13 - 2026-12-13

**Testo nel CSS `content` (tema 2.10 dell'audit Modern Web Guidance del
13/12).**

### Fixed
- Le etichette dei riquadri `.seo-static` («Per genitori e insegnanti»,
  «Domande frequenti», «Tabelline e calcolo»…) sono nel markup
  (`<p class="seo-etichetta">`, 33 sezioni in 13 pagine e nel generatore
  `build_sistema_solare.py`) invece che in `::before`: si selezionano, si
  traducono e `check_contrasti` le misura (WCAG F87). Posizioni invariate
  (misurate contro la produzione a 375 e 1280 px). Misurata, l'etichetta era
  sotto AA su Bosco, Spacca-Muri e Nina (`--info-blue` 3,97:1 sul suo fondo):
  ora è `#2f5b85`; `check_contrasti` passa da 8128 a 8241 testi, tutti AA.
- `qa_regole.js`: `.seo-etichetta` è un occhiello sopra il titolo, come
  `.home-reward-kicker`, ed è esclusa da «testo-attaccato» (6 px, per scelta).
- Glifi decorativi con testo alternativo vuoto (`content: "✓" / ""`): `+`/`-`
  dei `<summary>` della FAQ, `✓` dei corpi visitati e dei timbri e frecce
  della missione nel Sistema Solare, `✓`/`✕` sulle risposte del quiz (l'esito
  è già nel testo nascosto). La prima dichiarazione resta per i browser senza
  testo alternativo.

## 4.28.12 - 2026-12-13

**Briciole di pane e liste su Safari (tema 2.9 dell'audit Modern Web
Guidance del 13/12).**

### Fixed
- Briciole di pane di 49 pagine (e del generatore
  `build_tabelline_pagine.py`): `<nav aria-label="Percorso">` con una lista
  ordinata; la pagina corrente è un link con `aria-current="page"` invece di
  uno `span`; i separatori `›` nascono dal CSS con testo alternativo vuoto
  (`content: "›" / ""`, regole comuni in `utilities.css`). Prima VoiceOver
  leggeva «Percorso di navigazione, navigazione» e i `›` del markup.
  Aspetto invariato: la pagina corrente resta nel colore del testo, senza
  sottolineatura (`info-pages.css`, `faq.css`, `bosco.css`).
- `role="list"` su `.footer-social-list` (51 pagine) e sulle liste
  «Esplora altre materie»: con `list-style: none` fuori da `<nav>` Safari e
  VoiceOver non le annunciavano come liste.

## 4.28.11 - 2026-12-13

**Movimento ridotto caso per caso (tema 2.8 dell'audit Modern Web Guidance
del 13/12).**

### Fixed
- `tokens.css`: con la preferenza di sistema o il toggle «Meno animazioni»
  non c'è più `animation-duration: 0.01ms` su tutto (portava ogni animazione
  di colpo all'ultimo fotogramma, ignorava gli `animation-delay` e spegneva
  anche le transizioni di colore). Ora `animation: none`: ogni elemento resta
  nel suo stato normale; le transizioni restano per colori, ombre e opacità,
  mentre spostamenti e ingrandimenti avvengono senza animazione. Stessa regola
  nella copia di `shared.js`; il toggle ora vale anche per `html`
  (`scroll-behavior`). La barra del viaggio del Sistema Solare resta
  un'eccezione dichiarata.
- WCAG 2.2.2: sole, mascotte e icone delle materie in home si muovono una
  volta sola (entro 5 secondi); nuvole, icone che salgono, forme delle pagine
  materia e bolle dello Spacca-Muri si fermano dopo 5 secondi
  (`.ambiente-fermo`, messa da `shared.js`).
- Bosco: con meno animazioni il tempo delle decorazioni resta fermo
  (cartelli, «?», freccia, polline, coda, stelle).
- Nina: con meno animazioni niente particelle e niente oscillazione di
  monete, stelle e semi.

## 4.28.10 - 2026-12-13

**Pulsanti con etichetta che cambia e `aria-pressed` (tema 2.7 dell'audit
Modern Web Guidance del 13/12).**

### Fixed
- Sistema Solare: tolto `aria-pressed` dai pulsanti la cui etichetta cambia
  già (Ferma/Muovi, Parti/Ferma il viaggio, Aspetta/Continua nel viaggio e
  nel film, Ascolta/Pausa/Riprendi): VoiceOver leggeva «Muovi,
  selezionato». Lo stato resta solo visivo con `data-attivo`, affiancato ad
  `aria-pressed` nei selettori di `sistema-solare.css` (sfondo, anello
  giallo, alternanza Ferma/Muovi). Restano `aria-pressed` i pulsanti con
  etichetta fissa (Schermo intero, chip di scelta, voci del dock).

## 4.28.9 - 2026-12-13

**Regioni live (tema 2.6 dell'audit Modern Web Guidance del 13/12).**

### Fixed
- Sistema Solare: da 4 regioni `polite` a una (`#ssStato`). Toast
  `aria-hidden` (prima testo e `hidden` cambiavano insieme), esito della
  missione e calcolatore «Tu su…» annunciati da `#ssStato`; gli annunci
  dello stesso istante (corpo scelto, esito, timbro) si uniscono; il
  calcolatore annuncia dopo 700 ms senza digitare, non a ogni cifra.
- Nina: regione fissa `#annuncio`; il `role="status"` della nota della
  domanda veniva ricreato a ogni aggiornamento e il toast aveva lo stesso
  problema del Sistema Solare (ora `aria-hidden`).
- /premi: la bacheca non è più `aria-live` (dopo l'azzeramento faceva
  leggere tutte le 59 schede); l'esito «Premi azzerati» passa dalla regione
  del toast dei premi, sempre presente.

## 4.28.8 - 2026-12-13

**Lingua inglese (tema 2.5 dell'audit Modern Web Guidance del 13/12).**

### Fixed
- Risposte in inglese: il pulsante non è più `lang="en"` con un
  `aria-label` italiano (la voce inglese leggeva anche «Risposta in
  inglese»). Il prefisso italiano sta in uno `sr-only`, la risposta in uno
  `span lang="en"`; l'esito «(risposta corretta/sbagliata)» si aggiunge come
  `sr-only`. «Ascolta», la ricerca della risposta giusta da evidenziare e
  l'harness E2E leggono testo e lingua da `data-voce`/`data-lingua`, senza
  prefisso.
- /inglese: `lang="en"` su «English Adventure» nel titolo, su Easy, Medium e
  Hard (pulsanti del bonus e riga «Bonus … · Moltiplicatore», con il campo
  di config `bonusLabelsLang`, senza rami per materia) e sulle domande di
  esempio della sezione informativa («buongiorno» resta `lang="it"`).
- Non toccati i titoli e sottotitoli degli ambiti di `js/inglese-page.js`:
  /inglese sceglie per livelli e non mostra la griglia degli ambiti.

## 4.28.7 - 2026-12-13

**`aria-label` dove non conta (tema 2.4 dell'audit Modern Web Guidance del
13/12).**

### Fixed
- Contenitori `div` con `aria-label` e senza ruolo (il nome veniva ignorato):
  griglie di classi, ambiti, sottoambiti e risposte, livelli di /inglese,
  riepiloghi del punteggio, `.actions` delle pagine info, azioni di /premi
  hanno `role="group"` (56 nelle pagine, più le due griglie create dal
  motore).
- Canvas: `role="application"` sui due che ricevono il focus (Bosco, Nina),
  `role="img"` su quello dello Spacca-Muri.
- Bosco: le tappe 1-2-3 sono `aria-hidden` (il gruppo dice già «N parole
  completate su 3»); la parola da completare si legge da uno `sr-only` con la
  versione parlata («L spazio vuoto N A») invece che da un `aria-label` su un
  `div`.
- Versione del sito: tolto l'`aria-label` sugli `span` (`app-version.js`,
  `shared.js`).
- Nomi coerenti con il testo visibile: «Cancella dati locali» (prima
  «Cancella tutti i dati locali…», WCAG 2.5.3); link in alto senza
  `aria-label` diverso dal testo, freccia «←» nascosta (46 link nelle pagine
  e il generatore delle tabellina-del-*); schede di /premi «Da sbloccare»
  come il testo, non «Bloccato».

## 4.28.6 - 2026-12-13

**Landmark e titoli (tema 2.3 dell'audit Modern Web Guidance del 13/12).**

### Fixed
- Pagine materia e Spacca-Muri: `<main id="contenuto-principale">` avvolge
  tutte le schermate. Prima avvolgeva solo la card iniziale: in partita la
  pagina non aveva landmark e lo skip link puntava a un elemento nascosto.
  Il nuovo `<main>` ha la classe `schermate`, che si dispone in colonna come
  il `.wrapper` (solo la classe: con il flex su `#contenuto-principale` la
  scena di Nina su iPhone in orizzontale restava a 960 punti); misure della
  schermata iniziale identiche alla produzione.
- Titoli finti `div.section-label` («Scegli la classe», «Scegli l'ambito
  della sessione», «Domanda Bonus Finale», 25 in 9 pagine, più quello creato
  dal motore) diventano `h2`. `.section-label` ha `font-weight: 400` (Fredoka
  è dichiarata 400 su un file 700: niente grassetto sintetico) e
  `margin-top: 0`. Il focus di ritorno sulla schermata iniziale cerca prima
  `.class-selector-label`, così resta su «Scegli la classe» anche dove un
  altro `h2` la precede (/inglese, /problemi).
- `<section>` con nome ma solo testo e un titolo non sono più landmark
  `region`: tolto `aria-label` in 16 pagine (38 sezioni) e
  `aria-labelledby` nelle pagine info, in /tabelline, nelle tabellina-del-*
  (`build_tabelline_pagine.py`) e nei riquadri generati del Sistema Solare
  (`build_sistema_solare.py`). Restano con nome le zone dell'app: gioco e
  passaggio di Nina, bacheca e riepilogo di /premi, pannelli del Sistema
  Solare, sezioni della home.
- Footer: tolti `role="contentinfo"` (ridondante su `<footer>` figlio di
  `body`, 51 pagine) e `title` sul link Supporta (50 pagine).

## 4.28.5 - 2026-12-13

**Focus perso quando un controllo viene ricreato (tema 2.2 dell'audit
Modern Web Guidance del 13/12).**

### Fixed
- `subject-quiz-core.js`: «Mostra altri ambiti» si riusa invece di essere
  ricreato a ogni clic, così tiene il focus; ha `aria-expanded` e
  `aria-controls="areaGrid"`. Oggi nessuna materia supera il limite di 8
  ambiti: provato abbassando il limite in locale.
- `js/breakout.js`: la scelta della classe aggiorna i pulsanti esistenti
  invece di ridisegnare la griglia, quindi il focus resta sulla classe scelta.
- `js/bosco.js`: quando raccolta, consegna o «La prossima parola» tolgono il
  pulsante che ha il focus, il focus va al comando che serve adesso (Al
  tabellone, La prossima parola, la prima scelta) invece di finire su BODY.
- `js/gioco-tabelline.js`: i pannelli di Nina mettono il focus dentro
  (sul pulsante principale) e, quando un interruttore li ridisegna, sul
  pulsante premuto; tornando al titolo o dalla mappa il focus va sul
  pulsante da cui si era partiti.

## 4.28.4 - 2026-12-13

**Finestre modali in `<dialog>` nativi (tema principale dell'audit Modern
Web Guidance del 13/12).**

### Changed
- `shared.js`: Info, Ultimi aggiornamenti, Il progetto educativo e gli
  avvisi (`promptConfirm`, `promptAlert`) sono `<dialog>` aperti con
  `showModal()`. Il velo `.modal-overlay` è il dialog stesso, a tutto
  schermo, con la scheda `.modal-box` dentro: classi, id e misure restano
  quelli di prima. Il browser rende inerte la pagina sotto, chiude con Esc
  e con il gesto Indietro; tolti `trapFocus`, `releaseFocus`, la pila dei
  modali e il gestore globale di Esc. L'evento `close` rimette in ordine
  classe `.open`, scroll, focus e modale di partenza (Info → Versione).
  Restano il ritorno del focus al titolo se il pulsante di apertura è
  sparito e il blocco di Esc negli avvisi, che non deve arrivare ai tasti
  dei giochi.
- Clic fuori: `closedby="any"` non serve, perché il dialog copre tutta la
  finestra e il `::backdrop` non si tocca mai, e Safari non lo conosce. Lo
  gestisce `onVeilClick`, uguale in tutti i browser: pressione e rilascio
  devono cadere sul velo (una selezione trascinata fuori dalla scheda non
  chiude più).
- `subject-quiz-core.js`: il riepilogo progressi è un `<dialog>` con
  `showModal()`; tolti la trappola del Tab e il gestore di Esc.
- /breakout: la domanda è un `<dialog closedby="none">` con `showModal()`.
  Esc non la chiude (`cancel` fermato per Safari; se un browser la chiude lo
  stesso, si riapre); tolti trappola del Tab e ritorno del focus a mano.
  Se prima della domanda il focus era sulla pagina, alla chiusura non resta
  su «Continua» nascosto (WebKit), così lo Spazio torna al gioco.
- /bosco: la finestra del cancello è un `<dialog>` aperto con `show()`, non
  modale: copre solo la scena e il testo sotto resta navigabile, come
  prima. Tolto `aria-modal="true"`, che diceva il contrario.
- CSS (`subject-quiz-theme.css`, `info-pages.css`, `index.css`,
  `breakout.css`, `bosco.css`): azzerati margini, bordo e misure dei
  `<dialog>`, `display` solo con `[open]`, `::backdrop` trasparente e
  `overscroll-behavior: contain`. CSS critico rigenerato.
- `scripts/qa_stati.js`: aspetta `#progressOverlay[open]` e la rimozione
  del dialog, che arriva con l'evento `close` dopo il tasto Esc.
- Non convertito: il gioco di Nina (`js/gioco-tabelline.js`). Le sue
  finestre stanno nell'interfaccia 960×540 scalata con `transform`; nel
  top layer di `showModal()` uscirebbero dalla scala e dalla scena.

## 4.28.3 - 2026-12-13

**Bug trovati dall'audit Modern Web Guidance del 13/12 (18 voci verificate).**

### Fixed
- `subject-quiz-core.js`: tornando a `#screenStart` il focus andava su
  «Esplora altre materie» (`.related-subjects`), in fondo alla pagina, in
  tutte le otto materie. Ora va su «Scegli la classe». `scripts/qa_stati.js`
  controlla anche dove sta il focus dopo «Inizio».
- `subject-quiz-core.js`: `ensureClassData` mette in fila le richieste; due
  cambi di classe ravvicinati con la rete lenta lasciavano una classe
  segnata come caricata senza domande.
- /inglese: le 13 domande bonus sono in italiano (`language: "it"` in
  `json/inglese.json`); il testo non viene più marcato `lang="en"`.
- `shared.js`: la trappola del focus conta i pulsanti visibili a ogni Tab.
  Negli avvisi «Annulla» è nascosto e da ultimo della lista faceva uscire
  il Tab dalla finestra.
- `js/rewards.js`: la regione live del premio esiste vuota dal caricamento,
  così il primo premio viene annunciato.
- `404.html`: percorsi assoluti. Servita sotto `/01-Progetto/...` e simili
  (`_redirects`) caricava CSS, font e script da percorsi sbagliati.
- `manifest.json`: tolto `orientation: portrait-primary`.
- `js/breakout.js`: i bonus contano sul tempo di gioco, che si ferma in
  pausa e con la domanda aperta.
- `js/gioco-tabelline.js`: Invio e Spazio su un pulsante lo premono (il
  gioco li prendeva per «interagisci» e «spara»); musica ed effetti passano
  da Web Audio con un `GainNode`, perché su iOS `volume` è di sola lettura.
- /sistema-solare: «Aspetta» ferma il film anche durante il viaggio (prima
  l'inizio avanzava di 16 ms a fotogramma, sbagliato a 30 e a 120 Hz);
  contesto WebGL perso = messaggio vero e pulsante «Ricarica la scena»;
  con «riduci animazioni» la barra del viaggio rispetta la durata della
  tappa (`--ss-durata`).
- Font: il fallback di Fredoka è `sans-serif`, non più `cursive` (su
  Android senza Arial il titolo usciva in corsivo).
- `scripts/build_css_critico.js`: il testo delle regole viene dal sorgente
  (postcss), non da `cssText`, che perdeva le dichiarazioni di riserva
  (`overflow: hidden` prima di `clip`, `url()` prima di `image-set()`).
- `scripts/lint_content.js`: l'opzione nella regex della regola «scritte
  correttamente» è escapata; `scripts/revisione_domande.js`: niente crash
  con un id del registro non più nel banco.
- Template delle issue: `description` al posto di `about`.

## 4.28.2 - 2026-12-10

**Animazioni più brevi e coerenti (audit design del 20/11, voci 13-19).**

### Changed
- `tokens.css`: token `--ease-out` (`cubic-bezier(0.23, 1, 0.32, 1)`), usato
  al posto delle curve scritte a mano in `index.css`, `inglese.css` e
  `subject-quiz-theme.css`.
- Quiz: il titolo entra in 400 ms da `scale(0.94)`, senza rotazione (era
  0,7 s da `scale(0.72) rotate(-6deg)`); l'opacità iniziale resta 0,35 per
  l'LCP. Le schermate (`slideUp`) entrano in 300 ms da 16 px (erano 450 ms
  da 30 px), anche in /inglese.
- Home: le icone delle schede ondeggiano tre volte e si fermano nella
  posizione di riposo (erano 12 animazioni infinite). Il pulsante delle
  schede anima solo `transform` e `box-shadow` (era `transition: all`).
- Home: la finestra di `shared.js` si apre senza animazione, come nelle
  materie e nelle pagine per adulti.
- Skip-link di home, quiz e 404 senza transizione su `top`.
- /sistema-solare: la barra del viaggio si riempie con `scaleX` invece di
  animare `width`.

## 4.28.1 - 2026-12-10

**Testo di «Ultimi aggiornamenti» per la 4.28.0, e dipendenze di sviluppo.**

### Changed
- `json/changelog.json`: la voce sulla sezione «Giochi e video educativi»
  ha il testo scelto da Mattia, senza «Su consiglio delle maestre».
- Solo sviluppo (PR #186, nessun file in produzione): cross-spawn 7.1.2,
  minimatch 11.0.12, basic-ftp 6.2.6 per gli avvisi Dependabot critico e
  alti.

## 4.28.0 - 2026-12-10

**Home: giochi separati dalle materie, su consiglio delle maestre.**

### Changed
- Hero: accanto a «Scegli la materia» il bottone «Giochi e video» (giallo
  granturco in modalità standard, arancio Okabe-Ito con testo nero nella
  palette accessibile) che porta a `#giochi`.
- Le card Tabelline, Sistema Solare 3D, Cervellino Spacca-Muri e Bosco delle
  Lettere escono dalla griglia `#materie` e stanno nella nuova sezione
  «Giochi e video educativi» (`h2` visibile, `scroll-margin-top`), seguita
  dal riquadro di Nina, senza più l'occhiello «Nuovo gioco».
- La griglia delle materie ha un titolo `h2` «Le materie» per i lettori di
  schermo. Scorrimento morbido verso le ancore solo senza riduzione del
  movimento.

## 4.27.32 - 2026-12-04

**Due violazioni WCAG 2.2 AA a 320px, trovate fuori dalla copertura di `a11y_smoke`.**

### Fixed
- /storia e /matematica: la tabella in `.seo-table-wrap` a 320px scorre di
  lato ma non era raggiungibile da tastiera (axe
  `scrollable-region-focusable`, WCAG 2.1.1). Ora ha `tabindex="0"`,
  `role="region"` e il nome dalla didascalia, come `.tab-table-wrap` delle
  tabelline.
- Gioco di Nina: sotto i 380px di finestra (computer con zoom al 400%)
  l'interfaccia scalata scendeva a un terzo e i pulsanti del titolo a
  12-14px (axe `target-size`, WCAG 2.5.8). Il cartello «Gira il telefono»
  ora compare anche lì, con il testo «o allarga la finestra», e il gioco
  sotto il cartello è nascosto anche a Tab e screen reader
  (`visibility: hidden`). Stessa media query in CSS e in
  `js/gioco-tabelline.js`, che mette in pausa e rimanda il caricamento delle
  immagini.

### Verifiche
- axe WCAG 2.2 AA su 28 viste (tutte le pagine, una tabellina-del-N, partita
  di matematica) x Chromium e WebKit x 320 e 1280px x palette standard e
  Okabe-Ito: 8 violazioni prima, 0 dopo. Nessuno scroll orizzontale a 320px.

## 4.27.31 - 2026-11-21

**Focus delle finestre anche in Safari, controlli nel motore di Safari, testi rivisti.**

### Fixed
- Safari, tastiera e VoiceOver (`shared.js`): Safari non dà il focus ai
  pulsanti cliccati col mouse, quindi le finestre aperte con un clic
  («Progressi», pannello Info, Privacy, Cookie, Versione, Il Progetto) alla
  chiusura restituivano il focus al body e il Tab ripartiva da inizio pagina.
  Un ascoltatore in cattura dà il focus al pulsante cliccato prima dei
  gestori, come fanno Chrome e Firefox. Trovato facendo girare `qa_stati` in
  WebKit: 190 errori senza la correzione, 0 con.
- Timer di gioco: quiz, Spacca-Muri, Bosco e Nina mostrano lo stesso avviso
  di `shared.js` (`SA.playWindow.pauseMessage`), con il tempo che manca e il
  modo per spegnere il timer.
- Testi (revisione del 20/11, voci rimaste): /ai-info, /supporta (dati
  strutturati), home (scheda Civica e description con le otto materie), /faq
  (domanda con il verbo, niente promessa sul futuro, virgolette « »),
  /per-genitori (riga doppia tolta), /per-insegnanti, /chi-siamo (10 punti
  per risposta giusta), /404, /premi (titolo «Bacheca dei premi»), Bosco
  (niente lineette, aforisma e frasi a staccato), premi del Bosco senza
  «indovina», Nina («Progressi salvati nel browser»), inviti finali di
  matematica, italiano, storia e geografia con i nomi veri degli ambiti,
  nomi degli ambiti con la sola iniziale maiuscola, titolo «Classifica»
  uguale nelle otto materie, cookie e privacy con « ».
- Migliaia con il punto: «Oltre 3.000 domande» (`sync_question_counts.py`
  scrive il punto) e i testi del Sistema Solare (1.300 volte, 27.000 anni
  luce). Gli audio di Giove e Saturno restano collegati: lo sha1 è
  aggiornato solo dove il testo letto era già quello registrato.

### Added
- `QA_BROWSER=webkit` per `qa_regole_autotest`, `qa_pagine` e `qa_stati`,
  `npm run test:e2e:qa:webkit` e il job `webkit` di `e2e.yml` su macOS.
  In locale: 468 giri delle pagine e 50 partite, 0 problemi.

## 4.27.30 - 2026-11-21

**Annunci del quiz in ordine: la domanda nuova non si perde più.**

### Fixed
- Pagine materia, lettori di schermo (`subject-quiz-core.js`, `annuncia`):
  ogni regione live aveva il suo timer, e l'esito di una risposta data entro
  300 ms da «Avanti» passava davanti a «Domanda N di M» ancora in attesa
  dello stacco fra regioni. Con risposte svelte di fila la domanda nuova non
  veniva letta mai, e `npm run test:e2e:annunci` falliva circa 1 volta su 10
  («domande nuove annunciate in #quizStato: 1»). Ora gli annunci escono da
  una coda sola, nell'ordine in cui sono chiesti, sempre con 50 ms dopo lo
  svuotamento e 300 ms fra regioni diverse; un annuncio nuovo della stessa
  regione sostituisce quello ancora in coda.

## 4.27.29 - 2026-11-21

**Esito delle risposte nella palette accessibile, conteggio di /inglese, precache piu' leggero, come si controllano le domande.**

### Added
- /chi-siamo: sezione «Come nascono e si controllano le domande». Dice che
  le domande sono scritte e controllate con i modelli Claude (risolutore
  alla cieca Sonnet, revisore Opus, chi riscrive non approva), che i calcoli
  sono verificati prima di ogni pubblicazione e che Mattia e sua figlia
  segnalano gli errori trovati giocando.

### Fixed
- Palette accessibile (Okabe-Ito), tutte le materie: dopo la risposta le
  regole dell'esito valevano solo nella palette standard. Restavano le tinte
  di posizione: la giusta aveva solo un contorno e una ✓ verde scuro
  (invisibili se era la 1ª o la 2ª), la sbagliata diventava grigia con testo
  bianco a 2,86:1, e la 2ª non scelta, verde, sembrava la giusta. Ora giusta
  verde-azzurro Okabe pieno con ✓ bianca, sbagliata vermiglione scuro con ✕
  bianca, le altre attenuate (`palette-okabe.css`). La scritta grande
  dell'esito era a circa 2:1 (#009E73, #D55E00): ora #007A59 e #8f3e00.
- /inglese: description, og, twitter, JSON-LD, FAQ e testo dicevano «oltre
  100 domande» con 1.017 domande attive. Ora «oltre 1000», aggiornato da
  `npm run freshness` (`sync_question_counts.py`) come le altre materie. La
  frase di ricerca «100 domande in inglese per bambini» resta nel titolo
  della sezione e nella domanda della FAQ.

### Changed
- Service worker: le 19 immagini per le anteprime sui social
  (`/screenshots/og-*.jpg`, circa 1,5 MB) non sono piu' in precache, e
  all'attivazione si tolgono dalla cache degli asset di chi le aveva.

### CI
- `test:e2e:contrasti` misura anche lo stato dopo la risposta (fino a una
  risposta sbagliata), con le risposte giusta e sbagliata anche se
  disattivate. Sul codice della 4.27.28 fallisce in palette accessibile
  (risposta sbagliata a 2,86:1, scritta dell'esito a circa 2:1).

## 4.27.28 - 2026-11-21

**Font di riserva anche su Linux.**

### Fixed
- `fonts.css`: le facce di riserva tarate su Arial (`Nunito Fallback`,
  `Fredoka One Fallback`) ora provano anche Liberation Sans, che ha le stesse
  metriche. Su Linux, dove Arial manca, la faccia restava vuota e il testo
  usciva nel font generico: al caricamento del webfont la home a 412px
  saltava di 0,15 (job `perf-locale` della PR #171; in locale 0,17 nascondendo
  Arial al browser). macOS, Windows e iOS non cambiano. I dati reali CrUX
  davano gia' CLS 0,00 al 75° percentile.

## 4.27.27 - 2026-11-21

**Revisione completa: CSS di tutte le pagine in 9 modi, stati del quiz, testi, e controlli di pubblicazione rifatti.**

### Fixed
- Quiz, tutte le materie: «Cambia ambito», «Inizio» e la fine del tempo di
  gioco portavano la pagina, e il focus, sul testo «Per genitori e
  insegnanti» in fondo (`showScreen` cercava il primo `h2` della schermata,
  che era quello di `.seo-static`). Ora la pagina torna in cima e il focus va
  su «Scegli la classe».
- Finestra «Progressi»: e' un dialogo vero (`role="dialog"`, `aria-modal`,
  titolo collegato). Il focus entra su «Chiudi», Tab resta dentro, Esc chiude
  e il focus torna al pulsante. La data non sale piu' sul titolo (margine
  negativo). Su telefono la tabella «Ultime partite» sta nel riquadro:
  intestazioni ✓ e ✕ al posto di «Esatte» ed «Errate» (la parola resta per i
  lettori di schermo), classe come «3ª», contenitore scorrevole.
- Classifica a 360-390px: la data restava a «20/11/2» in /inglese e
  /problemi (`inglese.css` rimetteva 28px di padding). Ora entra intera.
- Pannello Info a 360px: il contenuto arrivava al bordo destro (griglia senza
  colonna esplicita, righe Palette e Animazioni senza a capo).
- Home e /premi a 360px: il titolo «Ultimi aggiornamenti» finiva sotto la ✕.
- /bosco: con il cancello o la pausa aperti il Tab arrivava ai controlli
  coperti dal velo. Ora scena, pulsanti e scelte sono `inert` finche' il
  cancello e' aperto. Su telefono e a 768px la scheda iniziale usciva dalla
  scena.
- /breakout su telefono: «Premi spazio...» nel canvas era alto 7-8px. Ora
  almeno 15px a schermo, e su touch dice «Tocca lo schermo per lanciare» e
  «Tocca «Riprendi» per continuare». Immagine del riquadro per adulti
  ritagliata dalla scena di gioco (18 KB).
- Titoli a righe bilanciate e paragrafi senza parola sola in fondo
  (`text-wrap`): a 360-390px emoji e parole andavano a capo da sole in
  /bosco, /civica, /scienze, /breakout, /guida-compiti, /per-genitori.
- Pagine materia: link nei riquadri per adulti sottolineati e in colore
  della materia, righe al massimo 75 caratteri, riquadri centrati a 940px,
  domande frequenti con spazi regolari, collegamenti alle altre materie alti
  44px, pulsante «Progressi» uguale a «Inizio», contrasto di date e
  sottotitoli della Classifica, alone di «Inizia!» che non lascia vedere il
  testo sotto.
- /privacy e /cookie: testo piu' grande, righe piu' corte, titoli staccati.
- /404: footer sotto la scheda (era accanto) a tutte le larghezze.
- Gioco delle tabelline: titolo del caricamento staccato, focus visibile
  sulla scena. Finestra «Il Progetto»: paragrafi staccati.
- Home: descrizioni delle schede senza a capo forzati, focus visibile sulle
  schede delle materie.
- /inglese: tolte regole duplicate del footer e dei paragrafi (43 righe).

### Changed
- Testi rivisti con fatti controllati: storia (4ª e 5ª), italiano (nove
  parti del discorso), geografia (mari), Sistema Solare (Fobos, asteroidi,
  distanze), tabelline (video «dal 2 all'8»), offline, nome «La Scuola Amica»
  nel footer di tutte le pagine, finestra «Il Progetto», `llms.txt`.

### Added
- `npm run test:e2e:qa`, nel job smoke al posto di `test:e2e:telefono`:
  - `scripts/qa_regole_autotest.js`: una pagina con un difetto per regola;
    se una regola diventa cieca il controllo fallisce.
  - `scripts/qa_pagine.js`: tutte le pagine in 9 modi (telefono 360 e 390,
    tablet 768 e 1024, desktop 1280 e 1440, Okabe-Ito 360 e 1280, zoom 200%),
    con i `<details>` aperti e in fondo alla pagina. Regole: scroll
    orizzontale, riquadri vuoti, testo attaccato, titoli e tabelle senza
    stile, sovrapposizioni, elementi coperti, testo tagliato, bersagli sotto
    24px, font estranei, a capo orfani, errori JavaScript, richieste esterne,
    risorse mancanti.
  - `scripts/qa_stati.js`: le 8 materie in 5 modi, con finestre (Info,
    Privacy, Cookie, Versione, Il Progetto, Progressi, Classifica, vuote e
    piene), partita completa, risposta giusta e sbagliata, bonus, risultato,
    ripasso, ritorno alla schermata iniziale e tastiera nei Progressi; piu'
    le finestre di home e /premi.
- Job `perf-locale` (non richiesto): Lighthouse sulle prestazioni di
  `export/` del branch, senza upload (`npm run perf:locale`,
  `lighthouserc.locale.json`).

### CI
- Job `prepublish`: esegue `npm run verify:dati` (gli stessi controlli di
  `verify`, senza la griglia statica che gira in smoke) ed export con
  controllo del canale. Prima mancavano revisione delle domande, leggibilita',
  conteggi, file per classe, CSS critico, pagine delle tabelline, titoli ed
  export.
- Job `smoke`: un passo fallito non ferma piu' i successivi
  (`if: !cancelled()`), si vedono tutti gli errori in un giro.
- Harness E2E: fallisce su errori JavaScript o di console e su punteggi
  sbagliati (prima li stampava soltanto).
- ESLint: la regola contro `innerHTML` non scattava mai (`object: 'Element'`);
  ora vale per ogni oggetto, con `outerHTML`, `insertAdjacentHTML`,
  `no-eval`, `no-implied-eval`, `no-new-func`.
- `prepublish-check.sh`: la versione deve coincidere in `app-version.js`,
  `package.json`, `package-lock.json` (due punti), `llms.txt` (due righe),
  `CHANGELOG.md`, `json/changelog.json` e /accessibilita.

## 4.27.26 - 2026-11-20

**Controllo su telefono di tutte le pagine: titoli, tabelle e spazi.**

### Fixed
- Pagine materia (matematica, italiano, storia, geografia, scienze): i
  sottotitoli `h3` e le tabelle dei riquadri per genitori e insegnanti non
  avevano nessuno stile. Gli `h3` uscivano nel font di sistema, in nero e
  attaccati al paragrafo sopra; a 390 px la tabella delle tabelline aveva i
  numeri attaccati (`10121416...`) e quella dei periodi storici colonne
  strette senza bordi. Ora `h3` in Fredoka con 16px sopra, tabelle con bordi e
  intestazione; la tabella delle tabelline sta intera nei 322 px del riquadro.
- Pagine per adulti (`info-pages.css`): i paragrafi hanno margine 0, quindi i
  titoli dopo un paragrafo o un elenco e i paragrafi dopo un elenco si
  attaccavano a quello sopra (/privacy, /cookie, /per-genitori,
  /guida-compiti, /accessibilita, /tabelline e le 26 pagine tabellina-del).
  Ora 20px sopra i titoli e 12px fra elenco e paragrafo.
- /problemi su telefono: sotto i 600px le altre materie nascondono le regole
  della partita dalla 4.23.1, /problemi no (markup diverso) e le ripeteva con
  quattro tessere. Ora vale la stessa scelta.
- /sistema-solare su telefoni bassi (375x667, 360x740): il pannello di
  benvenuto scendeva sul cartellino del corpo (Sole, Scopri, Ascolta), che si
  intravedeva dietro i pulsanti. Ora il benvenuto ha il fondo pieno; il
  cartellino resta attivo.

### Added
- `npm run test:e2e:telefono` (`scripts/telefono_smoke.js`), anche nel job
  smoke: le 52 pagine a 360x740 e 390x844 senza scroll orizzontale, senza
  riquadri vuoti e senza testo attaccato. Sul codice della 4.27.25 dà 304
  errori.

## 4.27.25 - 2026-11-20

**«Inizia!» non si appoggia più sulle istruzioni e su telefono non restano riquadri vuoti.**

### Fixed
- Pagine materia e Breakout: dalla 4.27.6 le istruzioni della partita stanno
  sotto «Inizia!», che aveva margine inferiore 0. Lo spessore di 7px del
  pulsante e la sua ombra di stacco finivano sopra il riquadro delle regole
  (in /problemi sopra il testo). Ora sotto il pulsante ci sono 32px
  (`subject-quiz-theme.css`). «Ripassa i tuoi errori» ha 14px di stacco dal
  riquadro sotto, prima 0.
- `npm run test:e2e:inizia`: nuovo controllo `spazio-sotto` (almeno 24px fra
  «Inizia!» a riposo e l'elemento che segue), sulle nove pagine e quattro
  larghezze. Sul codice della 4.27.24 fallisce ovunque.
- Sotto i 600px, dalla 4.23.1, le righe sulle regole della partita sono
  nascoste: in /civica e /inglese il riquadro conteneva solo quelle e restava
  una cornice vuota. Ora il riquadro sparisce; nelle altre materie si nasconde
  anche il `<br>` prima delle regole. Nuovo controllo `riquadri-pieni` in
  `npm run test:e2e:inizia`: ogni riquadro visibile ha testo e non finisce con
  una riga vuota.

## 4.27.24 - 2026-11-20

**Testi per adulti più leggeri, footer più grande, premi e font del gioco più leggeri.**

### Fixed
- Bottoni e campi ereditano il font della pagina (`tokens.css`): «Ascolta» e
  «Info» del footer escono in Nunito invece che in Arial (Roboto su Android).
- Pagine per adulti (`info-pages.css`): paragrafi e liste a peso 400 invece di
  700/800 e righe al massimo di 68 caratteri (a 1280 px da 818 a 751 px). Le
  pagine delle tabelline, lette dai bambini, restano in grassetto.
- Footer a 0,875rem (era 0,8rem; 0,86rem nella 404) e scritta «Supporta il
  progetto» da 0,72rem a 0,875rem. Misurato da 320 a 1280 px: altezza e righe
  invariate, tranne /per-insegnanti a 320 px, dove sotto i 768 px il footer
  sta in fondo alla pagina e prende una riga in più. Nessuno scroll orizzontale.
- Titolo della home e delle pagine materia senza `letter-spacing`.

### Changed
- Immagini dei premi in WebP a 256 px al posto dei PNG a 512 px: da 2,7 MB a
  656 kB per 61 file. Erano mostrate al massimo a 116 px.
- Font pixel del gioco delle tabelline in woff2: da 79 kB a 23 kB (OFL senza
  Reserved Font Name).

## 4.27.23 - 2026-11-20

**La mascotte saluta anche su telefono e il gioco delle tabelline in verticale porta al quiz.**

### Fixed
- Home: sotto i 640 px la mascotte non è più nascosta. Sta accanto al titolo,
  in due colonne strette al centro. Il nav per insegnanti, genitori e FAQ resta
  in cima, come dalla 4.24.0.
- Gioco delle tabelline con il telefono in verticale: sotto l'invito a girarlo
  c'è il link «Oppure allenati con il quiz delle tabelline» verso `/tabelline`.
  L'icona che ruota resta ferma con la riduzione del movimento, come prima.
- Gioco delle tabelline: contatori, titoli delle isole, impostazioni e cornice
  usano Nunito al posto di Arial e Trebuchet MS.
- Refuso: «COME SI GIOCA ?» diventa «COME SI GIOCA?».

## 4.27.22 - 2026-11-20

**Il quiz si legge meglio su telefono e Ascolta legge anche la spiegazione.**

### Fixed
- Su telefono (sotto i 600 px) la mascotte del quiz è piccola accanto ad
  «Ascolta» per tutte le classi, come già in 1ª: con la colonna da 88 px
  le risposte restavano larghe 215 px su 375, ora 297.
- Il meta della domanda mostra solo «Domanda 1 di 10»: ambito e classe, in
  maiuscolo, occupavano due o tre righe. Lo screen reader li sente ancora.
- Con Ascolta acceso, dopo la risposta si sentono anche l'esito, la
  risposta giusta (se era sbagliata) e la spiegazione: prima si sentivano
  solo domanda e risposte.
- Le etichette delle classi parlano ai bambini: «Le basi», «Un passo
  avanti», «Più difficile», «La sfida più grande» al posto di
  «Consolidiamo le basi», «Competenze intermedie» e simili (anche in
  civica, inglese e problemi). La classe scelta ha una ✓ oltre al bordo.

## 4.27.21 - 2026-11-20

**La fine del quiz dice com'è andata e propone il ripasso.**

### Fixed
- Il messaggio finale dipendeva dal punteggio, che il bonus moltiplica:
  con 1 giusta su 10 diceva «Ottimo lavoro». Ora segue le risposte
  giuste su quelle date («2 giuste su 10») con quattro livelli onesti,
  e la mascotte del risultato segue lo stesso criterio.
- «Ripassa i tuoi errori» compariva solo accanto a «Inizia!»: ora è il
  pulsante principale del risultato quando ci sono errori da ripassare, e
  «Gioca ancora» diventa secondario.
- Il toast «Nuovo premio» copriva i punteggi mentre comparivano: nel
  risultato del quiz il premio sta in un riquadro della scheda, con il
  link alla bacheca. Il timer del toast, dove resta (giochi), viene
  azzerato: un secondo premio non sparisce più col timer del primo.
- Il risultato erano sei schede uguali e su telefono «Gioca ancora»
  finiva sotto la piega. Ora sotto il messaggio c'è una riga di pallini,
  uno per risposta (verde con ✓, rosso con ✕), poi le azioni, poi i
  dettagli dei punti, su righe da tre anche su telefono.
  Contrasto misurato con axe: pallini 6,1-8,1:1 nelle due palette.

## 4.27.20 - 2026-11-20

**Nei quiz il colore dice se la risposta è giusta.**

### Fixed
- Dopo la risposta la giusta ha lo sfondo verde pieno con ✓ e quella
  sbagliata scelta lo sfondo rosso pieno con ✕ (prima diventava grigia e
  opaca, cioè «spenta»); le altre due si attenuano. Le tinte di posizione
  della 2ª e della 4ª risposta passano da verde e rosso a viola e verde
  acqua, così prima della risposta nessun colore suggerisce un esito.
  Contrasto misurato con axe su ogni estremo dei gradienti: 5,1-6,8:1.
- Scritta di feedback (`.feedback`): con la riduzione del movimento non
  compariva mai, perché la regola globale portava `fbPop` all'ultimo
  fotogramma a opacità 0; ora resta ferma e visibile. L'animazione durava
  1,2 s ma il JS la toglieva a 850 ms e la scritta spariva di colpo: ora
  dura 800 ms, parte da `scale(0.9)` e non da `scale(0)`. Su telefono non
  esce più dallo schermo (`clamp` e `max-width`). Non copre più le
  risposte: si posiziona sul bordo alto della spiegazione dopo lo
  scorrimento verso «Avanti». Il timer della risposta precedente viene
  azzerato.
- Le frasi per l'errore dicevano «Riprova!» con la domanda già chiusa e
  «Quasi!» anche per risposte lontane: ora «Non è questa», «Ecco la
  giusta», «Guarda qui sotto 👇», in tutte le materie.
- La spiegazione dopo un errore ha un riquadro neutro con 💡 al posto del
  rosso, e non ha più il tetto di 260 px che poteva tagliarla con lo zoom.

## 4.27.19 - 2026-11-15

**Nel gioco delle tabelline la freccia toccata non resta più colorata.**

### Fixed
- /gioco-tabelline su iPhone e iPad: dopo il tocco l'ultimo pulsante
  restava colorato, perché Safari tiene lo stato `:hover` sull'ultimo
  elemento toccato. Le regole `:hover` del gioco ora valgono solo dentro
  `@media (hover: hover)`; i comandi touch hanno la classe `premuto`
  finché un dito li tiene, con gli stessi colori di prima.

### Added
- `npm run test:e2e:gioco-tabelline`: su iPhone in orizzontale e iPad il
  pulsante premuto segue il dito e torna normale al rilascio; nessuna regola
  `:hover` del gioco fuori da `@media (hover: hover)`.

## 4.27.18 - 2026-11-14

**Il gioco delle tabelline si gioca col touch senza spostare la pagina.**

### Fixed
- /gioco-tabelline su telefono e tablet: un tocco fra i pulsanti faceva
  scorrere la pagina e il dito tenuto su una freccia poteva aprire la
  selezione del testo. Ora durante la partita la pagina resta ferma
  (classe `nina-in-gioco` su html, `touchmove` bloccato), il gioco non
  seleziona testo e i comandi hanno `touch-action: none` anche negli spazi.
- Il dito può scivolare da un pulsante all'altro senza alzarsi; uscendo dai
  pulsanti resta l'azione dell'ultimo toccato.

### Added
- `npm run test:e2e:gioco-tabelline`: su iPhone in orizzontale e iPad uno
  scorrimento sui comandi non sposta la pagina; in pausa la classe se ne va.

## 4.27.17 - 2026-11-14

**Il video di ripasso delle tabelline non è più descritto come cantato.**

### Fixed
- /tabelline, llms.txt, /ai-info e novità del 24 ottobre in json/changelog.json:
  il ripasso `JCwz8k_wbvE` era descritto come "cantato". Il video è
  CalcOlettore che recita le tabelline dal 2 all'8, senza canzone.

## 4.27.16 - 2026-11-01

**Gioco delle tabelline inquadrato su computer e data della cookie policy.**

### Fixed
- /gioco-tabelline su computer: se la scena esce dalla finestra, all'apertura
  la pagina scorre fino al gioco, solo se non si è già scorso e senza ancora
  nell'indirizzo. A 1280x720 il pulsante PARTI era sotto il bordo. Lo stesso
  all'avvio di ogni isola.
- Cookie policy: diceva "Ultimo aggiornamento: 24 ottobre 2026" anche dopo la
  modifica del 30 ottobre. Ora la data la scrive `refresh_structured_data.py`,
  uguale al `dateModified`, per privacy e cookie policy.

### Added
- /gioco-tabelline: una frase indica il quiz sulle tabelline come alternativa
  per chi usa solo la tastiera o uno screen reader.
- `npm run test:e2e:gioco-tabelline`: a 1440x900 e 1280x720 la scena sta nella
  finestra all'apertura e all'avvio.

## 4.27.15 - 2026-11-01

**Il gioco delle tabelline non scarica le immagini col telefono in verticale.**

### Changed
- /gioco-tabelline: con il telefono in verticale la pagina chiede solo di
  girarlo, e le 13 immagini (2,4 MB) partono quando lo si gira. Prima
  arrivavano subito: la pagina passa da circa 2,8 MB a 340 KB finché il
  telefono resta in verticale.
- La scritta di caricamento ("Il vento si sta svegliando…" e l'avviso di
  errore) è un paragrafo con la classe `loading-titolo`, non più un H2.
- `npm run test:e2e:gioco-tabelline`: su iPhone in verticale controlla che
  non arrivi nessuna immagine e che, girato il telefono, arrivino tutte e 13.

## 4.27.14 - 2026-11-01

**Numeri delle domande giusti e piccole correzioni dall'audit SEO del 31/10.**

### Fixed
- /per-insegnanti: i conteggi di tutte e 8 le materie vengono dalle domande
  attive. Prima 5 erano vecchi, per esempio matematica 1.934 invece di
  3.076.
- Meta description: /matematica "Oltre 3000", /italiano e /scienze "Oltre
  900" (dicevano "Oltre 1000" con 932 e 981 domande). /inglese resta
  "Oltre 100 domande in inglese per bambini": è vero ed è la frase che la
  pagina intercetta in ricerca.
- /guida-compiti: il `dateModified` dell'Article era fermo al 24/09. Ora
  `Article` è fra i tipi datati di `refresh_structured_data.py`.
- /matematica: `typicalAgeRange` "6-11", con la 1ª accesa.
- /404: `X-Robots-Tag: noindex, nofollow` anche sulla rotta `/404`, che
  risponde 200. La regola su `/404.html` non si applicava mai: fa 308.
- /sistema-solare: su telefono l'avviso di timbri e missioni è largo quanto
  il testo. Prima restava a metà scena, 188 px su 375.

### Changed
- `sync_question_counts.py` aggiorna tutte le materie di /per-insegnanti e
  le description "Oltre N", alle centinaia per difetto. Con `--check`,
  dentro verify, fallisce se una pagina materia promette più domande di
  quelle attive.

### Removed
- `assets/reward/bacheca-trofei-bg.png` (1,39 MB) e `.webp`: nessuna pagina
  li usa.

## 4.27.13 - 2026-10-30

**Nuovo gioco delle tabelline: Nina e le isole del vento.**

### Added
- /gioco-tabelline: platform in Canvas 2D per le tabelline dal 2 al 9. Nove
  isole, una tabellina per isola e un ripasso misto nell'ultima; davanti a
  ogni porta due moltiplicazioni a cui si risponde saltando sotto il numero
  giusto. Modalità Avventura e Allenamento, comandi da tastiera e touch,
  progressi nel browser (`nina.isole.v1`, in Cookie Policy).
- Il gioco rispetta il timer facoltativo del sito: con la pausa in corso non
  parte, alla fine dei 30 minuti torna al titolo con l'avviso.
- Telefono: in verticale un riquadro chiede di girarlo e, se succede a
  partita iniziata, la mette in pausa. In orizzontale la scena diventa
  panoramica (fino a 1500 punti di larghezza invece di 960) e occupa tutto lo
  schermo, con i comandi touch semitrasparenti negli angoli. Su iPhone il
  pulsante Schermo intero non compare: Safari lo permette solo ai video.
- Asset in `assets/gioco-tabelline/`: 13 immagini WebP e 3 musiche AAC (4,9 MB
  in tutto). CSS e JS del gioco nel precache facoltativo del service worker,
  immagini e audio solo quando la pagina si apre.
- Link al gioco dalla home (riquadro e guida), da /tabelline, /matematica e
  /per-insegnanti. Sitemap, llms.txt, JSON-LD della home e Lighthouse con la
  nuova pagina.

### Changed
- `npm run check:gioco-tabelline`, in verify: 37 test su regole, livelli e
  ingombri del gioco.
- `npm run test:e2e:gioco-tabelline`, nel job smoke: caricamento, menu,
  partita, timer e touch.
- `npm run test:e2e:a11y` controlla anche /gioco-tabelline: 9 viste.
- `npm run test:e2e:contrasti` misura anche /gioco-tabelline: 108 giri.

## 4.27.12 - 2026-10-28

**Una pagina per ciascuna delle 25 tabelline più cercate.**

### Added
- 25 pagine /tabellina-del-N (14, 16, 17, 20, 22, 23, 24, 26, 27, 28, 29, 32,
  34, 35, 36, 42, 43, 45, 48, 52, 54, 56, 60, 64, 72): risposta sotto il
  titolo, tabella da × 1 a × 20 e tre o quattro trucchi per farla a mente,
  con esempi calcolati dal numero. Le scrive
  `scripts/build_tabelline_pagine.py` dentro `npm run freshness`.
  `npm run check:tabelline-pagine`, in verify, controlla che pagine e riga di
  llms.txt siano uguali all'uscita del generatore.
- /tabelline: nell'elenco dall'11 al 100 queste 25 tabelline portano alla
  loro pagina. Title, description e ancore non cambiano.
- Sitemap e llms.txt con le 25 pagine. L'elenco dei numeri sta solo in
  `PAGINE_SINGOLE` (`scripts/build_tabelline.py`).

### Changed
- `npm run test:e2e:tabelline` controlla anche /tabellina-del-27 e i 25 link
  da /tabelline, con e senza JavaScript.
- `npm run test:e2e:contrasti` misura anche /tabellina-del-27: 104 giri.
- `npm run test:e2e:a11y` controlla anche /tabellina-del-27: 8 viste.

## 4.27.11 - 2026-10-28

**Nome accessibile uguale al testo visibile (WCAG 2.5.3).**

### Fixed
- Home: le 12 schede di materie e giochi non hanno più un `aria-label`
  scritto a mano, diverso da quello che si vede. Il nome viene dal testo
  della scheda; icone ed emoji dei tag restano nascoste agli screen reader.
  "Let's go" ha `lang="en"`.
- Pagine materia: il pulsante Info non ha più `aria-label="Info"`, l'emoji è
  in `aria-hidden` e il nome viene dalla parola "Info". In partita, sul
  telefono, la parola è nascosta solo alla vista (come `.sr-only`), non più
  con `display: none`, che lasciava i pulsanti senza nome.
- Sistema Solare: in pausa il pulsante si chiama "Muovi i pianeti" (era
  "Fai ripartire il movimento dei pianeti", senza la parola "Muovi" che si
  vede).

### Note
- axe-core 4.14 (PR Dependabot #145) controlla la regola
  `label-content-name-mismatch`: prima di questa versione `test:e2e:a11y`
  falliva con la nuova versione. Verificato con 4.11.4 e 4.14.0.

## 4.27.10 - 2026-10-26

**Contrasto AA anche nelle pagine non materia.**

### Fixed
- Pagine informative: link delle briciole e degli altri testi che usano
  `--info-light-link` da #3c6e9f a #396896 (4,7:1 sul crema, era 4,3:1).
- FAQ e Breakout, palette standard: "Home", "← Menu", titolo della FAQ ed
  etichetta "Scegli la classe" da #2f8e86 a #256f69 (era 3,2-3,9:1).
  Breakout: la nota piccola senza opacity 0.8 (era 4,3:1).
- FAQ, Okabe-Ito: link a chip da #009e73 a #00825f (era 3,4:1).
- Bosco: tappa corrente su #cb4526 (era bianco su #dd6347, 3,5:1); in
  Okabe-Ito numero scuro #1f2d3d su arancio (era bianco, 2,3:1). "Home"
  delle briciole da #55742f a #506d2c (era 4,3:1).
- Pagina 404: pulsante "Torna alla home" su verde #298353-#238252 (era
  2,3:1).

### Changed
- `npm run test:e2e:contrasti` misura anche faq, per-genitori,
  per-insegnanti, privacy, cookie, accessibilita, supporta, chi-siamo,
  ai-info, guida-compiti, tabelline, bosco, breakout, sistema-solare, link
  e 404 (al caricamento; solo palette standard per link e 404): 100 giri.
  Esclusi i controlli disattivati, come prevede WCAG 1.4.3.

## 4.27.9 - 2026-10-26

**Strumenti: verify affidabile in locale e CSS critico stabile.**

### Fixed
- `prepublish-check.sh`: in locale, su un branch con commit propri, il
  controllo del bump di versione confronta con il punto da cui il branch
  parte da origin/main, modifiche non committate comprese. Prima
  confrontava solo con HEAD o HEAD^..HEAD e dava errore su ogni commit
  successivo al bump. In CI (variabile CI impostata) non cambia.
- `build_css_critico.js`: tutte le decorazioni `.float-v1`...`.float-v20`
  entrano nel CSS critico. Prima solo quelle estratte a caso durante la
  generazione, quindi ogni `npm run css:critico` cambiava righe e hash
  CSP, e al caricamento le altre varianti restavano senza posizione fino
  ai fogli completi.

## 4.27.8 - 2026-10-26

**Su telefono la classe scelta è sempre sopra «Inizia!».**

### Fixed
- Pagine materia, schermata iniziale, sotto i 600px: classi su due colonne
  invece di una. Applicati i gradini 1 (icone delle classi nascoste) e 2
  (padding dei pulsanti di classe 8px e spazio fra le classi 8px). A
  375x667 e 390x844 la classe selezionata, la 3ª al primo accesso oppure
  quella salvata, finisce sopra «Inizia!». Prima su /matematica a 375x667
  la prima classe andava da 381 a 477px, «Inizia!» da 600 a 655px e la 3ª
  era coperta a metà.
- L'etichetta «Scegli l'ambito della sessione» sta sopra gli ambiti, non
  sopra le classi (matematica, italiano, storia, geografia, scienze,
  civica).

### Added
- `npm run test:e2e:inizia`: due controlli nuovi a 375x667 e 390x844.
  `classe-selezionata-libera`: al primo accesso la classe selezionata è
  sopra «Inizia!». `classe-salvata-libera`: per ogni classe, clic e
  ricarica, la classe torna selezionata ed è sopra «Inizia!» (altrimenti
  `classe-salvata-non-ripristinata`).

## 4.27.7 - 2026-10-26

**Titolo del Bosco sotto i 60 caratteri e controllo dei titoli.**

### Fixed
- `bosco.html`: `<title>`, `og:title` e `twitter:title` passano da «Il Bosco
  delle Lettere - Gioco di Ortografia per Bambini | La Scuola Amica» (74
  caratteri, tagliato nei risultati di ricerca) a «Bosco delle Lettere: gioco
  di ortografia | La Scuola Amica» (58).

### Added
- `npm run check:titoli` (`scripts/check_titoli.js`, anche in `verify`):
  senza rete e senza browser, per ogni pagina della sitemap controlla titolo
  da 30 a 60 caratteri, description da 110 a 160, titolo e description unici
  ed esattamente un `<h1`. Conta i caratteri dopo aver decodificato le
  entità HTML.

## 4.27.6 - 2026-10-25

**«Inizia!» sempre in vista sulle pagine materia.**

### Fixed
- Pagine materia, schermata iniziale: «Inizia!» resta agganciato in fondo
  alla finestra mentre si scorrono classi e ambiti (`position: sticky`,
  `bottom: 12px`; 77px fra 768 e 899px, sopra il footer fisso di 65px), con
  un'ombra di stacco su `::before`. Su /matematica a 375x667 il pulsante
  partiva a 1.872px e la prima classe a 608px.
- Le istruzioni della partita (`.intro-note`; in /problemi `.bonus-base-note`
  e `.intro-list`) stanno sotto «Inizia!»: a 375x667 e 390x844 la prima riga
  di classi si vede subito.
- La card della schermata iniziale passa da `overflow: hidden` a
  `overflow: clip`, che non blocca lo sticky.
- Focus e `scrollIntoView` si fermano sopra il pulsante (WCAG 2.2, 2.4.11):
  `scroll-padding-bottom` 79px (55px di pulsante + 24px), 144px fra 768 e
  899px (+ 65px di footer).

### Added
- `npm run test:e2e:inizia` (`scripts/inizia_smoke.js`, anche nel job
  `smoke`): otto materie e /matematica?area=tables a 375x667, 390x844,
  768x1024 e 1440x900. «Inizia!» dentro la finestra e non coperto al
  caricamento e dopo la scelta della classe, prima classe sopra il pulsante,
  ultimo pulsante della griglia e ogni elemento con il focus non coperti,
  `?area=tables` preselezionato.

## 4.27.5 - 2026-10-25

**Bacheca premi: in Okabe-Ito l'hero è un pannello colorato.**

### Fixed
- `/premi` in Okabe-Ito: l'hero ha la stessa struttura della palette
  standard (pannello con gradiente, titolo, sottotitolo ed etichetta in
  bianco, stessi padding, raggi e ombre). Il gradiente è
  `#00466E -> #005687`, il blu Okabe-Ito `#0072B2` scurito: con
  `#005A8C -> #0072B2` l'etichetta «Premi locali» arrivava a 3,50:1. Le
  regole sono in `palette-okabe.css`; prima valevano quelle base di
  `rewards.css`, con il titolo `#585858` senza pannello.

### Added
- `npm run test:e2e:contrasti` controlla anche la struttura dell'hero di
  `/premi`: gradiente in entrambe le palette, padding, raggio e larghezza
  uguali, titolo bianco. Alla prima differenza stampa `ERRORE struttura`.

## 4.27.4 - 2026-10-25

**Contrasto AA per ogni testo, anche sui gradienti.**

### Added
- `npm run test:e2e:contrasti` (`scripts/check_contrasti.js`): con Playwright
  apre `/`, `/premi` e le otto materie con la prima domanda a video, nella
  palette standard e in Okabe-Ito, a 1280x800 e 375x667. Per ogni testo
  visibile misura il contrasto WCAG 2.2 AA su ogni colore dello sfondo,
  gradienti compresi, con l'opacità degli antenati. Una voce italiana finta
  fa comparire il pulsante Ascolta anche in CI. I puntini decorativi dei
  radial-gradient fino a 3 px (le stelline della scheda Sistema Solare) sono
  esclusi dal calcolo, con i colori invariati. Gira nel job `smoke`, che ora
  ha 30 minuti di tempo.

### Fixed
- Home: «Nuova bacheca premi» (2,28:1 -> 4,62:1), il pulsante della bacheca
  (3,53 e 2,49:1 -> 4,6:1), le descrizioni delle schede materia (4,2:1 -> 4,6:1)
  e i titoli delle schede in Okabe-Ito (fino a 2,69:1 -> 4,6:1).
- Quiz: «Ascolta», «Audio», «Classifica», «← Menu», il link «Home» e la riga
  «Domanda 1 di 10» arrivano ad almeno 4,6:1. I token `--subj-*-a` e
  `--subj-*-b` di `tokens.css` sono un po' più scuri, con la tinta ferma
  (spostamento massimo 0,5 gradi).
- Bacheca premi: hero, pulsanti e premi da sbloccare (tolta l'opacità .78 di
  `.reward-card.is-locked`); in Okabe-Ito titolo e sottotitolo in grigio
  scuro sul cielo chiaro (erano bianchi, 1,13:1).

## 4.27.3 - 2026-10-25

**Verifica della produzione e IndexNow per commit.**

### Added
- `npm run verifica:produzione` (`scripts/verifica_produzione.js`): dopo il
  deploy controlla che la produzione serva la versione di `app-version.js`,
  che CSS e JS locali di `/`, `/matematica` e `/sistema-solare` abbiano
  `?v=<versione>`, gli header di sicurezza di `/` e almeno 24 `<loc>` nella
  sitemap. Alla prima differenza stampa l'errore ed esce con 1.
- `npm run indexnow -- --da-commit <sha>`: segnala solo gli URL il cui
  `<lastmod>` in `sitemap.xml` differisce fra `<sha>` e `HEAD`. Con zero URL
  stampa `IndexNow: 0 URL`. `check:indexnow` lo prova senza rete (nessun URL,
  uno, tutti).

## 4.27.2 - 2026-10-25

**Niente versioni miste fra HTML e JS dopo un rilascio.**

### Fixed
- Chi aveva già il sito installato riceveva l'HTML nuovo dalla rete e CSS e
  JS vecchi dalla cache del service worker (Cache First), finché non cliccava
  un link interno. Il 25 ottobre 2026 /matematica caricava HTML 4.27.1 con
  `subject-quiz-core.js` 4.26.1, che rimetteva `aria-live` su `#qMeta` e
  `#bonusMeta`. Con un id rinominato il quiz si sarebbe rotto.
- `scripts/versiona_asset.js`, chiamato da `scripts/export_for_cloudflare.sh`:
  in `export/` i CSS e i JS locali di `<script src>` e `<link href>` prendono
  `?v=<APP_VERSION>`. I sorgenti non cambiano. Il worker vecchio cerca per URL
  intero, non trova la voce e va in rete. Font e immagini restano senza
  versione (cache stabili, preload dei font uguali all'`url()` di `fonts.css`).
- `sw.js`: CSS e JS in precache con la stessa `?v=` (`precacheUrl`). Senza
  rete, un CSS o un JS con un'altra `?v=` o senza (pagina salvata prima
  dell'aggiornamento) prende il file con lo stesso percorso dalla cache: offline
  funziona come prima. `matchCurrent` non usa `ignoreSearch`.
- `js/lazy-css.js` e `shared.js`: `rewards.css` e `palette-okabe.css`, caricati
  da JS, prendono la `?v=` dello script che li carica. I selettori di
  `lazy-css.js` guardano il percorso, non l'URL intero.
- I JSON scaricati con `fetch` restavano senza versione: dopo un rilascio il
  JS nuovo leggeva dati vecchi dalla cache del worker. Ora prendono la stessa
  `?v=`: `shared.js` con `SA.urlVersione` (`/json/index.json`,
  `/json/changelog.json`); `questions-loader.js` (file delle domande) e
  `js/sistema-solare.js` (`sistema-solare-dati.json` e `-testi.json`), che
  girano prima di `app-version.js`, con la `?v=` del proprio script.
  `sw.js` mette in precache i JSON di `/json/` e `/js/` con la stessa `?v=` e
  `refetchOpenedJson` riporta le materie aperte con la `?v=` nuova.
  `manifest.json` resta senza (lo chiede il browser).
- `scripts/check_export.js`: fallisce se una pagina esportata carica un CSS o
  un JS senza `?v=<APP_VERSION>`.

### Added
- `npm run test:e2e:versioni` (`scripts/sw_versioni_smoke.js`, anche in CI):
  installa la versione N, pubblica la N+1 con `qText` rinominato nell'HTML e
  nel motore, ricarica senza clic e verifica che `SA.version` sia quella
  dell'HTML e che il quiz parta. Un caso di controllo senza `?v=` deve
  mostrare il difetto; altri due provano la precache con `?v=` e l'offline.
  Un sesto caso rinomina `corpi` in `sistema-solare-dati.json` e nel JS di
  N+1: la pagina deve ricevere il JSON di N+1 e partire.

### Security
- Avviso CodeQL #4 (js/path-injection): i server statici di
  `sw_versioni_smoke.js`, `sw_update_smoke.js`, `check_static_grids.js` e
  `build_css_critico.js` controllavano `file.startsWith(ROOT)`, che lascia
  passare `GET /../<cartella-vicina-con-stesso-prefisso>/file`. Ora usano
  `scripts/lib/percorso_sicuro.js` (`fileServito`): `path.resolve`, poi il
  percorso relativo non deve essere vuoto, cominciare con `..` o essere
  assoluto; URL non decodificabili e byte nulli danno 404. Solo script di test
  e build: niente in produzione, versione invariata.
- `npm run check:percorso-sicuro` (in `npm run verify`): richieste HTTP vere
  contro una cartella temporanea con accanto `<nome>-backup`; richiesta
  normale 200, `/../`, `%2e%2e`, `..%2f` e `%00` rifiutati. Con il vecchio
  `startsWith` quattro casi passano.

## 4.27.1 - 2026-10-24

**Privacy e Cookie Policy precisate, IndexNow solo per le pagine cambiate,
avvio manuale del wiki, prova VoiceOver nella pagina Accessibilità.**

### Changed
- `privacy.html`, trattamento 1 (Cloudflare):
  - trasferimento fuori dall'UE: certificazione di Cloudflare al Data Privacy
    Framework UE-USA (decisione di adeguatezza del 10 luglio 2023), Clausole
    Contrattuali Standard se la certificazione venisse meno, link
    all'accordo sul trattamento dei dati
    (<https://www.cloudflare.com/cloudflare-customer-dpa/>);
  - conservazione: tolto il rimando all'informativa di Cloudflare (riguarda i
    dati che Cloudflare tratta per sé); criterio dell'accordo: per il tempo
    necessario a distribuire e proteggere il sito, cancellazione alla fine
    del servizio. Restano i circa 31 giorni di dati aggregati nel pannello e
    il fatto che il titolare non scarica né conserva i log.
- `privacy.html`, «I tuoi diritti»: opposizione (art. 21) in un paragrafo
  separato ed evidenziato, fuori dall'elenco (art. 21, par. 4); portabilità
  «dove applicabile».
- `privacy.html`: box «Per i bambini» in cima (h2, tre frasi semplici), stile
  in `info-pages.css` con i soli token della pagina.
- `cookie.html`, «Dati tecnici del provider»: `__cf_bm` e `cf_clearance` come
  esempi di cookie tecnici di sicurezza che Cloudflare può impostare quando
  controlla se il traffico è automatico; restano tecnici, niente banner.
- «Ultimo aggiornamento» al 24 ottobre 2026 in entrambe le pagine;
  `docs/wiki/Sicurezza-Privacy-e-Minori.md` allineata.
- `accessibilita.html`: prova a mano con VoiceOver del 24 ottobre 2026
  (iPhone 17 Pro Max, iOS 27, Google Chrome; /matematica in partita e
  /tabelline), superata. In «non ancora verificato» restano VoiceOver su Mac e
  con Safari su iPhone, VoiceOver sulle altre pagine materia, sul Sistema
  Solare e sui giochi, NVDA e Ascolta su Android.
- `.github/workflows/sync-wiki.yml`: anche `workflow_dispatch`, per provare
  `WIKI_SYNC_TOKEN` senza modificare il wiki. Il trigger su push resta.
- `scripts/generate_sitemap.py`: `<lastmod>` è la data più recente fra l'HTML
  della pagina e le sue dipendenze proprie (JS e CSS caricati solo da quella
  pagina, `json/<pagina>.json` e `json/<pagina>/`, `js/<pagina>-*.json`). Prima
  contava solo l'HTML: una modifica alle sole domande non cambiava la data.
  Le pagine non toccate mantengono la loro data (verificato: nessuna data
  cambiata oltre a privacy e cookie).
- `scripts/indexnow.js`: di default invia solo le pagine con `<lastmod>` da
  oggi (ora italiana); `--since AAAA-MM-GG` per un'altra data, `--all` per
  tutta la sitemap, `--dry` per stampare; zero URL: esce con 0 e lo dice.
  `docs/wiki/Runbook-Release.md` spiega quando usare `--since` e `--all`.

### Tests
- `scripts/check_indexnow.js` (`check:indexnow`, in `verify` e nel job
  prepublish): con una sitemap di prova filtro per data (estremo compreso),
  `--all`, zero URL, data sbagliata rifiutata, «oggi» in ora italiana, CLI
  con `--dry` e con zero URL, senza rete.

## 4.27.0 - 2026-10-24

**Accessibilità e AEO: due regioni di annuncio, Okabe-Ito a una tinta,
dichiarazione WCAG 2.2, marchio disambiguato.**

### Changed
- Pagine materia: gli annunci per gli screen reader passano da 5-7 regioni
  live a due, nell'HTML di ogni pagina: `#quizStato` (domanda nuova, bonus,
  trofei) e `#quizFeedback` (esito della risposta con la spiegazione, in un
  annuncio solo). `annuncia()` in `subject-quiz-core.js` svuota la regione e la
  riscrive dopo 50 ms, così due messaggi uguali di fila vengono letti entrambi.
  Fra due regioni diverse passano almeno 300 ms: con il thread occupato
  l'esito e la domanda nuova (clic su «Avanti» subito dopo la risposta)
  potevano essere scritti insieme.
  `#feedback`, `#qMeta`, `#bonusMeta`, `#bonusText`, `#qExplanation` e
  `#lbContent` non sono più live; la classifica non annuncia niente. Il toast
  dei trofei, nelle pagine materia, si annuncia in `#quizStato` almeno 1,5 s
  dopo l'esito (`SA.annunciaTrofeo`), altrove resta com'era.
- Okabe-Ito: la quarta risposta va da `#8f5375` a `#7a4564` (una tinta, il
  viola rossastro scurito) invece che dal viola all'arancio `#A24700`; ombra
  `#6a3a56`. Chiude #124.
- `/tabelline`: titoli delle decine con `tabindex="-1"` (l'indice porta lì il
  focus, non solo lo scorrimento); l'area della tabella 2-10, che sui telefoni
  scorre in orizzontale, si raggiunge con Tab (`tabindex="0"`, `role="region"`,
  nome dal titolo) e ha il focus visibile.
- `accessibilita.html`: riferimento WCAG 2.2 AA; data della verifica (24
  ottobre 2026); cosa è controllato in automatico e cosa non ancora (screen
  reader reali VoiceOver e NVDA, Ascolta su Android); limiti noti (Sistema
  Solare 3D come immagine descritta con comandi da tastiera e pulsanti, giochi
  con movimenti rapidi). Tolta l'affermazione di una verifica con VoiceOver
  che non risulta fatta.
- Marchio: home (sezione per genitori e insegnanti), Chi siamo, ai-info e
  `llms.txt` dicono che La Scuola Amica non è collegata al Progetto Scuola
  Amica di UNICEF Italia e del Ministero dell'Istruzione; stessa frase in
  `disambiguatingDescription` del nodo `EducationalOrganization`
  (`scripts/refresh_structured_data.py`).
- `llms.txt` e ai-info allineati: tabelline fino al 100 e calcolatore, tempo
  di gioco facoltativo spento di default, nessuna donazione, playlist dal 2
  all'8 con il ripasso cantato, accessibilità WCAG 2.2.
- Gli H1 avevano già le emoji in `<span aria-hidden="true">`: ora un test lo
  controlla su tutte le pagine.

### Tests
- `scripts/annunci_smoke.js` (`test:e2e:annunci`, in CI): al massimo 2 regioni
  live in ognuna delle 8 pagine materia, all'avvio e in partita; due risposte
  giuste di fila danno due annunci, ciascuno preceduto dal vuoto; esito con la
  spiegazione; almeno 300 ms fra una regione e l'altra, anche con «Avanti» 20
  ms dopo la risposta; trofeo almeno 1,5 s dopo l'esito;
  classifica muta. Sul codice di prima fallisce (4-6 regioni per pagina).
- `scripts/a11y_smoke.js` (`test:e2e:a11y`, in CI): axe-core (WCAG 2.2 A e
  AA) su home, /matematica (scelta e partita), /tabelline, /bosco,
  /sistema-solare e /privacy, tema chiaro e scuro, zero violazioni; nessun H1
  con emoji nel nome accessibile su tutte le pagine. `axe-core` 4.11.4 fra le
  devDependencies (era già nel lockfile, dentro lighthouse).
- `scripts/tabelline_smoke.js`: indice delle decine da tastiera, il focus
  arriva sul titolo della decina.

## 4.26.1 - 2026-10-24

**Sicurezza: policy Trusted Types con elenco, niente CORS aperto, dipendenze,
permessi dei workflow.**

### Security
- Policy Trusted Types `sa-sw-url` (`shared.js`) e `sa-sw-import` (`sw.js`):
  non piu' identita' (`u => u`), accettano solo `/sw.js` e `/app-version.js`
  e lanciano un `TypeError` per ogni altra stringa.
- `_headers`: `! Access-Control-Allow-Origin` su `/*`. L'header
  `Access-Control-Allow-Origin: *` lo aggiungeva Cloudflare Pages a ogni
  risposta (anche su `lascuolaamica.pages.dev`, assente da `_headers`).
  Nessun file del sito serve ad altre origini: tolto ovunque, pagine HTML
  comprese.
- `npm audit fix` (senza `--force`): risolte body-parser, fast-uri,
  ip-address. Restano 13 alte, 1 moderata e 2 basse, tutte nella catena di
  `@lhci/cli` 0.15.1 (ultima versione), che fissa `lighthouse` 12.6.1,
  `tmp` ^0.1 e `inquirer` ^6: vedi la PR. stylelint e
  stylelint-config-standard sono gia' all'ultima versione e senza avvisi.
- Rischio accettato per la catena di `@lhci/cli` documentato in
  `.github/SECURITY.md` (pacchetti, perche' non arrivano al sito, perche'
  non sono sfruttabili nel nostro uso, quando rivederlo). Nel job
  `prepublish`: `npm audit --omit=dev --audit-level=high`.
- Workflow: `permissions: {}` in testa a ogni file, permessi espliciti per
  ogni job (`contents: read`; Lighthouse anche `statuses: write`). Tutte le
  azioni restano fissate per hash, `actions/cache` e
  `actions/upload-artifact` comprese.
- `.github/dependabot.yml`: npm e github-actions settimanali, raggruppati
  (stylelint a parte per le peer dependency, poi tutte le devDependencies;
  tutte le azioni insieme), al massimo 5 PR aperte per ecosistema.
- `CLOUDFLARE_SECURITY_SETUP.md`: elenco dei passi manuali che restano
  (DMARC, CAA, WIKI_SYNC_TOKEN fine-grained, QR Satispay), senza valori.

### Tests
- `scripts/trusted_types_smoke.js` (`test:e2e:trusted-types`, in CI): le due
  policy accettano solo i due URL e rifiutano `/evil.js`, un URL di un altro
  sito, `/sw.js?x=1`, `/js/../sw.js`, `sw.js` e la stringa vuota. Sul codice
  di prima fallisce.

## 4.26.0 - 2026-10-23

**Prestazioni: domande per classe, Sistema Solare senza attività lunghe,
CSS critico inline nelle pagine materia.**

Misure prima e dopo (PageSpeed mobile, 3 giri per pagina; Playwright su
/matematica con rete 4G lenta e CPU 4×) nella PR.

### Changed
- Domande per classe. `json/<materia>.json` resta la fonte; il sito
  scarica `json/<materia>/c<N>.json` e `json/<materia>/bonus.json`, scritti da
  `scripts/build_json_classi.py` (in `npm run freshness`; `check:json-classi`
  in `npm run verify`): solo domande attive, senza bonus, solo i campi letti
  dal sito. La pagina di una materia scarica le classi che una partita della
  classe scelta può usare (`gradesForClass`: per la 3ª 2ª, 3ª e 4ª; con i
  livelli di inglese distanza 2), le altre al cambio classe; le bonus tutte.
  `/breakout` scarica solo la classe scelta di ogni materia.
- `subject-quiz-core.js`: banche ricostruite a ogni classe nuova, ambiti dalla
  config (quali offrire lo decide la classe), `_id` delle domande dal loro
  id e non dalla posizione nella banca (lo storico anti-ripetizione per id
  riparte una volta, quello per firma resta), `data-domande` sull'`html`
  mentre una classe arriva, «Inizia!» aspetta la classe.
- `sw.js`: `refetchOpenedJson` porta nella cache nuova anche i file per
  classe; chi aveva offline il file intero di una materia (fino alla 4.25.0)
  riceve tutte le sue classi.
- Sistema Solare: dati della scena in `js/sistema-solare-dati.json` (generato,
  scaricato con fetch) invece di uno script da 98 KB; benvenuto mostrato
  prima dei dati, focus dopo il primo disegno; avvio a passi con
  `scheduler.yield()` (ripiego `requestIdleCallback`); orbite e fasce
  costruite a pezzi; senza GPU (WebGL software) il primo disegno aspetta il
  primo gesto: compilare gli shader in software costava 400+ ms.
- Pagine materia: CSS critico inline (`scripts/build_css_critico.js`,
  `npm run css:critico`, `check:css-critico` in verify), fogli completi con
  `media="print"` accesi da `js/lazy-css.js`, e in `<noscript>`.
- `questions-loader.js` chiede i file per classe subito, in parallelo a
  `json/index.json` (il percorso ha il nome della materia), e il motore chiede
  le bonus in parallelo alle classi: senza il preload di `index.json` erano
  due giri di rete in serie prima di «Inizia!».
- Pagine materia: i preload dei font vengono prima del CSS critico; dietro 35
  KB di stili inline partivano un giro dopo.
- Tolti i preload di `rewards.css` (21 pagine; Cloudflare li trasformava in
  header Link) e di `/json/index.json` (9 pagine). `js/lazy-css.js` applica
  `rewards.css` dove c'è `js/rewards.js`.

### Tests
- `scripts/json_classi_smoke.js` (`test:e2e:json-classi`, in CI): con rete
  lenta /matematica in 4ª scarica solo c3, c4, c5 e bonus; il passaggio alla
  1ª scarica solo c1 e si gioca; offline la classe usata si gioca, una mai
  aperta dà «Non riesco a caricare le domande».
- `scripts/css_critico_smoke.js` (`test:e2e:css-critico`, in CI): 8 pagine,
  375 e 1280 px, chiaro e scuro, pagina intera col solo CSS critico identica
  al pixel a quella coi fogli completi.
- Aggiornati per i file per classe: `quiz_viewport_smoke.js`,
  `subject_quiz_test_harness.js` (banchi letti dopo la scelta della classe,
  attesa di `data-domande="pronte"`), `check_sw_opened_json.js` (migrazione
  dal file intero), `check_sistema_solare.js` (dati JSON),
  `scripts/check_export.js` (file per classe presenti e con le domande
  pubblicate).

## 4.25.0 - 2026-10-23

**Tabelline fino al 100 e calcolatore per qualsiasi numero.**

### Added
- `/tabelline`: sezione «Tabelline da 11 a 100», testo statico generato da
  `scripts/build_tabelline.py` (dentro `npm run freshness`) fra i marcatori
  `TABELLINE-11-100`. Un blocco per decina con il suo h3, indice delle decine
  in cima, una riga per numero con ancora (`#tabellina-11` ...
  `#tabellina-100`): «Tabellina del 27: 27, 54, ..., 270». Niente tabella da
  900 celle: con lo screen reader si ascolta una tabellina alla volta.
- Articoli: «dell'» per 1, 8, 11, 80-89 e 800-899, «del» per gli altri (18
  compreso, «diciotto»). Stessa regola nel calcolatore.
- Calcolatore «Tabellina di qualsiasi numero» (`js/tabelline-calcolatore.js`,
  in precache): numero da 1 a 1000, risultati da × 1 a × 10 in un elenco
  costruito con `SADom.el` (nuovo in `js/dom-utils.js`, niente innerHTML),
  annunciati con `aria-live="polite"`. 0, numeri oltre 1000, virgole e
  lettere danno il messaggio «Scrivi un numero intero da 1 a 1000...», con
  `aria-invalid` e `aria-describedby` sul campo. Senza JavaScript la sezione
  resta nascosta.
- Tre domande frequenti nuove, testo visibile e FAQPage identici: «Qual è la
  tabellina del 27?», «Come si calcola una tabellina oltre il 10?», «Fino a
  quale tabellina si studia alla primaria?».
- Sotto le schede dei video, link separato «Ripasso: tutte le tabelline dal 2
  all'8 cantate (28:52)» (`JCwz8k_wbvE`). Le schede del 9 e del 10 restano
  «video in arrivo».

### Changed
- `/tabelline`: titolo «Tabelline da 1 a 100: tabella, calcolatore e quiz»
  (49 caratteri), descrizione di 152 caratteri, h1 «Tabelline da 1 a 100»,
  introduzione che indica le tabelline dal 2 al 10 come parte principale per
  la primaria. «Un video per tabellina, dalla 2 in avanti» diventa «Per ora ci
  sono i video dalla tabellina del 2 a quella dell'8: il 9 e il 10 sono in
  arrivo».
- Sotto l'introduzione di `/tabelline`, la riga «Cerchi una tabellina oltre il
  10?» con i link «Tabelline da 11 a 100» (`#indice-decine`) e «Calcolatore»
  (`#calcolatore`, visibile solo con JavaScript, come il calcolatore).
- `/matematica` (sezione tabelline): link a `/tabelline#tabellina-11`.
- Home e `llms.txt`: citano le tabelline fino al 100 e il calcolatore.

### Tests
- `scripts/tabelline_smoke.js`: con e senza JS, 90 righe dall'11 al 100 con
  i dieci multipli giusti e l'articolo giusto, indice delle decine che porta
  alle ancore, calcolatore visibile solo con JS. Calcolatore usato solo da
  tastiera (Tab dall'inizio della pagina, Invio, Tab su «Calcola» e barra
  spaziatrice): 27, 1 e 1000 giusti; 0, «abc», «2,5», «1001» e campo vuoto
  rifiutati con il messaggio, nessun risultato, focus sul campo.

## 4.24.3 - 2026-10-23

**Nuove Indicazioni Nazionali (DM 221/2025): riferimenti aggiornati, con
onestà sull'allineamento.**

Il DM 9 dicembre 2025, n. 221 (Gazzetta Ufficiale n. 21 del 27 gennaio 2026,
in vigore dall'11 febbraio 2026, applicato dall'a.s. 2026/27 con avvio
graduale) ha sostituito le Indicazioni Nazionali del 2012 (D.M. 254/2012).
Il sito dichiarava le materie «in linea» o «allineate» alle Indicazioni
Nazionali senza data e linkava il PDF del DM 254/2012.

### Changed
- 8 pagine materia: «in linea con le Indicazioni Nazionali» diventa «Le
  domande sono costruite sulle Indicazioni Nazionali del 2012; la revisione
  sulle nuove Indicazioni (DM 221/2025) è in corso», con il link al testo su
  Normattiva (`/eli/id/2026/01/27//26G00021/CONSOLIDATED`, verificato: HTTP
  200, «DECRETO 9 dicembre 2025, n. 221»).
- `ai-info.html`: tolto il link al PDF del DM 254/2012; date e stato della
  revisione, link a Normattiva e alla nuova sezione di `/per-insegnanti`.
- `per-insegnanti.html`: «Otto materie allineate» diventa «costruite sulle
  Indicazioni Nazionali del 2012»; nuova sezione «Indicazioni Nazionali
  2025» (`#indicazioni-2025`): cosa è cambiato, nessuna materia e nessuna
  classe ancora confrontata, come segnalare differenze a supporto@.
- `shared.js` («Il Progetto»): non dice più «allineati al programma
  ministeriale».
- `llms.txt`, `README.md`, `CONTRIBUTING.md`, wiki `Home.md` e
  `Contenuti-e-Domande.md`: stessa formulazione; per le domande nuove valgono
  i traguardi del DM 221/2025.
- Nessun JSON-LD citava le Indicazioni Nazionali; le domande non cambiano.

### Tests
- `scripts/cls_smoke.js`: quando fallisce (anche se si interrompe) stampa
  pagina, CLS totale e per ogni spostamento valore, istante e selettore dei
  sorgenti con posizione prima e dopo; scrive tutto in
  `test-results/cls/cls.json`, caricato in CI come artifact `cls-report`
  (`actions/upload-artifact` v7.0.2 fissato per hash). Soglia invariata
  (0,01). `test-results/` in `.gitignore`.

### Added
- `scripts/temi_per_materia_classe.js` e
  `reports/indicazioni-2025/temi-per-materia-classe.csv`: ambiti, sottoaree
  e domande attive (bonus escluse) per materia e classe, 692 righe, 33
  combinazioni materia-classe, 9.800 domande. Base per il confronto con i
  nuovi traguardi.

## 4.24.2 - 2026-10-23

**Aggiornamenti silenziosi e focus alla chiusura dei modali.**

Con un service worker in attesa `shared.js` apriva «Nuova versione
disponibile» a ogni caricamento di pagina finché non si accettava, anche
durante una partita, e il modale intercettava i clic sulle risposte
(misurato: il clic sulla prima risposta finiva su `.sa-prompt-actions`).
Chiudendo con Esc la finestra del Bosco il focus finiva su `<body>`, e i
modali aperti da Info («Versione», «Il Progetto») riportavano al pulsante
Info del footer.

### Changed
- `shared.js`: tolto il modale di aggiornamento. Il worker in attesa si
  attiva in silenzio: al clic su un link interno (skipWaiting, attesa del
  `controllerchange` al massimo 1 s, poi la navigazione parte comunque;
  senza rete il clic non si trattiene e il link funziona come prima) oppure
  quando la scheda torna visibile dopo almeno 30 minuti nascosta e non c'è
  una partita in corso (skipWaiting e ricaricamento; sotto i 30 minuti si
  aspetta la navigazione successiva). Nel Sistema Solare mai un
  ricaricamento al ritorno sulla scheda, nemmeno fuori da viaggio e film. `isPlaying()` copre quiz (domande,
  scelta e domanda bonus), Bosco dentro la radura, Spacca-Muri con la
  pallina in gioco, Sistema Solare durante viaggio guidato o film
  (`SA.sistemaSolare.inCorso()`, nuovo in `js/sistema-solare.js`). Nessun
  avviso: non serve.
- Modali di `shared.js`: pila dei modali aperti, Esc chiude solo l'ultimo; il
  focus torna all'elemento che aveva aperto il modale e, se non c'è più o è
  nascosto, al titolo principale (`h1`, con `tabindex="-1"`), mai a `<body>`.
  Un modale aperto da dentro Info, chiuso, riapre Info sul pulsante che
  l'aveva aperto.
- `js/bosco.js`: la finestra ricorda chi l'ha aperta e alla chiusura gli
  restituisce il focus (prima restava sul pulsante nascosto). Prima di
  entrare nel bosco Esc chiude «Come si gioca» e riporta al cancello.

### Tests
- `scripts/sw_update_smoke.js` (`npm run test:e2e:sw`, nel job `smoke`): un
  server statico suo serve a comando una variante di `sw.js` che risponde
  «variante» a un messaggio. Con un worker in attesa, durante una partita di
  quiz, nel Bosco e in Spacca-Muri: niente modale, niente ricaricamento,
  versione vecchia attiva; al clic su «Menu» la home è già controllata dalla
  versione nuova. Con orologio simulato e visibilità comandata dal test:
  ritorno dopo 5 minuti senza ricaricamento, ritorno dopo 31 minuti con
  ricaricamento, Sistema Solare senza ricaricamento; poi tempo massimo
  superato (variante di `sw.js` che ignora skipWaiting: navigazione dopo
  circa 1,1 s) e link interno senza rete (aperto dalla cache, worker nuovo
  ancora in attesa). 8 casi. Su `main` fallisce al primo scenario.
- `scripts/modal_focus_smoke.js` (`npm run test:e2e:focus`, nel job
  `smoke`): 12 casi (Info dal footer, in alto e in home, Versione, Il
  Progetto, conferma di cancellazione, avvisi di pausa del timer nei quiz e
  nel Bosco, «Come si gioca» del Bosco, elemento di apertura sparito). Su
  `main` 5 falliscono, qui 12 su 12.
- Modo `dialogs` del harness: aggiunto il caso Info → Versione chiuso con
  Esc (si torna su «Versione» con Info aperto, poi su «Info»).

## 4.24.1 - 2026-10-23

**CLS delle pagine materia e contrasto della palette Okabe-Ito.**

PageSpeed mobile su `/matematica` dava CLS 0,077 e 0,039: il motore è una
funzione asincrona che aspetta il JSON della materia (2,5 MB per matematica)
e solo allora crea etichetta e pulsanti delle classi e degli ambiti, dopo il
primo disegno, spingendo giù «Inizia!». Con rete e CPU lente succedeva su
matematica, italiano, storia, geografia e scienze (0,074-0,115); problemi,
inglese e civica avevano già le classi (e civica gli ambiti) nell'HTML.

### Fixed
- `matematica.html`, `italiano.html`, `storia.html`, `geografia.html`,
  `scienze.html`: etichetta «Scegli la classe», pulsanti delle classi e degli
  ambiti scritti nell'HTML così come li disegna il motore per chi arriva la
  prima volta (3ª, Sessione mista). Il motore li ricostruisce uguali dopo il
  JSON. Chi torna con un'altra classe può vedere cambiare il numero di
  ambiti, ma a 412x823 quella parte sta sotto la piega: CLS 0 misurato anche
  con la 1ª in matematica e la 5ª in storia.
- `civica.html`: l'etichetta statica non aveva `id="classSectionLabel"` e il
  motore ne aggiungeva una seconda: «Scegli la classe» compariva due volte,
  anche in produzione.
- `palette-okabe.css`, misurando i colori reali dello sfondo dagli
  screenshot (home a 768 e 1440 px, 8 materie a 375, 768 e 1440 px,
  schermata di scelta e di gioco, 2.869 testi): da 168 testi sotto 4,5:1 (3:1
  per il testo grande) a 0.
  - risposte 1, 2 e 4 e «Inizia!»: gradienti delle stesse tinte, più scuri (il
    bianco scendeva a 2,5:1 sul celeste #56B4E9, 3,3:1 sul verde #009E73);
  - etichette di sezione in `#00588a`, link delle briciole in `#00446b` (sul
    fondo lilla di `/matematica` il blu scendeva a 2,5:1);
  - emoji decorative dello sfondo (`.shape`) da opacità 0,2 a 0,08;
  - home: fascia scura dietro la descrizione delle schede grandi ed etichette
    più scure (2,96:1 e 4,07:1 prima).
  La palette standard non cambia.

- `js/problemi-page.js`: «Più passaggi» (classe 4ª) era scritto senza
  accento nella config: dopo il caricamento compariva «Piu passaggi». Trovato
  dal nuovo `check:static-grids`.

### CI
- Job `smoke`: browser di Playwright in cache (`actions/cache` v6.1.0 fissato
  per hash, `~/.cache/ms-playwright`, chiave sulla versione di playwright nel
  `package-lock`); `playwright install --with-deps` solo senza cache. Il
  23/10/2026 l'installazione da apt aveva preso 10 e 20 minuti (job annullato).

### Tests
- `scripts/check_static_grids.js` (`npm run check:static-grids`, in `npm run
  verify` e nel job `smoke`): per le 8 pagine materia confronta il markup
  statico (pagina senza JavaScript) con quello del motore a dati arrivati
  (3ª, Sessione mista): testi, ordine, classi, id, attributi aria e `data-*`;
  controlla anche che etichetta e griglie compaiano una volta sola. Usa un
  server statico suo. Provato rinominando un ambito in
  `js/geografia-page.js`: fallisce e indica il testo diverso.
- `scripts/cls_smoke.js` (`npm run test:e2e:cls`, nel job `smoke`): a
  412x823 con rete lenta (150 ms, 1,6 Mbit/s) e CPU rallentata 4x registra i
  layout shift su `/matematica`, `/inglese` e `/geografia` fino a schermata
  pronta; la somma deve stare sotto 0,01. Su `main` fallisce (matematica
  0,074, geografia 0,090), qui dà 0 su tutte e 8 le materie.

## 4.24.0 - 2026-10-23

**Home: prima le materie, nav principale, niente comparse.**

A 375px Matematica arrivava a 2.371px su una home di 7.594px, dopo tre
giochi e Tabelline. FAQ, Per insegnanti e Per genitori si raggiungevano solo
dal pannello Info o dai link in fondo; non c'era un landmark `nav`.
L'etichetta «Piattaforma Educativa» sembrava un pulsante. Header e prime
schede partivano da opacità .35 e 0.

### Changed
- `index.html`: in testa all'header `<nav aria-label="Principale">` con Per
  insegnanti, Per genitori e FAQ: subito dopo il link di salto nell'ordine di
  Tab. La hero tiene solo l'etichetta, il titolo e un invito, «Scegli la
  materia», che porta a `#materie`. Tolti dalla hero FAQ (ora nel nav), Premi
  (resta il riquadro della bacheca), il sottotitolo e la riga dei vantaggi,
  spostata nella sezione per genitori e insegnanti.
- Ordine delle schede: le 8 materie, Tabelline, Sistema Solare, Spacca-Muri,
  Bosco. Sotto i 768px due colonne con schede compatte (icona, nome, una riga
  di descrizione in `.card-short`, su una fascia scura); sopra, la griglia di
  prima con il nuovo ordine. Il JSON-LD aveva già questo ordine (ItemList
  delle materie, `hasPart` dei giochi): invariato.
- «Piattaforma Educativa» è un'etichetta di testo, senza fondo, bordo, ombra
  o padding.
- Nessuna animazione di comparsa: tolte `bounceIn` dall'header (anche nel CSS
  critico in linea) e `cardIn` dalle schede; la mascotte entra solo con il
  movimento, senza opacità.
- Link a `/guida-compiti` dalla home e da `/tabelline`, con un testo che dice
  cosa c'è nella pagina. `/per-insegnanti` lo aveva già.
- Contrasto, misurato sui pixel veri dello sfondo: nella palette standard i
  link del nav hanno una fascia scura (il bianco sul gradiente arrivava a
  4,05:1); l'etichetta è testo grande (1,2rem in grassetto).

### Tests
- `scripts/home_smoke.js` (`npm run test:e2e:home`, nel job `smoke`), a
  375x667, 768x1024 e 1440x900: le 8 materie entro i primi 1.500px (a
  375x667), `nav[aria-label="Principale"]` primo landmark dopo l'header,
  ordine di Tab skip → nav → invito, nessun elemento sopra la piega con
  opacità sotto 1 già al DOMContentLoaded. Su `main` fallisce in tutti e tre
  i formati.

## 4.23.1 - 2026-10-23

**Quiz su smartphone: niente più barra fissa sopra le risposte.**

Sotto i 768px il footer era una barra fissa alta fino a 169px che copriva le
risposte; dopo «Inizia!» la domanda restava sotto, fuori schermo. Misure su
`main` (4.23.0) con Playwright, `isMobile`: a 375x667 su `/matematica` la
quarta risposta finiva 6px sotto la barra; a 390x844 la quarta risposta
usciva dalla finestra su `/matematica` e `/inglese`, a 375x667 su `/inglese`
ne uscivano tre.

### Fixed
- `subject-quiz-theme.css`, `index.css`, `info-pages.css`, `404.css`: sotto i
  768px il footer torna nel flusso, in fondo alla pagina (come da 900px in
  su). Fra 768 e 899px resta fisso. `utilities.css`: sotto i 768px niente
  spazio riservato alla barra.
- Pagine materia, `/bosco`, `/breakout`: pulsante «ℹ️ Info» in alto
  (`.header-info-btn`), solo sotto i 768px, per avere il pannello Info (e
  l'interruttore del timer) a un tocco senza scendere fino al footer.
- In partita sotto i 768px (`html[data-screen="screenGame"]` e
  `screenBonusQuestion`): briciole, Audio, Classifica e Info su una riga, con
  i pulsanti a sola icona (il nome resta in `aria-label`); contatori su una
  riga. Il sottotitolo si nasconde, come già per la 1ª. Fuori dalla partita
  niente cambia.
- `subject-quiz-core.js`: dopo «Inizia!» la scheda della domanda va in cima
  alla finestra (`bringQuestionIntoView`, solo sotto i 768px), senza
  animazione con «Meno animazioni» o `prefers-reduced-motion`. «Avanti» ha
  16px di `scroll-margin-bottom`. `syncMuteBtn` scrive icona e parola in
  span separati.
- Sottotitoli dei pulsanti classe e ambito: 15px e opacità 1 sotto i 768px
  (prima 13px e 0,7).

Decisione: senza figura la domanda sta tutta nello schermo; con figura
(orologio, goniometro, geometria), sui telefoni bassi la scheda supera lo
schermo (circa 800px a 375x667) e si scorre. Figure e risposte restano della
misura di prima.

### Tests
- `scripts/quiz_viewport_smoke.js` (`npm run test:e2e:viewport`, nel job
  `smoke`), con domande fissate per id: il test intercetta
  `json/<materia>.json` e lascia una sola domanda (più le bonus). A 375x667 e
  390x844:
  - 6 domande senza figura (3 di Aritmetica, 3 di inglese che rientrano in un
    livello): dopo «Inizia!» le quattro risposte e poi «Avanti» stanno nella
    finestra, e `elementFromPoint` al centro e al bordo basso restituisce
    l'elemento stesso;
  - 3 domande con figura: dopo «Inizia!» la scheda è in cima (bordo entro
    24px), testo e parte alta della figura visibili; portate in vista, figura,
    risposte e «Avanti» non sono coperte, e «Avanti» toccato fa andare avanti.
  Su `main` fallisce in 18 casi su 18, qui passa in 18 su 18 per 5 giri di
  fila. La prima versione estraeva domande a caso e passava o falliva secondo
  la domanda.

## 4.23.0 - 2026-10-23

**Timer di gioco facoltativo, spento di default.**

Il timer di 30 minuti (poi 60 di pausa) era obbligatorio: senza attivarlo
«Inizia!» apriva una modale e la partita non partiva, nelle otto materie, nel
Bosco e in Spacca-Muri. Il blocco era per dispositivo, quindi su una LIM
fermava una classe intera. Ora si gioca subito; chi vuole un limite lo accende
dal pannello Info.

### Changed
- `shared.js`: nuova chiave `scuolaAmica_play_timer_v1` (`1` acceso, `0` o
  assente spento). A timer spento `SA.playWindow.ensureActive()` risponde
  sempre `true` e `scuolaAmica_play_window_v1` viene ignorata e cancellata al
  caricamento: un record rimasto da quando il timer era obbligatorio non
  blocca nessuno. Il formato del record non cambia.
- Timer acceso: la sessione di 30 minuti parte da sola alla prima partita,
  senza conferma. Durante la pausa `ensureActive()` mostra quanto manca e come
  spegnere il timer dal pannello Info, con il focus sul testo del messaggio.
- Lo stato ha il campo `enabled`; quiz, Bosco e Spacca-Muri chiudono la
  partita solo su `detail.expired` (prima su `!detail.active`, che a timer
  spento avrebbe chiuso ogni partita).
- Pannello Info: sezione «Tempo di gioco (per i genitori)», checkbox nativa
  con `role="switch"` ed etichetta, descritta dalla nota. Spegnerla toglie
  subito anche una pausa in corso.
- `openModal(id, focusEl)` e `promptAlert(..., { focusMessage })`: il focus può
  andare sul testo dell'avviso. La modale condivisa ha `aria-describedby` sul
  messaggio.

### Removed
- Il pannello «Tempo di gioco» con «Attiva 30 minuti» e 30:00 dalla hero
  della home, dalle otto pagine materia e da `/breakout`, la pillola con il
  conto alla rovescia nella barra dei contatori, la modale di attivazione e le
  regole `.play-window-*` in `utilities.css`, `subject-quiz-theme.css` e negli
  stili iniettati da `shared.js`.

### Docs
- FAQ sul timer (testo visibile e FAQPage), `per-genitori.html`, sezione
  «Timer di gioco» di `cookie.html`, wiki `Architettura.md`.

### Tests
- `scripts/timer_gioco_smoke.js` (`npm run test:e2e:timer`, nel job `smoke`),
  con orologio simulato (`page.clock`): timer spento su `/matematica`,
  `/bosco` e `/breakout`; timer acceso 30 + 60 minuti; spegnimento durante la
  pausa; record vecchio con pausa attiva.
- `scripts/subject_quiz_test_harness.js` e `scripts/voci_locali_smoke.js` non
  scrivono più un record finto di sessione.

## 4.22.22 - 2026-10-23

**GDPR: informativa completa, sintesi vocale solo con voci locali, niente più donazioni.**

`js/bosco.js` e `js/sistema-solare.js` impostavano solo `lang = 'it-IT'` e
lasciavano scegliere la voce al browser: su Chrome desktop poteva essere una
voce di rete, che manda testo e IP a un server esterno. Il quiz usava già solo
voci con `localService === true`, con un suo `pickLocalVoice`.

### Fixed
- `shared.js`: nuovo `SA.voice` (`available(lang)`, `speak(text, options)`),
  unico punto del sito che chiama `speechSynthesis.speak`, solo con voci
  `localService`. Quiz e Bosco partono prima di `shared.js`, quindi ascoltano
  l'evento `sa:voices-change`, che parte al caricamento e a ogni
  `voiceschanged`.
- `subject-quiz-core.js`: tolto `pickLocalVoice`, Ascolta passa da `SA.voice`.
- `js/bosco.js`: senza voce locale «Ascolta» resta nascosto e la nota sotto il
  tabellone non lo cita. La lettura automatica della parola dopo un errore
  resta, ma solo con voce locale e audio non disattivato
  (`lascuolaamica_bosco_muted_v1`); prima partiva anche con l'audio spento.
- `js/sistema-solare.js`: gli audio registrati restano; senza audio e senza
  voce locale il pulsante Ascolta è nascosto.
- `privacy.html`: informativa ex art. 13 GDPR, una voce per trattamento (log
  Cloudflare, email, dati di gioco, sintesi vocale) con finalità, base
  giuridica e conservazione; diritti degli artt. 15-22, reclamo al Garante.
- `cookie.html`: elenco di tutte le voci di `localStorage`, ricavate dal
  codice e raggruppate per funzione, Cache Storage e cookie `cf_clearance`.
  `info-pages.css`: `overflow-wrap: anywhere` sui `<code>` e, negli elenchi
  dentro `.modal-body`, corpo e peso dei paragrafi (prima tutto in grassetto
  800, le etichette `<strong>` non si distinguevano).
- `per-insegnanti.html`, `bosco.html`, `llms.txt`, wiki
  `Sicurezza-Privacy-e-Minori.md`, `docs/sistema-solare/audio-testi.md`:
  frasi allineate alla nuova informativa e alle voci locali.

### Removed
- Donazioni: il sito non le accetta più. Tolti `supporto-satispay.html` e
  `assets/donazione/qrcode-donazione.jpeg` (anche dal precache di `sw.js`), il
  paragrafo con il link al QR in `supporta.html`, le regole
  `body.page-supporto-satispay` e `.qr-*` in `info-pages.css` e
  `palette-okabe.css`, la pagina dalle liste di `prepublish-check.sh` e
  `scripts/check_contrast.sh`, dal perimetro dei controlli in
  `accessibilita.html` e dalla wiki. `_redirects`: `/supporto-satispay`,
  `/supporto-satispay/` e `/supporto-satispay.html` vanno in 301 dritti su
  `/supporta`.
- `privacy.html`: tolta la voce sulle donazioni; segnaposto di conservazione
  dei log Cloudflare e delle email (12 mesi dall'ultimo messaggio) e fornitore
  di posta (Aruba) compilati. Nessun `[DA CONFERMARE]` resta in `privacy.html`
  e `cookie.html`.

### Added
- `scripts/check_speech_local.js` (in `prepublish-check.sh`, quindi in
  `npm run verify`; anche `npm run check:speech`): fallisce se un file del sito
  chiama `.speak(` o costruisce una `SpeechSynthesisUtterance` fuori da
  `speakLocal`.
- `scripts/voci_locali_smoke.js` (`npm run test:e2e:voci`, nel job `smoke`):
  con sole voci di rete `speak` non parte su `/matematica`, `/bosco` e
  `/sistema-solare` e i pulsanti restano nascosti; con una voce locale sì.

## 4.22.21 - 2026-10-23

**Lightbox: la X di chiusura resta ferma quando scorri il contenuto.**

`.modal-box` era il contenitore che scorreva e `.modal-close` era
`position: absolute` al suo interno, quindi scorreva via con il testo. Con la
tastiera restava ESC; su telefono e tablet solo il tocco sullo sfondo.

### Fixed
- `shared.js`: in `#modalUpdates`, `#modalProject`, `#modalInfoHub` e
  `#modalPromptShared` titolo e corpo stanno in un nuovo `div.modal-scroll`
  (helper `modalScroll`); `.modal-close` resta primo figlio di `.modal-box`,
  quindi focus e ordine di Tab non cambiano. Il contenitore non si chiama
  `.modal-body` perché quella classe c'era già: è il corpo testo, usato anche
  fuori dai modali in `/privacy` e `/cookie`.
- `index.css`, `info-pages.css`, `subject-quiz-theme.css`: `.modal-box` con
  `overflow: hidden`, flex in colonna e `padding: 0`; lo scroll passa a
  `.modal-scroll` (`overflow-y: auto`, `min-height: 0`, `padding: 28px 24px`,
  `overscroll-behavior: contain`). `.modal-close` con `z-index: 2`.
- Provato su home, `/matematica` e `/privacy` a 1280×800, 375×812 e 640×400
  (zoom 200%), palette standard e Okabe-Ito: X nella stessa posizione prima e
  dopo lo scroll fino in fondo e cliccabile, nessuno scroll su `.modal-box`,
  barra dentro gli angoli arrotondati, titoli mai sotto la X, ESC e tocco sullo
  sfondo chiudono, pagina sotto bloccata.

## 4.22.20 - 2026-10-23

**Spazio fra i riquadri delle pagine e canale YouTube @lascuolaamica.**

Nelle pagine materia, in `/breakout`, `/bosco` e `/sistema-solare` fra il
riquadro principale e la prima `section.seo-static` c'erano 0px: i box hanno
`margin-bottom: 14px`, il riquadro principale no, e il `<noscript>` in mezzo
impedisce i selettori con `+`. Il canale YouTube ha cambiato handle da
@ceciliaeilpapamattone a @lascuolaamica e nome in «La Scuola Amica».

### Fixed
- `subject-quiz-theme.css`: `gap: 14px` su `.screen.active`, margini a 0 su
  `.seo-static` e `.related-subjects`. In `/bosco` e `/sistema-solare` i box
  stanno nel `.wrapper`, senza `gap`: lì `margin-top: 14px`. L'ultimo box tiene
  i 14px sotto di sé. Gli altri `.screen` (gioco, bonus, risultato, classifica,
  livelli) hanno un figlio solo e non cambiano.
- Misure con `getBoundingClientRect` su 8 materie, `/breakout`, `/bosco` e
  `/sistema-solare`, a 375, 390, 640 (zoom 200%), 1024 e 1280px, palette
  standard e Okabe-Ito: 14px fra tutti i box, nessun'altra distanza cambiata,
  spazio in fondo pagina invariato.

### Changed
- Canale YouTube: link a `https://www.youtube.com/@lascuolaamica` e nome «La
  Scuola Amica» in `/ai-info`, `/tabelline` e `llms.txt`. FAQ «I video e i
  quiz sono gratuiti?» di `/tabelline` riscritta senza ripetere il nome, uguale
  nel JSON-LD e nel testo visibile.
- `/chi-siamo`: tolto il canale dal `sameAs` del `Person`; resta solo
  sull'`Organization`, come nella home.
- `scripts/refresh_structured_data.py`: `ORG_SAME_AS` con il nuovo canale.
- Nuovo `check:export-canale` in fondo a `npm run verify`: fallisce se
  `ceciliaeilpapamattone` compare in `export/`.

## 4.22.19 - 2026-10-22

**Service worker: niente più pagine HTML in precache.**

Le statistiche di Cloudflare davano circa 13 visualizzazioni per visita, con
`/accessibilita`, `/faq`, `/ai-info` e `/privacy` fra le più viste. Erano le
richieste del service worker: all'install `OPTIONAL_PRECACHE_URLS` scaricava 25
pagine HTML, più `/`, e lo rifaceva a ogni cambio di versione (42 bump negli
ultimi 30 giorni). Cloudflare le contava come visualizzazioni, con Referer
`/sw.js`, quindi non come visite.

### Changed
- `sw.js`: tolte le 25 pagine HTML da `OPTIONAL_PRECACHE_URLS`. Nella shell
  resta solo `/`. CSS e JS delle pagine restano in precache.
- `sw.js`: nuova `carryVisitedHtml`. Al cambio di versione copia le risposte
  HTML delle cache vecchie nella cache nuova con `cache.match` e `cache.put`,
  senza rete. Gira in `activate`, prima della cancellazione, e in
  `dropOlderCachesOnce` (Safari, activate saltato), solo sulle cache annotate
  come più vecchie.
- `sw.js`: l'install scarica `/` solo se nessuna cache di una versione
  precedente ce l'ha; altrimenti la porta `carryVisitedHtml`. Dopo la copia
  `ensureHome` controlla che la cache nuova abbia `/` e, se manca, la chiede
  alla rete. Così dopo un bump non parte nessuna richiesta HTML automatica.
- Invariati: il network-first delle pagine, il ripiego offline su `/` e
  `refetchOpenedJson`.
- `scripts/check_sw_precache.js`: ora blocca una pagina della sitemap in
  precache, tranne `/`. Continua a esigere in precache i CSS e i JS di ogni
  pagina.
- `scripts/check_sw_opened_json.js`: richieste di pagina automatiche
  (install più activate) in tre casi: prima installazione 1 (`/`), bump con `/`
  nella cache vecchia 0, bump senza `/` 1. Se `/` sparisce dalla cache vecchia
  prima di activate, la cache nuova la chiede alla rete. Le pagine visitate
  passano nella cache nuova senza rete; nel giro Safari si copiano solo dalle
  cache più vecchie, mai da una più nuova in attesa. Con il `sw.js` di 4.22.18
  il controllo fallisce.
- `docs/wiki/Architettura.md`, `json/changelog.json`.

### Note
- Offline una pagina mai aperta ripiega sulla home. Chi ha già installato una
  versione precedente ha in cache tutte le pagine del vecchio precache, e la
  copia le porta nella versione nuova.
- La copia offline di una pagina è quella dell'ultima apertura con la rete:
  può essere di una versione precedente, con CSS e JS della corrente.

## 4.22.18 - 2026-10-21

**Hover senza salto: i pulsanti non oscillano più sotto un puntatore fermo.**

Gli hover alzavano pulsanti e card con `translateY` più un piccolo `scale`, e
nel complesso il bordo inferiore saliva di circa 1,5px. Con il puntatore fermo
in quella striscia l'elemento usciva da sotto il mouse, perdeva l'hover,
tornava giù e lo riprendeva, in un ciclo continuo. Misurato con Playwright,
puntatore a 0,5, 1,2, 2,5 e 5px dal fondo: in 4.22.17 oscillavano «Inizia!», i
pulsanti classe, le risposte e «Avanti» (a 0,5 e 1,2px). Era la causa probabile
del timeout di `smoke` sulla PR #113.

### Fixed
- `subject-quiz-theme.css`, `index.css`, `inglese.css`: in 9 regole di hover
  resta solo lo `scale`. Riguarda risposte, «Inizia!», classi, ambiti, bonus,
  «Gioca ancora» e «Cambia ambito», pulsanti in alto, livelli di inglese e card
  delle materie. Un elemento che si ingrandisce non esce mai da sotto il
  puntatore. Dopo la correzione la stessa misura dà tutto fermo.
- `subject-quiz-theme.css` (`.back-btn`), `faq.css`, `index.css`
  (`.faq-mini-link`), `link.css`, `utilities.css` (`.footer-support-cta`):
  dove l'hover aveva solo `translateY`, ora c'è `scale(1.02)`, così l'elemento
  reagisce ancora al mouse.
- Gli stati `.selected` di classe e ambito restano sollevati: sono stati fissi,
  non hover, e non oscillano.

### Changed
- `json/changelog.json`: terza riga nella voce del 21 ottobre.

## 4.22.17 - 2026-10-21

**Quiz: tasti 1-4 per rispondere e muto ricordato.**

Altri due punti dal confronto con le Human Interface Guidelines di Apple:
scorciatoie da tastiera per l'azione più frequente (Keyboards) e rispetto delle
scelte audio di chi gioca (Playing audio, Settings).

### Added
- `subject-quiz-core.js`: `bindAnswerKeys()` fa scegliere la risposta con i
  tasti 1-4, nell'ordine del DOM, anche nella domanda bonus. I tasti valgono
  solo con il focus dentro la schermata di gioco, come chiede WCAG 2.1.4 per i
  tasti a carattere singolo. Il focus ci arriva da solo con `loadQuestion()`.
  Restano fuori le modali aperte, i tasti modificatori e le risposte già date.
  Ogni bottone risposta ha `aria-keyshortcuts`.

### Fixed
- `subject-quiz-core.js`: il muto del quiz si perdeva a ogni caricamento,
  mentre Breakout e Bosco lo ricordavano già. Ora sta in
  `lascuolaamica_quiz_muted_v1`, una chiave sola per tutte le materie, e
  `syncMuteBtn()` mostra lo stato giusto all'avvio. «Cancella dati locali» la
  toglie grazie al prefisso `lascuolaamica_`.

### Changed
- `scripts/subject_quiz_test_harness.js`: nelle domande normali risponde con i
  tasti 1-4 invece del clic, e passa avanti con Invio su «Avanti». Il bonus
  resta a clic. Il clic su «Avanti» era andato in timeout nella CI su
  italiano («element is not stable»). Probabile causa: il puntatore restava
  dove era l'Avanti di prima, e l'hover di `.btn-replay` lo faceva oscillare. Il modo `dialogs` verifica
  che il muto sopravviva al ricaricamento, e che «Cancella dati locali» tolga
  la nuova chiave.
- `json/changelog.json`: seconda riga nella voce del 21 ottobre.

## 4.22.16 - 2026-10-21

**Quiz: si passa alla domanda dopo solo con «Avanti».**

Dopo ogni risposta la domanda cambiava da sola dopo 2200 ms, portandosi via la
spiegazione prima che un bambino finisse di leggerla. Gli elementi che
spariscono a tempo vanno evitati secondo le Human Interface Guidelines di Apple
(Accessibility, Cognitive) e il criterio WCAG 2.2.1 (Timing Adjustable).

### Fixed
- `subject-quiz-core.js`: tolto il timer di `checkAnswer`. Dopo la risposta
  compare il pulsante «Avanti» (`#qNext`, creato una volta da `ensureNextBtn()`
  sotto la spiegazione), che prende il focus: da tastiera basta Invio. Sparisce
  anche la pulizia del timer in `showScreen`, che non serve più.
- `subject-quiz-core.js`: `loadQuestion()` porta il focus su `#qText`. Prima
  restava su un bottone risposta appena rimosso, e tastiera e VoiceOver
  ripartivano dall'inizio della pagina. Sul telefono la nuova domanda torna in
  cima con la figura visibile.
- Le otto pagine delle materie: `#qText` perde `aria-live`, perché il focus
  annuncia già la domanda e VoiceOver l'avrebbe letta due volte.

### Changed
- `subject-quiz-theme.css`: `.q-next-btn` posiziona il pulsante; lo stile viene
  da `.btn-replay`.
- `scripts/subject_quiz_test_harness.js`: le attese fisse da 2500 ms sono
  diventate clic su «Avanti». A ogni domanda l'harness controlla che il focus
  vada su Avanti e poi sul testo della nuova domanda. Il modo `interrupt`
  verifica ancora che uscire dopo l'ultima risposta non riporti nella partita.
- `json/changelog.json`: nuova voce del 21 ottobre.

## 4.22.15 - 2026-10-18

**Sistema Solare: Esc esce di nuovo dalla vista a tutto schermo.**

### Fixed
- `js/sistema-solare.js`: l'ultimo passo di Esc, l'uscita dalla vista
  immersiva, non partiva mai. Il controllo cercava `[role="dialog"]:not([hidden])`,
  ma i modali di `shared.js` (`#modalUpdates`, `#modalPromptShared`,
  `#modalInfoHub`) restano nel DOM senza `hidden` anche da chiusi, quindi c'era
  sempre un «dialogo aperto». Ora si guarda `.modal-overlay.open`: con un
  modale aperto Esc lascia che sia `shared.js` a chiuderlo e non fa altro. Il
  gestore ascolta in fase di cattura, perché `shared.js` registra il suo Esc
  prima di questo: in bolla il modale risulterebbe già chiuso e la pagina
  uscirebbe anche dalla vista. Provato a 1280×800 con cartellino aperto,
  modale aperto e nessun modale.
- `json/changelog.json`: nuova riga del 18 ottobre; le due righe sulla scena
  che parte ferma sono state unite per restare a 7.

## 4.22.14 - 2026-10-18

**Sistema Solare sul telefono in verticale: la scena torna giocabile.**

Su iPhone in verticale fra missione (16% dell'altezza), cartellino (23%),
pianetini e dock su due righe (31%) al cielo restava il 15%, e il corpo scelto
finiva dietro il cartellino. Nel viaggio guidato la barra delle tappe
aggiungeva tre righe e il cartellino si riapriva a ogni tappa. Ora, misurato
sul simulatore iPhone 17 Pro, il cielo libero è circa il 60%.

### Changed
- `sistema-solare.css`: nuovo blocco `(max-width: 700px) and (min-height: 541px)`.
  Riga in alto unica (Menu, missione, Esci). Il cartellino è una riga sopra i
  pianetini (nome, 📖, 🔈, ▴) e, aperto, mostra i dati sotto. Il dock è una
  barra di schede su una riga, con icona e parola corta (`.ss-corto`, mentre il
  testo lungo resta per i lettori di schermo). La barra del viaggio sta fra Menu
  ed Esci e i toast compaiono sotto la riga in alto.
- Missione: il titolo è un pulsante (`aria-expanded`). Sul telefono è un
  pulsante tondo a destra, come quello del cartellino: ▾ apre, ▴ chiude. Non
  usa la ✕, perché accanto c'è già quella di Esci. Si apre e si chiude anche
  con un tocco sul testo. Chiusa mostra il testo in due righe, senza
  «Cambiala». Si apre da sola quando la missione è compiuta, per mostrare
  «Nuova missione». È chiusa di partenza solo sul telefono in verticale. La
  scelta resta in `localStorage`.
- Cartellino: la ✕ lo riduce alla testa e ▴ lo riapre. Esc lo riduce prima di
  uscire dalla vista immersiva. La scelta resta anche cambiando corpo e nel
  viaggio, e da ridotto le curiosità non scorrono.
- Esci e Tutto schermo: al posto di ✕ e ⛶, le icone classiche di uscita e di
  ingresso nel tutto schermo (SVG, `.ss-icona-schermo`). Con la ✕ della vista
  immersiva accanto alla freccia della missione e alla ✕ del cartellino, il
  pulsante che porta fuori dalla scena si confondeva con quelli che chiudono
  un pannello.
- `js/sistema-solare-motore.js`: `inquadra(x, y)` sostituisce lo spostamento
  fisso di 0,32 solo in verticale e solo fuori dal Sole. `misuraBasso()` calcola
  il centro del cielo libero (sotto la riga in alto, sopra il cartellino largo
  o a destra di quello a colonna) e il corpo scelto ci si centra, anche su
  desktop e in orizzontale. Il `ResizeObserver` osserva anche il cartellino.

## 4.22.13 - 2026-10-18

**Pagine scoperte da Google: link interni, `/link` fuori dall'indice, 301 del Bosco.**

Dal report di Search Console: `/guida-compiti` era in sitemap ma mai scansionata
(un solo link interno, da `per-genitori.html`), `/link` non era linkata da
nessuna pagina ed era contenuto sottile, e Googlebot aveva preso tre 404 su
`/bosco-delle-lettere/`.

### Changed
- `faq.html`: nuova FAQ «Come posso aiutare mio figlio con i compiti?» con link
  testuale a `/guida-compiti`, allineata nel JSON-LD `FAQPage`.
- `per-insegnanti.html`: nuova voce in «Compiti e continuità casa-scuola» con
  link alla guida ai compiti per i genitori.
- `link.html`: meta robots a `noindex, follow`. Tolta da `sitemap.xml` (la
  sorgente è `scripts/generate_sitemap.py`, che altrimenti la rigenerava), da
  `lighthouserc.json` (ora 24 URL, come la sitemap) e da `llms.txt`. Resta in
  precache e raggiungibile dai social.
- `_redirects`: 301 da `/bosco-delle-lettere` e `/bosco-delle-lettere/` a `/bosco`.
- `json/changelog.json`: voce del 18 ottobre aggiornata, due righe sul Sistema
  Solare unite per fare spazio alla nuova.

## 4.22.12 - 2026-10-18

**Dati strutturati: sistemati gli errori segnalati da Search Console.**

### Fixed
- `sistema-solare.html`: nel JSON-LD, le due fonti in `isBasedOn` (NASA NSSDC
  «Planetary Fact Sheets» e NASA JPL «Approximate Positions of the Planets»)
  passano da `Dataset` a `CreativeWork`. Sono fonti citate, non dataset nostri:
  Search Console le segnalava come «Set di dati» non validi (manca
  `description`) e con avvisi su `license` e `creator`.
- `tabelline.html`: tolto il blocco JSON-LD `ItemList` con i 7 `VideoObject`.
  La pagina non incorpora video (solo miniature con link a YouTube), quindi
  Search Console segnalava «video non su una pagina di visualizzazione» e
  `uploadDate` senza fuso orario. I link `.tab-card` restano invariati.

## 4.22.11 - 2026-10-18

**Sistema Solare: la barra in basso non salta più all'apertura.**

### Fixed
- `sistema-solare.css`: il contatore dei timbri sul pulsante «Passaporto» era
  `display: none` finché vuoto, e si riempie subito dopo il primo disegno
  (il primo corpo aperto è già un timbro). Il pulsante si allargava di 30 px e
  a 700×600 e 360×740 mandava a capo «⚙️ Opzioni»: la barra in basso cresceva
  di 50 px. Ora da vuoto è `visibility: hidden` e il posto resta tenuto.
- `sistema-solare.html`, `sistema-solare.css`, `js/sistema-solare.js`:
  «⏸ Ferma» e «▶ Muovi» stanno entrambi nel pulsante, nella stessa cella di
  una griglia (`.ss-alterna`); `aria-pressed` decide quale si vede. Senza
  scheda grafica la scena parte ferma subito dopo il primo disegno e «Muovi» è
  2 px più largo di «Ferma»: bastava a mandare a capo la barra a 900×600 e
  390×844. `impostaPausa()` non riscrive più il contenuto del pulsante.

CLS al caricamento (Playwright + SwiftShader, 4 caricamenti per caso, sopra la
4.22.9), sole / `#giove`:

| Finestra | Prima | Dopo |
| --- | --- | --- |
| 1366×768 | 0,001–0,005 / 0,001–0,005 | 0,000–0,004 / 0,004 |
| 1280×720 | 0,001–0,006 / 0,001–0,006 | 0,005 / 0,000–0,005 |
| 900×600 | 0,186 / 0,186 | 0,001–0,011 / 0,011 |
| 800×500 | 0,005–0,013 / 0,013 | 0,011 / 0,010 |
| 700×600 | 0,174 / 0,174 | 0,002 / 0,000 |
| 390×844 | 0,117–0,121 / 0,115 | 0,001 / 0,000 |
| 360×740 | 0,037 / 0,017 | 0,001 / 0,000 |

Resta, sotto 0,02, lo spostamento delle frecce del carosello quando
`costruisciNavigazione()` riempie la fila dei pianeti dopo il primo disegno.

## 4.22.10 - 2026-10-18

**Sistema Solare: impaginazione per il telefono in orizzontale.**

### Fixed
- `sistema-solare.css`: con altezza fino a 540 px e larghezza da 560 px in su
  (telefono in orizzontale, zoom al 200% su 1366×768, finestre basse) la
  barra in basso occupava 235–257 px, circa il 60% dello schermo: il
  cartellino diventava una striscia di 16–28 px e sotto i 701 px si
  sovrapponeva alla missione. Ora:
  - la missione resta nella riga in alto fra «Menu» e i pulsanti a destra,
    con testo e «Cambiala» sulla stessa riga e l'esito sotto; il titolo resta
    solo per i lettori di schermo;
  - pianetini rimpiccioliti con `zoom: 0.65` sul posto (i nomi restano
    grandi uguali), frecce da 40 px, dock su una riga con pulsanti da 40 px:
    la barra in basso passa da ~235 a 130–132 px;
  - il cartellino è una colonna a sinistra larga `min(300px, 44%)` fra le due
    barre; se manca posto scorrono i dati, «Scopri» e «Ascolta» restano in
    vista;
  - durante il viaggio la barra del viaggio sta nella riga in alto (sotto i
    701 px senza la barra che si riempie).
  Cartellino: 844×390 da 28 a 184 px, 667×375 da 16 a 171, 683×384 da 16 a
  180, 932×430 da 118 a 213, 800×500 da 138 a 213. Nessuna sovrapposizione
  fra missione, cartellino, pianeti e dock, anche a missione risolta e
  durante il viaggio. `min-height` del poster a 70 px (68 sotto i 701): CLS
  al caricamento uguale o più basso della 4.22.9 (683×384 da 0,28 a 0,009).
- `js/sistema-solare.js`: `misuraBasso()` mette in `--ss-alto` anche il fondo
  della barra del viaggio quando è visibile, e il `ResizeObserver` la
  osserva: durante il viaggio la barra andava su due o tre righe e copriva
  l'inizio del cartellino (a 844×390 e sotto i 701 px).

Resta stretto il 568×320 (iPhone SE in orizzontale): niente sovrapposizioni,
ma a missione risolta il cartellino scorre per arrivare ai pulsanti.

## 4.22.9 - 2026-10-18

**Sistema Solare: il cartellino non copre più la missione.**

### Fixed
- `sistema-solare.css`: in vista immersiva il cartellino del corpo aperto
  aveva un'altezza massima fissa (`100% - barra in basso - 160px`), ma la riga
  in alto non è alta sempre uguale: fra 701 e circa 1000 px di larghezza la
  missione sta fra «Menu» e la data e va su due o tre righe. A 900×600,
  932×430, 800×500 e 600×600 il cartellino le saliva sopra (fino a 61 px), a
  844×390 la copriva quasi tutta. Ora l'altezza massima parte da
  `--ss-alto`, il fondo della riga in alto, con 6 px di margine.
- `sistema-solare.css`: finestre basse (`min-width: 701px` e
  `max-height: 540px`): niente data e contatore delle missioni, niente nota
  sotto i pianeti, missione e cartellino stretti come sul telefono (senza
  curiosità, che restano nella scheda). A 800×500 il cartellino passa da 24 a
  138 px, a 932×430 da 63 a 118 px.
- `sistema-solare.css`: con il cartellino aperto l'avviso «non è in scala» va
  a destra lasciando libera la colonna dello zoom (`right: 72px`): con la
  barra in basso misurata giusta, a 900×600 toccava il pulsante «−».
- `js/sistema-solare.js`: `misuraBasso()` scrive anche `--ss-alto`, e gira
  pure subito prima di `ss-pronta` e a ogni cambio d'altezza di riga in alto e
  barra in basso (`ResizeObserver`). Prima `--ss-basso` si misurava una volta
  sola all'avvio: quando il dock andava a capo poco dopo (700×600: 185 px
  misurati, 235 veri), il cartellino copriva di 14 px la barra in basso.

Telefono in orizzontale (≤ 400 px di altezza): la barra in basso occupa circa
il 60% dello schermo e per il cartellino non resta spazio. A 844×390 non copre
più la missione ma è una striscia; sotto i 701 px di larghezza (667×375) si
sovrappone ancora. Serve un'impaginazione apposta, a parte.

## 4.22.8 - 2026-10-18

**Sistema Solare: voli più fluidi, mappe decodificate fuori dal main thread.**

### Changed
- `js/sistema-solare-motore.js`: le mappe si decodificano con
  `fetch()` + `createImageBitmap()`, in un thread a parte, e `texImage2D`
  carica l'`ImageBitmap` com'è (poi `close()`). Con un `<img>` `texImage2D`
  ridecodificava la mappa sul main thread anche dopo `decode()`: a CPU 4×,
  in quattro voli (Giove, Saturno, Terra, Marte), da 317–2414 ms di
  decodifica sul main thread a zero, e il fotogramma più lungo da 111–623 ms
  a 33–41 ms. Dove manca `createImageBitmap`, o non accetta il blob, si torna
  all'`<img>`. Colori e orientamento delle mappe controllati a occhio: uguali.

### Removed
- `sistema-solare.html`: il preload di `rewards.css`. `js/lazy-css.js`
  applicava il foglio solo perché trovava il preload, ma la pagina non usa
  nessuna sua classe (premi e mascotte non ci sono): una richiesta ad alta
  priorità in meno in apertura. Pulizia accodata a questa release.

## 4.22.7 - 2026-10-18

**Sistema Solare: i testi delle schede arrivano dopo la scena.**

### Changed
- `scripts/build_sistema_solare.py` scrive i testi delle schede dei corpi
  (descrizione, curiosità, fonti, note, missioni, strumenti e altri campi
  testuali, tutti letti dalla pagina con una guardia) in
  `js/sistema-solare-testi.json`, generato come `js/sistema-solare-dati.js`.
  `sistema-solare-dati.js` passa da 196 a 98 KB (da 39 a 18 KB con Brotli):
  è l'ultimo script del percorso critico. La pagina statica non cambia.
- `js/sistema-solare.js`: `caricaTesti()` scarica il file con `fetch()`
  appena finiti gli script (la CSP permette `connect-src 'self'`; un
  `<script>` iniettato avrebbe chiesto una policy Trusted Types nuova) e
  rimette i testi nella scheda di ogni corpo. Il primo cartellino li aspetta,
  per non cambiare misura dopo; una scheda aperta prima che arrivino si rifà
  quando arrivano. Se il file non arriva le schede escono più corte e si
  riprova alla scheda successiva.
- `sw.js`: `js/sistema-solare-testi.json` in precache, accanto ai dati.
- `scripts/check_sistema_solare.js` rimette i testi prima dei controlli di
  completezza e segnala testi per un corpo che non esiste.
- Misura in locale (mobile, CPU 4×, 150 ms di RTT, 1,6 Mbit/s, mediana di 3,
  senza compressione): LCP da 3924 a 3464 ms, TBT da 107 a 85 ms. In
  produzione, con Brotli, i byte risparmiati prima dell'LCP sono circa 20 KB.

## 4.22.6 - 2026-10-18

**Sistema Solare: il benvenuto non aspetta la scena.**

### Changed
- `js/sistema-solare.js`: l'avvio è in due tempi. `avvia()` costruisce
  navigazione, missione e passaporto e mostra il benvenuto; dopo un
  fotogramma (`requestAnimationFrame` + `setTimeout`) `avviaScena()` crea il
  motore (contesto, shader, orbite), apre il corpo dell'ancora e collega il
  resto. Il benvenuto è l'elemento LCP alla prima visita e prima aspettava
  tutta la scena. Senza WebGL si richiude prima di mostrare l'avviso;
  `.ss-pronta` arriva quando c'è anche la scena.
- Misura in locale (mobile 390×844, CPU 4×, 150 ms di RTT, 1,6 Mbit/s,
  mediana di 3): LCP da 4068 a 3924 ms, TBT da 167 a 110 ms, il long task
  dell'avvio da 217 ms diventa due da 78 e 132.

## 4.22.5 - 2026-10-18

**Sistema Solare: modalità leggera senza scheda grafica.**

### Added
- `js/sistema-solare-motore.js`: senza GPU (WebGL in software: scheda grafica
  in blocklist, macchine virtuali, runner di CI) la scena è «leggera». Il
  motore chiede prima un contesto con `failIfMajorPerformanceCaveat`; se il
  browser lo rifiuta, o se il renderer è software (SwiftShader, llvmpipe,
  softpipe, Microsoft Basic Render Driver: Chrome con SwiftShader non rifiuta
  il contesto), usa DPR 1, niente antialias e carica le mappe tutte insieme
  con un solo ridisegno, invece di una per fotogramma; le chiede già al
  primo disegno. Anche i punti (orbite, sonde) seguono il DPR della scena.
  Il nome del renderer si legge e basta, non va da nessuna parte. Nuova
  proprietà `leggero`.
- `js/sistema-solare.js`: in modalità leggera la scena parte ferma (come con
  «Meno animazioni») e un avviso di 9 secondi spiega che si fa ripartire con
  «Muovi». `mostraToast` accetta una durata.
- Lighthouse desktop con SwiftShader, come sul runner di GitHub (copia
  locale non minificata, con le release dalla 4.22.2): prestazioni 77
  (mediana di 3), TBT 454 ms, Speed Index 0,85 s. In produzione, prima: 48,
  TBT 33 s, Speed Index 9,5 s. Con la GPU non cambia niente.

## 4.22.4 - 2026-10-18

**Sistema Solare: l'HUD non salta più al caricamento.**

### Fixed
- CLS di `/sistema-solare` da 0,23 a 0,008 su desktop (da 0,039 a 0,001 in
  mobile). Missione, data, pulsanti in alto e avviso di scala li riempie e li
  dispone `avvia()`: se il primo paint arrivava prima degli script, cambiavano
  misura e posto subito dopo (`.ss-hud-destra` da 106 a 428 px, missione più
  alta di 24 px, avviso da sinistra a destra). In Lighthouse desktop valeva
  circa 11 punti.
  - `sistema-solare.css`: `.ss-hud-alto` e `.ss-avviso-scala` restano
    invisibili (`visibility: hidden`, al loro posto) finché `.ss-scena` non ha
    `.ss-pronta`. Il dock in basso resta visibile ed è ancora il primo
    contenuto dipinto: FCP invariato.
  - La riga dei pianeti riserva la sua altezza (`min-height` 91 px, 89 px
    sotto i 700): vuota era alta 2 px e il dock cresceva di 87 px.
  - `js/sistema-solare.js`: `.ss-pronta` si aggiunge in un `finally` dopo
    `avvia()`, anche se l'avvio si interrompe.

## 4.22.3 - 2026-10-18

**Sistema Solare: in pausa la scena non si ridisegna più.**

### Fixed
- Il ciclo di disegno non si fermava mai. `dopoDisegno` chiama
  `applicaVelocita`, che chiamava `setVelocita(0)` e `setFattoreEstetico(...)`
  a ogni fotogramma: entrambi rimettevano `stato.sporco = true` e ogni disegno
  ne prenotava un altro, anche in pausa e con «Meno animazioni» (121 chiamate
  di disegno per fotogramma a 120 fps). Ora i due setter di
  `js/sistema-solare-motore.js` segnano la scena da ridisegnare solo se il
  valore cambia: in pausa 0 disegni al secondo invece di circa 14.000;
  transizioni, tastiera, trascinamento e ridimensionamento ridisegnano come
  prima.
- `js/sistema-solare.js`: le 60 etichette scrivono `transform` e `hidden`
  solo se cambiano, e `#ssVelocitaNota` non riscrive più lo stesso testo a
  ogni fotogramma: niente ricalcolo di stile a scena ferma.

## 4.22.2 - 2026-10-18

**Sistema Solare: con «Meno animazioni» la scena parte ferma.**

### Fixed
- `js/sistema-solare.js`: `avvia()` girava dentro l'esecuzione dello script,
  prima di `shared.js` (gli script `defer` vanno in ordine e `shared.js` è
  l'ultimo, come in ogni pagina). `SA.motion` non esisteva ancora,
  `movimentoRidotto()` dava sempre falso e `impostaPausa(true)` non scattava:
  con «Meno animazioni» o `prefers-reduced-motion` la scena partiva in
  movimento. Ora, se `SA.motion` manca, si parte a `DOMContentLoaded`, quando
  tutti gli script `defer` sono stati eseguiti. Trovato nell'analisi delle
  prestazioni (`docs/sistema-solare/report-prestazioni-2026-10.md`).

## Non rilasciato - 2026-10-16

### Fixed
- I modelli 3D di ISS e Voyager (`assets/sistema-solare/*.bin`) arrivavano
  non compressi: con `application/octet-stream` Cloudflare non comprime.
  `_headers` li serve come `application/x-protobuf`, uno dei tipi che
  Cloudflare comprime; il motore li legge con `fetch().arrayBuffer()` e non
  guarda il tipo. Da 195 e 289 KB a circa 42 e 75 KB. Nessun asset cambia,
  quindi niente bump di versione.

## 4.22.1 - 2026-10-16

**Sistema Solare: il film delle Voyager ha la sua voce.**

### Added
- `assets/sistema-solare/audio/film-*.mp3`: i 9 capitoli del film letti con
  ElevenLabs (testi in `docs/sistema-solare/audio-testi.md`), mp3 a 64 kbps
  mono, 1,4 MB in tutto. `js/sistema-solare-dati.js` li elenca: il build li
  prende solo se il testo del capitolo è quello registrato. Con «Nel viaggio
  guidato, leggi ad alta voce» acceso, ogni capitolo aspetta la fine del suo
  audio; il film dura circa 4 minuti invece di 2 e mezzo.

## 4.22.0 - 2026-10-16

**Nuovo: il Sistema Solare in 3D.**

### Added
- `/sistema-solare`: modello 3D esplorabile (WebGL 1 vanilla) con Sole, 8
  pianeti, 5 pianeti nani, 27 lune, asteroidi, comete, sciami meteorici, ISS,
  buco nero nel confronto delle grandezze e sonde Voyager. Posizioni dagli
  elementi orbitali JPL (1800-2050), lune da JPL Horizons, poli IAU; movimento
  rallentato o tempo vero. Schede per bambini, missioni, passaporto, viaggio
  guidato con voce, film di 2'30" sul viaggio delle Voyager.
- Dati con fonte in `docs/sistema-solare/`, generati da
  `scripts/build_sistema_solare.py`, che scrive anche schede, 12 FAQ e crediti
  statici nella pagina. Controlli in `npm run check:sistema-solare`, aggiunto a
  `verify` e a `prepublish-check.sh`.
- Home: card nera «spazio» prima di Spacca-Muri, riga nel testo `seo-home`,
  `hasPart` nel JSON-LD verso Sistema Solare, Spacca-Muri e Bosco. Link da
  Scienze, Per insegnanti, Per genitori e ai-info; voce in `llms.txt`,
  sitemap, `_redirects`, precache del Service Worker, immagine OG.

### Changed
- `sw.js`: `bin` fra le estensioni statiche e stabili, per avere offline i
  modelli 3D già visti.
- `noscript.css`: senza JavaScript la pagina del Sistema Solare esce dalla
  vista immersiva e mostra titolo, testo e schede.
- `scripts/check_contrast.sh`: aggiunta la pagina.

## 4.21.24 - 2026-10-14

**Bosco delle Lettere: niente più coriandoli a raffica sotto il tabellone, e
la prima parola cambia davvero da una partita all'altra.**

### Fixed
- `js/bosco.js`: la zona di consegna (y < 220 davanti al tabellone) e l'area
  di raccolta del cartello di mezzo (y da 208 a 284) si sovrapponevano. Fermo
  in quella fascia il personaggio raccoglieva e consegnava nello stesso frame:
  col gruppo sbagliato il ciclo ripartiva a ogni frame, con 14 coriandoli,
  due toni e la voce del gufo ogni volta (840 particelle in un secondo nella
  riproduzione); col gruppo giusto la parola si chiudeva senza scelta. Capitava
  soprattutto alla parola nuova, perché `next()` lascia il personaggio dove ha
  consegnato. Nuova `allaConsegna()`: lì non si raccoglie.
- Lo stesso ciclo registrava una risposta sbagliata per frame
  (`registraRisposta`): 60 errori finti al secondo nei progressi, che
  spostavano il gruppo da ripassare.

### Changed
- Riscaldamento: da 3 a 7 parole con disegno (FUNGO, ALBERO, LUMACA, FIORE
  oltre a SOLE, MELA, LUNA), pescate a mazzo: nessuna si ripete prima che
  siano uscite tutte, e mai due partite di fila con la stessa. Prima
  l'estrazione era libera e capitava MELA, MELA, SOLE, SOLE.
- `scripts/check_bosco.js`: due controlli nuovi, consegna senza raccolta e
  riscaldamento a mazzo.

## 4.21.23 - 2026-10-11

**Safari: dopo un aggiornamento non restano più i file della versione
vecchia.**

### Fixed
- `sw.js`: su Safari (visto su iOS 26.5, iPhone e iPad) se l'app veniva
  chiusa con un aggiornamento in attesa (avviso ignorato o «Più tardi»), alla
  riapertura il service worker nuovo era attivo ma la cache della versione
  precedente restava. `cacheFirst` cercava con `caches.match(request)` in
  tutte le cache, dalla più vecchia: JS, CSS e `json/*.json` restavano quelli
  vecchi, sotto l'HTML nuovo, senza più avvisi. Chi non toccava mai «Aggiorna
  ora» restava così a ogni release.
- Nuova `matchCurrent`: `cacheFirst` e i ripieghi offline di
  `networkFirstWithFallback` cercano solo nelle cache della versione
  corrente (`KEEP_CACHE_NAMES`). Una cache vecchia rimasta non può più
  rispondere.
- Pulizia anche fuori da `activate`: all'install `rememberOlderCaches`
  annota nella cache nuova quali cache esistevano già; alla prima richiesta
  servita `dropOlderCachesOnce` riporta le materie aperte
  (`refetchOpenedJson`, stesso tetto di 5 secondi) e cancella solo quelle.
  Non cancella «tutto ciò che non è mio»: un worker attivo toglierebbe la
  cache di una versione più nuova ancora in attesa.
- Vale anche per chi è già in quello stato: il service worker di questa
  versione, appena attivo, toglie le cache rimaste.

### Changed
- `scripts/check_sw_opened_json.js`: tre casi nuovi con Cache Storage finto.
  Una cache vecchia rimasta non risponde al posto di quella corrente; la
  prima richiesta la toglie anche senza `activate`, dopo aver riportato la
  materia aperta nel frattempo; la cache di una versione più nuova in attesa
  non viene toccata.
- `docs/wiki/Architettura.md`: le due regole nella sezione Service Worker.

### Known issues
- Il difetto è stato visto e la correzione provata nei simulatori iOS, non
  su un dispositivo fisico né su Safari per macOS.

## 4.21.22 - 2026-10-11

**Rifiniture dei bonus: mai una sola domanda, via i prefissi, una
domanda di geografia riscritta.** Chiude i tre punti lasciati aperti dalla
4.21.21.

### Added
- 11 righe `bonus: true` nuove per le combinazioni materia × classe ×
  livello che avevano una sola riga entro una classe di distanza, dove
  usciva sempre la stessa domanda: civica 2ª «Medio» e 5ª «Facile»,
  geografia 5ª «Facile», inglese 2ª «Medio» e 5ª «Facile», matematica 1ª
  «Medio» e «Difficile», problemi 2ª «Medio» e 5ª «Facile», scienze 5ª
  «Facile», storia 5ª «Medio». Ora tutte le 99 combinazioni hanno almeno
  due righe.

### Changed
- Via il prefisso «Bonus facile:», «Bonus medio:», «Bonus difficile:» da 8
  bonus di civica e 9 di problemi: il livello lo scrive già `#bonusMeta`.
  Erano gli ultimi con il prefisso.
- Sei di quei bonus, riletti senza prefisso, non hanno passato la
  revisione e sono stati riscritti: `civ-bonus-easy-002`,
  `civ-bonus-hard-003`, `pro-bonus-easy-001`, `pro-bonus-easy-002`,
  `pro-bonus-medium-001`, `pro-bonus-medium-002`. Avevano quattro numeri
  consecutivi come opzioni, spiegazioni che ripetevano solo il conto o
  distrattori caricaturali. `pro-bonus-medium-002` passa da 9 × 7 a
  24 × 6: una tabellina era poco per un «Medio» di 4ª.
- `geo-bonus-hard-005` riscritta: due opzioni su quattro si scartavano
  leggendo «alza». Ora chiede chi è il secondo di una fila di quattro
  bambini, con quattro risposte tutte plausibili.
- Ciclo di revisione (`docs/revisione-domande/CICLO.md`) su tutte e 29 le
  righe nuove o ritoccate: 23 promosse al primo giro, 6 riscritte da uno
  scrittore e promosse al secondo giro da lettori nuovi. Nessuna spenta.
  Rapporto in `reports/revisione-bonus-rifiniture.md`.
- Domande attive: da 9.915 a 9.926.
- `docs/classe-prima.md`: i bonus di 1ª sono sei.

## 4.21.21 - 2026-10-10

**24 bonus nuovi: ogni classe ha un bonus della sua età in ogni livello.**
Chiude il «Known issue» della 4.21.20.

### Added
- 24 righe `bonus: true` nelle otto materie: civica 2, geografia 2,
  inglese 2, italiano 4, matematica 6, problemi 2, scienze 4, storia 2.
  Coprono le 15 combinazioni materia × classe × livello in cui il bonus
  ripiegava su righe lontane due o tre classi: «Difficile» in 2ª e 3ª
  (civica, geografia, inglese, italiano, matematica, problemi, scienze),
  «Medio» in 2ª e 3ª (matematica, scienze), «Facile» in 4ª e 5ª (italiano,
  matematica, storia). Due righe per materia e livello, una per classe.
- Ora tutte le 99 combinazioni hanno almeno una riga entro una classe di
  distanza: il ripiego di `getBonusPool` non scatta più. Le combinazioni
  con una sola riga disponibile scendono da 16 a 11.
- Ciclo di revisione (`docs/revisione-domande/CICLO.md`): risolutore alla
  cieca e revisore su tutte e 24. 19 promosse al primo giro, 5 bocciate,
  riscritte da uno scrittore e promosse al secondo giro da lettori nuovi.
  Nessuna spenta. Rapporto in `reports/revisione-bonus-classi.md`.

### Changed
- Domande attive: da 9.891 a 9.915.
- `docs/classe-prima.md`: nota sul ripiego aggiornata.

## 4.21.20 - 2026-10-10

**Il bonus di fine partita guarda la classe.**

### Fixed
- `subject-quiz-core.js`, `getBonusPool`: dalla 2ª alla 5ª il bonus pescava a
  caso tra tutte le righe del livello scelto, senza guardare la classe della
  partita. In storia una 2ª che sceglieva «Difficile» poteva ricevere
  `sto-bonus-hard-004` (fine dell'Impero romano d'Occidente, `class: 5`).
  Ora vale la regola delle domande normali (`getClassAwarePool`): righe
  entro `MAX_GRADE_DISTANCE` dalla classe; se non ce ne sono, solo quelle
  alla distanza minima. La regola della 1ª resta com'era. Nessun ramo per
  materia.
- Nessun livello di bonus sparisce: su 99 combinazioni materia × classe ×
  livello, 84 hanno righe entro una classe di distanza e 15 usano il
  ripiego.

### Changed
- `scripts/subject_quiz_test_harness.js`: nuova `assertBonusClass`, accanto
  ad `assertClassOneRule`. In ogni partita con bonus controlla che la riga
  uscita rispetti la regola, ricalcolandola dai bonus della pagina.
- `docs/classe-prima.md`: regola del bonus aggiornata.

### Known issues
- Le 15 combinazioni col ripiego ricevono ancora un bonus lontano due o tre
  classi, perché più vicino non ce n'è: «Difficile» in 2ª (tutte le materie
  tranne storia) e in 3ª di civica, «Medio» in 2ª di matematica e scienze,
  «Facile» in 4ª e 5ª di italiano e matematica e in 5ª di storia. Servono
  bonus nuovi, in una PR di contenuti a parte.

## 4.21.19 - 2026-10-10

**Le materie già aperte restano offline dopo un aggiornamento.** Chiude il
secondo «Known issue» della 4.21.17.

### Fixed
- `sw.js`: nuova `refetchOpenedJson`. I `json/<materia>.json` non sono in
  precache e stanno nella cache versionata, quindi a ogni `activate`
  sparivano con la cache vecchia: una materia già aperta tornava disponibile
  offline solo dopo averla riaperta con la rete, e dalla 4.21.17 in quel caso
  «Inizia!» apre «Domande non disponibili». Ora il service worker nuovo
  legge dalle cache vecchie quali `/json/*.json` c'erano e riscarica nella
  cache nuova quelli, e solo quelli.
- Il lavoro si fa all'`install`: la rete c'è (`sw.js` è appena arrivato) e
  la versione vecchia continua a servire le pagine. L'`activate` ripete il
  passaggio per le materie aperte tra install e attivazione («Più tardi»),
  con un tetto di 5 secondi perché finché non finisce le pagine aspettano.
- Si riscarica, non si copia: con `max-age=0, must-revalidate` su `/json/*`
  il fetch rivalida sempre, un file non cambiato costa un 304. Se un file
  non arriva non si tiene la copia vecchia: resta fuori dall'offline fino
  alla prossima apertura con la rete, come prima.
- Vale già per l'aggiornamento a questa versione: la logica sta nel service
  worker che arriva, non in quello che se ne va.

### Added
- `scripts/check_sw_opened_json.js`, lanciato da `prepublish-check.sh`:
  esegue `sw.js` con Cache Storage e rete finte e controlla che i file
  arrivino dalla rete, che le materie mai aperte non si scarichino e che un
  download fallito non lasci la copia vecchia.

## 4.21.18 - 2026-10-10

**I bonus di fine partita arrivano dal dataset, con il verdetto di revisione.**

### Changed
- `json/matematica.json`, `json/italiano.json`, `json/storia.json`,
  `json/geografia.json`, `json/scienze.json`: 64 righe nuove `bonus: true`
  (`<mat|ita|sto|geo|sci>-bonus-<easy|medium|hard>-NNN`; matematica 16, le
  altre 12). Sostituiscono le 64 domande di `bonusQuestions` scritte in
  `js/<materia>-page.js`, che erano il round bonus di ogni partita in quelle
  cinque materie e non avevano un verdetto in
  `reports/revisione-qualita.json`. Quattro opzioni, spiegazione, classe,
  `difficulty` 1/2/3 e `bonusRaw` coerenti con il livello. Niente prefisso
  «Bonus facile:» nell'enunciato: il livello lo scrive già `#bonusMeta`.
- Le domande sono state riscritte, non copiate. Molte originali non erano
  domande («leggere un testo serve a...») o chiedevano concetti da adulti
  («la periodizzazione serve soprattutto a...»). 57 tengono l'obiettivo
  dell'originale, detto come domanda e con un caso concreto; 7 non
  verificavano nulla e hanno un argomento nuovo della stessa materia:
  `ita-bonus-easy-003`, `ita-bonus-hard-003`, `sto-bonus-medium-002`,
  `sto-bonus-hard-003`, `sto-bonus-hard-004`, `geo-bonus-hard-002`,
  `sci-bonus-medium-003`. In matematica cambia un solo calcolo: 84 ÷ 7 era
  già una domanda attiva, ora è 96 ÷ 8.
- Ciclo di revisione (`docs/revisione-domande/CICLO.md`): risolutore alla
  cieca e revisore su tutte e 64. 58 promosse al primo giro, 6 bocciate,
  riscritte e promosse al secondo giro da lettori nuovi. Nessuna spenta.
- Matematica tiene quattro bonus di 1ª (`class: 1`: due facili, uno medio,
  uno difficile), come prima con `grade: 1` nella config.
- Italiano: `ita-2-ortografia-019`, già `bonus: true` e già promossa, ora
  esce davvero tra i bonus facili (prima la config copriva il dataset).

### Removed
- `bonusQuestions` da `js/matematica-page.js`, `js/italiano-page.js`,
  `js/storia-page.js`, `js/geografia-page.js`, `js/scienze-page.js`.
- `subject-quiz-core.js`: `hasConfiguredBonusQuestions` e l'uscita anticipata
  di `hydrateBonusQuestionsFromSource`. I bonus si leggono solo dal dataset:
  una config non può più mettere davanti a un bambino domande che `verify`
  non vede.

## 4.21.17 - 2026-10-10

**Via i banchi di domande scritti nel codice.** Le config di pagina avevano
ancora `banks`, le domande di ripiego precedenti al dataset: 434 in tutto,
372 senza verdetto di revisione.

### Removed
- `js/<materia>-page.js` (tutte le otto materie): tolto `banks`. Il motore lo
  usava quando `json/<materia>.json` non si caricava: `applySubjectConfig`
  lanciava, `subject-quiz-core.js` registrava l'errore e la partita partiva
  con i testi del codice, senza avviso. Il caso era raggiungibile: i
  `json/<materia>.json` non sono in precache e stanno nella cache
  versionata, quindi bastava aprire offline una materia mai aperta, o già
  aperta ma prima dell'ultimo aggiornamento. Tra i testi: «ogni penn costa
  10 euro», «32 squadre» in classe, la divisione delle ciliegine che non
  dice tra quanti (corretta nel dataset con la 4.21.14).
- Ora, senza dataset, «Inizia!» apre «Domande non disponibili. Non riesco a
  caricare le domande. Controlla la connessione e riprova.» (`notifyLoadError`,
  già presente). Con il dataset non cambia niente.

### Fixed
- `subject-quiz-theme.css`: `.modal-title` lascia spazio a `.modal-close`. A
  390px «Domande non disponibili» finiva sotto la ✕.

### Known issues
- `bonusQuestions` nelle config di matematica, italiano, storia, geografia e
  scienze: 64 domande scritte nel codice, senza verdetto, usate a ogni
  partita (`hasConfiguredBonusQuestions` salta il dataset). Vanno portate in
  `json/` come `bonus: true` e passate dal ciclo di revisione, in una PR a
  parte.
- Dopo un aggiornamento le materie già aperte non sono più disponibili
  offline finché non si riaprono con la rete: la cache versionata riparte
  senza i `json/<materia>.json`.

## 4.21.16 - 2026-10-10

**Sottoaree: la griglia mostra solo quello che la partita può giocare.**

### Fixed
- `subject-quiz-core.js`: `getAvailableSubareasForArea` contava le sottoaree
  su `BANKS` fino a `MAX_GRADE_DISTANCE + 1` classi di distanza, una in più
  del pool della partita (`getClassAwarePool`, modo strict). Comparivano
  bottoni con il pool vuoto: in `matematica`, 4ª, Tabelline si vedevano
  «colonna», «prodotto cartesiano», «proprieta», «schieramenti» e «tavola
  pitagorica», che esistono solo in 2ª. Il bottone si selezionava e «Inizia!»
  apriva «Domande non disponibili. Non riesco a caricare le domande.
  Controlla la connessione e riprova.», senza ripiego. Ora la griglia conta
  sullo stesso pool della partita.
- Bottoni con pool vuoto tolti: matematica 21, italiano 2, storia 72,
  geografia 47, scienze 13, civica 0. `inglese` e `problemi` non hanno
  `#areaGrid` e non mostrano la griglia.
- Partita su una sottoarea con meno di 10 domande: quelle che mancavano
  arrivavano da qualunque ambito della materia (8 di «Fonti · confronto
  fonti» più 2 di «Periodi»). Ora il ripiego prende prima dall'ambito scelto.

### Changed
- Una sottoarea entra in griglia solo con almeno mezza partita di domande nel
  pool (`MIN_SUBAREA_POOL`, 5 con `totalQ` 10). Bottoni con 1-4 domande
  tolti: matematica 8, storia 38, geografia 63, scienze 18, civica 5. Bottoni
  rimasti: matematica 106, italiano 34, storia 205, geografia 116, scienze
  111, civica 59. Storia e civica tengono la griglia in tutte le coppie
  classe-ambito (13 e 16). Dove resta una sola sottoarea giocabile la griglia
  non compare, come già succedeva: geografia in 3 coppie su 16 (2ª Italia e
  Europa, 5ª Carte e mappe, 5ª Orientamento), scienze in 1 su 16 (5ª Viventi
  e corpo), matematica in 1 su 22 (4ª Tabelline).
- `json/problemi.json`: sottoaree riassegnate dal contenuto, 731 problemi su
  1.353. Lo script che le aveva assegnate cercava parole chiave come
  sottostringhe: la «l» dei litri stava in quasi ogni frase, 653 problemi
  erano in misure e sottrazione non esisteva. Nuove: sottrazione (106) e
  percentuali (93, solo 5ª). Nessun testo toccato, i verdetti di revisione
  restano validi. Non si vede nel sito: la pagina Problemi non mostra le
  sottoaree. `scripts/retag_problemi_areas.py` riscritto, `reports/coverage.md`
  rigenerato.

### Tests
- `npm run test:e2e:subareas` (`--subareas` in
  `scripts/subject_quiz_test_harness.js`): per ogni classe e ambito, ogni
  bottone di sottoarea deve avere nel pool della partita almeno mezza partita
  di domande. Il conto è rifatto dai banchi, senza passare dal motore. Sul
  codice della 4.21.15 fallisce. Aggiunto allo smoke in
  `.github/workflows/e2e.yml`.

## 4.21.15 - 2026-10-09

**Revisione delle domande: matematica completa.** Stesso procedimento delle
release precedenti: due revisori indipendenti per ogni domanda, chi riscrive
non approva. Con questa release tutte le otto materie sono state rilette.

### Changed
- `json/matematica.json`: 3.073 domande lette. 790 promosse senza modifiche,
  2.262 riscritte e ripromosse, 21 spente dopo tre bocciature. Dettaglio in
  `reports/revisione-matematica.md`.
- Attive per classe: 1ª 290, 2ª 657, 3ª 658, 4ª 792, 5ª 655.
- Difetto dominante: in 1.292 domande con opzioni numeriche la risposta
  giusta era il numero più grande e i distrattori erano risultato −1, −2, −3.
  Chi sceglieva «il più grande» indovinava senza fare il conto. Ora i
  distrattori sono i risultati degli errori tipici (riporto o prestito
  dimenticato, tabellina accanto, operazione inversa, decina sbagliata), più
  alti e più bassi del risultato. Nessuna domanda dalla 2ª alla 5ª ha più
  quattro numeri consecutivi con la giusta sul più grande.
- Dopo il primo giro 278 domande già promosse avevano ancora opzioni
  consecutive: sono tornate allo scrittore e sono state rilette da capo.
- `docs/revisione-domande/`: indicazioni per matematica nei tre ruoli
  (figure, classe 1ª, calcolo puro, opzioni in serie).
- `reports/revisione-qualita.json`: aggiunti i verdetti di matematica.

### Fixed
- Spiegazioni delle sottrazioni in colonna di 2ª e 3ª con il prestito scritto
  sbagliato (per esempio «5 - 2 - 1 = 2» per un risultato 37).
- Classe 1ª: articolo davanti a 1, 8 e 11 nelle descrizioni delle figure
  («Fra l'8 e il 10», «Sull'11»), in `scripts/figure_classe_prima.py` e nei
  dati generati.
- Goniometri di 4ª: l'enunciato dice quanto vale una tacca.
- `scripts/check_grammar_rules.js`: «speso» tra le parole legittime.

### Known issues
- Nelle domande con opzioni numeriche la risposta giusta è il numero più
  piccolo o il più grande solo nel 15-25% dei casi: chi scarta gli estremi
  parte avvantaggiato. Gli ultimi lotti riscritti sono già bilanciati; un
  controllo automatico arriva con il blocco in `verify`.
- 34 domande sulla media sono in 4ª: le istruzioni di revisione la mettono in
  5ª. La revisione non sposta le domande di classe.
- La sottoarea `figure` di 4ª ha 6 domande attive.

## 4.21.14 - 2026-10-09

**Revisione delle domande: problemi completo.** Stesso procedimento delle
release precedenti: due revisori indipendenti per ogni domanda, chi riscrive
non approva.

### Changed
- `json/problemi.json`: 1.361 problemi letti. 218 promossi senza modifiche,
  1.135 riscritti e ripromossi, 8 spenti dopo tre bocciature. Le chiavi erano
  quasi tutte giuste: il difetto dominante erano i distrattori messi a caso e
  le spiegazioni senza unità di misura e senza il perché dell'operazione. Ora
  i distrattori sono i risultati degli errori tipici (operazione sbagliata,
  passaggio dimenticato, riporto sbagliato). Dettaglio in
  `reports/revisione-problemi.md`.
- Attivi per classe: 2ª 279, 3ª 274, 4ª 399, 5ª 401.
- Due problemi con la stessa struttura e numeri diversi non contano come
  doppioni; i doppioni veri (stessi numeri, stesso risultato) hanno numeri
  nuovi invece di essere spenti.
- `docs/revisione-domande/`: indicazioni per i problemi nei tre ruoli.
- `reports/revisione-qualita.json`: aggiunti i verdetti di problemi.

### Fixed
- Chiavi sbagliate corrette: `pro-5-problemi-195` (divisione non esatta, il
  risultato non era tra le opzioni) e `pro-5-moltiplicazione-9201` (il
  risultato era in quintali, la domanda chiedeva i chilogrammi).
- Problemi «ha invitato N amici»: il testo ora dice tra quante persone si
  divide.
- `scripts/lint_content.js`, `scripts/check_grammar_rules.js`: nomi propri e
  parole legittime che i controlli scambiavano per refusi.

### Known issues
- Le sottoaree di problemi (`misure`, `euro_denaro`, `due_operazioni`) spesso
  non corrispondono al contenuto del problema. La revisione non le ha toccate.

## 4.21.13 - 2026-10-09

**Revisione delle domande: italiano completo.** Stesso procedimento delle
release precedenti: due revisori indipendenti per ogni domanda, chi riscrive
non approva.

### Changed
- `json/italiano.json`: 1.093 domande lette. 178 promosse senza modifiche, 738
  riscritte e ripromosse, 177 spente: circa 74 doppioni dello stesso schema,
  69 fuori programma (analisi del periodo, figure retoriche oltre quelle della
  primaria, lessico da adulti come «pervicace»), 11 bocciate tre volte, 11
  che non verificavano nulla, 12 per altri motivi. Dettaglio in
  `reports/revisione-italiano.md`.
- Attive per classe: 2ª 243, 3ª 244, 4ª 229, 5ª 200. Nessuna sottoarea resta
  vuota.
- `docs/revisione-domande/`: indicazioni per l'italiano nei tre ruoli
  (distrattori di ortografia scritti male apposta, una sola analisi
  grammaticale possibile, programma per classe).
- `reports/revisione-qualita.json`: aggiunti i verdetti di italiano.

### Fixed
- Chiavi sbagliate corrette, oltre alle tre della 4.21.12:
  `ita-2-grammatica-9088` contava due nomi dove ce n'era uno,
  `ita-3-alfabeto-9155` metteva «rana» prima di «ramo».
- `scripts/check_grammar_rules.js`: «esatte» e «persi» tra le parole
  legittime.

## 4.21.12 - 2026-10-09

**Italiano: tre domande sugli articoli con la risposta sbagliata.** Trovate
dal primo ciclo della revisione di italiano, pubblicate subito senza aspettare
la fine della materia.

### Fixed
- `ita-3-grammatica-9071`: la chiave era «il studente». Ora la risposta giusta
  è «lo», con la regola della S seguita da consonante nella spiegazione.
- `ita-2-grammatica-9051` («il albero») e `ita-2-grammatica-9053` («la
  amica»): spente. Corrette con «l'» diventavano doppioni di domande già
  attive in 2ª.
- `reports/revisione-qualita.json`: verdetti delle tre domande.
- Una scansione di tutte le domande di italiano sugli articoli non trova altri
  casi dello stesso errore.

## 4.21.11 - 2026-10-09

**Revisione delle domande: inglese completo.** Stesso procedimento delle
release precedenti: due revisori indipendenti per ogni domanda, chi riscrive
non approva.

### Changed
- `json/inglese.json`: 1.091 domande lette. 243 promosse senza modifiche, 770
  riscritte e ripromosse, 78 spente: 36 doppioni dello stesso schema, 17 fuori
  programma (present perfect, relative, question tag), 16 bocciate tre volte,
  9 che non verificavano nulla. Dettaglio in `reports/revisione-inglese.md`.
- Enunciati e opzioni in inglese restano fin dalla 2ª: si boccia solo
  l'inglese oltre il livello della classe. Le spiegazioni sono in italiano,
  la grafia è britannica.
- `eng-5-future_going_to-9214`: sottoarea corretta da `futuro_will` a
  `future_going_to`.
- `docs/revisione-domande/`: indicazioni per l'inglese nei tre ruoli.
- `scripts/revisione_domande.js`: i lotti per il revisore portano anche
  `answerLang`.
- `reports/revisione-qualita.json`: aggiunti i verdetti di inglese.

## 4.21.10 - 2026-10-08

**Revisione delle domande: scienze completa.** Stesso procedimento delle
release precedenti.

### Changed
- `json/scienze.json`: 1.011 domande lette. 191 promosse senza modifiche, 773
  riscritte e ripromosse, 47 spente: 34 doppioni dello stesso schema, 9
  bocciate tre volte, 2 che non verificavano nulla, 2 fuori programma.
  Dettaglio in `reports/revisione-scienze.md`.
- Le sottoaree `ipotesi_esperimento_conclusioni` di 2ª e di 5ª restano senza
  domande attive.
- `reports/revisione-qualita.json`: aggiunti i verdetti di scienze.

## 4.21.9 - 2026-10-08

**Revisione delle domande: educazione civica completa.** Stesso procedimento
delle 4.21.7 e 4.21.8: due revisori indipendenti per ogni domanda, chi
riscrive non approva.

### Changed
- `json/civica.json`: 481 domande lette. 61 promosse senza modifiche, 409
  riscritte e ripromosse, 11 spente. Il difetto dominante era lo schema «un
  comportamento buono contro tre palesemente sbagliati», che si risolve senza
  sapere nulla: i distrattori ora sono mezze soluzioni e buone intenzioni
  sbagliate. Dettaglio in `reports/revisione-civica.md`.
- `reports/revisione-qualita.json`: aggiunti i verdetti di civica.

### Fixed
- `scripts/revisione_domande.js`: se l'unico motivo di bocciatura è la
  risposta alla cieca diversa dalla chiave e il revisore conferma la chiave,
  la domanda torna una volta in rilettura da lettori nuovi invece di andare
  allo scrittore. In un lotto un risolutore aveva disallineato le risposte di
  una decina di domande.
- `scripts/check_grammar_rules.js`: parole legittime e cognomi che il
  controllo scambiava per refusi o nomi di persona.

## 4.21.8 - 2026-10-08

**Revisione delle domande: storia completa.** Stesso procedimento della
4.21.7: due revisori indipendenti per ogni domanda, chi riscrive non approva.

### Changed
- `json/storia.json`: 1.120 domande lette. 175 promosse senza modifiche, 833
  riscritte e ripromosse, 112 spente: 73 doppioni dello stesso schema, 19 che
  non verificavano nulla, 12 bocciate tre volte, 8 fuori programma. Il
  dettaglio, con prima e dopo, è in `reports/revisione-storia.md`.
- La sottoarea `alto_medioevo` di 5ª è spenta per intero: non è programma
  della primaria.
- `reports/revisione-qualita.json`: aggiunti i verdetti di storia.

### Fixed
- `scripts/revisione_domande.js`: la risposta alla cieca dichiara anche il
  testo dell'opzione scelta, e `verdetti` rifiuta il lotto se indice e testo
  non coincidono. In un lotto un risolutore aveva sbagliato a contare gli
  indici in 13 risposte, bocciando riscritture buone.

## 4.21.7 - 2026-10-08

**Revisione delle domande: geografia completa, attrezzi e taratura.** Ogni
domanda attiva di geografia è stata letta da due revisori indipendenti: uno
risponde senza conoscere la soluzione, l'altro applica una rubrica di dieci
criteri. Chi riscrive non approva.

### Changed
- `json/geografia.json`: 1.132 domande lette. 215 promosse senza modifiche,
  836 riscritte e ripromosse, 81 spente (doppioni dello stesso schema, domande
  che non verificano nulla, argomenti fuori programma per la classe). Il
  dettaglio, con prima e dopo, è in `reports/revisione-geografia.md`.
- Taratura su 120 domande (15 per materia): nelle sei materie non ancora
  riviste, 43 domande riscritte e 3 spente. Dettaglio in `reports/taratura.md`.
  Storia segue nella release successiva.

### Added
- `scripts/revisione_domande.js` con i comandi `check`, `leggibilita`, `lotto`,
  `verdetti`, `riscritture`, `raccogli`, `rapporto`; `npm run check:revisione`
  e `npm run check:leggibilita`, non ancora agganciati a `verify`.
- `reports/revisione-qualita.json`: il registro dei verdetti, legato
  all'impronta del testo di ogni domanda.
- `docs/PIANO-REVISIONE-DOMANDE.md` e `docs/revisione-domande/`: il piano, le
  istruzioni dei tre ruoli e il ciclo di lavoro.

### Fixed
- `scripts/lint_content.js`: «dov'» conta come parola interrogativa («Dov'è
  ora la palla?» non è più un errore).
- `geo-2-punti_cardinali_base-9064` dava per giusta una risposta sbagliata sul
  tramonto: riscritta.

## 4.21.6 - 2026-10-07

**Tre domande di 3ª corrette.** Segnalate da Mattia giocando a Breakout: una
sbagliata, due incomprensibili.

### Fixed
- `ita-3-lingua-9188`: «Non ho ___ soldi» dava per giusta «nessun», che con un
  plurale è un errore. La frase diventa «Nel barattolo non c'è ___ biscotto».
- `mat-3-angoli-9518`: «Che cosa rappresenta un angolo, se pensi a una
  rotazione?» diventa una domanda su un libro che si apre.
- `mat-3-angoli-9538`: la stella a cinque punte lascia il posto a «Un angolo è
  più aperto di un angolo piatto. Come si chiama?».
- Le tre spiegazioni sono riscritte in parole da bambino.

I controlli automatici non avevano fermato nessuna delle tre: guardano refusi
e calcoli, non se un bambino capisce la domanda.

## 4.21.5 - 2026-10-06

**Verifica manuale di accessibilità ripetuta.** Solo la data nella
dichiarazione.

### Changed
- `/accessibilita`: «Ultima verifica manuale (tastiera, zoom, VoiceOver)» passa
  dal 18 aprile 2026 al 6 ottobre 2026. La verifica è stata rifatta a mano da
  Mattia dopo la 4.21.4, che aveva cambiato il CSS del testo per i lettori di
  schermo (`clip` → `clip-path`).

## 4.21.4 - 2026-10-06

**CSS deprecato sostituito.** Nessun cambio visibile: 50 schermate su 50
identiche al pixel prima e dopo, a 320 e 1280 px.

### Changed
- `clip: rect(0, 0, 0, 0)` diventa `clip-path: inset(50%)` nelle cinque regole
  che nascondono a vista il testo per i lettori di schermo: `.sr-only` in
  `404.css`, `index.css`, `utilities.css`, `subject-quiz-theme.css`, e
  `html[data-classe="1"] #qMeta` in `subject-quiz-theme.css`.
- `word-break: break-word` diventa `overflow-wrap: anywhere` sui link delle
  pagine informative (`info-pages.css`). Per la specifica CSS sono equivalenti.
- `.stylelintrc.json`: riaccese `property-no-deprecated` e
  `declaration-property-value-keyword-no-deprecated`, spente dalla PR #52 in
  attesa di queste sei righe.

## 4.21.3 - 2026-10-06

**Pulizie.** Nessun cambio a quiz, colori o comportamento.

### Changed
- Il numero di pagine del controllo contrasto stava scritto a mano in due
  posti. `scripts/check_contrast.sh` ora lo ricava dall'elenco `PAGES`;
  `/accessibilita` elenca le pagine senza ripetere il conteggio.

### Removed
- `questions-loader.js`: `clone()`, mai usata. Era l'unico warning rimasto di
  `npm run lint`.

## 4.21.2 - 2026-10-06

**`/link` disponibile offline e dichiarazione di accessibilità riallineata.**
`/link` era in `sitemap.xml` ma fuori dal precache del service worker: senza
rete, chi aveva installato la PWA da un'altra pagina ricadeva sulla home. La
dichiarazione citava ancora una sola data (18 aprile 2026) e un perimetro di 12
pagine.

### Fixed
- `sw.js`: `/link` e `/link.css` entrano in `OPTIONAL_PRECACHE_URLS`. Le altre
  risorse della pagina (`tokens.css`, `fonts.css`, mascotte) c'erano già.
- Nome accessibile diverso dal testo visibile (WCAG 2.5.3) su 14 link di
  `/404`, `/accessibilita`, `/faq`, `/guida-compiti`, `/per-genitori`,
  `/per-insegnanti` e `/supporta`: l'`aria-label` superfluo è tolto, quello
  che aggiunge informazione ora comincia con il testo visibile.
- `/guida-compiti`: i `summary` delle domande frequenti non avevano stile,
  erano alti 22px e attaccati. In `info-pages.css` prendono 6px di padding
  verticale (Lighthouse accessibilità da 96 a 100).

### Changed
- `/accessibilita`: metodologia e perimetro distinguono i controlli automatici
  (26 pagine, due palette) da quelli manuali (home, otto materie, FAQ,
  Supporta, Accessibilità). Due date: verifica automatica 6 ottobre 2026,
  verifica manuale ancora 18 aprile 2026, perché tastiera, zoom e VoiceOver
  non sono stati ripetuti.
- Verifica del 6 ottobre 2026: `npm run check:contrast` verde su 26 pagine per
  due palette, categoria accessibilità di Lighthouse su tutte e 52 le
  combinazioni, `npm run test:e2e:dialogs` verde sulle otto materie.

### Added
- `scripts/check_sw_precache.js` controlla anche il verso opposto: ogni rotta
  di `sitemap.xml` deve stare nel precache, insieme ai CSS e ai JS che la sua
  pagina dichiara nell'HTML. Le rotte si leggono dalla sitemap, senza una
  seconda lista da tenere allineata. Prima il check verificava solo che i path
  già elencati esistessero su disco.

## 4.21.1 - 2026-09-30

**Ritocchi SEO alle tabelline e all'avviso «serve JavaScript».** Solo testi e
ordine dei blocchi: nessun colore, nessun cambio ai quiz.

### Changed
- `/tabelline`: title, meta description, `og:title` e `twitter:title` diventano
  «Tabelline da 2 a 10: tabella completa e quiz gratis» (description: «Tutte le
  tabelline fino al 10 in una tabella, con i video e i quiz a moltiplicazioni
  mescolate. Gratis, senza registrazione, per la scuola primaria.»).
- `/tabelline`: la tabella completa passa prima dei video, subito dopo
  l'introduzione.
- Avviso `<noscript>` «serve JavaScript»: tolto dalle 12 pagine informative che
  funzionano senza JavaScript (`/tabelline`, `/faq`, `/chi-siamo`,
  `/per-genitori`, `/per-insegnanti`, `/guida-compiti`, `/ai-info`,
  `/accessibilita`, `/privacy`, `/cookie`, `/supporta`, `/supporto-satispay`),
  esentate in `prepublish-check.sh`. Nelle 12 pagine di gioco (home, 8 materie,
  `/bosco`, `/breakout`, `/premi`) l'avviso passa dopo `</main>`. In
  `noscript.css` via `min-height: 100vh`, così non occupa più tutto lo schermo.
  Motivo: Google rischiava di usare la frase come snippet, perché era il primo
  testo del body, e chi apriva una pagina informativa senza JavaScript vedeva a
  tutto schermo un avviso falso.
- `sitemap.xml` (`lastmod`) e `dateModified` dei JSON-LD aggiornati al
  2026-09-30.

### Fixed
- `/tabelline`: «Tabellina del 8» corretto in «Tabellina dell'8» (titolo della
  scheda video, alt della copertina, riga della tabella, `VideoObject`
  JSON-LD).

## 4.21.0 - 2026-09-24

**I profili social nel footer, per gli adulti.**

### Added
- Gruppo «Per genitori e insegnanti» nel footer di tutte le 25 pagine con il
  footer del sito (non `link.html`, che ha un suo footer): Instagram e
  Facebook, SVG inline con i glifi ufficiali monocromatici (Simple Icons,
  CC0), `currentColor`, `ul` con `aria-labelledby` verso il titolo, nome
  accessibile nel testo nascosto «La scuola amica su … (si apre in una nuova
  scheda)», `target="_blank"` con `rel="noopener noreferrer me"`, 44×44px con
  12px fra i link. I social sono per maggiori di 13 anni: sotto i 900px, dove
  il footer è la barra fissa sotto gli esercizi, il gruppo compare solo nelle
  pagine per adulti (info tranne `/tabelline`, più la FAQ, che ora ha
  `body.page-faq`); da 900px in su ovunque. Nelle pagine dove compare sotto i
  900px la barra cresce di 52px e un `body::after` di 52px ne riserva lo spazio.
- `sameAs` dell'`EducationalOrganization` della home: Instagram, Facebook e
  YouTube @lascuolaamica (al posto di @ceciliaeilpapamattone, che resta nel
  `Person` di `/chi-siamo`).

### Changed
- «Video su YouTube» nel footer punta a @lascuolaamica.
- Testi generali rimasti a «2ª-5ª» dopo l'arrivo della classe 1ª (4.19.0,
  solo matematica): home (titolo della sezione, voce Matematica, meta
  description, og/twitter, descrizione del `WebSite`), FAQ «per quali classi»
  (testo e `FAQPage`), `/chi-siamo`, `/ai-info`, `/per-genitori`,
  `/per-insegnanti`, README. Le pagine delle singole materie restano 2ª-5ª,
  che per loro è corretto.

### Fixed
- `/chi-siamo` sotto i 480px: con il contatore delle domande la barra fissa va
  su 4 righe fino a ~400px e copriva di 31px l'ultima riga di testo (c'era già
  prima dei social). Ora resta un margine di 21px, come nelle altre pagine.
- Titolo del gruppo su home e premi in `#4a5568`: il `#5f6b7a` del footer sul
  verde delle colline dà 4,33:1.
- `sw.js`: una riga di commento, perché il browser veda il file nuovo e rinnovi
  la cache delle pagine.

## 4.20.0 - 2026-09-24

**Le voci aperte dell'audit SEO dell'11 settembre, chiuse.** Restavano 6, 7, 8,
9, 13, 15, 17 e 19: sette sono chiuse qui, la 9 (contattare gli elenchi di
risorse) resta all'utente perché sono email da mandare a mano.

### Added
- **`/guida-compiti` — «Aiutare i figli con i compiti», 1.270 parole** (voce 7,
  la raccomandazione numero uno di agosto: per «aiutare i figli con i compiti»
  Google mostra 9 guide su 9, e il sito non aveva quel formato). Tempi
  indicativi classe per classe, le tre abitudini che contano, come aiutare
  senza sostituirsi, gli errori tipici materia per materia, dove un quiz aiuta
  e dove no, i segnali per cui conviene parlare con l'insegnante, 4 domande
  frequenti. `Article` + `FAQPage` + `BreadcrumbList`, con lo schema costruito
  dal testo visibile, quindi identico per definizione. Collegata da
  `/per-genitori` (tre punti: link in alto, sezione dedicata, pulsante), da
  `llms.txt`, dalla sitemap e dal precache del service worker.
- `npm run indexnow` (`scripts/indexnow.js`, voce 19): segnala a IndexNow gli
  URL della sitemap. La chiave sta nel file `<chiave>.txt` in radice, che
  l'export pubblica. `--dry` stampa soltanto cosa invierebbe. Da lanciare dopo
  un deploy, non è agganciato a nessuna catena automatica.

### Fixed
- fix(ui): **la barra fissa in fondo copriva 4 degli 11 pulsanti «Gioca» della
  home a 1350×940** (voce 8, misurato). Da 900px in su il footer torna nel
  flusso e lo spazio riservato sparisce, su tutte e quattro le famiglie di
  pagine (home/premi, quiz e giochi, pagine info, 404). Sotto i 900px resta
  fissa. Misurato dopo: 0 pulsanti coperti.
- fix(ui): **su un telefono la scelta della classe stava sotto la piega** (voce
  15): a 375×812 il primo bottone partiva oltre gli 812px, dopo sei righe di
  istruzioni. Le tre righe sulle regole della partita (numero di domande,
  punti, bonus) ora stanno in uno `span.intro-rules` nascosto sotto i 600px, su
  tutte e 7 le pagine materia che le avevano. Misurato dopo: «Classe 1ª» a
  578px, dentro la prima schermata.
- fix(seo): `/tabelline` mancava dal blocco «Esplora altre materie» di tutte e
  8 le pagine materia (voce 13): aggiunta ovunque.
- chore(seo): `<changefreq>` e `<priority>` tolti dalla sitemap e dal suo
  generatore (voce 19): Google dichiara di ignorarli.

### Notes
- **Voce 6 (crollo del CTR), misurata su Search Console** invece di riscrivere
  le meta alla cieca: negli ultimi 28 giorni 470 impressioni e 3 clic (CTR
  0,64%), nei 28 precedenti 96 impressioni e 3 clic (3,12%). Le impressioni
  sono quintuplicate e si sono spostate nelle posizioni 4-10, che oggi valgono
  il 75% del totale contro il 12%. Il CTR non è crollato: è cambiata la
  composizione. Con 3 clic in 28 giorni non c'è niente da concludere sugli
  snippet, quindi la riscrittura resta sospesa fino ad avere volume.
- Il percorso delle credenziali Search Console in
  `~/.config/claude-seo/google-api.json` puntava ancora a iCloud e il file non
  esisteva più lì: aggiornato all'SSD.
- **Voce 17** (purge della cache Cloudflare per `/package.json`,
  `/CHANGELOG.md`, `/robots.txt`): non serve più, quelle copie sono scadute da
  sole verso il 17/09.
- **Voce 9** (email ai curatori degli elenchi di risorse per la primaria)
  resta aperta: è un contatto umano, non una modifica al sito.
- **Voce 14** (target del footer da 44 a 48px) resta non fatta per scelta: vedi
  la 4.19.1.

## 4.19.2 - 2026-09-23

**Chiusura di B2 (restyle Wada Sanzo): verifica del contrasto su tutte le
pagine, nei due modi colore.** Le fasi 0-5 erano già in produzione; il giro di
controllo ha trovato tre difetti veri, tutti corretti. Nessun cambio di
palette, nessuna migrazione di colori: solo i punti dove testo e sfondo
coincidevano.

### Fixed
- fix(a11y): su `/supporto-satispay` la nota sotto il QR era **bianca dentro
  la card chiara** e spariva: `--page-muted` su quella pagina vale
  `rgba(255,255,255,.97)` perché pensato per il fondo rosso, ma `.qr-note` sta
  dentro `main.card` (`rgba(255,243,238,.97)`). Ora usa `--page-text`.
- fix(a11y): sempre su `/supporto-satispay`, il pulsante «← Menu» usava il
  rosso di marca `#ff3d00` su bianco: 3,55:1, sotto AA. Portato a `#c43000`
  (5,57:1), stessa famiglia di colore.
- fix(a11y): in modalità accessibile le briciole di `/accessibilita`,
  `/supporta` e `/supporto-satispay` finivano sul fondo blu o rosso della
  pagina con il blu `--accent-1` (1,2:1) o con il grigio scuro del testo
  (2,9:1). Su queste tre pagine diventano bianche. La palette Okabe-Ito non
  cambia: è una regola in più in `palette-okabe.css`, nessun token toccato.

### Added
- `npm run check:contrast` (`scripts/check_contrast.sh`): Lighthouse/axe su 25
  pagine × 2 modi colore, esce 1 alla prima area sotto AA. Fuori dalla catena
  di `npm run verify` perché richiede un server e qualche minuto.

### Notes
- Stato finale misurato: **25 pagine × 2 modi colore, zero aree sotto AA**.
- Un controllo del contrasto scritto a mano dava 161-414 falsi positivi:
  sbaglia i gradienti e non legge `color(srgb ...)`, che è la forma in cui
  Chromium restituisce i colori dei gradienti. Per questo il controllo nuovo
  usa Lighthouse invece di calcolare da sé.

## 4.19.1 - 2026-09-23

**Voci aperte dell'audit SEO dell'11 settembre.** Solo testi, titoli e dati
strutturati: nessun cambio di layout, nessun colore.

### Fixed
- fix(seo): `/problemi`, 3 risposte del FAQPage JSON-LD contenevano frasi che
  in pagina non c'erano («Un problema a più passaggi richiede di eseguire due
  o più operazioni in sequenza», «I quiz allenano queste competenze», «adatti
  al programma di quinta primaria»). Allineate al testo visibile: ora tutte e
  9 le pagine con FAQPage hanno schema e pagina identici, verificato
  confrontando ogni coppia domanda/risposta.
- fix(seo): meta description di `/bosco` da 186 a 144 caratteri (era tagliata
  in SERP).
- fix(seo): H1 di `/inglese` da «English Adventure» a «English Adventure —
  quiz di inglese»: la parola della query non c'era.
- fix(seo): `/tabelline` dichiara l'intento di gioco — title «Tabelline dal 2
  al 10 | Gioco e Video Gratis Online» e CTA «Gioca con le tabelline».
- fix(seo): `Person` del fondatore su `/chi-siamo` completata con `url`,
  `jobTitle` e `sameAs`, coerente con il nodo `founder` della home.
- fix(seo): `/ai-info` cita la fonte del curricolo (Indicazioni Nazionali,
  D.M. 254/2012) con link al documento del MIM, invece di nominarle soltanto.

### Notes
- Voce 16 dell'action plan (CLS da font-swap su `/breakout`) **chiusa senza
  modifiche**: misurata l'altezza del footer con i webfont e con i fallback
  metrici a 320, 360, 375, 390, 412, 414, 430, 480, 540 e 600px — differenza
  0px a ogni larghezza. Il CLS 0,13 visto da PSI precede il retune dei
  fallback dell'11/09 (`6074293`).
- Voce 14 (target del footer da 44 a 48px) **non fatta**: 44px soddisfa già
  WCAG 2.5.5, e ogni riga di footer più alta toglie spazio alla figura di 1ª,
  che a 360×740 ha 10,5px di margine.
- Voce 8 (footer fisso sopra le CTA a 1350×940: 4 pulsanti «Gioca» coperti)
  **aperta**: richiede di decidere se il footer resta fisso, ed è una scelta
  di design, non una pulizia.

## 4.19.0 - 2026-09-23

**La matematica di 1ª si accende.** `js/matematica-page.js` ha
`classes: [1, 2, 3, 4, 5]`: le 290 domande di 1ª preparate nella 4.18.0
diventano visibili, la schermata di scelta classe mostra cinque bottoni e i
conteggi pubblici salgono da 10.072 a 10.362 domande attive.

### Added
- feat(matematica): classe 1ª visibile in matematica (`classes` nella config
  della pagina, docs/classe-prima.md). In 1ª il testo è in stampato maiuscolo,
  203 domande su 290 hanno una figura e il pulsante «Ascolta» legge domanda e
  risposte con una voce italiana locale.
- content(matematica): testi della pagina e FAQ/JSON-LD aggiornati da
  «dalla classe seconda alla quinta» a «dalla classe prima alla quinta»;
  `llms.txt` dice che la matematica copre anche la 1ª.

### Fixed
- fix(quiz): **a 360×740 la figura di 84 domande di 1ª su 203 finiva sotto il
  footer fisso.** La correzione della 4.18.1 era stata misurata su una copia
  con il footer più corto: il footer vero è alto 169px (tre righe di link,
  verificato anche in produzione), non i ~122px di una riga. Sotto i 760px di
  altezza la figura di 1ª si limita a 160px (213×160, il 4:3 della misura di
  lettura di `docs/figure-nel-quiz.md`) invece di restare a piena larghezza.
  Misurato sulle 203 domande: margine minimo 10,5px a 360×740, 19,8px a
  375×812, 32,5px a 390×844, 202,5px a 1280×800; niente scroll orizzontale.
  Solo misure, nessun colore, regola scoperta solo da `html[data-classe="1"]`:
  la 2ª-5ª e la modalità Okabe-Ito restano invariate.

### Notes
- Domande attive: 10.072 → 10.362 (le 290 di 1ª entrano nei conteggi
  pubblici ora che la classe è visibile).
- Da provare a mano, che l'automazione non copre: «Ascolta» su un iPhone e su
  un Android veri, VoiceOver.

## 4.18.1 - 2026-09-19

**Rifiniture alla matematica di 1ª (ancora nascosta) e a domande recenti.**
Nessuna modifica visibile in 2ª-5ª: la 1ª resta spenta finché
`js/matematica-page.js` non la accende.

### Fixed
- fix(quiz): in 1ª, a 360×740 la figura di alcune domande finiva sotto il
  footer fisso; ristretti margini e pallini di progresso sotto i 380px,
  figura sempre sopra il footer per tutte le 203 domande con figura,
  nessuna regressione a 375×812/390×844/1280×800 né sulle altre classi.
- fix(matematica): metà dei 25 problemi di 1ª (`c1-problemi`) seguiva lo
  stesso schema («ha N, ne trova M»); 12 riscritti con schemi diversi
  (confronto, parte mancante, due gruppi, condivisione, ordine temporale).
- fix(matematica): 3 domande di 1ª «Quale figura è il rettangolo?» erano
  ambigue quando fra le figure c'era anche un quadrato (che è anch'esso
  un rettangolo); riformulate come «due lati lunghi e due corti».
- fix(matematica): 4 domande fra moltiplicazioni e divisioni in colonna
  di 2ª, tutte clonate sullo stesso schema, riscritte in forme diverse
  (cifra delle decine, individua l'errore, quale operazione dà il
  risultato).

## 4.18.0 - 2026-09-19

**Matematica di 1ª pronta, ancora nascosta.** Il motore accetta la 1ª
(`cfg.classes`), che però non compare finché `js/matematica-page.js` non
la accende (docs/classe-prima.md, «Accendere la 1ª»). Pronte 290
domande di 1ª, 203 con una figura fatta dal generatore
`scripts/figure_classe_prima.py` e controllata dal verificatore
`scripts/verifica_figure_classe_prima.py`, riviste una per una.

### Added
- feat(quiz): classe 1ª nel motore, separata dalle altre (le sue domande
  escono solo in 1ª, anche nel bonus), invisibile senza configurazione.
- feat(quiz): pulsante «Ascolta» in tutte le materie: legge domanda e
  risposte con una voce italiana locale del dispositivo (Web Speech API,
  solo `localService`), nascosto se la voce non c'è.
- feat(quiz): in 1ª testo in maiuscolo e impaginazione compatta sotto i
  600px (figura sopra il footer a 375x812).
- feat(matematica): 290 domande di 1ª (12 argomenti), 143 figure c1.

### Fixed
- fix(quiz): nessuna domanda ripetuta nella stessa partita, anche nei
  pool piccoli: la partita è più corta invece di ripescare.
- fix(conteggi): `sync_question_counts.py` conta solo le classi mostrate
  dalla pagina della materia; le domande di 1ª non entrano nei numeri
  pubblici finché la 1ª è nascosta (10.072 domande).

## 4.17.1 - 2026-09-19

**Goniometri con i numeri lontani dal lato.** In tre figure pubblicate
(goniometro-50, goniometro-100, goniometro-40-sinistra) il lato mobile
toccava un'etichetta numerica. Creati i file goniometro-50-b.svg,
goniometro-100-b.svg e goniometro-40-sinistra-b.svg (i vecchi restano
pubblicati e nel repo) con solo i numeri in questione spostati lungo
l'arco; le 5 domande che li usano ora puntano ai nuovi file.

### Fixed
- fix(matematica): goniometri 50°, 100° e 40° con i numeri lontani dal
  lato, clearance minima 3 unità come da `docs/figure-nel-quiz.md`.

## 4.17.0 - 2026-09-19

**40 domande nuove di matematica con la figura.** Orologi, goniometri,
schieramenti, poligoni, rette e angoli si guardano disegnati invece di
leggerli descritti a parole. Domande totali attive: 10.032 -> 10.072.

### Added
- feat(matematica): F9, 40 domande con figura e 26 disegni nuovi in
  `assets/figure/`.
  - Classe 2: 9 domande sull'orologio (ore intere, mezze, quarti, "meno un
    quarto", lancette scambiate, quanto tempo passa) e 5 sugli schieramenti
    (righe e colonne, addizione ripetuta, lettura commutativa 4 x 3 / 3 x 4).
  - Classe 3: 7 sui poligoni (contare lati e vertici anche in poligoni
    irregolari o con un vertice rientrante, poligono o no: aperta, con un
    lato curvo, con i lati che si incrociano), 4 sulla posizione delle rette
    (parallele, perpendicolari, incidenti anche se non si toccano nel
    disegno), 5 sugli angoli (concavo e convesso con l'arco, confronto fra
    angoli con i lati di lunghezza diversa).
  - Classe 4: 10 sul goniometro (lato fermo a destra e a sinistra, scala
    interna ed esterna, letture fra un numero e l'altro, tipo di angolo,
    gradi che mancano all'angolo retto o piatto). L'argomento passa da 5 a
    15 domande.
- docs: `docs/figure-nel-quiz.md`, cosa si e' imparato in F9 (angoli del
  goniometro che non toccano i numeri, lettura dell'orologio, alt verificati).

## 4.16.0 - 2026-09-19

**115 domande nuove di matematica per gli argomenti meno coperti di seconda,
terza e quarta.** Tutti gli argomenti che erano sotto le 10 domande ora ne
hanno almeno 10. Domande totali attive: 9.917 -> 10.032.

### Added
- feat(matematica): F8, 115 domande per gli argomenti deboli.
  - Classe 2: numeri da 31 a 99, raggruppamento del secondo ordine,
    proprieta' commutativa (addizione e moltiplicazione), tavola pitagorica,
    moltiplicazioni e divisioni in colonna, prodotto cartesiano, schieramenti,
    punto/retta/piano, confronto tra segmenti.
  - Classe 3: proprieta' associativa, dissociativa, invariantiva e
    distributiva, prova del nove, angoli (rotazione, confronto, concavo e
    convesso), posizione delle rette nel piano, diagrammi di flusso.
  - Classe 4: crivello di Eratostene (da 2 a 12 domande), scomposizione con
    il diagramma ad albero, frazioni complementari e unitarie, unita' di
    misura.

### Fixed
- fix(matematica): revisione indipendente delle 115 domande, 26 corrette
  (numeri oltre il 100 in seconda, risposte suggerite dal testo, distrattori
  riconoscibili dalla lunghezza, stem che citavano numeri assenti dalle
  opzioni, prova del nove con il risultato gia' scritto nella domanda).

## 4.15.2 - 2026-09-18

**Le risposte non finiscono piu' sotto la barra dei link in fondo, sui telefoni.**

### Fixed
- fix(quiz): sotto i 600px il footer fisso (`.site-footer`) puo' andare su 3
  righe, fino a 169px di altezza, perche' i link non ci stanno su una riga
  sola. Lo spazio riservato in fondo alla pagina (`.wrapper`, 122px, pensato
  per 1 riga) non bastava piu' e l'ultima risposta del quiz restava
  parzialmente sotto la barra anche scorrendo fino in fondo. Il
  padding-bottom di `.wrapper` sotto i 600px ora riserva 190px piu'
  `env(safe-area-inset-bottom)`, coprendo il caso peggiore osservato.

## 4.15.1 - 2026-09-18

**La schermata di gioco non scorre piu' di lato sui telefoni.**

### Fixed
- fix(quiz): il cerchio decorativo in alto a destra della card della domanda
  sporgeva oltre il bordo dello schermo e rendeva la pagina di gioco larga 7px
  piu' del viewport (da 360 a 768px), cosi' si poteva trascinare in
  orizzontale. `overflow-x: clip` su `html` e `body` in
  `subject-quiz-theme.css` taglia la decorazione al bordo dello schermo senza
  cambiarne l'aspetto; `hidden` resta come fallback per i browser senza
  `clip`.

## 4.15.0 - 2026-09-18

**Le domande di matematica possono avere una figura**, per gli argomenti che
non si spiegano bene a sole parole: l'orologio con le lancette, il
goniometro, il confronto tra angoli, uno schieramento da contare, i tipi di
linea. 20 domande pilota usano la nuova figura.

### Added
- feat(quiz): figura facoltativa nelle domande — due campi facoltativi nel
  dataset (`figure`, l'id di un SVG in `assets/figure/`; `figureAlt`, il
  testo alternativo), un `<img>` con dimensioni fisse fra il testo della
  domanda e le risposte, nessuna riga di HTML in piu' per materia.
- feat(matematica): **20 domande pilota con figura** — orologio (classe 2,
  6 domande), goniometro (classe 4, 5), confronto tra angoli (classe 3, 3),
  schieramenti (classe 2, 3), tipi di linee (classe 2, 3).

### Notes
- Ogni figura ha un testo alternativo che descrive ciò che si vede, non la
  risposta: chi usa uno screen reader ha la stessa informazione di chi vede
  l'immagine.
- Il ripasso mostra la figura anche per le domande sbagliate salvate; il
  breakout, che pesca domande da tutte le materie come solo testo, salta
  quelle con figura.
- Domande totali attive: 9.917.

## 4.14.0 - 2026-09-18

**674 domande nuove di matematica, per chiudere gli argomenti del programma
che il banco non copriva ancora in nessuna classe fra la seconda e la
quinta.** Pipeline in cinque fasi (F0 mappa argomenti e copertura per
argomento, F1 pilota, F2-F5 le quattro classi), ognuna seguita da una
revisione indipendente sul suo stesso lotto, piu' una passata finale sui casi
dubbi lasciati aperti dalle quattro revisioni.

### Added
- feat(matematica): **252 domande di quarta** — F1 pilota (20, frazioni
  equivalenti, c4-frazioni-concetto) e F2 (232 su 20 argomenti): frazioni,
  multipli/divisori/numeri primi, migliaia, numeri decimali, equivalenze,
  angoli in gradi.
- feat(matematica): **132 domande di quinta** (F3, su 10 argomenti): milioni
  e miliardi, numeri relativi, potenze, connettivi logici, triangoli,
  quadrilateri, superfici, cerchio.
- feat(matematica): **134 domande di terza** (F4, su 15 argomenti): proprieta'
  delle operazioni, prova del nove, angoli, rette, poligoni, diagramma di
  flusso.
- feat(matematica): **156 domande di seconda** (F5, su 18 argomenti):
  proprieta' commutativa, centinaia, cambi, prodotto cartesiano,
  schieramenti, addizione in colonna, tavola pitagorica, linee, indagine
  statistica, orologio, punto/retta/segmenti.
- **`scripts/data/mappa-argomenti-matematica.json`** (F0): un argomento per
  riga con classe, area/sottoarea e la regex usata da
  `scripts/coverage_report.js` per contare quante domande attive lo coprono
  gia' — la mappa che ha guidato dove generare.
- **`docs/prompt-generazione-matematica.md`**: il prompt e i vincoli usati per
  generare le domande di ogni fase (formato, distrattori plausibili, numeri
  in scala, una spiegazione che dice il perche').

### Fixed
- fix(matematica): **246 correzioni** trovate dalle revisioni indipendenti,
  una per classe piu' una finale sui casi dubbi: F2 quarta 35, F3 quinta 62,
  F4 terza 26, F5 seconda 28, casi dubbi trasversali F2-F5 95. Oltre a queste,
  un fix di merito su 8/4 (nessuna opzione "Impropria": la risposta non deve
  dipendere da una convenzione) e una correzione alla regex
  `c4-frazioni-concetto`, che contava ogni frazione della domanda invece
  dell'argomento.

### Notes
- Domande totali attive: 9.897 (era 9.223 prima di questa pipeline).
- Generazione -> controlli automatici -> ingest -> revisione indipendente per
  ogni classe, come nelle campagne di revisione precedenti.

## Non rilasciato - 2026-09-12

### Security
- **La cartella `lascuolaamica.it-audit/` era pubblica su GitHub**, in due ref
  che nessuno guardava piu': il branch `fix/ripasso-crash-e-ci` e il tag
  `v4.13.17`. Era stata tolta da `main` con fc27148 e aggiunta a `.gitignore`,
  ma quei due ref la portavano ancora nel loro albero — 25 file, fra cui i tre
  `.xlsx` di Search Console (query, click, impression, posizioni) e un path
  assoluto del disco di chi lavora al sito in `findings/visual.md`. Branch e
  tag cancellati da remoto e in locale; il branch era gia' mergiato in `main`,
  nessun commit perso. I blob restano raggiungibili per SHA diretto finche'
  GitHub non fa garbage collection: i dati di traffico vanno considerati usciti.
  Nessuna credenziale era coinvolta (la chiave del service account sta fuori dal
  repo, in `~/.config/`).

### Added
- **Pagina "link in bio" su `/link`** (`link.html`, con `link.css`), unico link cliccabile
  dalla bio Instagram: cinque voci a piena larghezza verso esercizi, playlist
  tabelline, playlist canzoni, canale YouTube e mail. Non porta un sistema
  visivo suo: carica `tokens.css` e `fonts.css` come le altre pagine, usa le
  hue materia Wada Sanzo per i bottoni (quelle di `index.css` sono calibrate
  per i gradienti delle card e con testo bianco stanno sotto 4.5:1), il
  gradiente cielo della home e lo stesso indicatore di focus. Contrasti tutti
  >= 5.13:1, calcolati e annotati in fondo al file. Nessun asset nuovo:
  mascotte `cervellino-waving-03` e `og-home-1200x630.jpg` erano gia' in repo.
  Fuori dalla lista di precache del service worker: e' una pagina d'ingresso
  dai social, non serve offline. Sta nella root come tutte le altre pagine:
  `export_for_cloudflare.sh` pubblica solo `^[^/]+\.html$`, quindi da
  `link/index.html` la pagina non finiva nell'export e in produzione dava 404
  (trovato dopo il merge di #18, con la 4.13.22 gia' online). La route `/link`
  arriva dalle clean URL di Cloudflare, come `/storia` da `storia.html`.
  APP_VERSION 4.13.21 -> 4.13.24 per rinnovare la cache. La route e' in
  `PAGES` di `generate_sitemap.py` (monthly, 0.4: pagina d'ingresso, non
  contenuto didattico), quindi in sitemap.xml — 23 URL.
- **`check_no_secret_leak` in `prepublish-check.sh`**, cioe' il controllo che
  sarebbe servito a fermare la cosa qui sopra prima del push. Gira su
  `git ls-files` — non sul disco: cio' che non e' tracciato non finisce su
  GitHub e non riguarda nessuno — e cerca due famiglie di pattern: i path della
  macchina locale (`/Users/<nome>`, `/home/<nome>`, `C:\Users\<nome>`), che
  rivelano username e struttura del disco, e le forme note di chiavi e token
  (`AKIA`, `ghp_`/`gho_`/`ghu_`/`ghs_`/`ghr_`, `github_pat_`, `sk-ant-`,
  `AIza`, `xox[baprs]-`, blocchi PRIVATE KEY, JWT). Dopo `/Users/` serve un
  carattere alfanumerico, cosi' i commenti che nominano il pattern passano
  (`scripts/sync_github_wiki.sh` e' il caso reale). Il limite e' scritto nella
  funzione: una chiave senza prefisso riconoscibile passa lo stesso — alza il
  costo di una svista, non e' una garanzia.

### Notes
- Nessun bump: non cambia nessun file servito al browser.
- Il resto del controllo sul repo non ha trovato altro. In tutti i 521 commit
  di ogni ref: nessuna chiave, nessun `.env`, nessun `.pem`, nessun
  service-account json, mai. Nei file tracciati di oggi: nessun path locale,
  una sola email (`supporto@lascuolaamica.it`, pubblica per scelta). Restano
  nella storia pubblica di `main` l'hash SHA-256 del token del vecchio editor
  `admin/` (strumento rimosso con b2c736d, `/admin/*` risponde 404 in
  produzione: quel token va considerato bruciato) e quattro file del vault
  Obsidian committati per sbaglio nella 4.10.0, letti uno per uno, dentro non
  c'e' niente.

## 4.13.21 - 2026-09-11

**Sei rami in una release: il Bosco chiede i 30 minuti e scrive gli accenti
veri, e le pagine smettono di muoversi mentre caricano.** I fix sono stati
portati con `git cherry-pick -x` (i commit originali restano citati nei
messaggi); i commit di release dei singoli rami (b9fa742, d65a484) sono stati
scartati e riassunti qui.

### Fixed
- **Font di fallback piu' larghi dei webfont** (6074293). In `fonts.css`
  `size-adjust` fra 118% e 126% rendeva Arial ~15% piu' largo di
  Nunito/Fredoka: prima dello swap il testo andava a capo in punti diversi e
  all'arrivo dei `.woff2` la pagina saliva. Ora i pesi 700+ e Fredoka partono
  da Arial Bold, `size-adjust` e' tarato sul testo reale della home (93-102%),
  `ascent/descent-override` = metrica del webfont / `size-adjust`.
- **Pannello "Tempo di gioco" creato da `shared.js` dopo il primo paint**
  (c0573a9). `ensurePlayWindowPanelUi()` lo inseriva via JS in home e in
  /breakout (le 8 pagine materia lo avevano gia' statico). Ora e' nell'HTML
  con gli attributi che il JS cerca; in /breakout ci sono anche i 4 bottoni di
  `#classGrid`, che `renderClassGrid()` sostituisce 1:1.
- **"Info" e "Supporta il progetto" aggiunti al footer da `shared.js`**
  (aa74edd). Sul mobile il footer fisso andava a capo dopo il primo paint
  (117 -> 169px). Ora il markup e' statico nei 23 footer che caricano
  `shared.js` (`data-open-modal="modalInfoHub"`, `data-support-cta="1"`,
  versione gia' `hidden`); le regole di `.footer-support-cta` passano dal
  `<style>` iniettato a `utilities.css`; hash CSP del `<style>` iniettato
  rigenerato in `_headers`. Il limite che quel ramo segnalava (chi-siamo e
  inglese peggiori su mobile per i fallback ~17% sovradimensionati) era
  misurato senza 6074293: con i due fix insieme non si presenta, vedi le
  misure sotto.
- **Il Bosco scriveva «E’ un frutto», «papa’», «piu’», «c’e’»** (bd9ce0b,
  392bae2): proprio il gioco che allena l'accento sull'ultima vocale. Corretti
  indizi, `REGOLE.accento`, `messaggioErrore()`, testi del gufo e overlay in
  `js/bosco.js`; FAQ (JSON-LD e `<details>`), `description` dello schema e
  `og:description` in `bosco.html`. La FAQ JSON-LD «Cosa succede se il bambino
  sbaglia?» era rimasta alla versione precedente: ora coincide con la pagina.
- **Il Bosco non chiedeva i 30 minuti di gioco** (bef39cd), che la FAQ
  promette per ogni partita. Ora si apre in pausa sotto l'overlay «Entra nel
  bosco», che passa da `SA.playWindow.ensureActive()` con gli stessi testi di
  Spacca-Muri; alla scadenza la partita si chiude con l'avviso «Tempo di gioco
  terminato» e si torna al cancello, senza perdere premi (`recordBosco`
  registra ogni parola mentre si gioca). `scripts/check_bosco.js` verifica
  rifiuto, ingresso e scadenza. Il ramo partiva da 4.13.19: conflitto in
  `showPauseOverlay()` con il fix degli accenti, risolto tenendo il nuovo
  overlay del cancello con «c’è».
- **«Nessun timer» nel Bosco** contraddiceva il timer dei 30 minuti appena
  arrivato: ora «nessun cronometro» in meta description, `og:description`,
  `description` dello schema, elenco della pagina, FAQ (JSON-LD e
  `<details>`) e tag della card in home («Senza cronometro»).
- **SEO/GEO** (11d3695, f7bc485, 4c5c381, 2839e0a, 87dbfd1, 44e866a):
  /per-insegnanti e /per-genitori linkano materie, tabelline e giochi, e la
  home linka entrambe («Insegni o sei un genitore?»); `llms.txt` copre tutte
  le 22 URL della sitemap e `check_export.js` fallisce se ne manca una; ogni
  pagina materia cita le Indicazioni Nazionali con link a /ai-info, nella
  sezione descrittiva sotto il quiz (non sopra i pulsanti della classe).

### Misure
CLS di laboratorio, produzione (4.13.20) contro `export/` di questa release
servito in locale (HTTP/2, Brotli, `_headers` applicati). Playwright
Chromium, service worker bloccato, cache disattivata, via CDP rete Slow 4G
(562 ms, 180 KB/s) e CPU 4x; mediana di 3 prove, finestra di sessione.

| pagina | mobile 412x823 prod -> build | desktop 1350x940 prod -> build |
|---|---|---|
| home | 0.039 -> 0.0001 | 0.052 -> 0.0001 |
| breakout | 0 -> 0 | 0.053 -> 0.0006 |
| chi-siamo | 0.421 -> 0.0004 | 0.022 -> 0.006 |
| inglese | 0 -> 0 | 0.020 -> 0.001 |
| matematica | 0 -> 0 | 0.013 -> 0.010 |
| bosco | 0 -> 0.0004 | 0.008 -> 0.0003 |
| premi | 0.070 -> 0.010 | 0.007 -> 0.0006 |

"Mobile" e' con emulazione del telefono (DPR 2.625, touch). Ripetuto a
412x823 senza emulazione (finestra desktop stretta, DPR 1): home 0.117 -> 0.0001,
chi-siamo 0.439 -> 0.0004, inglese 0.204 -> 0.0001, matematica 0.136 ->
0.0004, bosco 0.107 -> 0.0007, premi 0.097 -> 0.010, breakout 0.022 ->
0.023. Su /breakout lo shift del footer (0.013) sparisce ma ne resta uno
allo swap dei webfont (~0.023 a t~1.8 s, quando arrivano Fredoka e Nunito
800/900: header e `.intro-note` salgono di qualche pixel): i fallback di
6074293 sono tarati sul testo della home. Da rivedere a parte; non peggiora
la produzione. Restano, gia' presenti in produzione, lo shift del pannello
di /matematica desktop (0.0096, `.play-window-panel-start` da 160 a 50px) e
quello di una `section` di /chi-siamo desktop (0.006).

## 4.13.20 - 2026-09-11

**La diagnosi della 4.13.19 per la home era incompleta: mancava la pillola
"Premi" iniettata da JavaScript.** Il fix precedente (geometria di
`.reward-link-pill` spostata da `rewards.css` a `index.css`) era reale e
resta valido, ma il CLS che PageSpeed continuava a misurare sulla home
(0.151-0.158 mobile, invariato dopo 4.13.19) veniva da un'altra causa.

### Fixed
- **`injectRewardsLink()` in `js/rewards.js` (riga ~546) crea il link "Premi"
  via JavaScript a `DOMContentLoaded`** e lo aggiunge a `.badge-row`
  (`index.html:228`), dopo il link FAQ. Su mobile il link va a capo su una
  seconda riga e `.badge-row` cresce da 56 a 122px dopo il primo paint,
  spingendo giu' il titolo e le card. Verificato con Chrome reale (412x823,
  ritardando una risorsa di 1s alla volta): ritardare `js/rewards.js` -> CLS
  0.143 (l'h1 si sposta da y=98 a y=164, +66px); ritardare il font Fredoka ->
  0.041; il font Nunito -> 0.040; `rewards.css` -> 0 (il fix della 4.13.19
  tiene). La pillola e' ora statica in `index.html` dentro `.badge-row`, con
  gli stessi attributi che creava il JS (`class="reward-link-pill"
  data-rewards-link="1" href="/premi"`); `injectRewardsLink()` la trova gia'
  presente (`document.querySelector('[data-rewards-link]')`) e non fa nulla
  sulla home. `js/rewards.js` non e' stato toccato.

## 4.13.19 - 2026-09-11

**La pillola "Premi" non spinge piu' la pagina in giu' mentre carica.**
L'audit SEO dell'11 settembre ha misurato CLS in laboratorio: home mobile
0.151, /premi fino a 0.643 mobile / 0.354 desktop.

### Fixed
- **`.reward-link-pill` arrivava dopo il primo paint.** La sua geometria
  (min-height 44px, inline-flex, padding) viveva in `rewards.css`, caricato
  da `js/lazy-css.js` dopo il render: sulla home la pillola cresceva da 22 a
  44px e spingeva tutto giu' di 34px; su `/premi` era l'intero layout della
  pagina a comparire in ritardo. Difetto latente dal lazy-load del 5 luglio
  (commit 8282bc8), non dalla minificazione del 10 settembre. Geometria
  spostata in `index.css` (gia' bloccante), `rewards.css` tiene solo
  l'aspetto; in `premi.html` il foglio torna un `<link rel="stylesheet">`
  normale invece di preload + lazy-css.js. Verificato con Chrome reale: CLS
  0 su home mobile, 0.004 su home desktop, 0 su `/premi`.

## 4.13.18 - 2026-09-10

**Il sito pubblica solo i suoi file, minificati e verificati.** Il bump serve
soprattutto ai visitatori di ritorno: il loro service worker aveva in cache
le copie non minificate sotto `lascuolaamica-v41317`, e senza versione nuova
avrebbe continuato a usarle.

### Fixed
- **Il sito serviva gli interni del repo.** Cloudflare Pages pubblicava la
  radice, non `export/`, anche se README e wiki dicevano il contrario: dal sito
  si raggiungevano `package.json`, `scripts/`, `prepublish-check.sh`,
  `reports/`, `CHANGELOG.md` e l'audit SEO. Nel pannello ora: build command
  `bash scripts/export_for_cloudflare.sh`, output `export`, `NODE_VERSION=22`.
  Verificato in produzione: 13 percorsi interni a 404, 22 pagine a 200, 24 file
  su 24 identici all'export costruito in locale.
- **`export_for_cloudflare.sh` avrebbe rotto il sito se fosse mai stato usato**:
  escludeva `_headers` e `_redirects` (via CSP, HSTS e cache) e copiava
  `node_modules` (201 MB). Riscritto a lista di inclusione su `git ls-files`,
  copia pura senza rigenerare niente in build, `tar` al posto di `rsync`.
- **`_headers`**: il commento sopra la CSP diceva che spegnendo Bot Fight Mode
  spariva lo script anti-bot di Cloudflare. Non e' vero: sul piano gratuito
  JavaScript Detections resta iniettato e non ha interruttore. Si lascia, la
  CSP lo blocca.

### Changed
- **JS e CSS minificati** con esbuild 0.24.2 fissato in devDependencies, al
  posto di `npx --yes esbuild` che scaricava l'ultima versione a ogni build.
  Misurato: da 150 a 110 KB in transito dopo Brotli (-27%). Il piano qualita'
  la dava per "gia' in produzione": non ci era mai arrivata.
- **Le 656 domande disattivate non vengono piu' spedite.** Civica in transito
  da 87 a 65 KB. Restano nel repo come archivio.
- **L'audit SEO esce dal repo pubblico** (`lascuolaamica.it-audit/`, 25 file
  con i dati di Search Console). Resta nella storia dei commit gia' pubblicati.

### Added
- `scripts/check_export.js`, ultimo passo di `npm run verify`: file
  obbligatori, 110 URL del service worker, 738 riferimenti nelle pagine,
  sitemap, sintassi dei 20 JS minificati, domande pubblicate uguali alle
  attive, nessun file interno. Provato reintroducendo cinque difetti.
- `scripts/check_files_materialized.js`, primo passo di `npm run verify`: si
  ferma se un file tracciato legge meno byte di quelli dichiarati, cioe' e' un
  segnaposto iCloud. E' il difetto per cui il 9 settembre `prepublish-check.sh`
  girava vuoto e usciva 0.

## 4.13.17 - 2026-09-10

**Nel Bosco delle Lettere ora c'e' qualcuno.** Punti 4, 5 e 6 del piano sui
"piccoli tocchi": un ospite, il gufo come personaggio, le micro-risposte.

### Added
- **Lo scoiattolo.** Dalla seconda parola compare sul bordo della radura e
  resta a guardare; a fine partita saltella. Nessuna tabella di soglie, nessun
  sistema di dialoghi, nessuna parola nuova nel banco: reagisce a
  `state.solved`. Il primo posto scelto era sul sottobosco scuro — veniva
  disegnato, 966 pixel cambiavano, ma marrone su marrone non lo vedeva nessuno.
- **Il gufo guarda e saluta.** Le pupille seguono il giocatore di due pixel (56
  pixel di differenza fra giocatore a sinistra e a destra) e batte le palpebre
  due volte di fila ogni otto secondi. Saluta a inizio partita: prima l'unica
  volta in cui apriva bocca era per dire che avevi sbagliato. Il saluto non
  nomina nessuna parola del banco, sarebbe un anticipo su quella che uscira'.
- **Polvere sotto i piedi.** Sull'acqua le pozze si increspavano gia', sulla
  terra il personaggio scivolava senza lasciare traccia. Due granelli per passo,
  spenti da `motionReduced()`.
- `check_bosco.js`: controllo sugli ospiti — quando compare lo scoiattolo, che
  non finisca sotto un cartello o dentro una pozza, e che il saluto del gufo non
  nomini parole del banco. Verificato reintroducendo entrambi i difetti.

### Non fatto, di proposito
Il piano diceva "il tabellone pulsa quando ti avvicini con quello giusto".
Sarebbe lo stesso difetto corretto in 4.13.16: la risposta rivelata senza
leggere la parola. Il tabellone pulsa con qualunque cartello in mano.

Meta' del punto 6 era gia' implementata — la piazzola vuota pulsa gia'
(`drawPad`), il tabellone si illumina gia' (`drawBoard`). Proposte cose che il
gioco faceva gia'.

### Note di ambiente
iCloud aveva sfrattato parte di `node_modules` (ESLint caricava file vuoti,
risolto con `npm ci`) e **`prepublish-check.sh` stesso**, che leggeva vuoto e
usciva 0 senza eseguire nulla: un "verify passed" che non valeva niente. Dopo
la rimaterializzazione lo script stampa di nuovo i suoi 195 controlli.

## 4.13.16 - 2026-09-09

Include 4.13.15, mai pubblicata: `js/bosco.js` e' in precache e il guard PWA
obbliga al bump a ogni modifica, quindi due bump per un solo rilascio.

**Il Bosco delle Lettere si gioca come la sua pagina dice che si gioca.**

### Fixed
- **`collect()` lasciava raccogliere solo il cartello giusto.** Tre conseguenze,
  tutte trovate giocando: camminare sui tre supporti rivelava la risposta senza
  leggere la parola; la consegna al tabellone non decideva niente; e meta' delle
  regole gia' scritte nella pagina — l'impronta a terra su cui rimettere giu' il
  cartello, il ripensamento, il pulsante "Al tabellone" — erano irraggiungibili,
  perche' in mano non poteva finire niente di sbagliato. Ora si raccoglie
  qualunque cartello e la nuova `consegna()` giudica: se e' sbagliato torna sulla
  sua piazzola, parla il gufo, il round non si chiude.
- **Parole che con un gruppo diverso restano parole vere** (CASSA/CASA,
  PALLA/PALA, NONNO/NONO, PAPA'/PAPA, e altre 12). Sono le coppie su cui
  l'ortografia si gioca e vanno tenute, ma rispondere "non e' questo" a chi ha
  scritto una parola verissima e' quello che fa perdere fiducia nel gioco.
  `PAROLE_VICINE` le elenca e il gufo le riconosce prima di correggere.
- **Il finale nominava tre parole fisse** ("SOLE, MELA e LUNA") mentre la partita
  le estrae a caso: quasi ogni bambino chiudeva sentendosi elencare parole mai
  viste. Ora elenca le parole della partita giocata.
- `dom.steps` era l'unica riga di `render()` a non difendersi dal dom mancante.

### Added
- **La radura fiorisce mentre si gioca.** Ogni parola completata accende cinque
  lucciole; i fiori spuntano alla seconda parola e si allargano alla terza; alla
  fine la radura e' illuminata. Derivato da `state.solved`, che esisteva gia':
  **nessuna chiave nuova in `localStorage`**, nessuna riga da aggiungere alla
  privacy policy. Misurato leggendo i pixel del canvas in pagina — 2.011 cambiati
  alla prima parola, 3.295 alla seconda, 5.305 alla terza; la prima stesura ne
  cambiava 320 e a occhio non si vedeva niente. Posizioni fisse e verificate:
  nessun fiore sotto un cartello o dentro una pozza. Con "riduci animazioni" le
  lucciole restano ferme invece di sparire.
- `check_bosco.js`: quattro controlli nuovi — ciclo raccogli/consegna, coerenza
  di `PAROLE_VICINE` col banco, testo del finale, distanze delle decorazioni.
  Tutti verificati reintroducendo il difetto.

### Docs
- **/bosco entra in README, wiki e `llms.txt`**: il gioco era in sitemap e
  service worker ma non in nessun documento, quindi chi arrivava dal repo o da un
  crawler LLM vedeva solo il gioco arcade.
- **Runbook di release allineato**: citava `prepublish-check.sh` da solo, il log
  aggiornamenti dentro `shared.js` e l'aggiornamento a mano dei conteggi. Ora
  elenca la catena vera di `npm run verify` e i guard rail di release, PWA e
  sicurezza.

## 4.13.14 - 2026-09-09

**Le quattro campagne di revisione sono a zero rimanenti.** Lotto 109 del
campionatore di default (4 domande) e lotto 6 delle famiglie (16): default,
inglese, famiglie e istanze dicono tutti `rimanenti: 0`.

### Fixed
- **7 problemi su 8 della famiglia "Un atleta ripete # scatti di # m"**
  avevano da 77 a 192 ripetizioni. Il prodotto era corretto e la lunghezza del
  singolo scatto plausibile, quindi ne' `check_math_explanations` ne'
  `check_plausibility` vedevano nulla: fuori scala era il numero di
  ripetizioni, che nessuna regola guardava. Riportate a 12-17, opzioni
  ricostruite mantenendo gli scarti dei distrattori e `answerIndex`.
- **"5 + 1 = 6. Bastano le dita di una mano!"**: su una mano ce ne sono cinque.
  Il conto era giusto, il difetto stava fra il risultato e il consiglio che lo
  accompagna. Unico caso nel corpus; "contiamoli sulle dita" senza "una" resta
  valido, le mani sono due.

### Added
- `check_plausibility.js`: ripetizioni di scatti fuori dall'intervallo 1-30.
- `lint_content.js`: aiuto di conteggio a una mano con risultato maggiore di 5.

Entrambe verificate reintroducendo il difetto.

## 4.13.13 - 2026-09-09

**Nessuna domanda del banco spiega piu' se stessa ripetendo la risposta.** Erano
2.056: 911 riscritte prima di 4.13.12 (civica, scienze, parte di geografia), le
altre 1.145 in questa release — geografia finita, storia 492, inglese 962.

### Fixed
- **Storia (492 spiegazioni).** Al posto di "La risposta corretta è X" il motivo
  storico: perche' chi vive di caccia e raccolta deve spostarsi, perche'
  l'agricoltura obbliga a fermarsi vicino al campo, da dove viene il nome
  cuneiforme, che cosa segnava il Rubicone, perche' il 476 chiude l'eta' antica.
- **Inglese (962 spiegazioni).** Scritte in italiano, come vuole la convenzione
  del banco: traduzione del termine e regola che lo governa (hair non
  numerabile, has/have got alla terza singolare, risposta breve che riprende
  l'ausiliare, can per la capacita').
- **Geografia**, chiusa nei primi lotti della serie.

### Added
- **`lint_content.js`: la formula e' ora un errore.** La regola precedente ne
  normalizzava il formato, cioe' la dava per ammessa. Ora "La risposta corretta
  è X" / "The correct answer is X" come intera spiegazione fallisce il lint. Le
  domande disattivate restano escluse: il sito non le mostra.
- **`lint_content.js`: caratteri invisibili nel testo** (soft hyphen,
  zero-width, BOM). Un soft hyphen mi era finito dentro "Dagli Etruschi"
  scrivendo un lotto: a schermo la parola sembra intera e nessun controllo lo
  vedeva, perche' non e' ne' una lettera estranea ne' un segno tipografico.
  Entrambe le regole verificate reintroducendo il difetto.
- Quattro parole in `PAROLE_LEGITTIME` di `check_grammar_rules.js` (`presso`,
  `spesse`, `mesos`, `publica`): falsi positivi del rilevatore statistico dei
  refusi su testo mio corretto. Su `contato`, vicino di "contatto", ho riscritto
  la frase invece di allargare la lista.

## 4.13.12 - 2026-09-09

**Con questa release il banco e' letto per intero, domanda per domanda.** Le
quattro campagne sono tutte chiuse:

| campagna  | lotti | unita'          |
|-----------|------:|-----------------|
| italiano  |   108 | 6.384 domande   |
| inglese   |    19 | 1.094 domande   |
| famiglie  |     5 | 300 scheletri   |
| istanze   |    40 | 2.389 domande   |

### Fixed
Dai lotti 17-40 delle istanze, difetti che nessuna soglia su un singolo numero
avrebbe intercettato:

- **5 automobili che percorrevano fino a 99 km con un litro.** Il difetto non
  sta in un numero ma nel rapporto fra due: 891 km e 9 litri sono valori
  normalissimi, e' la loro divisione a essere impossibile. Per questo la regola
  non poteva stare in `check_plausibility`, che confronta un numero con un
  intervallo: sta in `GRAMMATICA` con un `controllo` che fa la divisione.
- **4 vagoni ferroviari da 7, 17, 165 e 175 posti**; **9 campi da calcetto da
  8x4 metri**; **17 articoli di cartoleria** a 10-12 euro (righelli, quaderni,
  penne); **10 famiglie** che spendevano 12-98 euro al mese, diventate
  abbonamenti; **2 alberghi** con 8 e 10 persone in una camera; **2 atleti** a
  0,66 km/h.
- **6 problemi di seconda ambigui**: distinguevano bambine e bambini e poi
  chiedevano "Quanti bambini in tutto?". La stessa parola valeva prima 'i
  maschi' e subito dopo 'tutti quanti', proprio nell'anno in cui quella
  distinzione si impara: chi rispondeva 24 invece di 39 aveva letto bene.
- **3 accordi con il numerale 1**: "arrivano altri 1", "ne ho lette 1". La
  regola scritta per il primo caso e' stata allargata ai participi invece di
  scriverne una seconda.

### Changed
- **911 spiegazioni riscritte a mano**, fra le 1.753 che si limitavano a
  ripetere la risposta. **Educazione civica e scienze non ne hanno piu'
  nessuna.** Restano 842 fra geografia (157) e storia (685). Dove la risposta
  era un'etichetta ho messo il meccanismo: la clorofilla verde perche' riflette
  quel colore, l'argilla che trattiene l'acqua per la dimensione dei granelli,
  il tetto spiovente che scarica il peso della neve.

### Notes
- Regole: `GRAMMATICA` da 87 a 90, `check_plausibility` da 23 a 27. Tutte
  verificate reintroducendo il difetto e poi rimettendo a posto.
- Tre volte i controlli hanno fermato me: una regola inserita nel punto
  sbagliato del file (`SyntaxError` immediato), un `una unita'` senza elisione
  in una spiegazione nuova, e un `altri 1.` che la mia stessa regex non
  prendeva perche' escludevo il punto finale.
- Il rilevatore di refusi ha segnalato `latitudini` come possibile
  `altitudini`. La parola e' corretta: era diventata sospetta solo perche' le
  mie spiegazioni avevano reso frequente `altitudini`, che le sta a un
  carattere. Scrivendo avevo spostato io la soglia del controllo.
- Voce del changelog del sito ancora a sette righe: le due sull'inglese sono
  state unite per fare posto a quella sulle spiegazioni.

## 4.13.11 - 2026-09-09

Rilascio della campagna sulle istanze: 16 lotti, 960 domande lette su 2.388.
Il modo `--famiglie` stampava due istanze per famiglia — bastano a giudicare la
forma, identica dentro la famiglia, non i numeri, che cambiano da un'istanza
all'altra. Il modo `--istanze` legge quelle rimaste.

### Fixed
- **La posizione della risposta non era casuale, ed e' il difetto peggiore
  trovato in tutta la revisione.** In geografia la risposta era la prima opzione
  nel **79%** delle domande: chi toccava sempre il primo pulsante passava la
  materia senza saperne niente. In italiano il 46% in seconda, il 4% in quarta.
  Sul banco intero 33,6 / 30,1 / 23,2 / 13,1% contro il 25% atteso, e fra le
  domande numeriche la risposta era il numero piu' grande nel 48% dei casi.
  Rimescolate le opzioni di tutte le 9.223 domande servite; ora ogni materia e'
  al 25,0% esatto. Nuovo `scripts/check_answer_balance.js` in `npm run verify`.

- **Domande senza nessuna risposta esatta fra le quattro.** 15 percentuali che
  non davano un intero (`30% di 295 = 88` quando fa 88,5) e 5 trapezi la cui
  area finiva con `,5` e la cui spiegazione ammetteva l'arrotondamento.

- **Domande risolvibili senza sapere la materia.** 52 di geografia con la
  risposta gia' scritta nella consegna ("Se la palla e' sopra la sedia, quale
  espressione descrive la posizione?"), riscritte sul modello delle 49 buone
  della stessa area; 46 sequenze con distrattori gia' visibili fra i termini,
  otto delle quali con tre su tre.

- **Dati fuori scala**: 9 campi da calcetto da 8x4 metri, 8 campi che rendevano
  13-90 kg di grano per ettaro, 20 problemi con la frutta a 9-13 euro al kg, 5
  scuole con classi da 5 alunni, atleti a 0,66 km/h, figurine e biscotti venduti
  a 24 euro l'uno, prezzi di libri e zaini da 190-210 euro.

- **Spiegazioni che non spiegavano**: 41 che non dicevano mai il risultato, 10
  che dicevano solo "identifichiamo i dati e l'operazione giusta", 2 che
  scomponevano un numero in se stesso piu' zero.

### Changed
- **309 spiegazioni riscritte a mano**, fra le 1.753 che si limitavano a
  ripetere la risposta (il 19% del banco). Educazione civica e' la prima materia
  a non averne piu' nessuna. Restano 1.444: scienze 94, geografia 665, storia
  685, e continuano a blocchi nei lotti successivi.

### Notes
- Regole: GRAMMATICA da 83 a 87, `check_plausibility` da 17 a 23, piu' i
  controlli programmatici sulle opzioni e il nuovo controllo sull'equilibrio
  delle risposte. Tutte verificate reintroducendo il difetto.
- Due errori miei, trovati e corretti: due regole finite in doppio in
  `lint_content.js` dopo uno script fallito a meta', e una regola inserita
  dentro `checkQuestion` invece che nell'array (`SyntaxError` al primo lint).

## Non rilasciato - 2026-09-09

### Notes
- **In produzione la pagina Supporta mostra `[email protected]` al posto di `supporto@lascuolaamica.it`, in quattro punti** — nel testo "Per segnalazioni e riscontri scrivi a ...", nel bottone "Scrivi a ..." e nei due `<span>` corrispondenti. Nessuno puo' scrivere.

  Causa: **Email Address Obfuscation** di Cloudflare riscrive l'indirizzo in `<a href="/cdn-cgi/l/email-protection#..." data-cfemail="...">` e lo rimette a posto lato client con `/cdn-cgi/scripts/.../email-decode.min.js`. Quello script fa `innerHTML`, e la nostra CSP ha `require-trusted-types-for 'script'`: la scrittura viene bloccata e il segnaposto resta. In console: `Failed to set the 'innerHTML' property on 'Element': This document requires 'TrustedHTML' assignment. at email-decode.min.js:1:1236`.

  Non e' un difetto del repo — `supporta.html` contiene l'indirizzo giusto in tutti e due i punti. Si risolve spegnendo Email Address Obfuscation dal pannello Cloudflare (Security -> Client side abuse). Nessuna modifica al codice.

- **Sul JSD non c'e' piu' niente da fare.** La lista "Bot traffic" del loro pannello non ha nessuna voce "JS detections" — conferma che il piano non la espone separatamente — e Bot Fight Mode e' spento. L'iniezione continua, quindi arriva dal livello di sicurezza automatico, che il pannello segna come "Always active". La CSP lo blocca, il sito funziona, ed e' il comportamento coerente con quel che promettiamo ai genitori: smettere di inseguirlo.

- **Gli errori CSP in console non sono analytics di Cloudflare: sono bot detection, e non c'e' niente da sistemare in questo repo.** Avevo scritto che il beacon bloccato erano le Web Analytics. Sbagliato: lo script iniettato carica `/cdn-cgi/challenge-platform/scripts/jsd/main.js`, cioe' le JS Detections di **Bot Fight Mode**, che profilano il browser per classificare i bot. Di Web Analytics non c'e' traccia — nessun `cloudflareinsights`, nessun `beacon.min.js`, ne' nelle pagine servite ne' nel repo.

- **L'hash in `_headers` non e' una via percorribile.** Lo script iniettato contiene il ray id della richiesta (`r:'a384b1076dc15273'`), quindi il suo sha256 cambia a ogni caricamento — verificato su tre richieste consecutive, tre hash diversi. Nessun valore statico puo' corrispondere.

- **E non sarebbe comunque il caso di farlo passare.** La Cookie Policy dice "non installa cookie di terze parti" e la pagina Privacy "non usiamo strumenti di analisi, tracciamento o pubblicita'". Uno script che fa fingerprinting del browser contraddice tutte e due. La CSP che lo blocca sta facendo esattamente il suo lavoro.

- Scritto tutto questo come commento in testa a `_headers`, dove finirebbe chi provasse ad aggiungere l'hash. Nessun bump: non cambia nessun file servito al browser.

## 4.13.10 - 2026-09-09

### Fixed
- **Il contatore nel footer scriveva "9223 domande disponibili"** mentre la riga in home, a pochi centimetri, dice "9.200+ domande". `Intl.NumberFormat('it-IT')` usa `useGrouping: "auto"`, che sui numeri di quattro cifre omette il separatore delle migliaia: finche' il totale e' stato di cinque cifre non si vedeva, poi la 4.13.7 lo ha portato a 9.223. Passato a `useGrouping: true` (`shared.js:1249`).

### Notes
- Segnalato dal loro stesso `reports/ux-audit-2026.md` come "bassissima priorita'", quando pero' il numero era ancora 9.879 e il difetto era invisibile.
- Nessuna voce nuova nel changelog del sito: e' un dettaglio tipografico, non un aggiornamento da raccontare a un genitore. L'etichetta di oggi si allarga a `Release 4.13.1 - 4.13.10`.

## 4.13.9 - 2026-09-09

### Changed
- **Il changelog del sito dice ora perche' il numero di domande e' sceso.** La 4.13.7 ha portato la home da "9.800+ domande" a "9.200+" senza una riga che lo spiegasse: chi lo avesse notato avrebbe visto solo un sito che si rimpicciolisce. Ora la voce di oggi dice che il conteggio riguarda le domande che escono davvero in una partita, e che le 656 di differenza sono i doppioni disattivati in questi giorni.
- La riga di coda sul riordino dell'elenco copre anche la riscrittura delle voci di aprile (4.13.7 e 4.13.8).

### Notes
- Nessuna modifica al codice o alle domande: la 4.13.8 era gia' in produzione. Questo bump serve solo a distribuire `json/changelog.json`, che e' in precache.
- Ancora il 9 settembre: etichetta a `Release 4.13.1 - 4.13.9`, sei righe, sotto il limite di sette.

## 4.13.8 - 2026-09-09

### Fixed
Riletta la riscrittura della 4.13.7 contro il testo originale, riga per riga. Cinque cose sbagliate, tutte introdotte da me nel riscrivere, piu' un recupero:

- **`29 aprile` annunciava gli indirizzi senza `.html` come novita' del giorno.** Erano arrivati il **13 aprile**, e quella voce lo dice gia'. La riga originale parlava della continuita' offline *di* quegli indirizzi, non della loro introduzione: due annunci della stessa cosa a sedici giorni di distanza.
- **`23 aprile` diceva domande "controllate una a una prima di pubblicarle".** L'originale parlava di pacchetti *validati* e di una verifica automatica post-merge: una promessa di lettura a mano che nessuno aveva fatto quel giorno.
- **`18 aprile` aveva perso "WCAG 2.1 AA".** Lo standard e' un'informazione verificabile — la pagina Accessibilita' lo cita — non gergo da togliere.
- **`9 aprile` elencava i quattro ambiti di civica per nome.** I nomi li avevo presi da `json/civica.json` di oggi: non ho modo di sapere come si chiamassero ad aprile. Tolti. Recuperate invece le "dieci domande a partita" e la riga sui lavori tecnici, che avevo lasciato cadere.
- **`7 aprile` aveva perso "nelle materie principali"** sulla domanda bonus, facendola sembrare attiva ovunque.

- **Recuperate le versioni cancellate.** Sette voci le portavano dentro il testo ("Versione portale aggiornata alla 4.5.2"), e togliendo quella formula le avevo perse. Ora stanno nell'etichetta come per tutti i giorni piu' recenti: `1 maggio 2026 · Release 4.5.5`, e cosi' 29 e 28 aprile, 23, 18, 13 e 12. `scripts/check_update_log.js` guarda solo la prima voce, quindi non cambia nulla per lui.

### Notes
- Verificate anche le altre 10 riscritture: quello che ho tolto e' solo interno (chiavi di storage, misure degli screenshot, `meta mobile-web-app-capable`, rinumerazione degli id). Nessun altro fatto visibile all'utente e' andato perso.

## 4.13.7 - 2026-09-09

### Changed
- **Ogni conteggio pubblico di domande conta ora solo quelle attive: 9.223, non 9.879.** Le 656 con `active: false` non vengono mai servite — il loader le scarta (`questions-loader.js:208`) e cosi' fa Spacca-Muri (`js/breakout.js:294`) — ma il sito continuava ad annunciarle. Sono 640 di civica (la deduplicazione della 4.13.0), 13 di scienze e 3 di inglese.

  Allineati: contatore nel footer (via `json/index.json`), `numberOfQuestions` nei JSON-LD delle 8 pagine materia — che erano fermi ai numeri di aprile, `scienze` diceva 843 contro 1.011 reali e `inglese` 454 contro 1.091 — la riga dei punti forti in home, le FAQ, l'elenco per materia in `per-insegnanti.html`, `llms.txt`, `README.md`, `CONTRIBUTING.md` e le due pagine wiki.

- **Nuovo `scripts/sync_question_counts.py`, unica fonte di quei numeri.** Senza argomenti riscrive, con `--check` verifica. Aggiunto a `npm run freshness` (prima del resto) e a `npm run verify` (`check:counts`, prima di prepublish). I conteggi erano gia' andati fuori sincrono tre volte — 4.12.6, 4.12.64 e adesso — sempre perche' vivevano scritti a mano in una dozzina di posti diversi.

- **Riscritte le 15 voci di aprile e 1 maggio del changelog del sito**, che parlavano da sviluppatore mentre le 26 piu' recenti parlano ai genitori: `planner stocastico area+difficolta'`, `cooldown e softmax sui candidati`, `canonical, URL Open Graph e JSON-LD sulle rotte senza estensione .html`, `audit WCAG 2.1 AA (tag wcag2a/wcag2aa)`, `Versione portale aggiornata alla 4.5.5`. Chi scorreva l'elenco arrivava a meta' e smetteva di capire.

  Riscritte per contenuto, non accorciate a caso: i fatti restano tutti, verificati prima di riformularli dove erano verificabili (i moltiplicatori bonus 5/10/25 in `subject-quiz-core.js:180`, i quattro ambiti di civica in `json/civica.json`). Sparita anche la formula "Versione portale aggiornata alla X", che non corrisponde a niente di visibile nell'interfaccia.

### Notes
- Nessuna domanda e' stata toccata: cambia solo il numero dichiarato. Le 656 disattivate restano nei file, dove servono a non riproporre lo stesso quesito travestito.

## 4.13.6 - 2026-09-09

### Fixed
Rilette tutte e 42 le voci del changelog del sito, non solo quella di oggi. Tre errori oggettivi:

- **`1 maggio 2026` diceva la stessa cosa due volte**: apriva con "Rilasciata la versione 4.5.5 con allineamento completo della numerazione" e chiudeva con "Versione portale aggiornata alla 4.5.5". Tolta la riga di coda.
- **`30 giugno 2026` dichiarava "9.900 domande totali"**, mentre tre voci piu' in alto il `3 luglio 2026` dice che il conteggio reale e' 9.879 e che quelli mostrati prima erano "numeri superati". Chi leggeva l'elenco dall'alto trovava la smentita prima dell'affermazione. Ora dice "ha superato le 9.800", che e' vero e non contraddice.
- **Apostrofi e virgolette tipografiche (`’ “ ”`) in 7 voci fra aprile e maggio**, dove le altre 35 usano l'apostrofo dritto e le virgolette basse. Uniformate.

### Notes
- Bump perche' `json/changelog.json` e' in precache. Ancora il 9 settembre: etichetta a `Release 4.13.1 - 4.13.6`.
- Due cose viste durante la rilettura che **non** ho toccato, perche' sono decisioni editoriali o di prodotto, non errori: il registro delle 17 voci di aprile (scritte in gergo tecnico, mentre le 25 piu' recenti parlano ai genitori) e il conteggio pubblico delle domande, che oggi mostra 9.879 mentre quelle davvero servite sono 9.223.

## 4.13.5 - 2026-09-09

### Fixed
- **Il changelog del sito chiamava il gioco «Il bosco delle parole»**, ma ovunque altro — carta in home, `<title>`, sitemap, dati strutturati — si chiama **«Il Bosco delle Lettere»** (25 occorrenze contro 1). Chi leggeva la voce dell'8 settembre cercava in home un gioco con un nome che non esiste.
- **La riga sulla revisione delle famiglie, aggiunta nella 4.13.4, era finita in seconda posizione** e spezzava in due il blocco dell'inglese: inglese, famiglie, inglese, inglese. Spostata dopo le tre righe sull'inglese, prima della riga di coda sul riordino dell'elenco.

### Notes
- Trovati rileggendo il changelog nella finestra Info sul sito in produzione, non nel file: il primo si vede solo confrontando il nome col resto delle pagine, il secondo solo leggendo le cinque righe di fila.
- Bump perche' `json/changelog.json` e' in precache. Ancora il 9 settembre, quindi l'etichetta si allarga a `Release 4.13.1 - 4.13.5` senza aprire una voce nuova.

## 4.13.4 - 2026-09-09

### Changed
- **Chiusa la revisione delle 2.649 domande escluse dai campionamenti precedenti**, quelle che ripetevano lo scheletro di un'altra domanda e che il campionatore saltava per non far rileggere cinque volte lo stesso testo. Raggruppate in 299 famiglie e lette in 5 lotti da 60. Difetti corretti, per lotto:
  - **lotto 1** — 38 domande: indici progressivi lasciati nella consegna (`osservazione n.27`), dimensioni invertite (`larga 24 m e lunga 16 m`), 8 sequenze geometriche la cui risposta era un termine oltre il giusto, con i distrattori costruiti attorno al valore sbagliato: nessuna delle quattro opzioni era corretta.
  - **lotto 2** — 18 domande: grandezze fuori scala che le 8 regole di plausibilita' esistenti non guardavano, perche' coprivano solo velocita' e capienze (un allenatore con 912 atleti, una scuola con 197 classi, una ricetta con 8 millilitri di latte per tre persone).
  - **lotto 3** — classi da 30+ alunni e treni da 165 vagoni.
  - **lotto 4** — 7 triangoli che non possono esistere (disuguaglianza triangolare, base isoscele >= 2x il lato): l'aritmetica tornava, la figura no. Piu' 16 ricette con 5-12 grammi di farina, zucchero o burro per quattro persone.
  - **lotto 5** — 19 domande: etichette `maggiore`/`minore` scambiate nella spiegazione del rombo, `Un bicicletta ... il bicicletta scontato`, 8 distrattori che erano lo sconto troncato dei decimali (`27` accanto alla risposta `82,50`), 3 problemi con i pesciolini nel cortile o sul prato, 6 prezzi fuori scala (un libro da 190 euro, uno zaino da 210).

- **Controlli aggiunti in questa campagna, tutti verificati reintroducendo il difetto** e poi rimettendo a posto: le regex di `GRAMMATICA` passano da 65 a 82; `scripts/check_plausibility.js` da 8 regole a 16, e da sole velocita'/capienze a conteggi, quantita' delle ricette e prezzi; in `checkQuestion` i controlli programmatici che devono guardare le opzioni (sequenze, disuguaglianza triangolare, distrattore troncato), dove le regex di `GRAMMATICA` non arrivano perche' vedono solo consegna e spiegazione.

- `scripts/sample_review_batch.py`: modo `--famiglie` (campiona scheletri invece di singole domande, registro suo in `reports/revisione-famiglie.json`) e filtro che salta le domande con `active: false` — rileggerle sarebbe lavoro sprecato, ai bambini non arrivano.

- `scripts/audit_questions_json.js`: il controllo sui doppioni salta le domande disattivate. Una domanda che non viene mai servita non puo' essere un doppione per chi gioca.

### Notes
- Con questo lotto il banco e' letto per intero: 6.382 domande italiane (107 lotti), 1.094 inglesi (19 lotti), 2.649 in famiglia (5 lotti). Doppioni residui: 12 firme, 1 sola nella stessa classe.
- Essendo ancora il 9 settembre, l'etichetta del changelog del sito si allarga a `Release 4.13.1 - 4.13.4` con una riga in piu', invece di aprire una voce nuova.

## 4.13.3 - 2026-09-09

### Changed
- **Accorciate le due voci del changelog del sito che erano rimaste lunghe**, e che nella 4.13.2 avevo lasciato stare perche' una voce al giorno la rispettavano gia': `27 aprile 2026` da 11 righe a 5, `10 aprile 2026` da 8 a 4. Stesso criterio usato per i quindici giorni uniti nella 4.13.2 — raggruppare per tema, non tagliare: la mascotte Gufo Cervellino sta ora nella stessa riga dell'interruttore "Meno animazioni" e delle animazioni decorative ridotte, perche' erano lo stesso lavoro; le tre pagine nuove del 27 aprile stanno con la sitemap e le anteprime social che le riguardano; la selezione per classe del 10 aprile tiene insieme progressione, anti-ripetizione, classifica e allineamento delle pagine dedicate.
- Nessuna voce del changelog supera piu' le 7 righe. Le due etichette restano senza numero di release: quei giorni sono anteriori all'uso delle etichette versionate, e non ho inventato numeri.

### Notes
- Bump per lo stesso motivo della 4.13.2: `json/changelog.json` e' in precache. Essendo ancora il 9 settembre, l'etichetta di oggi si allarga a `Release 4.13.1 – 4.13.3` invece di aprire una voce nuova, e la riga che descrive il riordino e' quella gia' scritta nella 4.13.2 — copre anche questo giro.

## 4.13.2 - 2026-09-09

### Changed
- **`json/changelog.json` consolidato a una voce per giorno: da 98 voci a 42, una per ciascuno dei 42 giorni.** L'elenco mostrato nella finestra Info aveva fino a 16 voci per lo stesso giorno (6 settembre), ognuna con una o due righe: chi lo apriva vedeva sedici blocchi identici nell'intestazione e doveva ricostruirsi da solo cosa fosse successo quel giorno.

  I quindici giorni con piu' di una release sono stati riscritti a mano, non concatenati: le 22 righe del 6 settembre diventano 7, le 23 del 24 maggio diventano 6, le 13 del 25 maggio diventano 5. Niente e' stato buttato — le correzioni imparentate sono unite in una riga sola ("«Cancella dati locali» ora funziona davvero" tiene insieme il bug della conferma nascosta e i dati di Spacca-Muri che restavano sul dispositivo), e i lavori interni di un'intera giornata stanno in una riga di coda.

  L'etichetta di un giorno con piu' release ora porta l'intervallo (`6 settembre 2026 · Release 4.12.38 – 4.12.62`). `scripts/check_update_log.js` legge la versione massima dell'etichetta, quindi continua a funzionare.

### Notes
- Bump necessario, non cosmetico: `json/changelog.json` e' un asset in precache, e senza cambio di versione chi ha gia' l'app installata avrebbe continuato a vedere l'elenco vecchio.
- Il bump e' dello stesso giorno del 4.13.1, quindi non apre una voce nuova: l'etichetta di oggi diventa `Release 4.13.1 – 4.13.2`, coerente con la regola di una voce al giorno.
- **Non toccati** i giorni che avevano gia' una voce sola, anche quando lunghi (27 aprile ha 11 righe, 10 aprile ne ha 8): erano gia' conformi alla regola, e riscriverli sarebbe stato rimaneggiare contenuto che nessuno ha segnalato.

## 4.13.1 - 2026-09-09

### Fixed
- fix(contenuti): **revisione del banco di inglese, 19 lotti, 1.094 domande su 1.094.** L'inglese era l'unica materia mai passata: il campionatore lo escludeva dall'inizio, e le regex di `lint_content.js`, scritte per l'italiano, su quelle domande non guardavano quasi niente. Qui non e' stato scartato niente per scheletro ricorrente — senza controlli a copertura, una consegna ripetuta non e' coperta da nessuno e va letta come le altre.

  Le cose piu' gravi trovate:
  - `eng-5-frasi_semplici-9146` (`She studies every day ___ she wants to pass the exam`) **non aveva nessuna risposta giusta**: ci voleva `because`, che fra le opzioni non c'era, e con `so` il rapporto di causa si rovesciava. La spiegazione se ne accorgeva a meta', traducendo `so` con "perche'";
  - `eng-5-vari-9219` dava per buono `brushes / —`, da cui usciva `She brushes always her teeth`, sbagliata e contraddetta dalla spiegazione stessa;
  - `eng-3-lessico_base-9045` descriveva una gonna (`cover both legs together, like a tube`) e dava per buoni i pantaloni;
  - `Who are in the garden?` e `I use a ___ to cut paper` con risposta `scissors`: errori di inglese dentro domande che l'inglese lo insegnano;
  - 33 domande avevano una consegna al posto della spiegazione, e in 12 di queste la consegna nella domanda non c'era affatto: il campo domanda conteneva la sola frase da tradurre.

  Chiuse inoltre le famiglie meccaniche: 28 consegne imperative chiuse dal punto interrogativo, 38 frasi da completare senza apici, 35 citazioni fra virgolette doppie invece che apici singoli, 30 spazi da riempire a due underscore invece di tre. L'uniformazione degli apici ha fatto emergere **tre doppioni esatti** che le differenze di punteggiatura tenevano nascosti.

- fix(contenuti): **risposte che si trovavano senza sapere l'inglese.** `I have got two ___` aveva la risposta come unica opzione al plurale; `a bowl of ___` come unica senza articolo; `A bird has got two ___` aveva `legs only`, una toppa messa perche' anche le zampe sono due.

### Added
- lint(contenuti): **24 controlli nuovi, i primi scritti per l'inglese** — consegna imperativa chiusa dal `?`, spiegazione che e' una consegna, articolo `a` davanti a vocale, opzione in italiano fra opzioni inglesi, pronome `I` minuscolo, `who` con il verbo al plurale, comparativo con piu' di due opzioni, rimando a un testo che non c'e', nota di redazione fra parentesi, e altri. Ognuno verificato reintroducendo il difetto nel corpus.

### Changed
- 3 domande disattivate perche' doppioni esatti di altre nella stessa classe (`eng-2-animali-001`, `eng-3-giorni-9027`, `eng-5-uso_guidato-9247`). Inglese passa da 1.094 a 1.091 domande attive.
- Fra le domande attive di tutto il corpus restano 12 firme duplicate e **una sola coppia nella stessa classe e materia**, in scienze: era da 13/2 dall'inizio della revisione.

### Notes
- Una regressione introdotta da me e trovata sette lotti dopo: nel lotto 3 avevo riscritto le undici spiegazioni del verbo `to be` generandole da una lista di soggetti in minuscolo, e il pronome inglese `I`, che la maiuscola la vuole sempre, era rimasto `'i'`. Corretto nel lotto 12, con la regola che d'ora in poi lo prende.
- **Restano fuori da ogni revisione** 2.649 domande di matematica e problemi la cui consegna si ripete identica a meno di nomi e numeri (gli esercizi a ripetizione tipo `Quanto fa 7 x 8?`). Il campionatore le esclude per non far rileggere cento volte la stessa frase.

## 4.13.0 - 2026-09-08

### Fixed
- fix(contenuti): **revisione linguistica dell'intero banco campionabile — 107 lotti, 6.382 domande lette una per una.** Il bacino del campionatore (domande non inglesi, attive, con la consegna non ripetuta a meno di nomi e numeri) e' esaurito: 5.496 su 5.496. Le famiglie di difetti chiuse in questa tornata, ognuna enumerata su tutto il corpus prima di correggerla, comprendono: accordi di genere e numero (`Quante lamponi`, `Le mette` riferito a `biscotti`, `entrambi` con due soggetti femminili, `viene mangiato 3/4`), elisioni mancanti (`una aula`, `una informazione`), reggenze sbagliate (`il mare in cui si affaccia`), preposizioni non ripetute nel coordinato (`sulle Alpi e gli Appennini`), frasi sospese chiuse dal punto interrogativo o da un verbo nudo, spiegazioni in due passi con un passo che non calcola niente (su entrambi i lati, primo e secondo), spiegazioni che non nominano la risposta o che ammettono che nessuna opzione e' giusta, opzioni ambigue (`aglio` accanto ad `agli` per il gruppo `gli`), distrattori di un'altra categoria (`mattina` fra le stagioni), errori di merito (la probabilita' di `testa o croce` e' 1, `per mia sorella` non e' complemento di termine, `solo il quadrato ha 4 lati`, `Da bambina` e' tempo determinato) e terminologia incoerente (tre nomi diversi per il complemento di tempo continuato).
- fix(contenuti): **civica, 640 domande disattivate.** 800 domande su 1.121 stavano in 160 gruppi da 5 con le stesse quattro opzioni, la stessa risposta e solo la consegna riscritta. Tenuta una domanda per gruppo con un criterio deterministico: dove esiste, la consegna diretta `Se ..., qual è il comportamento corretto?`; altrove la piu' breve. Civica passa da 1.121 a 481 domande attive, con un minimo di 22 per incrocio classe x area contro le 10 che servono per una sessione.

### Added
- feat(bosco): **`/bosco`, gioco di ortografia in vanilla dentro il sito**, con banco da 129 parole, caccia al suono, memoria dei gruppi deboli, recupero spaziato e sei premi nella bacheca condivisa.
- lint(contenuti): **il linter passa da 42 a 77 regole di GRAMMATICA** piu' una trentina di controlli programmatici sulle opzioni, che le regex non vedono. Ogni regola e' stata verificata reintroducendo il difetto nel corpus e confermando che scatta — disciplina che in questa tornata ha smascherato piu' di una regola inerte.

### Changed
- `scripts/sample_review_batch.py` salta le domande con `active: false`: dopo la potatura di civica, rileggerle sarebbe lavoro sprecato.
- `scripts/audit_questions_json.js` non pretende piu' il genere femminile per `lamponi`.

### Notes
- **Restano fuori dal campionamento** 2.649 domande non inglesi la cui consegna si ripete identica a meno di nomi e numeri (matematica 1.673, problemi 834, poche decine altrove: sono gli esercizi a ripetizione tipo `Quanto fa 7 x 8?`), piu' le 1.094 di inglese, escluse dal campionatore fin dall'inizio.
- **Segnalate e non corrette**, perche' sono riscritture e non correzioni: ~195 domande in cui tutti e tre i distrattori iniziano con `Solo`, ~44 in cui la risposta e' molto piu' lunga dei distrattori.
- Il changelog del sito (`json/changelog.json`) porta **una sola voce** per tutta la revisione, non 107.

## 4.12.80 - 2026-09-07

### Fixed
- fix(contenuti): **6 domande restavano a metà chiuse dal punto interrogativo** (`Gli animali che mangiano sia piante sia animali si dicono?`, `Il termometro è uno strumento che misura?`, `Il vento che fa girare le pale di una turbina produce energia?`). Il controllo della 4.12.66 le lasciava passare perché leggeva `che mangiano` come una parola interrogativa.

### Changed
- lint(contenuti): **il `che` conta come interrogativo solo dove apre la domanda** — a inizio testo, dopo un punto, dopo una virgola (`Se oggi è lunedì, che giorno sarà?`) o dopo una citazione chiusa (`Leggi: '...' Che tempo fa?`). In mezzo alla frase è un relativo e non chiude niente. È lo stesso problema di `come` e `quando` risolto nella 4.12.71: le parole che possono essere interrogative *o* congiunzioni vanno riconosciute dalla posizione, non dalla presenza.
- il criterio nuovo ha prodotto tre falsi positivi alla prima stesura — `Che tempo fa?` dopo una citazione fra apici — ed è stato allargato prima di essere accettato.

## 4.12.79 - 2026-09-07

### Fixed
- fix(contenuti): **`ita-2-lingua-9129` chiedeva quale frase usa correttamente la preposizione, e la risposta giusta non era fra le opzioni.** Offriva `in piedi | di piedi | con piedi | su piedi`, e la spiegazione lo ammetteva a mezza bocca (`'Vado a scuola a piedi' è la frase corretta. Tra le opzioni, 'in piedi' è l'unica... accettabile`). `In piedi` significa in posizione verticale, non a piedi. Sostituita l'opzione con `a piedi` e riscritta la spiegazione.
- fix(contenuti): **8 `dei` senza accento** dopo una preposizione articolata (`la dimora degli dei`, `dedicavano agli dei`, `favole sugli dei`). La regola della 4.12.76 elencava solo articoli e quantificatori.
- fix(contenuti): `Qual è il modo e il tempo del verbo...?` → `Quali sono`: due soggetti vogliono il verbo al plurale.

### Changed
- lint(contenuti): la regola su `dèi` copre anche le preposizioni articolate.

### Notes
- **verificata e archiviata l'incoerenza sui punti cardinali**, che sembrava grossa: 264 maiuscoli contro 144 minuscoli. Non è un difetto. L'italiano vuole la maiuscola per la regione (`il Nord Italia`) e la minuscola per la direzione (`a nord del ponte`), e il corpus applica già la distinzione — anche dentro la stessa frase, dove sembrava un conflitto: `La Pianura Padana è la grande pianura del Nord Italia, delimitata a nord da...`. Uniformare a tappeto avrebbe rotto una distinzione corretta.

## 4.12.78 - 2026-09-07

### Fixed
- fix(contenuti): **23 spiegazioni mettevano la risposta prima della copula, e per giunta la chiamavano con il nome sbagliato** — `L'ambiente è il comportamento corretto.`, `Dalle nuvole è il termine corretto.`, `Persone e animali è il comportamento corretto.`, `Domanda scientifica è l'azione corretta.`. Qui l'inversione secca non bastava: il nome del template era falso per la domanda, quindi `Il comportamento corretto è 'l'ambiente'` sarebbe rimasto sbagliato. Uniformate alla forma neutra `La risposta corretta è 'x'.`, come le 92 della 4.12.69.
- fix(contenuti): `sci-2-stagioni-010` chiedeva in quale stagione si va al mare e offriva `tempo nuvola` fra le opzioni, che non è una stagione né una frase. Sostituito con `primavera`.

### Changed
- lint(contenuti): la regola della 4.12.69 copriva solo `è la risposta corretta` e lasciava fuori tutte le altre code del template (`è il comportamento corretto`, `è il termine corretto`, `è l'azione corretta`). Ora le copre. Il limite di tre parole fra `è` e `corretto` tiene fuori le spiegazioni informative che finiscono per caso con quella parola — `Il giornale è di carta e si differenzia nella raccolta corretta.` è corretta e resta.

## 4.12.77 - 2026-09-07

### Fixed
- fix(contenuti): **102 caratteri tipografici curvi in 50 domande** — apostrofi `’` (48) e virgolette `“ ”` (54) entrate da copia-incolla, contro i 16.986 apostrofi e 2.342 virgolette dritte del resto del corpus. Normalizzati in tutti i campi, opzioni comprese. I caporali `«»` restano: sono l'oggetto degli esercizi sul discorso diretto.
- fix(contenuti): **20 spiegazioni ripetevano il punto dentro e fuori la citazione** (`La risposta corretta è "Disegno la mia aula vista dall'alto.".`, `The correct answer is "I watch TV.".`). Il caso con `?` o `!` dentro le virgolette è invece corretto e non è stato toccato: lì il punto esterno chiude la frase che contiene la citazione (`Risponde alla domanda 'che cosa?'.`).
- fix(contenuti): `sci-3-ecosistemi-9096` chiedeva **quale pianta è tipica del prato e offriva due animali** fra le opzioni (`Il corallo`, `La farfalla`). Sostituiti con piante di altri ambienti (`Il cactus del deserto`, `L'abete delle Alpi`), che sono distrattori veri.

### Changed
- lint(contenuti): due controlli nuovi, ed entrambi **stanno fuori dal blocco riservato all'italiano**: la punteggiatura doppia e i caratteri tipografici non sono fatti di lingua, e infatti 19 dei 20 punti ripetuti erano in domande di inglese, che nessun controllo aveva mai guardato.
- lint(contenuti): il controllo tipografico legge **tutti i campi, opzioni comprese**. La regola sui puntini unicode esisteva dal lotto 5 ma vive fra le regex di `GRAMMATICA`, che guardano solo domanda e spiegazione: l'unico caso rimasto nel corpus stava in un'opzione, ed era invisibile.

## 4.12.76 - 2026-09-06

Due incoerenze interne al corpus: in entrambe la forma giusta era già la maggioranza, e la minoranza è stata allineata.

### Fixed
- fix(contenuti): **`dei` come plurale di `dio`, senza accento, in 8 punti** (`molti dei`, `gli dei abitavano sul...`). Il corpus scriveva già `dèi` in 7 altri punti. L'accento qui non è un vezzo: distingue il sostantivo dalla preposizione articolata, che nella stessa frase può comparire (`il re degli dèi greci`).
- fix(contenuti): **26 unità di superficie e volume senza esponente** — `mq` e `cm2` contro i `m²` (56) e `cm²` (118) già presenti. Cambiate anche dentro le opzioni, con `answerIndex` riallineato.

### Changed
- lint(contenuti): due regole nuove. Quella su `dèi` chiede un quantificatore o un articolo davanti, che è il segnale del sostantivo: `dei Greci` da solo resta ambiguo e fuori dal controllo.

### Notes
- cercati e archiviati senza correzioni gli altri accenti distintivi (`dà`, `sì`, `là`, `né`, `sé`): zero errori. `ne torta ne gelato` è un distrattore voluto nell'esercizio sul `né`, e `se stesso` senza accento è la forma corretta.

## 4.12.75 - 2026-09-06

**Lotto magro: due refusi su 60 domande lette.** Vale la pena registrarlo — dopo diciotto lotti i difetti sistematici si stanno esaurendo, e quattro criteri di ricerca su cinque hanno restituito solo falsi positivi.

### Fixed
- fix(contenuti): `peròh` fra le opzioni di `Quale parola è una congiunzione?`. Sembra un `però` storpiato di proposito per non avere due risposte corrette nella stessa domanda — `però` è una congiunzione quanto `e`. Sostituito con `veloce`, che congiunzione non è.
- fix(contenuti): `iperoniìmi` → `iperonimi` in una spiegazione.

### Notes
Quattro ricerche fatte e chiuse senza correzioni, perché **quello che sembrava un difetto era la forma giusta**:
- **62 domande hanno opzioni che differiscono solo per accenti o punteggiatura** (`perche | perchè | perché | percè`, `3,05 | 3,5 | 3,50 | 35,0`). Sono esercizi di ortografia e di numeri decimali: la differenza *è* l'oggetto della domanda.
- **27 parole hanno una lettera dopo la vocale accentata** (`citàa`, `pèrche`, `càffè`). Quasi tutte sono distrattori voluti negli esercizi sull'accento, e le restanti sono accenti didattici legittimi (`tàvolo` per mostrare l'accento tonico, `hypér` per l'etimologia greca). Solo `peròh` e `iperoniìmi` erano refusi, e per questo non è stata aggiunta nessuna regola: darebbe 27 falsi positivi.
- **`il sole tramonta` in minuscolo, contro 33 `Sole` maiuscoli.** Non è un'incoerenza: la maiuscola vale per l'astro in contesto astronomico (`il Sole è la stella al centro`), la minuscola per l'uso quotidiano (`il sole tramonta`, `girasole`). Il corpus fa già la distinzione giusta.
- **8 "punti senza spazio"** sono i puntini dentro le citazioni grammaticali (`'né...né'`, `'più...più'`).

Un controllo è invece rassicurante: **nessuna spiegazione indica come corretta un'opzione diversa da `answer`**, su tutte le 9.879 domande. Le inversioni di forma fatte nella 4.12.64 e nella 4.12.69 non hanno spostato nessuna risposta.

## 4.12.74 - 2026-09-06

**Tre regole scritte nei lotti precedenti erano più strette del difetto.** Il lotto ha corretto quello che si erano lasciate dietro.

### Fixed
- fix(contenuti): **6 spiegazioni con il participio maschile dopo un nome femminile plurale** (`20 farfalle rimasti`, `42 gomme raccolti`). La regola della 4.12.55 elencava i nomi a mano — `lumache`, `mele`, `pagine` — e non conteneva `capre`, `farfalle`, `gomme`. Sostituita con un criterio generale che non ha bisogno di elencarli: **numero + nome plurale in `-e` + participio in `-i`**. Il numero davanti serve a escludere i due falsi positivi che il criterio senza numero produce (`essere usati`, `registrare raccolti`), dove la parola in `-e` è un infinito.
- fix(contenuti): **4 domande chiedevano `Quanti ne ha` di gomme, figurine e matite** — femminili, quindi `Quante`.
- fix(contenuti): **15 nomi di popolo ancora in minuscolo.** La 4.12.70 ne aveva corretti 20 ma toccava solo domanda e spiegazione, e cercava l'articolo in minuscolo: a inizio frase `Gli egizi` non veniva visto, e `answer` e `options` non erano nemmeno guardate. Ora la regola accetta l'articolo maiuscolo, e la correzione ha toccato tutti i campi.
- fix(contenuti): `Quale parte della pianta stanno sotto terra?` e `Quale parte della pianta sono spesso verdi?` — soggetto singolare, verbo plurale. Ora `Quali parti`.

### Changed
- lint(contenuti): la regola sull'accordo del participio non elenca più i nomi; regola nuova per `Quanti ne` riferito a un nome femminile; la regola sugli etnonimi accetta l'articolo maiuscolo.

### Notes
- provato un controllo su `Quale <singolare>` con risposta plurale: 67 casi, ma quasi tutti corretti — `Quale popolo inventò la scrittura? → I Sumeri` è giusto, e `Quale parola è plurale? → gatti` è l'esercizio stesso. Ha comunque fatto emergere i due accordi rotti sopra, che erano gli unici veri.

## 4.12.73 - 2026-09-06

### Fixed
- fix(contenuti): **`In cartoleria ogni quadern costa 8 euro`** — la parola è troncata in 6 problemi di classe 3. Il rilevatore di troncature scritto per il lotto scorso non l'aveva vista: cercava parole **rare** (≤2 occorrenze), e con 6 occorrenze un refuso sistematico non è raro. Riscritto con un criterio a rapporto — la forma completa almeno dieci volte più frequente del troncone — che lo trova.
- fix(contenuti): **3 piscine da 88, 225 e 451 litri** (una vasca da bagno ne contiene 150). Come per gli aerei lenti della 4.12.72 ho cambiato il contenitore e non il numero: bidone, serbatoio, cisterna. Riformulata anche la frase, perché cambiando genere il participio non concordava più (`Un serbatoio ha 225 litri svuotata`).
- fix(contenuti): `Una classe di 3 alunni raccoglie 72 euro` → `Un gruppo di 3 alunni`.

### Changed
- test(contenuti): **`scripts/check_plausibility.js`**, in `npm run verify` e in `prepublish-check.sh`. Verifica che i numeri dei problemi siano compatibili col soggetto: velocità di aerei, navi, treni, biciclette e automobili, capienza di piscine e bottiglie, lunghezza di una maratona. Gli intervalli sono larghi di proposito — servono a intercettare l'assurdo, non il caso limite. Verificato reintroducendo l'aereo a 26 km/h e la piscina da 88 litri.

### Notes
- **195 domande hanno tutti e tre i distrattori che cominciano con "solo"** mentre la risposta no (`Solo nelle gare di ciclismo | Solo quando si va in montagna | Sempre, soprattutto per i minori di 14 anni | Solo quando piove`). Si risponde senza sapere nulla. **Non toccate**, e non per pigrizia: `solo` è spesso proprio ciò che rende falso il distrattore, quindi toglierlo lo renderebbe vero (`Solo i pesci del fiume` → `I pesci del fiume`, che è parzialmente corretto). Riscriverli richiede rifare 585 distrattori uno per uno: è redazione, non correzione meccanica, e va programmata come tale.
- provato anche un controllo sui distrattori che condividono la prima parola: 324 casi, quasi tutti innocui (`Il genere di libri | Il tuo sport | L'indirizzo di casa`). Scartato.

## 4.12.72 - 2026-09-06

### Fixed
- fix(contenuti): **10 problemi avevano dati fisicamente impossibili** — `Un aereo vola a 15 km/h`, `Una nave avanza a 114 km/h`. Il generatore ha abbinato numeri casuali a mezzi che hanno una velocità caratteristica. Ho cambiato **il mezzo, non il numero**, così risposta, opzioni e spiegazione restano valide: 15 e 26 km/h diventano una bicicletta e un ciclista, 183 e 200 un treno, le navi fra 69 e 114 km/h un'automobile.
- fix(contenuti): due refusi ortografici — `terrazamento` (nella domanda e nella spiegazione, mentre la risposta scriveva correttamente `terrazzamenti`) e `oceaaniche` in un distrattore.
- fix(contenuti): 7 spiegazioni finivano senza punteggiatura.
- fix(contenuti): **6 domande di `geo-3-paesaggi_collina` avevano la risposta riconoscibile senza saperla**: era sistematicamente la più lunga, con distrattori brevi e assurdi (`Alberi di banane`, `Per creare piste da sci`). Riscritti i distrattori con la stessa lunghezza e un contenuto plausibile ma falso (`Banani coltivati dentro serre riscaldate`, `Per ricavare piste da sci larghe e regolari sui pendii`).

### Changed
- lint(contenuti): regola nuova per la spiegazione senza punteggiatura finale — una domanda può chiudersi con i puntini, una spiegazione è sempre un'affermazione compiuta.

### Notes
- due criteri di ricerca provati e **scartati perché non trovavano difetti**: le spiegazioni che non contengono nessuna parola della risposta (393 casi, ma sono parafrasi, e una parafrasi spiega meglio di una ripetizione) e le spiegazioni che sembrano negare la risposta (228, tutti falsi positivi perché la risposta stessa contiene `non`: `non condividerlo`).
- restano **33 domande in 6 famiglie** dove la risposta è la più lunga di oltre il 50%. Non toccate: in molte la risposta è una definizione articolata e accorciarla la peggiorerebbe, e riscrivere i distrattori è redazione, non correzione. Le famiglie sono `ita-5-riflessione_sulla_li` (11/16), `sci-5-metodo_scientifico` (7/10), `geo-5-sviluppo_sostenibile`, `sci-3-ecosistemi`, `sci-3-ciclo_acqua`, `sci-3-lessico` (5 ciascuna).

## 4.12.71 - 2026-09-06

**Il primo lotto che trova errori di matematica, non di lingua.** Le spiegazioni mostrano il calcolo passo per passo e finora nessuno lo verificava.

### Fixed
- fix(contenuti): **18 spiegazioni descrivevano l'operazione sbagliata.** Otto sottrazioni erano presentate come divisioni (`In una gara partono 109 atleti. 49 non arrivano` → `Dividiamo il totale per il numero di parti: 109 ÷ 49 = 60`), e dieci divisioni avevano gli operandi invertiti (`Una classe di 8 alunni raccoglie 400 euro` → `8 ÷ 400 = 50`). La risposta era giusta in tutti i casi: sbagliato era il metodo insegnato.
- fix(contenuti): **9 sconti del 25% erano troncati** (`770 × 25/100 = 192`, che fa 192,50), e la risposta finale seguiva l'errore. Corretti calcolo, opzione e risposta; gli importi in euro ora hanno due decimali, come già il resto del corpus.
- fix(contenuti): `pro-5-euro_denaro-9172` calcolava `125 - 74,70 = 25,30`. Fa 50,30, e **nessuna delle quattro opzioni conteneva il valore giusto**.
- fix(contenuti): **10 domande restavano a metà chiuse dal punto interrogativo** (`L'ombra si forma quando un corpo?`, `I fenici erano famosi soprattutto come?`). Il controllo del lotto 10 le lasciava passare perché cerca una parola interrogativa, e `quando` e `come` lo sono solo a volte.

### Changed
- test(contenuti): **`scripts/check_math_explanations.js`**, agganciato a `npm run verify` e a `prepublish-check.sh`. Verifica le uguaglianze isolate `a OP b = c` nelle spiegazioni. È volutamente stretto: restano fuori le catene (`(12+6)×7÷2 = 18×7÷2 = 126÷2 = 63`), le divisioni con resto esplicito, le frazioni, gli orari e le somme ripetute che spiegano la moltiplicazione — tutte forme corrette che un parser ingenuo segnalerebbe.
- lint(contenuti): regola nuova per la frase sospesa con `quando` congiunzione. `come` + articolo + nome resta fuori: è quasi sempre un paragone (`duro come un chiodo?`, `animali come il riccio?`), e includerlo dava quattro falsi positivi su cinque.

### Notes
- **il controllo dei calcoli è nato inerte due volte prima di funzionare.** Alla prima stesura il lookahead finale rifiutava il punto di fine frase, quindi `109 ÷ 49 = 60.` non veniva nemmeno letto; alla seconda, il filtro anti-catena scartava il match perché `:` è insieme segno di divisione e due punti di punteggiatura, e la frase diceva `per il numero di parti: 109 ÷ 49`. Entrambe le volte lo script stampava "nessuna uguaglianza sbagliata" su un corpus che ne aveva 28. L'ho scoperto solo perché reintroduco sempre un difetto per vedere se il controllo scatta.
- normalizzare i decimali degli euro a due cifre ha rotto un esercizio in cui `3,5` e `35,0` erano distrattori voluti (`Quale numero decimale rappresenta 3 euro e 50 centesimi?`): l'audit ha segnalato l'opzione duplicata e l'ho ripristinato.

## 4.12.70 - 2026-09-06

### Fixed
- fix(contenuti): **29 spiegazioni aprivano una citazione con le virgolette doppie e la chiudevano con l'apice** (`Il soggetto è "Fatima' e il predicato è 'ha comprato".`). Tutte hanno esattamente due `"`, entrambe orfane: sembra una conversione passata che ha toccato solo l'apertura. Uniformate ad apici singoli.
- fix(contenuti): **20 nomi di popolo erano minuscoli dove fanno da sostantivo** (`gli egizi`, `dei romani`, `fondata da fenici`). Il corpus usa la maiuscola 193 volte contro 63, quindi ho uniformato in quella direzione — ma solo dove c'è un articolo o una preposizione articolata subito prima, che è il segnale del sostantivo: come aggettivo (`i vasi greci`, `l'esercito romano`) la minuscola è corretta e resta.
- fix(contenuti): `Carthage, rivale di Roma, era nata come città di origine?` → `Cartagine…` con i puntini. Tre difetti in una domanda sola: il nome inglese, la frase sospesa chiusa dal `?`, e `fondata da fenici` nella spiegazione.
- fix(contenuti): `ita-4-sintassi-9224` **chiedeva il predicato verbale di una frase che non ne ha uno** — `I bambini sono felici oggi` — e la sua stessa spiegazione lo diceva (`'Sono felici' è un predicato nominale`). Ora chiede il predicato nominale; aggiornati risposta e `answerIndex`.

### Changed
- lint(contenuti): due regole nuove — citazione con virgolette miste (l'apostrofo vero sta fra due lettere, l'apice di chiusura è seguito da spazio o punteggiatura: è questo a distinguerli) e nome di popolo minuscolo usato come sostantivo.

### Notes
- **le lettere accentate hanno rotto un `\b` per la quarta volta, stavolta al contrario**: `\bi\s+greci` scattava su `degli dèi greci`, perché per JavaScript `è` non è un carattere di parola e il confine cade fra `dè` e `i`. Finora il problema era un `\b` che non trovava mai un confine; qui ne trovava uno inesistente, e la regola segnalava un aggettivo correttamente minuscolo. Sostituito con un lookbehind che esclude anche le accentate.

## 4.12.69 - 2026-09-06

### Fixed
- fix(contenuti): **92 spiegazioni mettevano la risposta prima della copula** (`Nell'acqua è la risposta corretta.`, `Sia vegetali sia animali è la risposta corretta.`). Nella 4.12.64 avevo invertito solo i casi in cui la risposta era **una parola sola**, perché lì il difetto visibile era l'articolo mancante; il pattern chiedeva una singola parola capitalizzata e le 92 in cui la risposta è un'intera espressione sono passate. L'inversione risolve anche l'accordo (`animali è` → `La risposta corretta è 'sia vegetali sia animali'`).
- fix(contenuti): le spiegazioni riscritte sono state **riallineate al valore esatto di `answer`** invece che al testo ricavato: due avevano perso una maiuscola significativa (`la terra` → `la Terra`, `riflette quella del sole` → `del Sole`).
- fix(contenuti): **6 domande dividevano le ciliegine con il pronome maschile** (`Quante ciliegine riceve ogni bambino se li divide in parti uguali?`). Stesso template di `pro-3-problemi-061`, scritto per i biscotti.
- fix(contenuti): **3 domande di civica avevano la risposta che ripeteva il verbo della domanda** (`Che cosa gestisce il Comune? — gestisce servizi vicini ai cittadini`), effetto delle riscritture della 4.12.65. Riformulati i tre stem.

### Changed
- lint(contenuti): due regole nuove — spiegazione con la risposta prima della copula, e clitico maschile con un oggetto femminile plurale.
- lint(contenuti): aggiunto `soloSpiegazione`, simmetrico al `soloDomanda` che c'era già. **Serviva davvero**: la prima regola sembrava scritta bene ma non scattava, perché `GRAMMATICA` gira sul testo di domanda e spiegazione concatenati e i puntini di una domanda sospesa spezzavano il pattern ancorato a inizio frase.

### Notes
- entrambe le regole verificate reintroducendo il difetto. È la quarta release di fila in cui il difetto trovato nel campione era la punta di una famiglia più grande: qui una domanda ne ha rivelate 92.

## 4.12.68 - 2026-09-06

### Fixed
- fix(contenuti): **5 domande dicevano ancora `il/i cuore`**. La regola sulle alternative non risolte, scritta nella 4.12.64, elencava le coppie a mano (`del/della`, `il/la`, `un/una`…) e `il/i` non c'era. Ora il pattern accetta qualunque coppia di articoli o preposizioni articolate separati da `/`. `km/h` e `'panino'/'michetta'` restano fuori perché non sono articoli. Corretto anche l'accordo del verbo dove il soggetto era plurale (`A quale apparato appartengono soprattutto i polmoni?`).
- fix(contenuti): **22 spiegazioni senza articolo iniziale** con verbi che la regola della 4.12.64 non copriva — cercava solo `è/era/ha`, e queste usano `appartiene`, `vive`, `significa` (`Cuore appartiene all'apparato circolatorio`, `Rana vive soprattutto nello stagno`). Le 10 sugli organi hanno anche il verbo riaccordato al plurale; le 8 che glossano un termine ora lo citano fra apici (`'Ipotesi' significa...`), come già faceva il resto del corpus. Gli infiniti sostantivati (`Correre significa muoversi`, `Riusare significa dare nuova vita`) sono corretti senza articolo e non sono stati toccati.
- fix(contenuti): `Rana vive soprattutto nel stagno` → `nello stagno`, e `A che cosa serve di solito il stazione?` → `la stazione` (doppio errore: articolo maschile su un nome femminile).

### Changed
- lint(contenuti): regola nuova per l'articolo davanti a s impura, z, gn, ps (`nel stagno`, `il zaino`). Esclude le forme fra apici: le spiegazioni di ortografia mostrano l'errore di proposito per insegnare la regola (`'sul zaino' sarebbe sbagliato`), ed era l'unico falso positivo sul corpus.
- lint(contenuti): la regola sulle alternative non risolte non elenca più le coppie a mano.

### Notes
- entrambe le regole verificate reintroducendo il difetto. La lezione del lotto scorso — enumerare la famiglia invece di fidarsi del prefisso — ha funzionato: `sci-5-corpo-031` è comparso nel campione, ma i difetti erano 5 nella stessa famiglia e 10 nelle spiegazioni collegate.

## 4.12.67 - 2026-09-06

Lotto quasi interamente di **regressioni introdotte dalle tre release precedenti**. Il campione mostra una variante per volta, mai la famiglia intera, ed è questo che le ha lasciate passare.

### Fixed
- fix(contenuti): **8 domande avevano la minuscola dopo il punto** (`...Non c'è un cestino vicino. cosa è meglio fare?`, `5 palline rosse e 5 blu. qual è la probabilità...`). Prodotte dalle riscritture della 4.12.64 e della 4.12.66, che sostituivano la coda della domanda senza guardare se era preceduta da una frase già chiusa.
- fix(contenuti): **22 domande di civica erano rimaste con la consegna sbagliata sulla quinta variante** (`Se vuoi spiegare chi è un volontario, qual è il comportamento corretto?`). Nella 4.12.65 avevo corretto tre varianti su cinque credendo di aver chiuso la famiglia: ogni tema ne ha cinque, e la quinta comincia con `Se` invece che con uno dei tre stem che stavo cercando. Le altre 13 di quella variante hanno opzioni all'azione e sono corrette così: non toccate.
- fix(contenuti): **118 domande mescolavano forma impersonale e seconda persona** (`Come ci si comporta bene quando scegli come bere a scuola?`), effetto della sostituzione fatta nella 4.12.66. Ora `Qual è il modo giusto di comportarsi quando...`.
- fix(contenuti): la famiglia sulla riduzione dei rifiuti aveva **opzioni di due tipi diversi** — una dichiarativa (quella corretta) e tre causali (`perché il riciclo è inutile`, `per fare più imballaggi`). Nessuno stem poteva reggerle tutte. Uniformate a forma dichiarativa e adattati i cinque stem.
- fix(contenuti): il distrattore `vince il più forte` in un elenco di infiniti restava in 4 domande gemelle; nella 4.12.64 ne avevo corretta una sola.

### Changed
- lint(contenuti): regola nuova per la minuscola dopo il punto, con le esclusioni verificate — `a.C.`/`d.C.`, i puntini di sospensione e le citazioni di punteggiatura (`la domanda 'chi? che cosa?'`).
- lint(contenuti): controllo nuovo per il distrattore all'indicativo dentro un elenco di infiniti. Come gli altri due controlli di questo tipo sta in `checkQuestion`, perché confronta le opzioni fra loro. Entrambi verificati reintroducendo il difetto.

### Notes
- **il campione da 60 non vede le famiglie.** Le domande di civica sono organizzate in cinque varianti per tema, e il campionamento per scheletro unico ne mostra una per volta: tre lotti di seguito hanno scoperto lo stesso difetto su varianti diverse. Da qui in avanti, quando un difetto sta in una famiglia, conviene enumerare la famiglia prima di correggere — non fidarsi del prefisso con cui è comparsa.

## 4.12.66 - 2026-09-06

### Fixed
- fix(contenuti): **150 domande erano frasi sospese chiuse da un punto interrogativo** (`Gli animali onnivori mangiano?`, `La rotazione della Terra causa?`, `In un paese, la piazza è un elemento?`). È la stessa famiglia dei lotti 2-6, ma quelle regole guardavano l'ultima parola — preposizione, articolo, punto — e qui la frase finisce con un verbo o un nome. Il segnale giusto è un altro: **nella domanda non compare nessuna parola interrogativa**, quindi quel `?` non chiude niente. Ora finiscono con i puntini.
- fix(contenuti): **216 domande di matematica erano ellittiche** (`Triangolo isoscele: base 14 cm, lati 8 cm. Perimetro?`, `Probabilità di ottenere testa lanciando una moneta?`, `Completa la sequenza: 2, 4, 6, 8,?`). Riformulate per esteso (`Qual è il perimetro?`, `Qual è la probabilità...?`, `Quale numero completa la sequenza 2, 4, 6, 8?`).
- fix(contenuti): **236 domande di civica** chiedevano `Che cosa mostra più rispetto quando...` o `Quale risposta aiuta di più la comunità quando...` anche dove la risposta non riguarda né il rispetto né la comunità (`...quando viaggi in auto da bambino? → usare seggiolino o rialzo`, `...quando usi il tablet per molto tempo? → fare pause`). Sostituiti con `Come ci si comporta bene quando...` e `Qual è la scelta migliore quando...`. Le cinque varianti di stem della materia restano tutte distinte.
- fix(contenuti): `sci-2-ciclo-001` chiedeva *quale parola fa parte del ciclo vitale* e offriva `crescita | morte | nascita | riproduzione`: **tutte e quattro corrette**. Ora chiede con quale fase il ciclo comincia. Altre quattro della stessa famiglia chiedevano cosa viene *dopo* una fase, con due opzioni entrambe successive: ora chiedono cosa viene **subito dopo**.
- fix(contenuti): due domande bonus di civica erano telegrafiche (`Bonus facile: semaforo pedonale rosso?`) e una di scienze chiedeva un sì/no offrendo quattro nomi come opzioni.

### Changed
- lint(contenuti): controllo nuovo per la frase sospesa chiusa con `?`. Vive in `checkQuestion` e non fra le regex, perché **deve leggere le opzioni**: con risposte sì/no o vero/falso la domanda è legittima (`Le polis greche erano unite in un unico Stato? — no, erano città-stato autonome`) e una regex sul solo testo non può distinguerlo.
- lint(contenuti): il primo tentativo di quel controllo **era inerte e sembrava verde**. Riconosceva le risposte affermative con `/^(sì|si|no|vero|falso)\b/`, e `si` senza accento è il pronome riflessivo: `si trova`, `si scioglie`, `si rigenerano`. Metà corpus veniva scartato come "domanda sì/no". Verificato reintroducendo un difetto: prima non lo segnalava, ora sì — e togliendo `si` sono emersi altri 7 difetti veri che il bug nascondeva.

### Notes
- terza volta che `\b` dopo una lettera accentata rompe una regola in silenzio: `perch[ée]\b`, `cos'è`, `com'era`. In JavaScript le lettere accentate non sono caratteri di parola, quindi quel confine non fa mai match. Nel codice il confine è ora un lookahead esplicito.

## 4.12.65 - 2026-09-06

### Fixed
- fix(contenuti): **403 domande di aritmetica finivano con `=?`** (`27 + 10 =?`). La prima conversione, a `= ?`, ha fatto scattare la regola preesistente sullo spazio prima della punteggiatura — che ha ragione, in italiano quello spazio non ci va — e la seconda, a `= ...`, pure. La forma buona è la domanda per esteso: `Qual è il risultato di 27 + 10?`. **`Quanto fa X?` era la scelta ovvia ed era sbagliata**: è già la consegna delle tabelline, e usarla anche qui ha creato 25 firme duplicate nella stessa classe (`mat-2-tabelline-002` = `mat-2-aritmetica-078`). Ecco a cosa serviva il `=?`: teneva separate le due famiglie. Ora la separazione è nella consegna, e l'uniformazione ha eliminato anche i duplicati che c'erano già prima.
- fix(contenuti): **96 domande di civica avevano uno dei tre stem alternativi incollato sopra una domanda di definizione** (`Che cosa mostra più rispetto quando vuoi ricordare su quale valore si fonda la Repubblica italiana?`). Sono le gemelle delle 24 riscritte nella 4.12.64: ogni tema ha quattro varianti, e nella scorsa release ne era stata corretta una sola. Riscritte come domande dirette con **tre formulazioni diverse per tema** (32 temi × 3), perché usare la stessa per tutte avrebbe prodotto 96 duplicati. Opzioni invariate.
- fix(contenuti): **66 spiegazioni chiudevano gli apici nel punto sbagliato** quando la risposta contiene un apostrofo (`La risposta corretta è 'l'euro'.`, `'un'alluvione'`). Ora usano le virgolette doppie, come già faceva civica.

### Changed
- lint(contenuti): tre regole nuove — operazione chiusa con `=?`, apici singoli chiusi male attorno a un valore con apostrofo, stem di civica sopra una domanda di definizione. Sul corpus di partenza segnalano 466 difetti, cioè esattamente quelli corretti qui.

### Notes
- 242 domande contengono la risposta nel testo (`Se la palla è sopra la sedia, quale espressione descrive bene la posizione? → sopra la sedia`). **Non toccate**: 50 sono la famiglia degli indicatori topologici di classe 2, dove riconoscere l'espressione giusta *è* l'esercizio, e le altre sono comprensione del testo, dove la risposta deve stare nel brano citato.

## 4.12.64 - 2026-09-06

### Fixed
- fix(contenuti): **126 domande di civica chiedevano "cosa fai?" e offrivano risposte all'infinito** ("In una situazione in cui vuoi parlare in classe, cosa fai? — alzare la mano"). In italiano quella consegna vuole un verbo di seconda persona, quindi lo stem diventa "cosa è meglio fare?". Le 6 domande della stessa famiglia che hanno già opzioni alla seconda persona ("Lo chiudi bene", "Fai colazione") sono corrette e non sono state toccate.
- fix(contenuti): **24 domande della stessa famiglia non chiedevano affatto un'azione**: il template "In una situazione in cui vuoi spiegare X, cosa fai?" era stato applicato anche a definizioni, e le opzioni erano la definizione stessa (`vuoi spiegare chi è un volontario, cosa fai? — una persona che aiuta la comunità`). Riscritte come domande dirette (`Chi è un volontario?`), opzioni invariate.
- fix(contenuti): **212 spiegazioni senza articolo iniziale** (`Rotazione è la risposta corretta.`, `Secchiello è spesso fatto di plastica.`). Le 191 col template tautologico sono state invertite invece di indovinare l'articolo: `La risposta corretta è 'rotazione'.`, `Lo stato corretto è 'gas'.` — l'articolo è già nel template, quindi nessun rischio di sbagliare il genere. Le 21 informative hanno l'articolo esplicito, con il participio riaccordato dove serviva (`La matita è spesso fatta di legno`).
- fix(contenuti): 5 domande di scienze avevano l'alternativa di genere del template mai risolta (`al senso del/della udito` → `al senso dell'udito`), e un'opzione di storia conteneva il refuso `fermire il commercio`.
- fix(contenuti): `In una situazione in cui partecipa a una videolezione` → `partecipi`, e il distrattore `vince il più forte` in un elenco di infiniti → `lasciare vincere il più forte`.

### Changed
- lint(contenuti): controllo nuovo sulla coerenza fra consegna e opzioni — `cosa fai?` con tutte le opzioni all'infinito è un errore. Non è una regex di `GRAMMATICA` perché serve confrontare la domanda con le opzioni, quindi vive in `checkQuestion`. Verificato rimettendo una domanda difettosa: il lint la segnala e le domande con opzioni alla seconda persona restano verdi.
- lint(contenuti): regola nuova per l'alternativa di genere non risolta (`del/della`, `il/la`, `un/una`), attiva solo sulla domanda: nelle spiegazioni di inglese `il/la suo/sua` è voluto, serve a dire che `his` e `her` non concordano con la cosa posseduta.

### Notes
- 62 domande finiscono con i due punti invece che con i puntini (`Un angolo acuto è:`, `Choose the correct sentence about a pencil:`). **Non toccate**: i due punti prima di un elenco sono corretti in italiano — lo insegna una domanda del corpus stesso — e la forma è coerente all'interno delle famiglie che la usano (geometria, analisi logica, inglese).
- 25 spiegazioni iniziano ancora senza articolo, e sono corrette: sono nomi propri (`Milano è il capoluogo`, `Giove è il pianeta più grande`, `Sparta era nota per`).

## 4.12.63 - 2026-09-06

### Fixed
- fix(contenuti): **28 domande con accordi rotti dal template**, trovate col lotto 7 della revisione linguistica. Undici avevano il pronome maschile con un soggetto femminile (`Irene compra 8 libri... In cassa gli applicano uno sconto`), tredici il prezzo unitario al maschile con un nome femminile (`4 magliette a 18 euro l'uno` → `l'una`; `puzzle` e `album` restano `l'uno`, sono maschili), tre l'articolo mancante a inizio domanda (`Automobile/Fungo/Matita è un essere...`), una il pronome maschile con un soggetto femminile comune (`Una famiglia... Quanto gli rimane?`).

### Changed
- lint(contenuti): la regola del pronome dativo non ha più le liste di nomi propri scritte a mano dentro il pattern. `NOMI_PERSONA_F` e `NOMI_PERSONA_M` sono estratte dal corpus e dichiarate a parte, e `check_grammar_rules.js` **rilegge i JSON a ogni build e fallisce se compare un nome che non sta in nessuna delle due liste**. Era la causa vera del residuo: la stessa classe di difetti era già stata corretta nella 4.12.59, ma la lista scritta a mano non conteneva Irene, Monica, Paola, Roberta, Giorgia ed Elisa, quindi la regola sembrava attiva e non intercettava niente. Verificato togliendo `Irene` dalla lista: il controllo fallisce.
- lint(contenuti): due regole nuove, prezzo unitario `l'uno` con nome femminile e pronome `gli` con soggetto femminile comune (`una famiglia`, `una bambina`, `una maestra`), con i rispettivi esempi sbagliati e le frasi corrette che non devono scattare (`Un bambino... quanto gli rimane?`, `3 puzzle a 14 euro l'uno`).
- lint(contenuti): la regola dell'articolo mancante copre anche `Automobile`, `Fungo`, `Matita`.

### Notes
- il rilevatore dell'articolo mancante filtrava i nomi comuni per frequenza (`>= 3` occorrenze in minuscolo): con quella soglia `Automobile è un essere...` sfuggiva. Abbassata a 1, i candidati restano 3 su 629 righe grezze.

## 4.12.62 - 2026-09-06

### Fixed
- fix(quiz): **una partita poteva proporre due volte la stessa domanda**. Il ramo finale di `buildSessionQuestions` riempiva gli slot mancanti ciclando sul pool già usato (`rankedLoose[out.length % rankedLoose.length]`), ignorando `sessionUsed`. Da quando la fine partita si riconosce su `questions.length` (4.12.36) una sessione più corta è legittima, quindi il riempimento per ripetizione è stato tolto: meglio nove domande che due volte la stessa.
- fix(quiz): `sessionUsed` tracciava solo gli id, mentre la firma anti-ripetizione è `hash(domanda|risposta)`. Due domande con id diverso ma testo e risposta identici potevano quindi uscire nella stessa partita. Ora la firma entra nello stesso insieme con il prefisso `sig:`, e i rami di riempimento la controllano come l'id.
- fix(contenuti): **sei domande erano ripetute nella stessa classe** con la stessa risposta e distrattori diversi. Riscritte come esercizi distinti invece di essere cancellate, per non ridurre il banco: `What colour is the sky on a sunny day?` → `What colour is the grass?`, `Which animal lives in water?` → `Which animal has long ears?`, `Which food is a vegetable?` → `Which food is a drink?`, `Qual è il contrario di 'alto'?` → `di 'grande'?`, il nome astratto `felicità` → `coraggio`, e un triangolo con le stesse misure di un altro (base 17 → 19 cm, area 85 → 95).

### Changed
- test(e2e): il harness verifica che una partita non contenga due volte la stessa domanda. **La prima esecuzione ha fallito, e il difetto era nel test**: dopo ogni risposta aspettava 1100 ms mentre il gioco avanza a 2200 ms, quindi rileggeva la domanda precedente e la registrava due volte. Ora attende che il testo cambi davvero o che compaia la schermata bonus. Il ciclo si ferma anche se la sessione è più corta di dieci domande.

### Notes
- restano 9 firme duplicate fra **classi o materie diverse** (`Le Dolomiti fanno parte delle...` in geografia 4 e 5, le stagioni in scienze e storia): sono legittime, lo stesso concetto ripreso a livelli diversi, e ora il motore impedisce comunque che escano insieme.
- restano 18 testi di domanda ripetuti nella stessa classe ma con **contenuto diverso** (`Quale parola è scritta correttamente?` compare 5 volte in italiano classe 2 con parole diverse). Non sono duplicati: sono la stessa consegna applicata a esercizi diversi, una forma normale per l'ortografia. Non toccati.

## 4.12.61 - 2026-09-06

### Fixed
- fix(contenuti): **riscritti gli stem di 50 domande di civica** il cui testo non corrispondeva alle opzioni. Chiedevano un comportamento — `Se parli della libertà di una persona, qual è il comportamento corretto?` — mentre le opzioni erano definizioni: `non ha limiti` / `finisce quando danneggia i diritti degli altri`. Il bambino leggeva "cosa fai?" e doveva scegliere fra quattro descrizioni. Rilievo aperto dal lotto 3 della revisione linguistica.

### Changed
- La famiglia è fatta di **10 argomenti × 5 varianti** (libertà, democrazia, monumenti, ricorrenze civili, api e insetti utili, biodiversità, economia circolare, acqua bene comune, regole della strada, strada come spazio pubblico), e le 5 varianti di ogni argomento **condividono le stesse opzioni**: riscriverle tutte con la stessa formulazione avrebbe prodotto 5 domande identiche. Sono state quindi scritte **50 formulazioni distinte**, calibrate sul tipo di opzioni: definizione (`Che cos'è la biodiversità?`), scopo (`A che cosa servono le ricorrenze civili?`), comportamento dove le opzioni erano davvero azioni (`Qual è il comportamento corretto verso le api e gli insetti utili?`).
- Sei accoppiamenti sono stati rifiniti dopo una rilettura: `Su che cosa si fonda la democrazia?` con risposta `rispettare regole, diritti e partecipazione` chiedeva un nome e riceveva un infinito, ed è diventato `Quale atteggiamento è alla base della democrazia?`; `Quando funzionano davvero le regole della strada?` con risposta `funzionano meglio se tutti le rispettano` ripeteva il verbo della domanda.
- Una formulazione nuova collideva con una domanda già esistente in un'altra area (`Perché l'acqua è considerata un bene comune?`, presente in `civ-3-acqua-9090`): intercettata dal controllo duplicati e riformulata.

### Notes
- verificato che le riscritture non abbiano introdotto duplicati: 38 domande con testo identico esistevano già prima di oggi in tutto il corpus e sono **esattamente le stesse** dopo (nessuna aggiunta dalle conversioni dei sei lotti). Restano un rilievo aperto a sé, non affrontato qui.

## 4.12.60 - 2026-09-06

### Fixed
- fix(contenuti): **29 stem sospesi** ancora chiusi con il punto interrogativo (`La deforestazione può causare?`, `Un materiale trasparente lascia passare?`, `Una specie che rischia di scomparire si dice?`). Erano sfuggiti ai passaggi precedenti per due motivi distinti: il filtro escludeva le domande contenenti parole interrogative, e in `L'acqua **che** entra nel terreno… si chiama?` il `che` è un pronome relativo, non una parola-domanda; inoltre la lista di code non conclusive non copriva `si dice`, `si trova`, `può causare`, `lascia passare`.

### Notes
- lotto 6: 60 domande fra le 6.380 a scheletro unico; 359 revisionate. Nessun errore di grammatica: solo la coda della classe "frase sospesa", che sei passaggi non hanno ancora chiuso del tutto.
- **la conversione è stata fatta a mano, per elenco esplicito di 29 id, e non con una regola.** Il rilevamento automatico proponeva 44 candidati, di cui 15 erano domande legittime: `In quale mare sfocia il fiume Tevere?` finisce in `-ere` come un infinito, `Sull'autobus, a chi è giusto cedere il posto a sedere?` finisce davvero con un infinito ma è una domanda vera, `A cosa servono le tasse…?` apre con una parola interrogativa che il filtro non riconosceva in quella posizione. Nessuna espressione regolare separa i due gruppi: la distinzione è semantica, non di forma. Per questo non è stata aggiunta una regola nuova al linter — sarebbe stata rumorosa — e la classe resta chiusa solo per i casi trovati.

## 4.12.59 - 2026-09-06

### Fixed
- fix(contenuti): **29 problemi con protagonista femminile usavano il pronome maschile** — `Beatrice ha 114 euro… Quanto denaro **gli** rimane?`, `Sara compra 4 magliette. In cassa **gli** applicano uno sconto` → `le rimane`, `le applicano`. È l'errore più sostanziale trovato dai lotti dopo la famiglia del burro: il template è scritto al maschile e il nome viene sostituito senza riaccordare il pronome, esattamente lo stesso meccanismo degli articoli.
- fix(contenuti): 15 difetti di forma — 11 domande che terminano con `perché?` mentre sono le opzioni a completare la frase (`Le energie rinnovabili sono importanti perché?`), 2 stem `si trova allo stato?`, 2 domande con il carattere unicode `…` invece dei tre punti.

### Changed
- ci(contenuti): tre regole nuove in `lint_content.js` (22 in totale). Quella sul pronome elenca i nomi propri usati nel corpus: in italiano il genere del pronome dipende dal referente, e nessuna espressione regolare lo deduce dal testo — l'elenco è il prezzo da pagare per intercettare la classe.
- I due stem `Quando l'acqua diventa ghiaccio, si trova allo stato?` erano sfuggiti ai passaggi precedenti perché il filtro escludeva le domande contenenti parole interrogative, e `Quando` lì è temporale, non interrogativo.

### Notes
- lotto 5: 60 domande fra le 6.373 a scheletro unico; 299 revisionate. Contrariamente a quanto suggerivo dopo il lotto 4, questo giro ha prodotto una classe grammaticale vera e di dimensioni non banali. La revisione a campione non ha ancora esaurito il suo valore.

## 4.12.58 - 2026-09-06

### Fixed
- fix(contenuti): **65 difetti di forma** trovati dal lotto 4 di revisione, tutti cercati poi su tutto il corpus:
  - **43 domande con il doppio punto interrogativo** (`Quale terreno trattiene più acqua??`), quasi tutte in scienze classe 2.
  - **14 domande senza alcuna punteggiatura finale** — né `?` né puntini (`Se cade neve, il tempo è`, `I pesci respirano con le`). Chiuse con i puntini, come le altre frasi da completare.
  - **3 domande senza articolo a inizio frase** (`Pesce è un essere...`, `Nuvola`, `Farfalla`): stessa famiglia `sci-2-viventi` già corretta nella 4.12.54, ma con nomi che la regola non elencava.
  - **3 domande di civica alla persona sbagliata**: `quando partecipa a una videolezione` → `quando partecipi`, coerente con il resto della famiglia che usa la seconda persona.
  - **1 nota di redazione rimasta nel testo**: la spiegazione di `pro-5-due_operazioni-9147` conteneva `5400 - 3870 = 1530 posti liberi (non utile)`, cioè un calcolo scartato dall'autore lasciato in pagina davanti al bambino. Riscritta.
  - **1 punteggiatura doppia** `:...` in `geo-5-italia_europa-010`.

### Changed
- ci(contenuti): due regole nuove in `lint_content.js` (19 in totale) per il doppio `?` e per la domanda senza punteggiatura finale; ampliata la lista dei nomi che richiedono l'articolo. `check_grammar_rules.js` verifica 19 regole contro 20 frasi sbagliate e 18 corrette.

### Notes
- lotto 4: 60 domande fra le 6.375 a scheletro unico; 239 revisionate finora. Nessun errore di grammatica vera in questo lotto — tutti difetti di forma e una nota di redazione, il che è coerente con l'idea che gli errori grammaticali fossero concentrati nelle famiglie generate da template, già setacciate.

## 4.12.57 - 2026-09-06

### Fixed
- fix(contenuti): `pro-5-divisione-9214` aveva un accordo sbagliato fra soggetto e verbo — *"Quanti libri **va** in ogni scaffale?"* → *"vanno"*.
- fix(contenuti): altre **104 domande a frase sospesa** uniformate ai puntini, in una forma che i passaggi precedenti non coprivano: chiuse con un verbo o un avverbio invece che con una preposizione (`Il Sole scalda l'acqua e favorisce?`, `Con gli occhi possiamo?`, `La neve è acqua allo stato?`). Distribuzione: scienze 72, geografia 18, storia 12, civica 2, matematica 1.

### Notes
- lotto 3 di revisione linguistica: 60 domande fra le 6.379 a scheletro unico. 179 revisionate finora.
- **tre tentativi prima di trovare il criterio giusto**, e vale la pena scriverlo. Il primo (nessuna parola interrogativa nella domanda) convertiva 332 domande ma includeva `Prossimo numero: 1, 4, 9, ___?` e `Probabilità di ottenere testa o croce?`. Il secondo (ultima parola in una lista di parole "sospese") ne convertiva 242 ma rompeva `Quanti libri verdi ci sono?` e `Perché questa regola è utile?`, che finiscono con quelle stesse parole. Solo la **congiunzione dei due filtri** — nessuna parola interrogativa **e** ultima parola non conclusiva, con esclusione di `___`, domande alternative con "o" e opzioni sì/no — dà le 104 corrette. Ogni tentativo è stato annullato con `git checkout` e riverificato leggendo un campione delle conversioni prodotte, non fidandosi del conteggio.
- rilievo aperto, non corretto: **50 domande di civica hanno lo stem che non corrisponde alle opzioni**. Chiedono un comportamento (`Se parli della libertà di una persona, qual è il comportamento corretto?`) ma le opzioni sono definizioni (`non ha limiti` / `finisce quando danneggia i diritti degli altri`). Sono domande di conoscenza travestite da domande di comportamento: sistemarle vuol dire riscrivere lo stem (`Che cos'è la libertà di una persona?`), cioè riscrivere contenuto didattico, non correggere un refuso. Serve una decisione editoriale.

## 4.12.56 - 2026-09-06

### Fixed
- fix(contenuti): **quattro domande sulle sillabe mostravano la parola già divisa** — `Quante sillabe ha la parola 'ca-sa'?`, `'far-fal-la'`, `'stra-or-di-na-rio'`, `'pa-pa-ga-llo'` — cioè contenevano la risposta. Rimossi i trattini. Togliendoli è emerso un refuso che la sillabazione nascondeva: `pa-pa-ga-llo` è **papagallo** con una p sola; corretto in `pappagallo` insieme alla sillabazione nella spiegazione (`pap-pa-gal-lo`).
- fix(contenuti): altre **150 domande a frase sospesa** uniformate ai puntini, in due forme che il primo passaggio non copriva: 72 chiuse con un articolo o una preposizione articolata (`Il Monte Bianco si trova nelle?`, `Il Po è un?`) e 78 chiuse con un punto invece che coi puntini (`Il cuore batte dentro.`, `Le articolazioni collegano.`), queste ultime quasi tutte in scienze.

### Changed
- ci(contenuti): tre regole nuove in `lint_content.js`, che sale a 17. Le regole sulla frase sospesa valgono **solo sul testo della domanda**: nelle spiegazioni le stesse parole sono legittime, e applicarle ovunque produceva 20 falsi positivi (`molti dei` = gli dèi, `contiene GLI` = il gruppo di lettere, `tre A.` = la lettera). La regola sull'articolo finale è inoltre **sensibile alle maiuscole**, perché `Quale parola contiene il suono GLI?` cita un gruppo di lettere e non usa un articolo.

### Notes
- lotto 2 di revisione linguistica: 60 domande estratte fra le 6.381 a scheletro unico, escluse quelle del lotto 1. Registro dei lotti in `reports/revisione-linguistica.json`, generato da `scripts/sample_review_batch.py`, così i lotti successivi non ripetono le stesse domande.
- durante l'applicazione la conversione automatica ha **danneggiato una domanda** (`Quale parola contiene il suono GLI?` diventata `... GLI...`): trovata dal linter subito dopo, ripristinata, e la regola resa sensibile alle maiuscole perché non riaccada. È il motivo per cui ogni passaggio automatico su questi dati va seguito da una rilettura: le regole non sanno distinguere un articolo da una lettera citata.
- i 20 falsi positivi nelle spiegazioni e i 7 comandi legittimi (`Arrotonda 3,7 all'unità più vicina.`, `Tra queste parole, individua la preposizione semplice.`) sono stati esclusi leggendoli, non con una scorciatoia: `Se metti un cubetto di ghiaccio al Sole, può.` contiene un verbo all'imperativo ma è una frase sospesa, non un comando.

## 4.12.55 - 2026-09-06

### Changed
- contenuti: uniformate **157 domande a frase sospesa**, che finivano con una preposizione o una copula seguita da punto interrogativo (`Una password serve a?`), alla forma con i puntini già usata da 374 domande del corpus (`Le colline sono spesso adatte a...`). Distribuzione: scienze 104, geografia 24, storia 19, italiano 6, civica 2, matematica 1, problemi 1.
- **47 delle 204 intercettate non sono state toccate**, perché sono interrogative vere che finiscono con le stesse parole: tutte le `Quanti … ci sono?` dei problemi (34 casi), `Quale strumento usi per sapere che ore sono?`, `Quanti centimetri sono?`, `Che tipo di precipitazione c'era?`, `Che figura retorica è?`, `Il verbo 'mangerò' a quale tempo è?`. Convertirle tutte e 204 in blocco avrebbe rotto quasi un quarto delle domande intercettate: l'elenco delle esclusioni è stato letto voce per voce.

### Added
- ci(contenuti): nuova regola in `lint_content.js` (15 in totale) sulle domande che terminano con una **preposizione sospesa**. È una regola senza ambiguità: in italiano una domanda non può finire con una preposizione, quindi non richiede eccezioni. La copula resta deliberatamente fuori: lì il punto interrogativo può essere corretto (`Che ore sono?`), ed è esattamente il confine che ha richiesto la lettura manuale. Esempi aggiunti a `check_grammar_rules.js`, che ora verifica 15 regole contro 15 frasi sbagliate e 14 corrette.

## 4.12.54 - 2026-09-06

### Fixed
- fix(contenuti): 6 domande corrette, emerse dal lotto di prova sulla revisione linguistica. Due spiegazioni con participio non accordato (`10 lumache rimasti` → `rimaste`, `8 galline rimasti` → `rimaste`) e quattro domande di scienze che iniziavano con un nome comune senza articolo (`Gatto è un essere...` → `Il gatto è un essere...`, idem per albero, sasso e fiore).
- ci(contenuti): le due classi corrispondenti aggiunte a `lint_content.js`, che sale a 14 regole di accordo. Verificato reintroducendo `Gatto è un essere...`: la build fallisce.

### Notes
- lotto di prova: 60 domande estratte a caso (seme fisso 20260906) fra le 6.421 con scheletro unico, cioè quelle che nessuna regola di template può raggiungere, stratificate per materia e rilette una per una. **2 errori grammaticali** trovati nel campione, entrambi appartenenti a classi che una volta riconosciute si cercano su tutto il corpus: le due classi valgono 6 domande in totale, ora corrette. Tasso di errore osservato nel campione: 3,3% (2 su 60), che su 6.421 domande proietterebbe un ordine di grandezza di ~200 casi — ma la proiezione è debole, perché gli errori veri tendono a raggrupparsi in famiglie e le due trovate erano piccole.
- osservazione di stile, non corretta: 204 domande terminano con una preposizione o una copula seguita da punto interrogativo (`Una password serve a?`, `Il deserto è un tipo di?`), mentre 374 domande usano la stessa costruzione con i puntini di sospensione (`Le colline sono spesso adatte a...`). Le due forme convivono nel corpus e la maggioranza usa i puntini, che è anche la forma corretta per una frase da completare. Uniformarle è una scelta editoriale su 204 domande: non l'ho fatta di mia iniziativa.

## 4.12.53 - 2026-09-06

### Fixed
- fix(contenuti): corretti errori di grammatica in **69 domande** su tre materie (problemi, geografia, scienze). Segnalazione di partenza: una domanda vista giocando a Spacca-Muri diceva *"Una ricetta per 4 persone richiede 8 burro (in grammi). Quante burro (in grammi) servono per 16 persone?"*. Non era un caso isolato ma una firma: template scritti per un nome e riempiti con un altro, senza riaccordare articoli, participi e interrogativi.
  - 18 domande della famiglia "ricetta": `8 burro (in grammi)` → `8 grammi di burro`, `Quante burro` → `Quanti grammi di burro`, `farine` → `farina`, `latte (in ml)` → `millilitri di latte`. Corretti anche `explanation` e `bonusRaw`, che ripetevano l'errore.
  - 48 domande con accordo rotto: `Un borsa`/`il borsa scontato` → `Una borsa`/`la borsa scontata`, `Un zaino` → `Uno zaino`, `Un scarpe` → `Un paio di scarpe`, `Nella laboratorio` → `Nel laboratorio`, `nella aula` → `nell'aula`, `della giardino` → `del giardino`, `Quante biscotti/cioccolatini/panini/euro` → `Quanti …`, `nel fattoria` → `nella fattoria`, `un matita` → `una matita`.
  - 3 domande di scienze con participio non accordato: `è spesso fatto una finestra` → `fatta una finestra`, `fatto un chiave` → `fatta una chiave`.

### Changed
- ci(contenuti): `scripts/lint_content.js` ha ora 12 regole di accordo grammaticale, che girano su ogni domanda a ogni build. Coprono la classe di errore trovata: unità di misura tra parentesi, numero + nome non numerabile, `quanti/quante` in disaccordo, articolo o preposizione in disaccordo, mancata elisione, participio non accordato. Le esclusioni sono deliberate e verificate una per una: `sale` (nel corpus significa stanze), `moto` (il moto di rivoluzione in scienze), `zuccheri` (plurale legittimo in biologia), `caffè` (numerabile).

### Notes
- metodo: la ricerca non è stata fatta a campione. Ho normalizzato le 9.879 domande in "scheletri" (numeri → `#`, nomi propri → `NOME`) ottenendo 7.820 forme distinte, di cui 180 famiglie con almeno 3 occorrenze che coprono 2.133 domande: rivedendo un rappresentante per famiglia si intercetta ogni errore sistematico di template a costo quasi nullo, ed è così che sono emersi i casi oltre a quello segnalato. Poi ho estratto tutte le 1.749 coppie articolo-nome del corpus e le ho confrontate con un lessico di genere: 19 coppie sospette, di cui 3 false (`il moto`, `un moto`, `3 sale`) verificate a mano prima di toccare i dati. Restano 7.534 domande con scheletro unico, che questo metodo non copre: per quelle serve una revisione linguistica a tappeto, non deterministica.

## 4.12.52 - 2026-09-06

### Fixed
- fix(a11y): `/tabelline` era l'unica pagina del sito sotto 100 in accessibilità (96 su desktop). Causa: `.tab-card.is-soon { opacity: 0.72 }` sulle due card "video in arrivo". L'opacità sul testo lo mescola col fondo e ne abbassa il contrasto: titolo a **3,17:1** e meta a **2,74:1**, contro il 6,16 e il 5,13 dei token pieni — entrambi sotto la soglia AA di 4,5:1, e infatti Lighthouse segnalava esattamente 2 titoli + 2 meta. È lo stesso errore già corretto su `.footer-meta` nella 4.12.x: l'opacità è una scorciatoia che sembra innocua e rompe il contrasto in modo dipendente dalla superficie. L'aria "in arrivo" sta ora sull'immagine (`opacity` + `grayscale`) e sul bordo tratteggiato, che non sono testo. Misurato dopo il fix: titolo **5,79:1**, meta **4,73:1**.
- chore: bump versione `4.12.51` → `4.12.52`.

## 4.12.51 - 2026-09-06

### Fixed
- perf(lcp): l'animazione di entrata dell'`<header>` partiva da `opacity: 0`, e un elemento a opacità zero non è candidato LCP: la metrica slittava in avanti di tutta la durata dell'animazione. Il conto tornava esatto sulla home — FCP 528 ms + 900 ms di `bounceIn` = 1428 ms, contro i 1440 ms riportati da PageSpeed. Riguardava due keyframe, `bounceIn` (`index.css`, 0,9 s) e `popIn` (`subject-quiz-theme.css`, 0,7 s), ognuno con un solo utilizzatore: la regola `header` del proprio file. I `0%` partono ora da `opacity: .35` e da una scala già visibile; durata, curva e rimbalzo sono invariati.
- Misurato in locale prima e dopo, mediana di 3 run per pagina: home 968 → 64 ms, `/premi` 968 → 56 ms, `/faq` 756 → 40 ms, `/breakout` 732 → 44 ms. `/matematica` resta a ~490 ms perché il suo elemento LCP (`div.intro-note`) sta fuori dall'header animato, e `/tabelline` era già a 32 ms perché non ha animazioni di entrata — due controlli negativi che confermano l'attribuzione.
- In produzione le varianti misurate davano 1304 ms con il keyframe attuale e 444 ms partendo visibili, contro i 440 ms che si otterrebbero eliminando del tutto l'animazione: il guadagno è quindi l'intero costo, senza rinunciare all'effetto.

### Notes
- metodo: il primo giro di misure era invalido e dava tutte le varianti a ~1300 ms. Iniettavo il CSS di prova con un `<style>`, che in produzione la CSP blocca (`style-src` con hash), quindi misuravo quattro volte la pagina non modificata. Rifatto applicando le varianti alla risposta di rete di `index.css` e stampando a ogni run lo stato effettivo di `animation-name`/`animation-duration` come prova che la variante fosse davvero attiva.
- chore: bump versione `4.12.50` → `4.12.51`.

## 4.12.50 - 2026-09-06

### Fixed
- fix(aeo): `llms.txt` non rispettava il formato di llmstxt.org e PageSpeed lo segnalava ("Il file non sembra contenere link"). L'intestazione H1 c'era, ma gli URL erano testo nudo (`- Matematica: https://…`) invece di link markdown, quindi un modello che legge il file non trovava nulla da seguire. Convertiti 15 URL in `- [nome](url)` e aggiunta la descrizione alle 11 pagine principali, che è la parte su cui un modello decide se una pagina gli serve. Le due righe `Versione corrente`, di cui una è letta dal controllo di allineamento in `prepublish-check.sh`, sono rimaste nel formato atteso.

### Changed
- refactor(css): `.footer-support-cta` aveva due proprietari e se le contendeva a colpi di `!important`. `utilities.css` dichiarava `background:#FF3D00; color:#fff !important`, lo `<style>` iniettato da `shared.js` dichiarava `background:#fff !important; color:#5f6b7a !important`: vinceva il secondo perché iniettato dopo, quindi il bottone arancione descritto nel CSS non è mai esistito su nessuna pagina. Misurato prima dell'intervento, il CSS sopravviveva per tre sole proprietà (`min-height`, `font-size`, `font-weight`), tutto l'aspetto veniva dal JS. Il componente è ora definito solo in `shared.js`, che è anche il file che lo crea in `ensureSupportCta()`; le tre proprietà superstiti e le regole di hover sono state spostate lì, la regola in `utilities.css` è stata cancellata e **entrambi gli `!important` sono spariti**, perché non compete più nessuno.
- Verificato che il refactor non cambia nulla: 10 combinazioni pagina/palette (`index`, `premi`, `matematica`, `tabelline`, `faq` × standard e Okabe-Ito) confrontate su 26 proprietà calcolate, **zero differenze**. Hover verificato a parte: `translateY(-1px)` e `brightness(1.05)` attivi come prima, con l'annullamento su touch.
- chore: bump versione `4.12.49` → `4.12.50`.

### Notes
- L'`!important` resta legittimo dove serve davvero — i blocchi `prefers-reduced-motion` e `html[data-motion="reduce"]` in `tokens.css` lo usano per non essere negoziabili. Il caso di questo componente era l'opposto: due definizioni dello stesso selettore che alzavano il peso per vincersi a vicenda, invece di avere un proprietario solo.

## 4.12.49 - 2026-09-06

### Fixed
- fix(a11y): il cromo della home era rimasto al viola legacy `#9B5DE5`, che su bianco dà **4,13:1** — sotto la soglia WCAG AA di 4,5:1 per il testo normale. Riguardava l'hover dei link del footer e i link delle modali condivise, cioè anche i pulsanti dell'Info hub, che sono `<a class="info-hub-btn">` e ricadono nella stessa regola. Portati a `var(--subj-math-a)` (`#6e57a6`, **5,87:1**) sotto la guardia `html:not([data-palette="okabe-ito"])`. Vale per `index.html` e `/premi`, le due pagine che caricano `index.css`.

### Notes
- correzione(audit): la voce A8 diceva che la home usa una palette materia diversa dai token Wada Sanzo delle pagine quiz, con gli otto `--math-a`/`--eng-a`/… ancora ai valori vecchi. Non regge: il blocco "FASE 2" di `index.css` migra già tutte e dieci le card — gradienti, ombre e colore del pulsante — ai token `--subj-*` sotto la guardia della modalità standard. Misurato: `.card-math` rende `rgb(110, 87, 166)`, cioè `#6e57a6` Wada, non `#9B5DE5`. Le variabili legacy in `:root` restano come base per la modalità accessibile e come fallback, ed erano usate in standard solo dalle tre regole di cromo qui sistemate. La migrazione della home era quindi quasi completa; mancava il contorno, che però è anche l'unico punto dove il colore vecchio faceva danno.
- Modalità Okabe-Ito non toccata, come da vincolo: verificato in Chromium prima e dopo con `data-palette="okabe-ito"` — gradiente della card, colore del pulsante, hover del footer e link della modale identici (`rgb(0, 91, 144)`, `rgb(0, 114, 178)`).
- chore: bump versione `4.12.48` → `4.12.49`.

## Non rilasciato

### Changed
- ci(e2e): il job `smoke` sforava il limite di 12 minuti e veniva ucciso da GitHub ("The job has exceeded the maximum execution time of 12m0s", run 34017730437). Causa: le tre suite di regressione aggiunte fra la 4.12.36 e la 4.12.43 giravano su tutte e otto le materie, come `perfect`. Ma `ripassa`, `interrupt` e `dialogs` esercitano codice condiviso — `subject-quiz-core.js` e `shared.js`, identici per ogni materia — quindi sette delle otto esecuzioni erano ridondanza. Ora girano su due materie (`matematica` e `inglese`) tramite la variabile `E2E_SUBJECTS`, e il fan-out sui tre livelli di inglese resta solo su `perfect`, l'unico modo che verifica che ogni livello dichiarato sia giocabile. Cronometrato in locale: perfect 300 s, ripassa 108 s, interrupt 59 s, dialogs 9 s, circa 8 minuti in totale contro i circa 17 di prima. Limite del job alzato comunque a 20 minuti come margine.

## 4.12.48 - 2026-09-06

### Fixed
- fix(build): `scripts/refresh_structured_data.py` derivava il `dateModified` dei JSON-LD dall'mtime del file. L'mtime non dice quando il contenuto è cambiato: un clone, un `git checkout` di branch o un merge lo riportano all'istante corrente, quindi ogni cambio di branch faceva dichiarare "modificate oggi" tutte e 23 le pagine. Due conseguenze concrete: diffs di puro rumore da scartare a mano prima di ogni commit (successo due volte durante il merge su main di oggi), e date di modifica false verso Google su pagine il cui contenuto non era stato toccato. Ora la data viene dall'ultimo commit che ha toccato il file, con l'mtime usato solo per i file non ancora committati — che sono davvero in lavorazione adesso.
- La logica esisteva già, corretta, in `scripts/generate_sitemap.py` per il `lastmod` della sitemap. Estratta in `scripts/git_dates.py` e usata da entrambi, invece di copiarla: sono due script Python nella stessa cartella, un modulo condiviso non ha i vincoli di ordine di caricamento che hanno gli helper lato browser.

### Notes
- Verificato con `touch *.html` (mtime di tutte le pagine portato all'istante corrente) seguito da `npm run freshness`: zero file riscritti. Prima, la stessa sequenza riscriveva il `dateModified` di una ventina di pagine più il `lastmod` di `sitemap.xml`.
- chore: bump versione `4.12.47` → `4.12.48`.

## 4.12.47 - 2026-09-06

### Fixed
- fix(ci): lo script npm si chiamava `prepublish`, che è il nome di un hook di lifecycle di npm — deprecato dalla v5 ma **ancora attivo su npm 11**, dove parte a ogni `npm install` e `npm ci`. Verificato in isolamento con un `package.json` minimo: uno script `prepublish` viene eseguito da `npm install`, uno `check:prepublish` no. Conseguenza: `npm ci` eseguiva l'intero `prepublish-check.sh` dentro il passo di installazione — 187 righe del suo output finite nello step "Install dependencies" della run 34017730431 — e con esso il passo `freshness`, che riscrive i `dateModified` dei JSON-LD dai timestamp dei file. In CI il checkout dà a tutti i file l'mtime corrente, quindi tutte le pagine risultavano modificate; il controllo vero, eseguito subito dopo, trovava l'albero sporco e falliva il bump di `APP_VERSION`. Script rinominato in `check:prepublish`.
- La trappola era latente da prima e non l'ha introdotta il lint aggiunto in 4.12.36: da sempre un `npm install` in questo repo riscriveva in silenzio i `dateModified` di tutte le pagine. Era invisibile perché nessun workflow eseguiva `npm ci` prima di `prepublish-check.sh`; aggiungerlo per far girare eslint e stylelint ha reso il difetto osservabile.

### Changed
- ci: nuovo controllo in `prepublish-check.sh` che fallisce se `package.json` dichiara uno script con il nome di un hook npm (`preinstall`, `install`, `postinstall`, `prepublish`, `prepare`), cioè eseguito a ogni installazione. Verificato rimettendo il nome vecchio.
- chore: bump versione `4.12.46` → `4.12.47`.

## 4.12.46 - 2026-09-06

### Fixed
- fix(a11y): il toggle "riduci animazioni" del sito non fermava le figure decorative fluttuanti, né sulla home né su `/faq`. `js/index-page.js` e `js/faq-page.js` sono caricati **prima** di `shared.js` (ordine dei `defer`), e `shared.js` è l'unico a impostare `html[data-motion]` e a esporre `SA.motion`: valutando la condizione all'esecuzione del file, l'attributo non esisteva ancora e la scelta dell'utente veniva ignorata. Restava rispettata solo la preferenza di sistema. Il controllo è ora dentro la funzione di render, che gira dopo il `load`. Misurato in Chromium con `scuolaAmica_motion_v1` a `reduce`: prima 4 figure su entrambe le pagine, dopo 0 su entrambe; con `auto` restano 4, invariato.

### Notes
- correzione(audit): la voce di D metteva le due implementazioni come duplicazione da estrarre in `SADom.renderFloatingIcons`, notando che `faq-page.js` controlla `matchMedia` direttamente mentre `index-page.js` passa da `SA.motion.isReduced()`. La differenza c'era, ma non era quella il difetto: **nessuna delle due funzionava**, perché entrambe valutano la condizione troppo presto. Corretto il momento del controllo in entrambe; l'estrazione in un helper condiviso non è stata fatta — le due copie differiscono per container, classe CSS, set di icone e strategia di scheduling, e un helper con quattro parametri per due chiamanti è più codice di quello che toglie.
- chore: bump versione `4.12.45` → `4.12.46`.

## 4.12.45 - 2026-09-06

### Fixed
- fix(ingest): `scripts/ingest_generated.py` non era idempotente. Ogni riga riceve un id nuovo da `next_id()`, quindi l'id non proteggeva da niente e rilanciare lo script sullo stesso shard duplicava le domande in silenzio — un rischio finora mitigato solo dalla memoria di chi lo lanciava, con l'avvertenza scritta nel wiki. Ora salta le domande il cui testo normalizzato (spazi compattati, minuscole) è già nel dataset, riporta quanti duplicati ha saltato e, dopo un ingest reale, sposta gli shard processati in `reports/generated/ingested/`. Verificato in un worktree isolato con uno shard di prova: con la versione precedente due esecuzioni lasciavano la stessa domanda due volte, con questa la seconda aggiunge 0 righe e la domanda resta unica.

### Changed
- ci: i due `except Exception` silenziosi ora scrivono su stderr. `scripts/generate_sitemap.py` quando `git log` non è utilizzabile e ripiega sull'mtime del file; `scripts/refresh_structured_data.py` quando un blocco JSON-LD non è parsabile e viene lasciato intatto — in quel caso il blocco resta senza `dateModified` aggiornato e prima non lo segnalava niente.
- docs(wiki): documentati i sei script manuali (`dedup_questions`, `derive_math_difficulty`, `fill_math_subarea`, `normalize_difficulty`, `retag_problemi_areas`, `update_total_questions`), che non compaiono in `package.json`, nei workflow o nel wiki: nessuno sapeva più quando andassero lanciati. Tabella con cosa fa ognuno e quando serve, più la nota che `normalize_difficulty.py` inferisce la difficoltà dalla classe e va quindi seguito da `derive_math_difficulty.py` su matematica.
- chore: bump versione `4.12.44` → `4.12.45`.

## 4.12.44 - 2026-09-06

### Fixed
- fix(metriche): l'entry di qualità sessione registrava come `subject` la chiave del cursore invece del nome della materia su 5 pagine su 8. `cfg.subject` è dichiarato solo in `civica`, `problemi` e `inglese`, quindi le altre cinque ripiegavano su `cfg.cursorKey` e scrivevano `"matematica_programma_cursor_v3"`, `"geografia_cursor_v3"` e simili. Aggiunto il ripiego su `cfg.questionsSource.subject`, lo stesso ordine che `recordRewards()` usa già: un punto solo invece di cinque file di configurazione da allineare.

### Changed
- refactor: rimosso codice morto verificato con grep su tutti i 23 HTML e su tutti i moduli JS. `shared.js`: il ramo `SA.questionsLoader.loadIndex` (metodo che il loader non espone, condizione sempre falsa) e gli export `SA.modal`, `SA.palette` e `SA.renderQuestionsTotal`, senza un solo call site — le funzioni restano, usate internamente. `questions-loader.js`: `normalizeKey` e `clone` tolti dall'API pubblica, restano interni. `js/dom-utils.js`: `show`, `hide`, `toggleClass` e `restartAnimation` non erano chiamate da nessuna parte, e nemmeno la classe `.is-hidden` che le prime due gestivano veniva mai applicata da JS; il file passa da 40 a 21 righe e resta con le due funzioni realmente usate.
- refactor(rewards): la regola "sblocca la bacheca quando tutto il resto è sbloccato" era copiata in `recordGame()` e `recordBreakout()`. Estratta in `maybeUnlockBachecaPiena()`.
- refactor(index): `js/index-page.js` era l'unico `*-page.js` con variabili di pagina nello scope globale (`items`, `cont`, `isMotionReduced`). Wrappato in IIFE come tutti gli altri.
- chore: bump versione `4.12.43` → `4.12.44`.

### Notes
- correzione(audit): la voce che dava la chiave `subject:` come "morta e da rimuovere dai 3 file che ce l'hanno" era sbagliata. `cfg.subject` è letto in due punti di `subject-quiz-core.js`: l'entry delle metriche di qualità e l'etichetta materia del riepilogo progressi. Rimuoverla avrebbe degradato entrambi. Il difetto reale era l'opposto — la chiave manca dove servirebbe — ed è stato risolto nel consumatore invece che nei file di configurazione.

## 4.12.43 - 2026-09-06

### Fixed
- fix(privacy): "Cancella dati locali" non cancellava i dati di Breakout. La whitelist di `isProjectStorageKey()` elencava i prefissi storici più la chiave esatta `lascuolaamica_rewards_v1`, lasciando fuori `lascuolaamica_breakout_highscore_v1`, `_class_v1` e `_muted_v1`: la modale prometteva "progressi, classifiche e preferenze salvate su questo dispositivo" e l'alert confermava "Dati rimossi: N", ma il record del gioco era ancora lì al reload. Aggiunto il prefisso `lascuolaamica_`, che copre anche i reward e rende superfluo il confronto esatto. Verificato in Chromium: le tre chiavi seminate spariscono e il messaggio riporta "Dati rimossi: 6".
- fix(quiz): lo storico anti-ripetizione veniva scritto con un tetto e riletto con un altro. `pickQuestion()` lasciava crescere ogni bucket fino a `max(TOTAL_Q * RECENT_ID_SESSIONS * 3, pool.length * 4, 60)` — per un'area di matematica circa 1600 id — mentre `loadHistoryStore()` troncava a 300 al caricamento successivo. Alzare `cfg.recentIdSessions` oltre 30 non allargava la finestra anti-ripetizione: la tappava in silenzio a 300, e ogni sessione scriveva in `localStorage` id che il caricamento dopo buttava via. Ora c'è una sola costante `HISTORY_BUCKET_MAX`, usata sia dal cap in scrittura sia dallo `slice` in lettura (vale per entrambi gli store, id e signature, che passano dalla stessa funzione).
- fix(ui): l'errore "Non riesco a caricare le domande" passava da `showFeedback`, cioè l'overlay da 3.5rem con `white-space: nowrap` la cui animazione `fbPop` termina a `opacity: 0` dopo 1,2 s — il parametro `holdMs: 4200` non ha mai avuto effetto. Su un telefono da 390 px la frase da 55 caratteri occupa circa 1500 px e deborda da entrambi i lati. Ora usa il dialogo condiviso, che resta finché l'utente non lo chiude, con fallback al vecchio feedback se `shared.js` non è ancora stato eseguito (è caricato dopo `subject-quiz-core.js`).

### Changed
- test(e2e): il modo `dialogs` semina cinque chiavi di storage, esegue "Cancella dati locali" e verifica che non ne resti nessuna. Verificato togliendo il prefisso dalla whitelist: il test elenca le tre chiavi di Breakout rimaste.
- chore: bump versione `4.12.42` → `4.12.43`.

### Notes
- Il fix dell'errore di caricamento non è riproducibile end-to-end con i test attuali: bloccando `**/json/**` le pagine materia restano comunque giocabili perché portano un banco inline di riserva (48 domande su `/storia`), quindi `notifyLoadError()` non viene raggiunto. Il percorso è più raro di quanto stimasse l'audit; la modifica è comunque protetta da fallback.
- Durante la verifica di "Cancella dati locali" sulla revisione precedente al fix dello `z-index` (4.12.40) il click su "Sì, cancella tutto" andava in timeout, intercettato dalla modale Info: conferma indipendente che quel bug rendeva la funzione inutilizzabile.

## 4.12.42 - 2026-09-06

### Changed
- security(csp): la CSP dichiarava `require-trusted-types-for 'script'` senza la direttiva `trusted-types` che elenca le policy ammesse, quindi qualunque script poteva crearne una con un nome qualsiasi e passare da lì per i sink di script URL — metà della protezione. Aggiunto `trusted-types sa-sw-url sa-sw-import`, gli unici due nomi creati dal codice (`shared.js:993` e `sw.js:14`). Verificato applicando la CSP reale a `/matematica` in Chromium: service worker registrato e in controllo, zero violazioni; e con un nome di policy sbagliato nella direttiva il browser blocca la creazione, a conferma che il vincolo è davvero applicato e non decorativo.
- perf(breakout): `breakout.html` non precaricava `/json/index.json`, che `js/breakout.js` richiede comunque all'avvio della partita tramite `SA.questionsLoader`. Aggiunto il `preload`, come già fanno le 8 pagine materia.
- seo(premi): `premi.html` era l'unica delle 20 pagine indicizzabili senza `max-video-preview:-1` nella meta robots. Allineata.
- fix(html): 7 `href` YouTube in `tabelline.html` usavano `&` non escapato invece di `&amp;` nel separatore dei parametri.

### Notes
- non fatto: quattro voci minori dell'audit lasciate come sono, perché il cambiamento costerebbe più del difetto. `class="site-footer"` manca su `index.html` e `premi.html`, ma non esiste una regola `.site-footer` nei fogli che quelle due pagine caricano e `shared.js:349` interroga già `.site-footer, footer`: aggiungerla non cambierebbe nulla. Le classi `page-404`, `page-cookie` e `page-privacy` sul body non hanno regole CSS né riferimenti JS, ma sono hook di pagina innocui. Le FAQ di `/tabelline` usano `h3`/`p` invece del pattern `<details>` delle altre pagine: è una scelta di presentazione, e il markup è appaiato al JSON-LD `FAQPage` verificato. `/reports/*` non ha un `Cache-Control` esplicito in `_headers` a differenza di `/json/*`: asimmetria senza effetto pratico.
- chore: bump versione `4.12.41` → `4.12.42`.

## 4.12.41 - 2026-09-06

### Fixed
- fix(breakout): `js/breakout.js` aveva perso le chiamate a `debugWarn` nei wrapper di `localStorage`. Un `localStorage` che lancia (Safari in navigazione privata, quota piena) faceva fallire il salvataggio di record, classe e stato audio del gioco senza lasciare traccia nemmeno con `?debug`, mentre gli altri tre moduli lo segnalavano. Ripristinati `DEBUG_MODE` e `debugWarn`; le quattro copie di `storageGet`/`storageSet` sono ora byte-identiche.

### Changed
- ci: nuovo `scripts/check_storage_helpers.js`, in `prepublish-check.sh`, che confronta i blocchi `storageGet`/`storageSet` nei quattro moduli e fallisce se divergono. Verificato togliendo una riga da `js/breakout.js`.

### Notes
- non fatto(refactor): gli helper di storage **non** sono stati unificati in un modulo condiviso, come suggeriva l'audit (~101 righe duplicate su 4 file). `shared.js` è caricato per **ultimo** in tutte e 23 le pagine, dopo `subject-quiz-core.js`, `js/rewards.js` e `js/breakout.js`: non può esporre gli helper in tempo per il loro init. Un modulo dedicato richiederebbe un nuovo `<script>` in 23 pagine, una voce di precache e un vincolo di ordinamento su ogni pagina, per ~30 righe di codice stabile e senza dipendenze. Verificato inoltre che il presunto rischio funzionale non esiste: tutti e quattro i moduli condividono lo stesso `SA.memoryStorage`, e i namespace delle chiavi sono disgiunti (`scuolaAmica_*`, `subject_*`, `lascuolaamica_rewards_v1`, `lascuolaamica_breakout_*`). Il problema reale era solo la deriva silenziosa fra le copie, che ora il controllo impedisce.
- non fatto(perf): la memoizzazione di `getLevelScopedPool()` (M5 dell'audit: ~10.000 chiamate a `questionMatchesLevel` e ~20.000 regex per un tap sulla classe su `/inglese`) è stata **misurata prima di implementarla**, e non serve. Con Chromium: 0,4-2,3 ms per tap e 6,1 ms per "Inizia!" senza throttling; 2,9-14 ms per tap e 17,5 ms per "Inizia!" con CPU throttling 6x, che approssima un tablet scolastico vecchio. Il conteggio delle operazioni era corretto, la conclusione sul ritardo percepibile no: una cache qui sarebbe codice in più per un problema che non si misura.
- chore: bump versione `4.12.40` → `4.12.41`.

## 4.12.40 - 2026-09-06

### Fixed
- fix(ui): "Cancella dati locali" non era utilizzabile. `#modalPromptShared` viene creato al primo uso e finisce nel DOM **prima** di `#modalInfoHub`, creato dopo: a parità di `z-index: 500` vince l'ultimo, quindi l'Info hub copriva il dialogo di conferma e ne intercettava i click. Verificato con `elementFromPoint` sul centro del bottone "Annulla": l'elemento in cima è `.info-hub-actions`, non il bottone. Il bambino (o il genitore) vedeva la finestra Info sopra e non poteva né confermare né annullare. Trovato scrivendo il test del focus, non presente nell'audit. `#modalPromptShared` passa a `z-index: 600`.
- fix(a11y): il focus di ritorno delle modali era una variabile sola (`prevFocus`). Aprendo un dialogo da dentro un'altra modale il riferimento al primo veniva sovrascritto e poi azzerato: alla chiusura dell'esterna il focus restava su un bottone dentro un overlay ormai `aria-hidden="true"` e il browser lo scaricava su `<body>`. Chi naviga da tastiera o con screen reader tornava in cima al documento dopo ogni cancellazione dati, e l'alert successivo partiva da lì. Sostituita con una `Map` per id di modale.
- fix(ui): un secondo dialogo annullava silenziosamente il primo. Tutti i dialoghi condividono un overlay e `showPromptDialog()` risolveva il precedente come **rifiutato** per prendere il suo posto. Scenario reale: il bambino preme "Inizia!", si apre il confirm della finestra di gioco, e nello stesso momento il service worker rileva un aggiornamento e chiama `SA.ui.confirm('È disponibile una nuova versione…')`. Il primo confirm veniva risolto `false`, `ensurePlayWindowActive()` restituiva `false` e `startGame()` usciva senza dire niente: la partita non partiva e al suo posto compariva un dialogo che nessuno aveva chiesto. Ora i dialoghi si accodano FIFO.

### Changed
- test(e2e): `--dialogs` apre la modale Info, ne apre una annidata, la chiude e verifica che il focus torni sul bottone corretto in entrambi i livelli; poi lancia due `SA.ui.confirm` in sequenza e verifica che il primo resti a schermo, che il secondo compaia dopo, e che entrambe le promise si risolvano `true`. Ognuno dei tre fix è stato verificato reintroducendo il bug: senza la `Map` il test riporta il focus finito sul `<link>` di noscript, senza la coda riporta `SECONDO` mostrato al posto di `PRIMO`, senza lo `z-index` il click su "Annulla" va in timeout. Aggiunti il modo `dialogs` a `run_e2e.sh`, lo script `test:e2e:dialogs` e lo step nel workflow E2E.
- chore: bump versione `4.12.39` → `4.12.40`.

## 4.12.39 - 2026-09-06

### Fixed
- fix(a11y): le 10 pagine info (`accessibilita`, `ai-info`, `chi-siamo`, `cookie`, `per-genitori`, `per-insegnanti`, `privacy`, `supporta`, `supporto-satispay`, `tabelline`) ignoravano la preferenza di sistema "riduci il movimento". `info-pages.css` aveva solo il blocco `html[data-motion="reduce"]` del toggle interno, non il `@media (prefers-reduced-motion: reduce)`. Misurato con Chromium in `reducedMotion: 'reduce'`: `transition-duration` di un link passa da `0s` a `1e-05s` su `/tabelline` e `/supporta`. L'audit segnalava anche `/faq`, ma quella pagina eredita il blocco da `subject-quiz-theme.css` ed era già a posto.
- perf: `js/lazy-css.js` iniettava `rewards.css` (606 righe) su tutte e 23 le pagine, comprese `/404` e `/tabelline`, che non caricano `js/rewards.js` e non hanno una sola classe `reward-*`/`lb-card` nel markup. L'iniezione ora avviene solo se la pagina dichiara il `preload` di `rewards.css` nell'head, che è il segnale già presente sulle 21 pagine che ne hanno bisogno; rimosso il preload orfano da `tabelline.html`.
- perf: su `faq.html` i due preload dei font e `fonts.css` stavano dopo ~245 righe di JSON-LD, e su `tabelline.html` l'intero blocco CSS stava dopo quattro blocchi JSON-LD. Il parser doveva attraversare tutto il JSON prima di scoprire i font e i fogli render-blocking. Spostati sopra, con l'ordine reciproco invariato.

### Changed
- refactor(css): rimossi 96 righe di `@keyframes` duplicati da `inglese.css` (`popIn`, `slideUp`, `fbPop`, `resultBoom`, `mascotResultIn`, `mascotResultCelebrate`, `emojiWiggle`), verificati identici a quelli di `subject-quiz-theme.css` che `inglese.html` carica prima: erano scaricati e parsati due volte sulla stessa pagina.
- refactor(css): il reset universale era ridichiarato in `index.css`, `info-pages.css`, `subject-quiz-theme.css` e — nella sola parte `box-sizing` — in `404.css`. Verificato che ognuna delle 23 pagine eredita esattamente uno di quei quattro file, quindi spostarlo in `tokens.css` (l'unico foglio incluso ovunque, e il primo caricato) non cambia nulla per nessuna pagina.
- refactor(css): il componente `.footer-support-cta` era copiato in `index.css`, `info-pages.css`, `subject-quiz-theme.css` e — per l'override `@media (hover: none)` — anche in `inglese.css`, quarta copia che l'audit non aveva visto. Consolidato in `utilities.css`, incluso da tutte le pagine e caricato per ultimo. Nota emersa durante la verifica: `shared.js` inietta a runtime uno `<style>` che ridefinisce lo stesso selettore con `background`/`color` in `!important` e un border-radius a pillola, quindi buona parte di quelle regole CSS non era mai visibile. Le proprietà residue che restano effettive (min-height, font-size, font-weight, transition) ora valgono uguali su tutte le pagine: prima su `inglese.html` il `font-weight` risultava 800 invece di 900 perché `.footer-link` di `inglese.css`, caricato dopo il tema, vinceva a parità di specificità. Verificato con screenshot del footer prima/dopo: nessuna differenza visibile, il testo visibile sta in `.support-tag` che ha un peso proprio.
- refactor(css): anche i due blocchi di riduzione del movimento (`@media (prefers-reduced-motion: reduce)` e `html[data-motion="reduce"]`) erano copiati rispettivamente in 3 e 4 file. Ora stanno una volta sola in `tokens.css`, il che è anche ciò che chiude il buco delle pagine info.
- chore: bump versione `4.12.38` → `4.12.39`.

### Notes
- non fatto(css): `index.css` definisce una propria palette per le card della home (`--math-a` ecc.) diversa dai token Wada Sanzo di `tokens.css` (`--subj-math-a` ecc.) usati dalle pagine quiz, quindi i colori materia non coincidono tra home e pagina della stessa materia. Coerente con il commento "FASE 0" in `tokens.css`: sembra una migrazione a fasi ancora aperta, non una svista, e allinearla è una decisione di design, non una pulizia. Lasciata invariata in attesa di conferma.
- non fatto(css): `.q-explanation` (`subject-quiz-theme.css`) anima `max-height`, che non è compositabile e forza un reflow a ogni apertura, cioè dopo ogni risposta su tutte le 8 pagine quiz. È l'animazione più frequente del sito su una proprietà costosa, ma l'elemento è piccolo e la riscrittura (`grid-template-rows` o `scaleY`) cambia il rendering dell'apertura: va misurata prima, non cambiata al buio.

## 4.12.38 - 2026-09-06

### Fixed
- fix(pwa): i 3,9 MB di immagini premio venivano cancellati a ogni release. `REWARDS_CACHE_NAME` era `` `${CACHE_NAME}-rewards` ``, quindi ereditava `APP_VERSION`: al bump il nome cambiava e la regola di `activate` (`key !== CACHE_NAME && key !== REWARDS_CACHE_NAME`) eliminava la cache precedente. Scenario: il bambino sblocca dei trofei, apre `/premi` (57 file in `assets/reward/`, cache-first a runtime), poi va offline; esce una patch, riapre la pagina online una volta e alla successiva apertura offline le immagini sono tutte rotte — l'esatto contrario di quanto promette il commento in `sw.js`. Il nome è ora stabile (`lascuolaamica-rewards-v1`) e non dipende dalla versione.
- fix(pwa): ogni bump di versione ri-scaricava 2,82 MB di asset immutati (106 URL di precache misurati: 5 woff2, 15 file mascotte, 17 OG jpg da ~100 KB, screenshot, icone). Una patch di sola copy costava al tablet di classe l'intero precache. Font e immagini stanno ora in `ASSETS_CACHE_NAME`, una cache stabile che `activate` non tocca; `CACHE_NAME` resta versionata per HTML, CSS, JS e JSON.

### Changed
- decisione(pwa): i `json/*.json` **restano** nella cache versionata, benché siano la parte più pesante di quanto veniva buttato via (da 848 KB per scienze a 1,49 MB per matematica, fino a ~8 MB con tutte le materie aperte). Sono contenuto che cambia con le release: servirli stale significherebbe continuare a mostrare una domanda sbagliata dopo che è stata corretta. Il ri-download riguarda solo le materie effettivamente aperte, e la correttezza vale più della banda.
- pwa: il contratto delle cache stabili è che un file sia immutabile **per nome**. Per sostituirne uno si cambia il nome del file, oppure si alza il suffisso di `ASSETS_CACHE_NAME`. Questo era già implicitamente vero per `_headers`, che marca `/assets/*`, `/icons/*` e `/screenshots/*` come `immutable` per un anno pur senza hash nei nomi: un'immagine sostituita in place restava invisibile ai visitatori di ritorno fino a un anno, senza che niente lo segnalasse. Ora `prepublish-check.sh` blocca la modifica in place di un file `woff2|ttf|svg|png|jpg|webp|avif|ico` sotto quelle cartelle se `sw.js` non contiene anche un bump di `ASSETS_CACHE_NAME`, e il vincolo è scritto sia in `sw.js` sia in `_headers`. Di conseguenza `assets/*`, `icons/*` e `screenshots/*` escono da `relevant_paths` del controllo su `APP_VERSION`: per quei file il bump di versione non serviva più a niente.
- chore: bump versione `4.12.37` → `4.12.38`. Alla prima attivazione del nuovo service worker le cache vecchie vengono eliminate una volta sola, inclusa quella dei premi con il vecchio nome: il ri-download dei 3,9 MB avviene un'ultima volta e poi mai più.

## 4.12.37 - 2026-09-05

### Fixed
- fix(quiz): il timer di avanzamento da 2200 ms accodato da `checkAnswer()` non veniva mai annullato. Uscendo dal gioco entro quella finestra dopo l'ultima risposta, il timeout scattava comunque e chiamava `openBonusPick()`, riportando l'utente dentro una partita che aveva già lasciato. Due percorsi reali: la scadenza della play window (`handlePlayWindowExpired()` alza `playWindowExpiryLock`, chiama `goStart()` e apre l'alert "Tempo di gioco terminato", ma chiuso l'alert ci si ritrova sulla schermata bonus, si gioca il bonus e `finishGame()` salva il punteggio — **il limite parentale dei 30 minuti risultava aggirabile**); e il pulsante "🏆 Classifica" nella `.header-row`, che sta fuori dai `.screen` ed è quindi sempre cliccabile. Il timer è ora in `nextStepTimer` e viene annullato in cima a `showScreen()`: l'avanzamento differito appartiene alla partita in corso, quindi qualunque cambio di schermata lo invalida. Un solo punto invece di uno per ogni via d'uscita (`goStart()`, `showLeaderboard()`, `showLevelsScreen()` passano tutti di lì, come gli altri 9 chiamanti).
- fix(inglese): il livello 3 "Campione" era `disabled` e `.locked` per tutte e quattro le classi, con il title "Livello non disponibile". `questionMatchesLevel()` combina `subareas`, `areas` e `fallbackDifficulty` in AND, e il livello chiedeva `fallbackDifficulty: [4]` mentre `json/inglese.json` contiene solo difficoltà 1, 2 e 3 (214/439/441 domande): zero corrispondenze, `poolSize: 0`, `available: false`. L'intero percorso avanzato di inglese era irraggiungibile in produzione. Portato a `fallbackDifficulty: [3]`, che con gli stessi filtri di subarea e area seleziona 96 domande.

### Changed
- test(e2e): `--interrupt` risponde a tutte e dieci le domande, esce dal gioco subito dopo l'ultima e verifica che 3 secondi dopo la schermata attiva sia ancora quella di uscita. Con il timer non annullato il test fallisce con `schermata attiva "screenBonusPick"`. La prima versione del controllo usciva dopo la *prima* risposta e non vedeva niente: in quel punto il timer chiama `loadQuestion()`, che non cambia schermata. Il bug si manifesta solo all'ultima domanda.
- test(e2e): `scripts/run_e2e.sh` gioca ora tutti e tre i livelli di inglese, non solo il primo. Un livello i cui filtri non selezionano domande resta `disabled` e il click fallisce: è esattamente il modo in cui il livello 3 sarebbe stato intercettato prima di andare in produzione.
- chore: bump versione `4.12.36` → `4.12.37`. `subject-quiz-core.js` e `js/inglese-page.js` sono in precache cache-first.

## 4.12.36 - 2026-09-05

### Fixed
- fix(quiz): la sessione "Ripassa i tuoi errori" si piantava sull'ultima domanda. `startRipassa()` costruisce `questions` dagli errori accumulati (1-9 elementi), ma `checkAnswer()` riconosceva la fine partita con `curQ >= TOTAL_Q` (costante 10): dopo l'ultima risposta il timer da 2200 ms chiamava `loadQuestion()` su `questions[N] === undefined` e `AREA_LABELS[q.area]` lanciava un `TypeError` dentro il callback, lasciando la schermata di gioco congelata con tutti i bottoni `disabled`, senza risultato né punteggio salvato. Poiché `ensureRipassaBtn()` mostra il bottone già a partire da un solo errore, il crash colpiva ogni utente al primo ripasso. Introdotta `sessionLen()` (`Math.min(TOTAL_Q, questions.length)`) e usata come lunghezza reale della sessione in `buildDots()`, `updateDots()`, `updateScoreBar()`, nel meta "Domanda X di Y", nella guardia di fine partita e nel campo `total` salvato in classifica e in `recordGame()`. La stessa guardia proteggeva anche il caso di un pool filtrato che restituisce meno di 10 domande (`buildSession()` termina con `slice(0, TOTAL_Q)` ma può produrne meno).
- fix(quiz): il contatore del punteggio mostrava `/10` fisso anche durante un ripasso da 3 domande. Il totale è ora nello span `#scoreQnTotal` e viene scritto da `updateScoreBar()` sulle 8 pagine materia.
- fix(404): `404.html` aveva lo span `.footer-version` ma era l'unica delle 23 pagine a non caricare `app-version.js`: il numero di versione nel footer restava sempre vuoto.

### Changed
- ci: `.github/workflows/prepublish.yml` non ha mai eseguito `npm run lint`. eslint e stylelint erano installati, configurati e invocabili da `npm run verify`, ma nessun workflow li chiamava: la pipeline eseguiva solo `prepublish-check.sh` (che lancia il lint *linguistico* dei contenuti) e `audit_questions_json.js`. Prova che il buco era reale: stylelint segnalava un errore su `info-pages.css:423` mai intercettato. Aggiunti `npm ci` e `npm run lint` al workflow.
- lint(css): disattivata `selector-id-pattern` in `.stylelintrc.json`. Gli id di questo progetto sono camelCase perché sono gli stessi usati da `getElementById` nel JS (`scoreQn`, `qText`, `screenGame`): la regola kebab-case di `stylelint-config-standard` è in conflitto con la convenzione del DOM del progetto, come già `selector-class-pattern` (disattivata da tempo).
- ci: `prepublish-check.sh` e `scripts/refresh_structured_data.py` enumeravano le pagine HTML in liste hardcoded, già disallineate: `tabelline.html` e `breakout.html` (più `404.html`, `cookie.html`, `privacy.html`) non esistevano quando le liste sono state scritte, quindi saltavano in silenzio i controlli di integrità e sicurezza e l'aggiornamento di `dateModified` nei blocchi JSON-LD. Entrambi ora fanno glob di `*.html`, come già faceva `scripts/sync_csp_hashes.py`. `404.html` è esente dal controllo `<noscript>` tramite una lista di eccezioni esplicita e commentata: è una pagina statica che non dipende da JS.
- test(e2e): `scripts/subject_quiz_test_harness.js` accetta `--ripassa`, che dopo la schermata risultato gioca la sessione di ripasso fino in fondo e verifica che il numero di risposte contate a risultato coincida con le domande da rivedere. Con il bug il test fallisce in attesa di `#screenResult.active`. Aggiunto il modo `ripassa` a `scripts/run_e2e.sh` (sessione `mixed` seguita dal ripasso), lo script `test:e2e:ripassa` e lo step corrispondente nel workflow E2E, che gira su ogni PR.
- fix(ci): `prepublish-check.sh` falliva a ogni esecuzione dalla 4.12.31. `check_pwa_root_only_contract` cercava le stringhe letterali `navigator.serviceWorker.register('/sw.js', {` e `importScripts('/app-version.js')`, ma il commit `b228ac5` ha instradato entrambi i sink di script URL attraverso Trusted Types (`register(trustedScriptUrl('/sw.js'), …)` e `importScripts(url)` con URL da policy): il contratto era rispettato, il grep no. Il controllo ora verifica che gli URL restino `/sw.js` e `/app-version.js` alla radice invece della forma letterale della chiamata. Con `npm run lint` appena aggiunto al workflow, un check rosso in permanenza avrebbe reso indistinguibile un fallimento vero da quello di fondo.
- fix(ci): il controllo dei pattern pericolosi analizzava anche `graphify-out/` e `docs/graphify-out/`, output del tool graphify e non codice del sito, segnalando i suoi `innerHTML`. Aggiunti ai `-prune` del `find` (come `node_modules`, `.git`, `.lighthouseci`, `export`) e a `.gitignore`.
- fix(test): `scripts/run_e2e.sh` non partiva su macOS. Con bash 3.2 e `set -u`, `"${extra[@]}"` su array vuoto è un unbound variable: la suite era eseguibile solo nella CI Ubuntu. Usato `${extra[@]+"${extra[@]}"}`.
- chore: bump versione `4.12.35` → `4.12.36`. `subject-quiz-core.js` e le 8 pagine materia sono in precache cache-first: senza bump di `CACHE_NAME` i visitatori di ritorno continuerebbero a eseguire la versione con il crash.

## 4.12.35 - 2026-09-05

### Changed
- fix(seo): card "Tabelline" nella griglia della home, in seconda posizione dopo Cervellino Spacca-Muri. Nella 4.12.34 `/tabelline` era raggiungibile solo da un link dentro il paragrafo della sezione `seo-static` di `/matematica` e da una voce della lista in fondo alla home: entrambi sotto la piega e dentro blocchi di testo, quindi quasi invisibili agli utenti e con poco peso come segnale di importanza interna. Una pagina di destinazione per il traffico del canale YouTube non può dipendere da un link nel corpo del testo. Colore Ocra (`#96631a` → `#9c6a1b`), l'unica tonalità Wada Sanzo non ancora usata dalle altre nove card: testo bianco a 5,13:1 e 4,68:1 sui due estremi del gradiente, `.card-btn` a 5,13:1 su bianco. Token `--subj-tabelline-*` in `tokens.css` e regola sotto la guardia `html:not([data-palette="okabe-ito"])`, come le altre card; la modalità accessibile resta invariata.
- chore: bump versione `4.12.34` → `4.12.35`. `index.html` e `index.css` sono in precache cache-first: senza bump di `CACHE_NAME` i visitatori di ritorno vedrebbero la home senza la nuova card.

### Notes
- decisione(schema): `/tabelline` non è stata aggiunta all'`ItemList` `#subjects` della home. Quella lista dichiara le otto materie del sito e le tabelline sono un sottoinsieme di matematica, non una materia: includerla gonfierebbe `numberOfItems` con un doppione. Il collegamento resta espresso dal `BreadcrumbList` di `/tabelline` (Home › Matematica › Tabelline).

## 4.12.34 - 2026-09-05

### Added
- feat(seo): nuova pagina `/tabelline`. Il canale YouTube "Cecilia e il Papà Mattone" ha sette video sulle tabelline (dal 2 all'8, 1.181.000 impressioni e 6,52% di CTR al 5 settembre 2026) che linkano `lascuolaamica.it` in descrizione, ma sul sito le tabelline erano solo una sezione di `/matematica`, pagina che deve competere per cinque argomenti insieme e che genera 10 impressioni in tre mesi. La landing 1:1 dà una destinazione coerente al traffico del canale e un bersaglio unico alla query. Contenuto: tabella completa 2-10 in HTML statico, griglia delle nove copertine con link ai video nella playlist, procedura di allenamento e quattro FAQ. JSON-LD: `WebPage`, `BreadcrumbList` (Home › Matematica › Tabelline), `FAQPage` con testo identico a quello visibile, e un `ItemList` di sette `VideoObject` con `uploadDate` e `duration` reali letti da YouTube.
- feat(seo): collegamento reciproco sito ↔ canale. `sameAs` del canale in `EducationalOrganization` (`index.html`) e in `ORG_SAME_AS` di `refresh_structured_data.py` perché sopravviva alla rigenerazione; link "Video su YouTube" nel footer di tutte le pagine; sezione "Canale YouTube" in `llms.txt` e `/ai-info`.
- chore(assets): nove copertine convertite in WebP 640x360 (~20 KB l'una, `loading="lazy"`) e `og-tabelline-1200x630.jpg` come montaggio 3x3 delle stesse copertine.

### Changed
- feat(ux): deep link `?area=<key>` in `subject-quiz-core.js`. Serviva perché il link dalla descrizione dei video aprisse direttamente le tabelline invece del menu degli ambiti. Implementato nel core e non in `matematica-page.js` per non violare il vincolo "nessun ramo specifico per materia": vale per ogni pagina materia. Chiave sconosciuta o non disponibile per la classe selezionata: `normalizeSelectedAreaForClass()` ricade su `mixed`, comportamento invariato.
- chore: bump versione `4.12.33` → `4.12.34`. `/tabelline` entra in `OPTIONAL_PRECACHE_URLS` di `sw.js` con strategia cache-first: senza bump di `CACHE_NAME` i visitatori di ritorno non riceverebbero la nuova pagina.

### Notes
- decisione(privacy): i video sono presentati come copertina più link, non come `<iframe>`. La CSP del sito è `default-src 'self'` senza `frame-src`, quindi l'embed richiederebbe di aprirla a `youtube-nocookie.com`, in contraddizione con il claim "nessun tracker di terze parti" dichiarato in `llms.txt` e `/per-genitori`. Conseguenza accettata: senza player in pagina Google non assegna i video rich result a `/tabelline` e Search Console può segnalare "video non trovato nella pagina". Lo schema `VideoObject` resta perché descrive correttamente risorse referenziate e non comporta penalizzazione. Soglia di riapertura: se il canale supera i 100 clic/mese verso il sito, valutare una facciata click-to-load (nessuna richiesta a YouTube prima del clic) più una riga di `frame-src`.
- decisione(seo): i link esterni restano in stessa scheda. Il gate di `prepublish-check.sh` impone `rel="noopener noreferrer"` su ogni `target="_blank"`, e `noreferrer` azzererebbe il referrer: YouTube Analytics registrerebbe il traffico dal sito come "diretto", rendendo non misurabile proprio la direzione sito → canale.
- verifica: `PLHctzIjd-9Qg` è un ID playlist valido (risponde, titolo "Tabelline con CalcOlettore, dalla 2 alla 10"), contrariamente alla nota "DA VERIFICARE" nel foglio di lavoro delle descrizioni YouTube.

## 4.12.33 - 2026-08-27

### Changed
- feat(seo): riscritti `title`/`description` di `/civica`, `/storia`, `/scienze`, `/geografia`, `/italiano` passando da head keyword generiche a long-tail già presenti nei dati GSC. L'analisi dell'export Search Console 25 mag-24 ago 2026 (909 impressioni, 37 clic) mostra che `/inglese` e `/civica` producono l'81% dei clic e che l'unica differenza strutturale fra le pagine è il `title`: le sei pagine materia sono identiche per template, lunghezza (~1200-1400 parole) e dataset (~1100 domande), ma `/inglese` è l'unica con un titolo che fa match esatto su una long-tail a bassa concorrenza (`100 domande in inglese per bambini`, pos. 4,86) invece del pattern generico `Esercizi di X | Scuola Primaria Gratis`, che compete con schede didattiche PDF consolidate. Titoli scelti sui cluster con più impressioni reali: `/civica` sui cluster `test`(18 impr.) + `domande ... con risposte`(13), fermi a pos. 21-29 e quindi la distanza più corta recuperabile del sito; `/storia` su `giochi di storia scuola primaria`(11, pos. 43,8), la cui SERP premia contenuti interattivi e non PDF; `/scienze` su `esercizi di scienze`(pos. 21, già 1 clic) con il sottotema `viventi e non viventi` che domina la SERP; `/geografia` e `/italiano` su `carte geografiche` e `grammatica`. Allineati per ogni pagina tutti gli 8 punti di contatto (`title`, `meta description`, `og:title`, `og:description`, `twitter:title`, `twitter:description`, `name` e `description` del JSON-LD), tutti i `title` sotto i 60 caratteri e le `description` sotto i 158.
- feat(seo): `description` di `/inglese` riscritte su "oltre 100 domande con risposte". La SERP delle query che portano traffico alla pagina (`domande semplici in inglese per bambini`, 15 impr. a pos. 8,47 con 0 clic) è dominata da liste di domande (`70 domande`, `54 domande`, lapbook), non da quiz: la pagina intercetta un intento di tipo "lista" con un'interfaccia a quiz, e lo snippet che prometteva solo "quiz" non convertiva nonostante la prima pagina. Claim verificato: il dataset contiene 1094 domande e la pagina ha già un `<h2>` "100 domande in inglese per bambini". Il `title` di `/inglese` è stato lasciato invariato di proposito: è l'asset che porta 20 dei 37 clic del trimestre, il rischio di regressione supera il beneficio atteso.
- chore: bump versione `4.12.32` → `4.12.33`. Le pagine materia sono in `OPTIONAL_PRECACHE_URLS` di `sw.js` con strategia cache-first: senza bump di `CACHE_NAME` i visitatori di ritorno continuerebbero a ricevere l'HTML con i vecchi metadati.

### Added
- chore(seo): archiviati in `lascuolaamica.it-audit/gsc/2026-08-27/` gli export Search Console (Coverage + Performance) e uno snapshot `onpage-baseline.txt` dei metadati pre-modifica, per poter misurare l'effetto della riscrittura a metà ottobre. Senza baseline il confronto post-stagionalità non sarebbe attribuibile.

### Notes
- decisione(seo): nessun investimento di contenuto su `/geografia` (pos. media 42,5) e `/italiano` (39,7) oltre alla riscrittura dei metadati. Da posizione 40+ l'on-page non recupera, e le rispettive SERP premiano un tipo di pagina che il sito non ha (schede PDF stampabili con soluzioni, analisi grammaticale). Soglia di riapertura: riconsiderare solo se la posizione media scende sotto 25 spontaneamente.
- decisione(seo): `/matematica` esclusa dalla riscrittura. Ha il dataset più grande del sito (1934 domande) e genera 10 impressioni in tre mesi: è un'anomalia da diagnosticare a parte, non un problema di `title` da coprire con una modifica di copy.
- analisi(seo): i "problemi critici" segnalati da Search Console sono tutti attesi e non richiedono intervento — le 12 "Pagina con reindirizzamento" sono i vecchi URL `.html` che fanno 301 corretto ai clean URL (verificato in produzione), le 3 `noindex` sono intenzionali, l'unico 404 è `villaggio.html`, pagina legacy già presente nell'export di aprile. Indicizzazione reale: 18 pagine su 20 in sitemap.
- analisi(seo): il calo percepito nel trimestre non è un calo. Posizione media migliorata da 21,1 a 16,8 fra il primo e l'ultimo blocco di 23 giorni, impressioni piatte (~9-11 al giorno); la differenza 14 → 10 clic fra gli ultimi due periodi di 28 giorni è rumore statistico a questi volumi, su un sito scolastico misurato in piena pausa estiva. La verifica va rifatta a metà ottobre, filtrando per Italia: ~110 impressioni da India, Indonesia, Vietnam e Filippine a pos. 43-45 inquinano la posizione media aggregata (14,7 Italia contro 16,0 complessiva).

## 4.12.32 - 2026-08-25

### Fixed
- fix(perf): CLS mobile fuori soglia (`/chi-siamo` 0.254 Poor, home 0.105) causata dal footer condiviso — `#questionsTotalCount` parte con l'attributo HTML `hidden` (footprint zero) e viene popolato da `renderQuestionsTotal()` (`shared.js`) dopo il paint iniziale, a larghezza mobile lo span andava a capo su più righe cambiando l'altezza del footer. Riservato lo spazio in CSS (`#questionsTotalCount[hidden]{display:inline-flex!important;visibility:hidden;min-width:22ch}` in `index.html`/`info-pages.css`, l'unico override necessario dato che `.footer-version` era già dimensionato via `.footer-link`) — verificato che il box riservato coincide con quello popolato (0px di shift su `/chi-siamo` mobile).
- fix(schema): testo `FAQPage` non combaciava col testo visibile su matematica/geografia/storia/italiano (3 risposte per pagina, item 5-7 espansi nello schema oltre il testo dell'HTML) — allineato lo schema al testo visibile 1:1 su tutte e 4 le pagine.
- fix(schema): `problemi.html` aveva 11 `<details>` visibili ma solo 7 in `FAQPage` — i 4 extra sono esempi svolti (uno per classe), non FAQ, correttamente esclusi dallo schema ma riusavano la classe `seo-faq-item` facendoli apparire come voci FAQ. Rinominati in `seo-example-item` (stile identico via selettore condiviso in `subject-quiz-theme.css`), nessun cambio visivo.
- fix(perf): trovato in test su iPhone reale — `body.info-page .wrapper` riservava solo 132px di padding-bottom per il footer fisso, ma su `/chi-siamo` (footer con più voci: contatore domande + CTA supporto) il footer va su 3 righe (169px reali), 37px in più dello spazio riservato. Il footer sovrapponeva il pulsante "Torna alla home", tagliandone il testo. Bug preesistente, indipendente dal fix CLS di questa release (stesso stato finale prima e dopo). Portato il padding a 190px con margine di sicurezza.

### Added
- feat(seo): prima immagine di contenuto del sito — anteprima gameplay di `/breakout` inserita nella sezione descrittiva della pagina, riusando l'asset `og-breakout-1200x630.jpg`. Copre il gap "zero immagini di contenuto" segnalato dall'audit SXO/visivo per la pagina più urgente. Aggiornato lo screenshot stesso in due passaggi: prima ricatturato dal gioco live perché mostrava ancora i mattoni piatti pre-restyling invece dell'attuale stile "candy"; una seconda ricattura ha poi ristretto l'inquadratura al solo riquadro di gioco (muro completo, pallina, barra, bordi), la prima versione tagliava a metà l'area vuota sotto il muro senza mostrare pallina/barra.

### Changed
- chore: bump versione `4.12.31` → `4.12.32` (CSS precachate in `sw.js` modificate: `subject-quiz-theme.css`, `info-pages.css`; bump di `CACHE_NAME` necessario).

## 4.12.31 - 2026-08-25

### Fixed
- fix(sw): `require-trusted-types-for 'script'` (introdotto in 4.12.29) blocca `navigator.serviceWorker.register()`/`importScripts()` quando riceve una stringa semplice invece di un `TrustedScriptURL` — sono entrambi "script URL sink" secondo la spec Trusted Types. Trovato durante un audit tecnico SEO in produzione (console: `This document requires 'TrustedScriptURL' assignment. The action has been blocked.`), non nei test locali dove la CSP non veniva applicata. Effetto reale: il Service Worker non si registrava più su nessun nuovo visitatore dal deploy del 16 luglio — funzionamento offline e precache silenziosamente disattivati per ~5 settimane, senza errori visibili all'utente (il sito restava comunque utilizzabile online, solo senza PWA/offline).
- fix(sw): `shared.js` crea una policy Trusted Types minima (`createScriptURL` identità, nessun input esterno: l'URL è sempre il letterale `/sw.js`) prima di chiamare `register()`. `sw.js` applica la stessa correzione al proprio `importScripts('/app-version.js')`, dato che la CSP si applica anche alla risposta HTTP di `sw.js` stesso (`_headers` usa `/*`). Fallback silenzioso alla stringa semplice se `window.trustedTypes`/`self.trustedTypes` non è disponibile (browser che non supportano Trusted Types ignorano comunque la direttiva `require-trusted-types-for`).
- chore(sitemap): `/breakout` era stata aggiunta a mano solo in `sitemap.xml`, non nella lista `PAGES` di `scripts/generate_sitemap.py` — al prossimo rilancio dello script sarebbe sparita silenziosamente. Rigenerata con date `lastmod` reali da git invece che a mano.
- chore(seo): sitemap risottomessa a Search Console via API (20 URL, zero errori); URL Inspection su `/breakout` conferma robots/canonical/meta corretti (non ancora indicizzata da Google, atteso per una pagina pubblicata lo stesso giorno). Richiesta di indicizzazione diretta via Indexing API non riuscita: l'account di servizio SEO non ha permessi da Proprietario su Search Console (serve intervento manuale dell'utente se lo si vuole abilitare).

### Changed
- chore: bump versione `4.12.30` → `4.12.31` (`sw.js` modificato, bump di `CACHE_NAME` necessario per far ripartire la registrazione sui client che l'avevano già persa).

## 4.12.30 - 2026-08-25

### Added
- feat(breakout): nuova pagina `/breakout` — gioco arcade "Cervellino Spacca-Muri" ispirato a Breakout/Arkanoid, motore Canvas 2D vanilla in `js/breakout.js` (nessuna dipendenza nuova). Barra/pallina/muro di 8 file (4 fasce colore, 1/3/5/7 punti), 3 vite, velocità progressiva (dopo 4 colpi, poi altri 12, poi al contatto con le due fasce più alte), barra dimezzata permanentemente per la vita corrente se la pallina sfonda il muro superiore. Frecce da desktop, drag touch da mobile/tablet, sotto-passi di fisica dimensionati sul raggio pallina per evitare tunneling ad alta velocità.
- feat(breakout): le domande di bonus e salva-pallina pescano dallo stesso pool delle 8 materie (`json/*.json` via `questions-loader.js`), filtrato per la classe scelta a inizio partita; pool mescolato e consumato senza ripetizioni nella sessione, ricaricato solo al cambio classe.
- feat(breakout): 4 bonus (barra larga, +1 vita, distruggi un colore, pallina appiccicosa) — la capsula che cade va presa con la barra ma si attiva solo rispondendo bene a una domanda, altrimenti va persa; ogni bonus temporizzato (15s, countdown a schermo) si può riattivare per estendere la durata. Se la pallina cade, una domanda a sorpresa la riattacca alla barra prima di scalare una vita, disponibile a ogni pallina persa.
- feat(rewards): 10 trofei dedicati a Cervellino Spacca-Muri in `js/rewards.js` (`recordBreakout`), sotto-stato separato dai contatori materia nello stesso `STORAGE_KEY` — giocare al gioco non altera "partite totali"/"materie giocate" dei trofei quiz. Registrazione progressiva (muro abbattuto, salvataggio, nuovo bonus scoperto), non solo a fine partita: sistemati tutti i varchi che facevano perdere il progresso (Ricomincia, Cambia classe, timer scaduto, cambio scheda) tramite `flushBreakoutProgress()` con invio a delta, idempotente sul conteggio partite.
- feat(a11y): overlay domanda con focus trap completo (Tab/Shift+Tab intrappolati, focus iniziale sulla prima opzione, ripristino del focus precedente alla chiusura) — la sola `aria-modal` non basta, i browser non impediscono a Tab di uscire dal dialog.
- feat(seo): `BreadcrumbList` e `FAQPage` JSON-LD su `/breakout` (5 domande, testo `<details>` e schema allineati 1:1), sezione dedicata in `llms.txt`, card in homepage.
- style(breakout): mattoni/pallina/barra ridisegnati in stile "candy" (gradienti pre-renderizzati su canvas offscreen, riusati via `drawImage` — più leggero del ridisegno per-frame precedente), occhietti sulla barra che seguono la pallina, capsule colorate per tipo, particelle e punteggio volante alla distruzione di un mattone, squash/stretch su pallina e barra agli urti. Tutti gli effetti decorativi rispettano il toggle "riduci animazioni" del sito e `prefers-reduced-motion`; la fisica di gioco non è mai interessata.
- style(breakout): palette mattoni dal registro Wada Sanzo (Sea Green/Blue/Orange Yellow/Jasper Red) più vivace dei token testo del sito — lecito perché i mattoni sono grafica di gioco (WCAG 1.4.11, soglia 3:1 non-text), non testo. Introdotti token separati `--breakout-feedback-ok`/`-ko` per l'overlay domanda (dove il colore fa da sfondo a testo bianco, resta ≥4.5:1) e varianti scurite per punteggio volante/simbolo capsula, per non ereditare i colori mattone ora troppo chiari in quei contesti testuali. Modalità Okabe-Ito invariata: stessi 4 colori certificati di prima.

### Fixed
- fix(a11y): `border-radius` del pulsante "Continua" nell'overlay domanda veniva schiacciato da una regola `:focus-visible` globale ogni volta che il pulsante riceveva il focus automatico — dichiarato un `border-radius` esplicito in `breakout.css` (che carica dopo, stessa specificità) per vincere la cascata.
- fix(ux): popup "nuovo premio" (`rewards.css`, posizionato in basso su tutte le pagine) cadeva sopra la barra di gioco su `/breakout`, dove il canvas riempie gran parte dello schermo — override scoped a `body.subject-breakout` che lo sposta in alto.
- fix(content): refuso "decomponitori" → "decompositori" in una domanda di scienze (`json/scienze.json`); refuso "righell" → "righello" ripetuto in 7 domande di problemi (`json/problemi.json`), stesso template generato.

### Changed
- chore: bump versione `4.12.29` → `4.12.30` (nuova pagina `/breakout` aggiunta a `OPTIONAL_PRECACHE_URLS` di `sw.js` insieme a `breakout.css`/`js/breakout.js`; bump di `CACHE_NAME` invalida automaticamente la cache di chi aveva già visitato il sito prima del rilascio).

## 4.12.29 - 2026-07-16

### Changed
- chore(admin): rimossa la cartella `admin/` (editor esercizi interno con auth token client-side) — non era mai in `OPTIONAL_PRECACHE_URLS`/deploy pubblico (già escluso da `export_for_cloudflare.sh`), nessun link nel sito la referenziava. Rimossi anche i riferimenti dead in `README.md`, `docs/wiki/Architettura.md`, `_headers` (`/admin/*`) e `scripts/export_for_cloudflare.sh` (`--exclude 'admin/'`, ora superfluo).
- perf(shared): `UPDATE_LOG` (30KB, 32% di `shared.js`) estratto in `json/changelog.json`, caricato via `fetch` lazy solo al click su "Ultimi aggiornamenti" invece di essere bundlato ed eseguito su ogni page load. `shared.js` passa da 95KB a 65KB. `scripts/check_update_log.js` e `scripts/audit_questions_json.js` aggiornati per il nuovo formato.
- security(headers): CSP `require-trusted-types-for 'script'` (codebase già a zero `innerHTML`/`insertAdjacentHTML`), `preload` su HSTS, regola eslint `no-restricted-properties` per vietare `innerHTML`/`insertAdjacentHTML` e prevenire regressioni.
- chore: bump versione `4.12.28` → `4.12.29` (nessuna pagina in `OPTIONAL_PRECACHE_URLS` impattata: cambi su file core già in `CORE_PRECACHE_URLS` di `sw.js`, invalidati automaticamente dal bump di `CACHE_NAME`).

## 4.12.28 - 2026-07-06

### Changed
- style(privacy): `.updated-note` (nuova classe in `info-pages.css`, usata da `privacy.html` e `cookie.html`) aggiunge `margin-top: 24px` al paragrafo "Ultimo aggiornamento", che risultava troppo attaccato al paragrafo precedente (blocco "Bambini" in privacy, "Come cancellare i dati" in cookie) — nessuna regola di spaziatura dedicata esisteva prima in `.modal-body p`.
- chore: bump versione `4.12.27` → `4.12.28` (`/privacy` e `/cookie` in `OPTIONAL_PRECACHE_URLS` di `sw.js`, contenuto/CSS modificato).

## 4.12.27 - 2026-07-06

### Changed
- content(privacy): `per-genitori.html` — aggiunto rimando contestuale a `Privacy Policy` e `Cookie Policy` nella sezione "Sicurezza e privacy" (prima i link erano solo nel footer), dove il genitore legge dei temi privacy; così la sfumatura sui dati tecnici del provider è a un clic. Allineata la formulazione del primo bullet ("nessun dato personale raccolto" → "…tramite le funzionalità del sito") a quella delle policy corrette in 4.12.26.
- chore: bump versione `4.12.26` → `4.12.27` (`/per-genitori` è in `OPTIONAL_PRECACHE_URLS` di `sw.js`, contenuto modificato).

## 4.12.26 - 2026-07-06

### Changed
- content(privacy): revisione di conformità GDPR/ePrivacy di `privacy.html` e `cookie.html` (sito rivolto a minori). Aggiunta la sezione **Titolare del trattamento** con identità (Mattia Boero) e contatto (`supporto@lascuolaamica.it`), assente prima e richiesta dall'Art. 13 GDPR. Riformulato "non raccoglie dati personali" (troppo assoluto): esplicitato che l'hosting **Cloudflare** può trattare dati tecnici come l'indirizzo IP nei log del server per sicurezza/erogazione, in qualità di responsabile, con garanzie adeguate (Clausole Contrattuali Standard) per trasferimenti extra-UE. Aggiunta sezione **Bambini** (Art. 8 GDPR non applicabile in assenza di trattamento su consenso → nessun age-gate; invito ai genitori). In `cookie.html` esplicitato che `localStorage` è tecnico e strettamente necessario → esente da consenso, nessun banner richiesto; aggiunto rimando ai dati tecnici del provider. Aggiunta data "Ultimo aggiornamento" visibile su entrambe e `dateModified` JSON-LD → `2026-07-06`.
- chore: bump versione `4.12.25` → `4.12.26` (`/privacy` e `/cookie` sono in `OPTIONAL_PRECACHE_URLS` di `sw.js`, contenuto modificato).

## 4.12.25 - 2026-07-05

### Changed
- content(seo-audit): risolto finding "Low" da audit SEO — meta description di `chi-siamo.html` era 153 caratteri, vicina alla soglia di troncamento SERP (~155-160). Accorciata a 137 caratteri mantenendo parole chiave e senso ("Chi siamo: La Scuola Amica è una piattaforma educativa gratuita per la scuola primaria. Missione, metodo didattico e principi di privacy."). `og:description`/`twitter:description`/JSON-LD `description` restano invariate (già distinte e non impattate).
- chore: bump versione `4.12.24` → `4.12.25` (`/chi-siamo` è in `OPTIONAL_PRECACHE_URLS` di `sw.js`, contenuto modificato).

Con questo si chiudono tutti i finding aperti dell'audit SEO del 2026-07-05 (vedi `lascuolaamica.it-audit/`): 5 fix consegnati in giornata (render-blocking CSS, regressione CLS, parità FAQ civica, indicizzazione GSC di 3 URL richiesta manualmente, meta description chi-siamo).

## 4.12.24 - 2026-07-05

### Added
- content(seo-audit): risolto finding "Medium" da audit SEO — `civica.html` aveva solo 4 coppie FAQ Question/Answer contro le 7-8 delle pagine materia gemelle (matematica, inglese, ecc.), profondità inconsistente nel cluster subject. Aggiunte 3 nuove FAQ (classe minima per iniziare, possibilità di scegliere un singolo ambito, contenuto dell'ambito "Strada e Gentilezza") sia nel JSON-LD `FAQPage` sia nella sezione `<details>` visibile, mantenendo l'allineamento 1:1 tra i due richiesto per rich-result eligibility. Ora 7 Q&A, parità raggiunta. Verificato: JSON-LD valido (parse + count), rendering preview corretto, nessun errore console.
- chore: bump versione `4.12.23` → `4.12.24` (`/civica` è in `OPTIONAL_PRECACHE_URLS` di `sw.js`, contenuto modificato).

## 4.12.23 - 2026-07-05

### Fixed
- fix(perf): regressione CLS mobile introdotta dal fix 4.12.22. Rendere `fonts.css` lazy-loaded (via `js/lazy-css.js`) rompeva l'ottimizzazione anti-CLS già presente nel CSS: `fonts.css` contiene, oltre ai veri `@font-face`, i font di fallback con metriche allineate (`Nunito Fallback`, `Fredoka One Fallback` — `ascent-override`/`descent-override`/`size-adjust` calcolati apposta) usati come secondo nome nello stack `font-family` (es. `'Nunito','Nunito Fallback',sans-serif`). Con `fonts.css` bloccante, il first paint usava già il fallback allineato; reso lazy, il first paint cadeva sul generico `sans-serif`/`cursive` non allineato, e lo swap al fallback allineato (poi al font vero) causava un layout shift reale — confermato con dato Lighthouse via PageSpeed Insights API: CLS mobile 0.165-0.183 ("Needs Improvement"), causa esatta "Web font loaded" su `<main>` (font Nunito 700/900), identificata dall'audit `layout-shifts`/`cls-culprits-insight` di Lighthouse, non da ipotesi. Rimesso `fonts.css` come `<link rel="stylesheet">` bloccante su tutte le 20 pagine; `rewards.css` resta l'unico file lazy-loaded via `js/lazy-css.js` (nessuna dipendenza da font-metric fallback, sicuro da ritardare). Verificato in preview: font e stile premi corretti, nessun errore console.
- chore: bump versione `4.12.22` → `4.12.23` (`js/lazy-css.js` modificato, cache-relevant).

## 4.12.22 - 2026-07-05

### Changed
- perf(seo-audit): risolto finding "High" da audit SEO — 5 stylesheet bloccanti nell'`<head>` di ogni pagina (`tokens.css`, `[page].css`/`subject-quiz-theme.css`/`info-pages.css`, `utilities.css`, `rewards.css`, `fonts.css`) ritardavano il first paint. `fonts.css` e `rewards.css` (i due meno critici per il contenuto above-the-fold: il primo gestisce solo `@font-face` con `font-display: swap` già attivo, il secondo stile del widget premi/toast, visibile solo a fine quiz o sotto la piega) ora vengono iniettati dinamicamente da un nuovo script esterno `js/lazy-css.js` (CSP-safe, nessun inline handler: il CSP del sito è `script-src 'self'` senza `unsafe-inline`, quindi la tecnica preload+`onload` inline non era praticabile). I due file restano comunque `<link rel="preload" as="style">` per non perdere il prefetch anticipato del browser. Riduce a 3 (o 4 su `faq.html`) gli stylesheet realmente bloccanti per pagina. Verificato in preview su `index.html`, `matematica.html`, `premi.html`: nessuna regressione visiva, nessun errore console, stile premi/font applicati correttamente. Il sito richiede comunque JS per funzionare (messaggio `<noscript>` esplicito), quindi nessun utente senza JS perde stili che non vedrebbe comunque.
- chore: aggiunto `/js/lazy-css.js` a `CORE_PRECACHE_URLS` in `sw.js` per mantenere la disponibilità offline di `fonts.css`/`rewards.css`.
- chore: bump versione `4.12.21` → `4.12.22` (`sw.js` precache modificato).

## 4.12.21 - 2026-07-05

### Fixed
- fix(contenuto): `UPDATE_LOG` (`shared.js`) era rimasto indietro di 2 release (4.12.19, 4.12.20) — segnalato da utente (popup "Info" mostrava ancora 4.12.18). Terza occorrenza dello stesso bug (già visto e "risolto" manualmente in 4.12.17 e 4.12.18): la regola "l'etichetta della voce più recente deve coincidere con `APP_VERSION`" viveva solo in prosa nel changelog, senza alcun controllo automatico, quindi si perde ogni volta che una release viene fatta pensando ad altro (in questo caso: audit contrasto WCAG e accessibilità screen reader). Aggiunta voce consolidata per 4.12.19-4.12.21.

### Added
- test(contenuto): nuovo gate bloccante `scripts/check_update_log.js` (`npm run check:update-log`) — verifica che la versione massima citata nella prima voce di `UPDATE_LOG` (`shared.js`) coincida con `APP_VERSION` (`app-version.js`). Agganciato in `prepublish-check.sh` subito dopo `check_sw_precache.js`. Verificato iniettando un mismatch di proposito: blocca correttamente, e torna verde una volta corretto. Questo era l'anello mancante — le prime due volte il problema era stato risolto solo nei dati, mai nel processo che lo genera.

### Changed
- chore: bump versione `4.12.20` → `4.12.21` (`shared.js` precachato).

## 4.12.20 - 2026-07-04

### Fixed
- fix(a11y-audit): audit manuale oltre Lighthouse (R6) — trovato un bug reale non rilevabile da tool automatici. Il pannello "Tempo di gioco" (`shared.js`, `ensurePlayWindowPanel`) aveva `aria-live="polite"` + `aria-atomic="true"` sull'intera `<section>`, e il countdown al suo interno si aggiorna ogni secondo per tutta la sessione di 30 minuti: uno screen reader avrebbe riletto l'intero paragrafo ("Timer attivo: puoi giocare liberamente...") una volta al secondo, non stop, mentre si gioca. Rimosso `aria-live` dalla sezione; aggiunta una regione `sr-only` dedicata che annuncia solo ai cambi di fase reali (idle → attivo → cooldown → scaduto), non ai tick del countdown. Verificato con simulazione isolata: 4 annunci su 7 render (3 tick nella stessa fase correttamente silenziosi).
- fix(a11y-audit): i pulsanti risposta corretta/sbagliata comunicavano lo stato solo via icona CSS `::after` (`✓`/`✕`, content generato via CSS — non affidabilmente esposto agli screen reader) e classe colore. Aggiunto helper `markAnswerState()` in `subject-quiz-core.js` che aggiorna anche `aria-label` del bottone (" (risposta corretta)"/" (risposta sbagliata)") per entrambi i flussi domanda standard e bonus. Nota: un primo tentativo aggiungeva uno `span.sr-only` come figlio, ma i bottoni risposta hanno sempre `aria-label` esplicito impostato da `renderAnswerButtonText` (anche in modalità bilingue) che sovrascrive qualsiasi contenuto figlio nel nome accessibile — corretto per aggiornare `aria-label` direttamente. Verificato con simulazione isolata su caso standard e bilingue.
- fix(a11y-audit): aggiunto `role="status"` mancante su `#qExplanation` (creato dinamicamente da A1) per coerenza con `#feedback`, che lo ha già nel markup statico.
- chore: bump versione `4.12.19` → `4.12.20` (JS precachato modificato).

## 4.12.19 - 2026-07-04

### Fixed
- fix(a11y-contrasto): `#questionsTotalCount` (contatore domande nel footer di `index.html`/`chi-siamo.html`) falliva WCAG AA — `.footer-meta` (`utilities.css`) applicava `opacity: 0.78` sopra il colore già conforme di `.footer-link`, portando il contrasto reale da 5.43:1 a 3.62:1 (rilevato da Lighthouse su `chi-siamo`, unica pagina delle 5 monitorate sotto 1.0 in accessibilità). Rimossa l'opacity: l'opacità su testo si mescola col colore di sfondo sottostante e ne abbassa il contrasto in modo dipendente dalla superficie, un pattern fragile per elementi mostrati su più pagine/contesti. Verificato in preview: colore reso `rgb(110,99,87)`, contrasto 5.86:1.
- chore(css): rimossi da `tokens.css` i token dichiarati nella Fase 0 del restyle Wada Sanzo e mai consumati da nessuna regola: `--radius-sm`, `--radius-pill`, `--space-1..5`, `--fs-h1/h2/body/q/small`, `--lh-tight/body`, `--fw-body/strong/btn`, `--shadow-btn`, `--t-fast/base`, `--ws-shadow-warm` (14 dichiarazioni). Verificato con grep su tutti i CSS/JS/HTML prima della rimozione; i token realmente usati (`--radius-md/lg`, `--shadow-card`, tutti i `--ws-*` rimanenti, `--subj-*`, `--info-blue*`) restano invariati.
- chore: bump versione `4.12.18` → `4.12.19` (CSS precachato modificato).

## Non rilasciato

### Fixed
- docs: `docs/wiki/Home.md` riportava ancora "7.375 domande" (reale 9.879) e `CONTRIBUTING.md` la stessa cifra stale più un elenco "aree meno coperte" (inglese/civica/problemi) non più accurato — verificato via `json/index.json` che oggi le aree più scoperte sono scienze (1.024) e inglese (1.094), non civica (1.121) né problemi (1.361, seconda materia più coperta). Corretti entrambi; `CONTRIBUTING.md` ora rimanda a `reports/coverage.md` invece di elencare cifre che si stanno per sfasare di nuovo.
- docs: `docs/wiki/Architettura.md` non documentava nessuna delle funzioni quiz A1-A4/B1/C1 (spiegazione risposta, difficoltà adattiva, ripassa errori, filtro sotto-ambito, streak feedback, overlay progressi) né la strategia di precache lazy dei JSON materia introdotta in 4.12.12. Aggiunta tabella funzioni con chiavi storage/opt-out e nota sw.js aggiornata.
- docs: `README.md` sezione "Come funziona" non menzionava le stesse funzioni quiz A1-A4/B1/C1. Aggiunto paragrafo riassuntivo.
- fix(gate): `relevant_paths` in `check_pwa_version_bump_for_precache_changes` (`prepublish-check.sh`) usava il pattern bare `*.js`, che secondo la semantica pathspec di git matcha anche file in sottocartelle come `scripts/*.js` — non precachati, mai pensati per triggerare il check. Scoperto perché il commit C3 (aggiunta di `scripts/check_sw_precache.js`) ha fatto fallire retroattivamente il gate al giro successivo. Aggiunto pathspec negativo `:!scripts/*.js` per escluderli esplicitamente.

### Added
- test(pwa): nuovo gate bloccante `scripts/check_sw_precache.js` (`npm run check:sw-precache`) — verifica che ogni path in `CORE_PRECACHE_URLS`/`OPTIONAL_PRECACHE_URLS` (`sw.js`) corrisponda a un file reale su disco. Prima un path morto in `OPTIONAL_PRECACHE_URLS` falliva silenziosamente (try/catch ingoia l'errore per non bloccare l'install), producendo 404 invisibili in produzione. Verificato che rilevi e blocchi un path rotto iniettato di proposito, sia a livello di script standalone sia dentro `npm run verify` completo. Agganciato in `prepublish-check.sh` subito dopo gli altri controlli PWA. Nessun bump versione (`scripts/`/`prepublish-check.sh` non precachati).

## 4.12.18 - 2026-07-04

### Fixed
- fix(contenuto): la voce più recente di `UPDATE_LOG` (`shared.js`) descriveva sempre la release *precedente* a `APP_VERSION` — segnalato da utente (versione 4.12.17, changelog fermo a "Release 4.12.16"). Causa: la voce viene scritta per riassumere il fix appena fatto, poi la STESSA commit bumpa la versione per invalidare la cache di `shared.js`, disallineando l'etichetta di un passo ogni volta. D'ora in poi l'etichetta della voce più recente deve coincidere con `APP_VERSION` finale del commit, non con la release del fix che la genera. Verificato in browser: `app-version.js` e prima voce di `shared.js` ora entrambi `4.12.18`.
- chore: bump versione `4.12.17` → `4.12.18` (`shared.js` precachato).

## 4.12.17 - 2026-07-04

### Fixed
- fix(contenuto): il log "Ultimi aggiornamenti" mostrato in Info (`UPDATE_LOG` in `shared.js`) era fermo alla release 4.10.2 (28 maggio 2026) — segnalato da utente, ~40 release senza voce nel log da allora. Aggiunte 6 voci narrative per gli utenti (parenti/insegnanti) che riassumono i punti salienti reali di 4.11.0→4.12.16: le 5 nuove funzioni quiz (spiegazione risposta, difficoltà adattiva, ripassa errori, filtro sotto-ambito, progressi), l'espansione del dataset a 9.879 domande, lo streak feedback, le pagine per genitori/insegnanti arricchite, e il lavoro di oggi (fallback offline, PWA più leggera, contrasto WCAG, fix Okabe-Ito). Non un'entry per patch (sarebbe ~40 voci illeggibili): consolidate per rilascio realmente user-facing, come già fatto in passato per il gap 4.6.8→4.9.0 (vedi entry 4.9.1 esistente).
- chore: bump versione `4.12.16` → `4.12.17` (`shared.js` precachato).

## 4.12.16 - 2026-07-04

### Fixed
- fix(a11y-okabe): risolto leak del colore di marca per-materia nella modalità accessibile Okabe-Ito. Gli 8 blocchi `body.subject-X` in `subject-quiz-theme.css` dichiaravano `--accent-1/2/3` senza guardia (intenzionalmente, per lasciare ereditare `--bg-1/2/3`/`--card-bg`/`--text-main` a Okabe-Ito), ma nello stesso blocco `--accent-1/2/3` finiva per sovrascrivere il palette Okabe reale (`#0072B2`/`#009E73`) col colore di marca della materia (es. matematica mostrava viola `#7b43ff` invece del blu Okabe). Rimossi `--accent-1/2/3` dagli 8 blocchi non guardati — restano solo bg/card-bg/text-main come da intento originale, invariato. In standard mode nessun impatto: `--accent-1/2/3` arriva già dal blocco guardato Wada esistente. Verificato in browser su 4 materie (matematica, inglese, problemi, civica): Okabe-Ito ora mostra `#0072B2`/`#009E73` uniformemente; standard mode identico a prima.
- fix(a11y-okabe): l'accent-2 ufficiale Okabe-Ito (`#009E73`) non raggiunge 4.5:1 su sfondo chiaro — senza alterare il valore canonico (citazione scientifica), aggiunto override scoped solo Okabe-Ito per i selettori dove accent-2 è colore di testo (`.icon-btn`, `.seo-static h2`, `.seo-faq-item summary`, `.related-subjects h2/a`, `.class-selector-label`/`.levels-title`) verso `--text-main` (per-materia, verificato 12.16–15.99:1 su tutte le 8). `.btn-replay` (accent-2 come sfondo con testo bianco) scurito solo in Okabe-Ito con lo stesso pattern `color-mix` già usato da `.start-btn`.
- fix(css): `body.subject-inglese` aveva `--accent-1`/`--accent-2` invertiti rispetto alla convenzione delle altre 7 materie, costringendo `inglese.css` a 6 regole di compenso (`.back-btn`, `.icon-btn`, `.class-btn.selected`, `.btn-replay`, `.btn-home`, `.modal-body h3`) che referenziavano la variabile "sbagliata" apposta. Rimosse tutte e 6 (ora ridondanti, il tema condiviso copre identicamente): `inglese.css` eredita gli stessi default delle altre materie. Mantenute le personalizzazioni genuinamente uniche di inglese (rainbow class-btn, level-card CEFR, levels-wrap, score-pill.ok/ko, level-badge) non toccate dal problema.
- chore: bump versione `4.12.15` → `4.12.16` (CSS precachato modificato).

## 4.12.15 - 2026-07-04

### Fixed
- fix(contenuto/civica): riformulato distrattore innaturale "Ridire in giro il problema di salute" (domanda diritto alla salute, classe 3) in "Raccontare in giro il problema di salute" — segnalato da utente come confuso in gioco, letto erroneamente come refuso di "ridere".
- fix(ui): aggiunto `margin-top: 10px` a `.bonus-note` (`subject-quiz-theme.css`) — il testo "Se sbagli il bonus, il punteggio resta invariato." era attaccato al pulsante "Tieni il punteggio e salta bonus" sopra (nessun margine per via del reset globale `* { margin: 0 }`). Verificato in preview su civica, stesso markup condiviso da tutte e 8 le materie.
- chore: bump versione `4.12.14` → `4.12.15` (CSS precachato modificato).

## 4.12.14 - 2026-07-04

### Fixed
- fix(a11y-contrasto): `accent-2` falliva WCAG AA 4.5:1 su tutte le 8 materie in modalità standard (testo reale su `.icon-btn`, `.seo-static h2`, `.seo-faq-item summary`, `.related-subjects h2/a` — misurato con font-size/weight reali in browser, non dedotti). `accent-1` falliva anche su geografia (4.02), scienze (4.04) e problemi (3.22, il peggiore). Scuriti gli 11 token in `tokens.css` (`--subj-*-a`/`--subj-*-b`) mantenendo la stessa tonalità fino a raggiungere ≥4.5:1 su bianco; gli altri 5 valori già conformi restano invariati. Verificato in browser su tutte le 8 materie (back-btn e icon-btn, i due selettori più a rischio): tutti ora tra 4.53 e 5.33. Nessun impatto su modalità Okabe-Ito (i token toccati sono `--subj-*-a/b`, consumati solo dal blocco standard-mode guardato; scoperto peraltro — separatamente, non toccato qui — che i blocchi `body.subject-X` non guardati fanno leak del colore di marca anche in Okabe-Ito: task di follow-up aperto).
- chore: bump versione `4.12.13` → `4.12.14` (CSS precachato modificato).

## 4.12.13 - 2026-07-04

### Fixed
- fix(fallback): `civica`, `inglese` e `problemi` non avevano NESSUNA banca di domande statica di riserva (`js/*-page.js`) — se il fetch di `json/index.json`/`json/<materia>.json` falliva (offline al primissimo avvio, rete assente), il quiz restava con zero domande invece di degradare a un contenuto minimo. Ora hanno reale contenuto di fallback generato campionando `json/civica.json` (60 domande, 4 aree), `json/problemi.json` (20 domande) e `json/inglese.json` (102 domande, 17 aree) — solo domande a bassa difficoltà, già passate dal pipeline di qualità corrente (dedup, difficoltà, lint), non testo scritto a mano. Formato identico alle banche già funzionanti (matematica/storia/scienze/italiano/geografia): `{ q, a, d }`. Verificato: sintassi JS valida, `eslint` pulito, `npm run verify` passa, tutte le pagine materia sotto il limite di 250 righe.
- chore: bump versione `4.12.12` → `4.12.13` (JS pagine materia precachati modificati).

## 4.12.12 - 2026-07-04

### Changed
- perf(pwa): rimossi i 8 `json/<materia>.json` (~7.9MB totali) da `OPTIONAL_PRECACHE_URLS` in `sw.js`. Prima venivano scaricati TUTTI all'install del service worker, anche le materie che l'utente non avrebbe mai aperto. Restano cacheable via `isSameOriginStaticAsset` (estensione `.json` già coperta dalla regex statica): ogni materia viene ora salvata offline al primo fetch reale della pagina, non prima. `json/index.json` resta in `CORE_PRECACHE_URLS` (piccolo, necessario alla home per il conteggio totale domande). Verificato in preview: dopo install solo `index.json` è in cache; dopo la visita a `/matematica` anche `matematica.json` viene cachato, gli altri 7 restano assenti finché non si visita quella materia.
- chore: bump versione `4.12.11` → `4.12.12` (strategia di precache del service worker modificata).

## 4.12.11 - 2026-07-04

### Changed
- perf(css): introdotto token condiviso `--info-blue`/`--info-blue-rgb` (`tokens.css`, #2d6cdf / `45 108 223`) per il blu informativo ricorrente (box "per genitori e insegnanti", `.play-window-*`, `.area-more-btn`, link/pill FAQ e premi) finora hardcoded in ~20 punti distinti tra `subject-quiz-theme.css`, `utilities.css`, `index.css`, `faq.css`, `rewards.css`. Sostituiti tutti gli usi letterali (`#2d6cdf`, `rgba(45, 108, 223, alpha)`) con `var(--info-blue)`/`rgba(var(--info-blue-rgb) / alpha)`; non toccate le dichiarazioni `--accent-2`/`--civ-b`/`--sci-b` che condividono lo stesso hex per altra semantica (colore per-subject, non "info box" generico). Zero cambio visivo: verificato in preview su index/faq/inglese, incluso il valore renderizzato in modalità Okabe-Ito (identico, il token non è palette-scoped).
- chore: bump versione `4.12.10` → `4.12.11` (CSS precachato modificato).

## 4.12.10 - 2026-07-04

### Changed
- perf(css): rimosse da `inglese.css` 83 regole duplicate/morte (1198 → 611 righe). 76 erano byte-identiche a `subject-quiz-theme.css` (waste puro, rischio drift su future modifiche condivise); 5 (`.seo-static`/`::before`/`h2`, `.seo-faq-item`, `.seo-faq-item summary`) erano già inerti perché shadowate da regole più specifiche `html:not([data-palette="okabe-ito"]) body.subject-inglese ...` aggiunte dal restyle Wada Sanzo (Fase 4) più avanti nello stesso file; 2 (`.si .n`/`.si .l`) erano dead code senza alcun markup corrispondente. Mantenute intatte tutte le personalizzazioni deliberate della pagina inglese (rainbow class-btn per classe, level-card CEFR con stati locked/hover, levels-wrap decorativo, seo-100-domande, differenze di colore legate ai token `--accent-1`/`--accent-2` invertiti per questo subject). Verificato in preview: nessuna differenza visiva, nessun errore console, stati locked/hover/seo confermati via inspect.
- chore: bump versione `4.12.9` → `4.12.10` (CSS precachato modificato).

## Non rilasciato

## 4.12.9 - 2026-07-04

### Changed
- perf(favicon): sostituito `favicon.svg` — era un export raster (PNG 1254×1254 imbustato in base64 dentro tag `<svg><image>`, 1.1MB) con un vero SVG vettoriale (path disegnati, Adobe Illustrator export, 6.5KB). Stesso path pubblico `/favicon.svg`, nessun link da aggiornare. Riduzione ~99% del peso scaricato da ogni visitatore nuovo.
- chore: bump versione `4.12.8` → `4.12.9` (asset statico modificato, cache browser/CDN da invalidare).

## 4.12.8 - 2026-07-03

### Changed
- a11y(contrasto): scuriti gli stop chiari dei gradienti dei pulsanti risposta blu/verde/rosso (palette standard Wada Sanzo, `subject-quiz-theme.css` blocco `html:not([data-palette="okabe-ito"])`) così che il testo bianco superi WCAG AA 4.5:1 su tutto il pulsante, non solo sulla metà scura. Prima il testo bianco falliva sullo stop chiaro (2.94–3.52); ora passa su entrambi gli stop (blu 5.33/4.77, verde 6.17/4.73, rosso 5.77/4.93). Il pulsante ambra (testo scuro) era già conforme e resta invariato. Modalità **Okabe-Ito non toccata**. Cambio visivo minimo: pulsanti leggermente più profondi.
- a11y(contrasto): sottotitolo home `.main-sub` da `rgba(255,255,255,.85)` a `#fff` (margine di contrasto in più sul gradiente cielo, nessun impatto visivo percepibile).
- chore: bump versione `4.12.7` → `4.12.8` (HTML/CSS precachati modificati); hash CSP degli stili risincronizzati per lo `<style>` inline di `index.html`.

### Note
- Audit UX/accessibilità completo in `reports/ux-audit-2026.md`. Il conteggio domande nel footer usa già `Intl.NumberFormat('it-IT')` (separatore migliaia corretto in produzione): nessuna modifica necessaria.

## 4.12.7 - 2026-07-03

### Changed
- perf(font): ridotto il preload dei font sulle 8 pagine materia (matematica, inglese, problemi, civica, geografia, storia, scienze, italiano) da 5 a 3 pesi critici (Fredoka-700, Nunito-800, Nunito-900). Rimossi i preload di Nunito-regular (peso mai usato in `subject-quiz-theme.css`) e Nunito-700 (usato solo per `.result-msg` post-risposta, non above-the-fold). Le dichiarazioni `@font-face` restano invariate: i pesi non più precaricati continuano a caricare on-demand se richiesti, con priorità di rete più bassa. Verificato su preview: nessun FOUT visibile sul titolo, nessun errore console. Bump versione `4.12.6` → `4.12.7` (HTML precachato modificato).

## Non rilasciato

### Changed
- fix(csp): `sync_csp_hashes.py` ora hasha solo gli script **eseguibili** (`type` assente/`text/javascript`/`module`/`importmap`), non più i blocchi `application/ld+json`. Tutti i 48 `<script>` inline del sito sono data block JSON-LD (dati strutturati SEO), che il browser non esegue e che CSP `script-src` non governa: i loro hash erano inutili e creavano fragilità: ogni modifica a date/conteggi/FAQ nei JSON-LD rompeva la CSP e imponeva un resync (vedi A1/A2). `_headers` `script-src` passa da 46 hash a solo `'self'` (hash `style-src` invariati). Nessun impatto su produzione: i data block non erano comunque soggetti a enforcement. Nessun bump versione (`_headers`/`scripts/` non precachati).
- chore(build): aggiunto script npm `freshness` (`refresh_structured_data.py` → `generate_sitemap.py` → `sync_csp_hashes.py`) e agganciato a `prepublish-check.sh` prima della validazione di `sitemap.xml`, cosicché il gate di rilascio rigeneri sempre `lastmod`/`dateModified` dai timestamp reali dei file invece di lasciarli stale. Rigenerati `sitemap.xml` e i `dateModified` JSON-LD delle pagine con contenuti allineati alle modifiche reali (fino al 2026-07-03).

## 4.12.6 - 2026-07-03

### Fixed
- content: allineato il conteggio domande stale ("7.000+" in `index.html`, "7.300" in `faq.html`, "843" per scienze in `per-insegnanti.html") al totale reale di `json/index.json` (9.879). `index.html` e `faq.html` ora mostrano "9.800+" (arrotondamento onesto); `per-insegnanti.html` mostra "1.024 domande" per scienze. Verificato che `llms.txt` e `README.md` fossero già corretti (9.879) e che `#questionsTotalCount` resti popolato dinamicamente da JS senza duplicazioni manuali. Bump versione `4.12.5` → `4.12.6` (contenuto precachato modificato).

## 4.12.5 - 2026-07-01

### Changed
- content(scienze): unificato slug subarea duplicato — `stati_e_proprieta_materia` (area `materia_materiali_trasformazioni`, 25 domande) rinominato in `stati_proprieta_materia`, coerente con lo stesso slug già usato in altre 3 aree. Nessuna domanda modificata nel testo. Nessun impatto UI (A4 raggruppa già i sotto-ambiti per etichetta visualizzata).
- chore: bump versione `4.12.4` → `4.12.5` (`json/scienze.json` precachato). Aggiornati `json/index.json`, `llms.txt`, `reports/coverage.md`.

## 4.12.4 - 2026-07-01

### Added
- content(scienze): **G8 fase 2 batch 2+3 — top-up classi 5 e 3.** +52 domande classe 5 (198 → **250**) e +39 classe 3 (211 → **250**), completando il target di 250 domande/classe per tutte le classi di scienze (c2=274, c3/c4/c5=250). Classe 5: organi di senso e sistema nervoso, ecosistemi e catene alimentari, biodiversità, sostenibilità energetica, atomi e molecole. Classe 3: salute e igiene di base, ciclo dell'acqua, viventi/non viventi, parti della pianta. Mix di difficoltà adeguato all'età, distrattori plausibili, spiegazioni formative, nessun duplicato semantico. Totale domande **9.788 → 9.879**.

### Changed
- chore: bump versione `4.12.3` → `4.12.4` (`json/scienze.json` precachato dal service worker). Aggiornati `json/index.json`, `README.md`, `llms.txt`, `reports/coverage.md`.

## 4.12.3 - 2026-07-01

### Added
- content(scienze): **G8 fase 2 batch 1 — top-up classe 4.** +90 domande vettate su 11 subaree sotto quota, portando scienze c4 da 160 a **250 domande** (target di piano). Mix di difficoltà 1/2/3 (30/40/20). Aree coperte: passaggi di stato e ciclo dell'acqua, stati e proprietà della materia, trasformazioni reversibili/irreversibili, salute e igiene, movimenti della Terra, forze e movimento, luce e suono, energia e fonti rinnovabili, classificazione dei viventi, adattamenti, tutela ambientale. Ogni domanda con distrattori plausibili e spiegazione formativa; nessun duplicato semantico. Totale domande **9.698 → 9.788**.

### Changed
- chore: bump versione `4.12.2` → `4.12.3` (`json/scienze.json` precachato dal service worker). Aggiornati `json/index.json`, `README.md`, `llms.txt`, `reports/coverage.md`.

## 4.12.2 - 2026-07-01

### Changed
- content(scienze): **G8 fase 1 — consolidamento subaree.** Rimappate 707/843 domande da 120 combinazioni area/subarea frammentate (retaggio ingest) a ~38 macro-subaree (2-4 per area, stesso pattern del consolidamento civica G3). Nessuna domanda aggiunta/rimossa/modificata nel testo, solo il campo `subarea`. Celle sotto soglia coverage: 315 → 273. Prepara il terreno per il top-up G8 fase 2 (scienze c3/c4/c5 sotto quota 250/classe).
- chore: bump versione `4.12.1` → `4.12.2` (`json/scienze.json` precachato dal service worker).

## 4.12.1 - 2026-07-01

### Added
- content(pagine-adulti): **G6 — pagine per-genitori/per-insegnanti arricchite.** Aggiunta mappa curricolare (materie × aree tematiche × classi 2ª-5ª, con conteggio domande) e sezione consigli d'uso pratici, separate per target: consigli casa in `/per-genitori`, suggerimenti didattici per materia in `/per-insegnanti`. Nessuna nuova classe CSS (riuso di `.section`/`.list` esistenti), zero impatto CSP.

### Changed
- chore: bump versione `4.12.0` → `4.12.1` (HTML precachato dal service worker); `dateModified` aggiornato in entrambe le pagine.

## 4.12.0 - 2026-07-01

### Added
- feat(quiz): **B1 — streak-aware feedback.** Tracciato lo streak di risposte corrette consecutive nella sessione (reset a 0 su risposta errata). Alle soglie 3/5/8 il messaggio di feedback casuale è sostituito da un messaggio dedicato col conteggio ("3 di fila! 🔥", "5 di fila! Serie perfetta! ⭐", "8 di fila! Sei inarrestabile! 🚀") e la mascotte passa a `celebrate` invece di `happy`. Sotto soglia 3, comportamento invariato (messaggio random + `happy`). Le domande bonus di fine partita restano un flusso separato, non toccano lo streak.
- Scope B3 (mascotte contestuale) tenuto lean: nessuna nuova UI/DOM — riuso degli elementi `#feedback`/`#mascot` esistenti, zero impatto CSP/accessibilità.

### Changed
- chore: bump versione `4.11.5` → `4.12.0` (cambio comportamentale in `subject-quiz-core.js`, precachato).

## 4.11.5 - 2026-07-01

### Added
- content(matematica): +74 domande vettate per colmare i veri gap curricolari core, portando ogni cella a 15: `decimali` cl.4 (+12) e cl.5 (+14), `frazioni` cl.3 (+13), `ragionamento` cl.3/4/5 (+11/+12/+12). Ogni cella ha un mix di difficoltà 1/2/3 (mantiene la varianza intra-classe richiesta da A2). Tutte le domande aritmetiche verificate automaticamente (742/742 corrette).
- test(content): nuovo guardrail bloccante **D3** in `scripts/lint_content.js` — rileva riferimenti penzolanti nel testo della domanda ("domanda n.X", "domanda precedente", "vedi/figura sopra"). Controllato solo sul campo `question` per non colpire l'uso legittimo di "nella domanda" nelle spiegazioni.

### Changed
- content: totale domande **9.624 → 9.698**. Aggiornati `llms.txt`, `README.md`, `json/index.json`.
- chore: bump versione `4.11.4` → `4.11.5`; rigenerato `reports/coverage.md`.

## 4.11.4 - 2026-06-30

### Fixed
- content(QA pedagogico): rimosso il riferimento penzolante "nella domanda n.X" da 287 domande di scienze (artefatto di numerazione CSV, privo di senso nel quiz mescolato). Gli stem ripuliti collassavano in soli 11 quesiti unici: **rimossi 276 duplicati ridondanti** (stesso testo+risposta+opzioni), tenuti gli 11 originali. Le domande gonfiate erano live e servite.
- content(geografia): corretta `geo-4-regioni_italiane-9097` — "la Lombardia confina con Svizzera e Austria" era errato (l'unico Stato estero confinante è la Svizzera). Domanda riformulata e spiegazione corretta.

### Changed
- content: totale domande **9.900 → 9.624** (cull duplicati scienze). Aggiornati `llms.txt`, `README.md`, `json/index.json` (`totalQuestions` + stats scienze).
- test(content): verifica automatica aritmetica su matematica+problemi — 736 quesiti computabili controllati, 0 errori. Confermata l'integrità meccanica (l'audit già copre answerIndex↔answer, risposta∈opzioni, duplicati).
- chore: bump versione `4.11.3` → `4.11.4` in `app-version.js`, `package.json`, `llms.txt`; rigenerato `reports/coverage.md`.

## 4.11.3 - 2026-06-30

### Fixed
- content(reachability): riattivate **706 domande "morte"** che il loader scartava perché il loro `area` (o `subarea` per italiano) non era nella `areaMap` di pagina e veniva mappato a stringa vuota (`mapArea` → `''` → riga droppata). Recuperate: civica 82 (area legacy `educazione_civica`), storia 178 (area legacy `storia`), scienze 212 (area legacy `scienze`), geografia 165 (area legacy `geografia`), italiano 69 (`alfabeto` + `riflessione_sulla_lingua` mai inserite nella areaMap). Ora tutte le domande del dataset sono effettivamente servibili in gioco.
- content(italiano): aggiunte `alfabeto` (in `write`) e `riflessione_sulla_lingua` (in `gram`) alla `areaMap` di `js/italiano-page.js`.

### Changed
- chore(taxonomy): civica — dissolte ~60 micro-subaree da 5 domande in 16 macro-subaree coerenti (4 per area), e ridistribuite le 82 domande dell'area legacy `educazione_civica` nelle 4 aree reali (rules/env/digital/road). Celle civica sotto soglia 154 → 19; i 9 `bonus_*` instradati a subaree reali.
- chore(taxonomy): storia/scienze/geografia — domande delle aree legacy ricollocate nelle aree "vive" mappate dalla pagina, fondendole nelle subaree esistenti dove naturale (0 duplicati ridondanti introdotti; verificate le varianti testo-uguale/risposta-diversa).
- chore(coverage): rigenerato `reports/coverage.md` (celle sotto soglia 481 → 312; il residuo è costituito in prevalenza da unità curricolari coerenti da ~10 domande, non da lacune reali).
- chore: bump versione `4.11.2` → `4.11.3` in `app-version.js`, `package.json`, `llms.txt`.

## 4.11.2 - 2026-06-30

### Changed
- chore(taxonomy): eliminata la subarea `vari` da italiano (66 domande cl.3-5) e inglese (26 domande cl.2-5), ciascuna riclassificata nella subarea curricolare corretta (morfologia, grammatica, lessico, sintassi, ortografia, lettura, lingua, uso_guidato, ecc.).
- chore(taxonomy): rinominata `riflessione_linguistica` → `riflessione_sulla_lingua` in italiano cl.4 (15 domande) per uniformità con cl.5.
- chore: bump versione `4.11.1` → `4.11.2` in `app-version.js`, `package.json`, `llms.txt`.

## 4.11.1 - 2026-06-30

### Fixed
- content: corrette 6 domande duplicate vere (testo + risposta + opzioni identici) sostituendole con domande distinte e curricolarmente coerenti (italiano 3, inglese 3), mantenendo il totale a 9.900. Una di queste (`ita-2-morfologia-9133`, articolo per "amica") era anche pedagogicamente errata ed è stata riscritta.

### Added
- test(content): nuovi guardrail bloccanti in `scripts/audit_questions_json.js` — `subarea` non vuota, `difficulty ∈ {1,2,3}`, `explanation` non vuota, e rilevamento duplicati ridondanti (stesso testo normalizzato + stessa risposta + stesse opzioni). Varianti con stesso testo ma risposta/opzioni diverse restano consentite.
- chore(qa): `scripts/lint_content.js` ora è cablato come gate bloccante in `prepublish-check.sh`.

### Changed
- chore(lint): `lint_content.js` — rimossa euristica apostrofo errata (`un'` segnalato anche per maschili corretti come "un albero"), applicati realmente i gruppi di regole prima inerti, reset `lastIndex` per regex globali, aggiunto check accenti troncati (`citta`→`città`, ecc.) con soppressione del contrasto didattico in ortografia.
- chore(ci): `.lighthouseci/` aggiunto a `.gitignore` ed escluso dallo scan pattern pericolosi in `prepublish-check.sh` (i report generati contengono `innerHTML`/`javascript:` nei dati inline).
- chore: bump versione `4.11.0` → `4.11.1` in `app-version.js`, `package.json`, `llms.txt`.

## 4.11.0 - 2026-06-30

### Added
- feat(quiz): A1 — spiegazione risposta. Dopo ogni risposta compare una card `#qExplanation` con il testo `explanation` dalla domanda JSON, colorata verde/rossa. Si azzera al caricamento della domanda successiva. Nessuna modifica HTML: il div è iniettato dinamicamente dal core.
- feat(quiz): A2 — difficoltà adattiva. Al termine di ogni partita il core calcola un target EMA per classe (`${CURSOR_KEY}_adapt_v1`) e aggiunge un termine `|q.difficulty − target| × 2.6` in `candidateScore`. Converge in 3–5 sessioni. Opt-out via `cfg.adaptiveDifficulty: false`. No-op su matematica (varianza intra-classe assente nei dati attuali).
- feat(quiz): A3 — ripassa errori. Le domande sbagliate vengono salvate in `${CURSOR_KEY}_wrong_q_v1` (max 30). Appare il pulsante "Ripassa i tuoi errori (N)" nella schermata iniziale; avvia una sessione speciale che, al completamento, rimuove dalla lista le domande risposte correttamente.
- feat(quiz): A4 — filtro sotto-ambito. Dopo la selezione dell'area appare una griglia di sotto-ambiti derivata dinamicamente da `BANKS` per area+classe corrente. Nessuna config per materia necessaria.
- feat(quiz): C1 — overlay progressi. Pulsante "Progressi" nella schermata risultati apre un modale con statistiche per classe/area e tabella delle ultime partite, costruita da `loadStats()` / `loadLB()`.

### Changed
- content: 9.366 domande totali (+1.991 rispetto a 7.375). Aggiornati badge README, llms.txt, index.json.
- content(matematica): `difficulty` ri-derivata da feature intrinseche (grandezza operandi, tipo operazione, decimali/frazioni, esponenti, parentesi, multi-step) con binning per terzili intra-classe, sostituendo il collasso sulla classe. Sblocca la difficoltà adattiva (A2) per matematica. Vedi `scripts/derive_math_difficulty.py`.
- content(matematica): riempite 1.701 `subarea` vuote tramite classificatore deterministico su vocabolario controllato (`scripts/fill_math_subarea.py`). Nessuna materia ha più domande con `subarea` vuota.
- content: +153 domande nuove autorali (inglese +111, italiano +32, geografia +10) per portare ogni coppia materia-classe ad almeno 250 domande attive. Nessuna classe sotto soglia.
- content: +534 domande nuove autorali di arricchimento (italiano +88, inglese +88, scienze +80, storia +72, civica +72, geografia +72, problemi +62), tutte deduplicate per testo e curricolarmente coerenti, raggiungendo 9.900 domande totali. Nessuna classe sotto 250.
- chore: bump versione `4.10.13` → `4.11.0` in `app-version.js`, `package.json`, `llms.txt`.

## 4.10.2 - 2026-05-28

### Changed
- refactor(css): rimossi 389 righe di CSS morto post-refactor quiz engine, con pulizia concentrata su `inglese.css` e su selettori legacy non più referenziati nei fogli condivisi e informativi.
- css(audit): confermato il mantenimento dei soli selettori runtime/dinamici ancora necessari (`float-v*`, `:focus-visible`, classi `sa-/is-/has-/js-`), evitando regressioni visive e di accessibilità.

## 4.10.1 - 2026-05-27

### Fixed
- repo: rimossi 4 file vault Obsidian erroneamente committati in v4.10.0 (`00-Dashboard.md`, `01-Progetto/Stato attuale.md`, `02-Release/4.10.0.md`, `03-Task/Completati.md`). Erano accessibili pubblicamente via `https://lascuolaamica.it/<file>.md`. Nessuna PII sensibile esposta. Aggiunto `.gitignore` per prevenire ricorrenze.

## 4.10.0 - 2026-05-27

### Changed
- ci: aggiunto workflow Lighthouse CI con audit su 5 URL chiave (home, 2 materie, premi, chi-siamo). Trigger su PR + daily schedule. Soglie minime pragmatiche baseline-aware: perf 0.64, a11y 0.95, best-practices 0.78, SEO 0.95, PWA warn 0.85.
- dx: aggiunto npm script `lighthouse` (`lhci autorun`).
- ci: report salvati 7 giorni in temporary-public-storage Lighthouse CI.

## 4.9.5 - 2026-05-26

### Changed
- perf(html): aggiunti `dns-prefetch` + `preconnect` self-origin e `preload` per `/json/index.json` su pagine materia. Riduce latency iniziale primo paint su mobile.

## 4.9.4 - 2026-05-26

### Changed
- chore(dx): migrato ESLint da legacy `.eslintrc.json` a flat config `eslint.config.mjs`, compatibile con ESLint 9 senza workaround `ESLINT_USE_FLAT_CONFIG=false`.
- chore(dx): rimosso `.eslintrc.json` obsoleto e semplificato lo script `lint:js` in `package.json`.

## 4.9.3 - 2026-05-26

### Changed
- chore(dx): aggiunti `package.json` e `package-lock.json` con script unificati per `lint`, `audit:json`, `prepublish`, `verify`, `sync:wiki` e harness test.
- tooling: configurati `ESLint` e `Stylelint` in assetto minimale compatibile con il codebase vanilla JS/CSS esistente, senza dipendenze runtime.

### Fixed
- prepublish-check.sh: esclusi `.git` e `node_modules` dai controlli di sicurezza e igiene CSS, evitando falsi positivi durante `npm install`.

## 4.9.2 - 2026-05-26

### Changed
- perf(rewards): ottimizzati in batch i 46 PNG in `assets/reward/` mantenendo i path originali e riducendo il peso totale della cartella da ~15MB a ~3.5MB.
- perf(rewards): aggiunto `assets/reward/bacheca-trofei-bg.webp` con fallback PNG tramite `<picture>` in `premi.html`.

### Fixed
- pwa(rewards): `sw.js` ora gestisce esplicitamente `assets/reward/*` in runtime cache dedicata (`cache-first` on-demand), evitando precaricamenti non necessari e mantenendo offline dopo la prima visita a `/premi`.
- ui(rewards): immagini reward non critiche renderizzate con `decoding=\"async\"` e lazy loading.

## 4.9.1 - 2026-05-25

### Fixed
- shared.js: aggiornato `UPDATE_LOG` con le 6 release mancanti (`4.6.8` -> `4.9.0`). Il popup info mostrava ancora `4.6.7` come ultima voce mentre il footer riportava `4.9.0`.

## 4.9.0 - 2026-05-25

### Changed
- refactor(quiz-engine): chiusura consolidation. 8/8 materie ora config-driven via `subject-quiz-core.js`. Codebase ridotta di ~3.500 righe nette di duplicazione (civica, problemi, inglese migrate definitivamente al pattern config).
- core: Extension Contract attivo con 0/3 hook funzione consumati (margine 100% per future estensioni). 4 guard rail in `prepublish-check.sh` (no-subject-branch, cursorKey-explicit, pages-size, extension-contract-present).
- docs/wiki/Architettura.md: aggiornata sezione Quiz engine con guida "aggiungere nuova materia" (~120 righe vs ~1500 pre-refactor).

### Validation
- 8/8 materie verificate smoke multi-device (desktop + tablet + smartphone).
- PWA install + offline + update flow verificati su device reale.
- Rewards + reset dati locali verificati.
- Soak branch refactor 7 giorni, 0 regressioni.
- Audit dead code: 0 helper duplicati, 0 const legacy, 0 commenti obsoleti residui.

## 4.8.0 - 2026-05-25

### Changed
- refactor(inglese): migrato `js/inglese-page.js` a configurazione dichiarativa via `subject-quiz-core`, riducendo il file runtime a 104 righe di sola config.
- core quiz: aggiunti `cfg.levels`, `cfg.renderMode='bilingual'` e `cfg.maxLevelDistance` come config field passivi. Nessun hook funzione consumato (`D=0` invariato).
- questions-loader: aggiunti `subarea` e `answerLang` come metadata opzionali in `rowToQuestion`, usati solo dalle materie che li dichiarano.
- json inglese: arricchito `json/inglese.json` con `answerLang` su tutte le domande, con builder dataset aggiornato.
- 8/8 materie quiz ora sono config-driven.

### Fixed
- prepublish-check.sh: `check_cursor_key_explicit` ora copre tutte le 8 page subject, incluso inglese post-migrazione.

## 4.7.1 - 2026-05-25
### Changed
- refactor(problemi): confermata e formalizzata `cfg.cursorKey = 'problemiMatematica_cursor_v1'` esplicita in config per allinearsi alla politica unica "cursorKey sempre esplicita". Nessuna migrazione dati richiesta.
- core quiz: politica unica documentata in `docs/archive/refactor-quiz-engine-2026/core-capabilities.md`. Nessun fallback derivato implementato nel core: ogni materia migrata deve dichiarare esplicitamente la propria `cursorKey`.

### Fixed
- prepublish-check.sh: aggiunto il guard `check_cursor_key_explicit` per prevenire omissioni future nelle materie gia` migrate/config-driven.

## 4.7.0 - 2026-05-25
### Changed
- refactor(problemi): migrato `js/problemi-page.js` a configurazione dichiarativa via `subject-quiz-core`, riducendo il file runtime a 39 righe di sola config.
- core quiz: aggiunti `cfg.answerMode` (default `mcq`, nuovo `numeric`) e `cfg.leaderboardAreaFallback`; `cfg.optionsGenerator` e` disponibile come strategy passiva di fallback senza hook funzione.
- Storage keys utenti problemi preservate (`problemiMatematica_lb_v1`, `problemiMatematica_history_v2`, `problemiMatematica_quality_v1`, `problemiMatematica_class_pref_v1`).

### Fixed
- questions-loader: bonus rows non piu` incluse nella banca principale delle 10 domande standard. Regressione pregressa introdotta in `v4.6.6` con la migrazione JSON-only (`civica`, `inglese`, `problemi`): alcune sessioni potevano contenere bonus rows tra le domande normali. Verifica retroattiva civica post-fix documentata in `docs/archive/refactor-quiz-engine-2026/test-report-civica.md`.

## 4.6.9 - 2026-05-24
### Changed
- refactor(civica): migrato `js/civica-page.js` a configurazione dichiarativa via `subject-quiz-core`, riducendo il file runtime a 81 righe di sola config.
- core quiz: aggiunta idratazione generica delle bonus questions dai bonus rows JSON e supporto al config field `mixedRepeatLimit`.
- core quiz: introdotti i pesi config-driven `targetGradeWeight` e `classDistanceWeight` per rispettare il profilo classe di civica senza branch per materia.
- Storage keys utenti preservate (`educazioneCivica_lb_v1`, `educazioneCivica_cursor_v1`, `educazioneCivica_history_v2`, `educazioneCivica_quality_v1`, `educazioneCivica_class_pref_v1`).

## 4.6.8 - 2026-05-24
### Changed
- refactor: migrazione civica/inglese/problemi a JSON-only con bonus rows da dataset
- dataset totale: 7.348 -> 7.375 domande

## 4.6.7 - 2026-05-24

- docs: aggiunta sezione header HTTP critici per i dataset
- Runtime home/info: aggiunto contatore totale domande nel footer di `index` e `chi-siamo`, alimentato da `json/index.json` con formato locale `it-IT`.
- Hardening dati PWA: documentato il vincolo operativo su `/json/*` con `Cache-Control: public, max-age=0, must-revalidate` per evitare JSON stale dopo upgrade.

## 4.6.6 - 2026-05-24

- Dataset quiz: completata la migrazione JSON-only per `civica`, `inglese` e `problemi`, rimuovendo il doppio binario tra dataset inline e dati caricati a runtime.
- Bonus questions: spostate nei rispettivi `json/*.json` con metadati `bonus: true` e `bonusRaw`, così entrano nella stessa pipeline di audit dei dataset principali.
- Runtime dedicati: aggiornati i tre motori pagina per idratare da JSON anche i bucket bonus e non dipendere più da `BANK`/`BONUS_QUESTIONS` hardcoded.
- Conteggi e documentazione: riallineato il totale progetto a `7.375` domande e aggiornata la documentazione tecnica sulla source of truth dei contenuti.

## 4.6.5 - 2026-05-24

- Pulizia conservativa: rimosse funzioni morte confermate in `shared.js` (`getCachedNodes`, `ensureUpdatesFooterLink`, `ensureFaqFooterLink`, `ensurePaletteFooterToggle`) e in `admin/esercizi.js` (`escapeHtml`) senza impatti sul runtime.
- Hardening operativo: rimossi artefatti obsoleti (`.DS_Store`, `__pycache__`, `*.pyc`) dal repository.
- Documentazione: aggiunte note esplicite su area `admin/` non come boundary di sicurezza, esclusione dall'export pubblico, source of truth quiz su JSON e stato di `supporto-satispay.html` come pagina non promossa.
- Aggiornata la versione applicativa per distribuire i ritocchi di runtime e documentazione ai client con cache.

## 4.6.4 - 2026-05-24

- PWA branding: aggiornate anche le icone del manifest (`icons/icon-192.png`, `icons/icon-192-maskable.png`, `icons/icon-512.png`, `icons/icon-512-maskable.png`) usando la nuova sorgente favicon consegnata nel progetto.
- Mantenuta la stessa mappa file del manifest, senza cambiare nomi o percorsi pubblici.
- Aggiornata la versione applicativa per distribuire il nuovo set di icone anche ai client con cache e installazioni già esistenti.

## 4.6.3 - 2026-05-24

- Branding: aggiornata la favicon del sito partendo dalla nuova sorgente SVG fornita nel progetto.
- Rigenerate le varianti browser `favicon.ico`, `icons/favicon-16x16.png`, `icons/favicon-32x32.png` e `icons/apple-touch-icon.png`.
- Aggiornata la versione applicativa per invalidare correttamente la cache dei client che avevano già le vecchie icone.

## 4.6.2 - 2026-05-24

- PWA: registrazione del Service Worker aggiornata con `updateViaCache: "none"` per evitare update incompleti quando cambia `app-version.js`.
- PWA: aggiunto `scope: "/"` al manifest e documentato esplicitamente il vincolo di deploy root-only con rewrite compatibili.
- PWA: aggiunto `Cache-Control: no-cache` anche per `app-version.js` e rafforzati i controlli prepublish su contratto root-only, header cache e bump `APP_VERSION`.
- Service Worker: rimossi dal precache iniziale gli asset reward più pesanti della bacheca, che restano caricati on-demand dalla pagina Premi.
- Premi: allineati i meta Apple/A2HS di `premi.html` alla baseline delle altre pagine pubbliche.

## 4.6.1 - 2026-05-23

- Service Worker: aggiunte al precache opzionale le route `/privacy`, `/cookie` e `/supporto-satispay` per supportare la navigazione offline dai link footer.
- Service Worker: confermata la versione cache derivata da `app-version.js` via `importScripts('/app-version.js')` e aggiornato `APP_VERSION` a `4.6.1`.
- Service Worker: rimosso dal precache core il loader CSS legacy non più parte del runtime caricato dalle pagine.
- Cleanup tecnico: eliminato il file orfano del loader CSS legacy e azzerati i riferimenti residui nel repository.
- CSS inglese: rimossi i duplicati base (`:root`, `body`, `.bg-shapes`, `.shape`, `@keyframes drift`) già coperti da `subject-quiz-theme.css`.
- CTA supporta: applicata l'opzione conservativa di rimozione del marker `cta-supporta` non standardizzato.
- Footer privacy/cookie: introdotto `aria-current=\"page\"` sulle pagine omonime per evitare self-link ridondanti.

## 4.6.0 - 2026-05-23

- Migrazione footer completata su tutte le pagine pubbliche: Privacy e Cookie ora sono link diretti a `/privacy` e `/cookie` senza dipendere da JavaScript.
- Corretto `inglese.html` allineando la classe versione footer da `flink` a `footer-link`.
- Mantenuti temporaneamente i modali Privacy/Cookie nel markup come fallback non attivo per una release conservativa.
- Aggiornata la versione applicativa a `4.6.0` per propagare il cambio strutturale del footer anche ai client con cache offline.

## 4.5.34 - 2026-05-23

- Aggiunte le pagine standalone `privacy` e `cookie` con URL indicizzabili e raggiungibili anche senza JavaScript.
- Aggiornata la pagina 404: link footer Privacy/Cookie puntano ora a `/privacy` e `/cookie`.
- Aggiornati routing Cloudflare (`_redirects`) e sitemap con le nuove URL pubbliche.
- Aggiornata la versione applicativa a `4.5.34` per allineare cache e release metadata.

## 4.5.33 - 2026-05-23

- Corretto il layout responsive della bacheca premi: 7 colonne su desktop/LIM, 4 su tablet e 2 su smartphone.
- Ripristinata la coerenza del footer: Privacy, Cookie e versione restano nel pannello Info senza duplicazioni visive.
- Migliorata l'ergonomia mobile con target touch più affidabili per footer, breadcrumb, FAQ e comandi premi.
- Stabilizzata la sovrapposizione degli sfondi decorativi della pagina Premi rispetto al contenuto.

## 4.5.32 - 2026-05-22

- Rafforzato il generatore sitemap usando `git status --porcelain -z` per gestire correttamente rename, copie e percorsi con spazi.
- Mantenuta stabile la generazione di `lastmod` senza modifiche spurie a `sitemap.xml`.
- Aggiornata la versione applicativa per distribuire il ritocco agli script di pubblicazione.

## 4.5.31 - 2026-05-20

- Completata la pagina Premi con metadati social, JSON-LD e footer Privacy/Cookie coerente con il resto del sito.
- Aggiornata la FAQ con domande dedicate alla bacheca premi e al download PNG/JPEG.
- Riallineati i dati strutturati `dateModified` e la sitemap per le pagine pubbliche aggiornate.
- Puliti stili CSS non standard e permessi locali dei file pubblici.

## 4.5.30 - 2026-05-20

- Riallineata la homepage centrando il contenitore principale e la griglia delle materie.
- Uniformato il link Premi della testata allo stile compatto del link FAQ.
- Aggiornata la versione applicativa per invalidare la cache PWA del CSS home.

## 4.5.29 - 2026-05-20

- Resa pubblica e indicizzabile la pagina Premi, con link visibile dalla homepage.
- Aggiunta una guida nella bacheca per spiegare ai bambini come sbloccare badge, coppe, coccarde e trofei.
- Aggiornata la sitemap includendo `/premi` e rimossi gli header `noindex` dalla pagina.
- Confermato che i premi si conquistano solo completando le partite.

## 4.5.28 - 2026-05-20

- Aggiunta la pagina Premi con bacheca locale per badge, coccarde, coppe, corone e trofei.
- Collegato il sistema premi ai completamenti dei quiz su tutte le materie, con progressi salvati solo in localStorage.
- Aggiunta esportazione della bacheca in PNG/JPEG.
- Aggiornati Service Worker, redirect, documentazione e versione applicativa per distribuire la nuova funzione.

## 4.5.27 - 2026-05-18

- Corrette domande generate con etichette tecniche residue nei dataset di Italiano, Inglese e Matematica.
- Rifinite concordanze e formulazioni in Problemi, Scienze e Geografia per rendere più naturale il testo mostrato ai bambini.
- Aggiunto un audit automatico sui JSON delle materie per bloccare errori strutturali e pattern testuali non adatti alla pubblicazione.
- Aggiornata la versione applicativa per invalidare la cache PWA e distribuire subito i dataset corretti.

## 4.5.26 - 2026-05-18

- Rimosse dal runtime pubblico le funzioni sperimentali non più in uso, mantenendo stabile il flusso quiz.
- Ripuliti collegamenti interni, cache offline e testi informativi collegati alle funzioni rimosse.
- Preparata la base per un futuro sistema reward locale basato su riconoscimenti non monetari.

## 4.5.25 - 2026-05-17

- Ripristinati gli effetti audio generati dal browser per risposta corretta/sbagliata, streak, avvio, bonus e completamento.
- Confermato che il progetto non usa file audio, TTS o esercizi basati su ascolto da ripensare senza audio.
- Aggiornata la versione applicativa per distribuire correttamente il ripristino degli FX anche ai client PWA.

## 4.5.23 - 2026-05-17

- Ingrandita la mascotte nel titolo della homepage al doppio della dimensione precedente.
- Mantenuto il testo “La Scuola Amica” centrato rispetto al centro della pagina.
- Aggiornata la versione applicativa per evitare residui di cache nelle PWA già installate.

## 4.5.22 - 2026-05-17

- Avvicinato il sottotitolo “Scegli la tua materia e inizia a giocare!” al titolo della homepage.
- Conservato il centraggio del testo “La Scuola Amica” rispetto al centro della pagina.
- Aggiornata la versione applicativa per distribuire il CSS corretto ai client PWA.

## 4.5.21 - 2026-05-17

- Ridotta del 50% la mascotte nel titolo della homepage.
- Mantenuta la mascotte al posto dell’emoji, con resa più discreta e senza overflow mobile.
- Aggiornata la versione applicativa per distribuire il nuovo CSS ai client PWA.

## 4.5.20 - 2026-05-17

- Spostata la mascotte Cervellino dentro il titolo della homepage, al posto dell’emoji scuola.
- Ridimensionata la mascotte alla scala del testo del titolo, circa 70 px da desktop.
- Rimossa la mascotte grande sopra “La Scuola Amica” per rendere la hero più compatta.

## 4.5.19 - 2026-05-17

- Migliorato il contrasto di score bar e pulsanti principali nei flussi quiz, evitando testo piccolo in colori accento troppo chiari.
- Aggiornata la versione applicativa per distribuire correttamente i CSS modificati anche ai client con cache offline.

## 4.5.18 - 2026-05-14

- Applicato un pass SEO leggero su `scienze` e `italiano`.
- Aggiornati titoli, meta description, Open Graph, Twitter card e descrizioni JSON-LD delle due pagine.
- Rifiniti anche i testi statici visibili per rendere più chiaro il focus su esercizi e quiz per la scuola primaria.

## 4.5.17 - 2026-05-14

- Rafforzato il secondo cluster SEO con ottimizzazioni mirate su `geografia`, `storia` e `faq`.
- Aggiornati titoli, meta description, Open Graph e Twitter card per rendere gli snippet più chiari e coerenti con gli intenti di ricerca.
- Allineati anche i dati strutturati e i testi visibili delle tre pagine per consolidare rilevanza semantica e CTR potenziale.

## 4.5.16 - 2026-05-14

- Ottimizzati titoli, meta description e contenuti SEO statici di inglese, educazione civica e matematica.
- Allineati anche Open Graph, Twitter card e descrizioni JSON-LD delle tre pagine con miglior ROI organico.
- Aggiornati i `dateModified` delle pagine coinvolte per riflettere il refresh editoriale.

## 4.5.15 - 2026-05-14

- Compattate le classifiche dei quiz e di inglese riducendo le colonne principali, così risultano più leggibili anche su smartphone.
- Mantenuti i dettagli completi di punteggio in forma discreta tramite tooltip, evitando di appesantire la tabella per bambini e genitori.

## 4.5.14 - 2026-05-14

- Corrette alcune segnalazioni di qualità sul runtime: footer versione coerente, precache del Service Worker ripulita e score-bar più robusta in assenza di elementi DOM.
- Ripulito il motore inglese rimuovendo codice timer inattivo, migliorando l'accessibilità dei livelli bloccati e impedendo confetti residui dopo la navigazione.
- Migliorata la leggibilità mobile delle classifiche con contenitore a scorrimento orizzontale e target touch espliciti per classi e ambiti.

## 4.5.10 - 2026-05-08

- Rimossi gli ultimi stili applicati via attributo nel runtime pubblico e nell’editor interno, convertendoli in classi CSS condivise.
- Introdotti `utilities.css` e `js/dom-utils.js` come layer comune per visibilità, lock dello scroll, varianti decorative e replay animazioni.
- Convertiti i decorativi random di home, FAQ e motori quiz in varianti CSS precalcolate compatibili con una CSP più rigida.
- Stretta la CSP in `_headers` sostituendo `style-src-attr 'unsafe-inline'` con `style-src-attr 'none'`.
- Aggiornato il service worker per precaricare le nuove utility condivise e forzare il refresh client con la versione `4.5.10`.

## Unreleased - 2026-04-27

- Introdotta finestra locale di gioco da 30 minuti: per avviare una partita il timer deve essere attivato sul dispositivo, senza account o cookie e con supporto offline.
- Aggiunto cooldown locale di 60 minuti dopo la scadenza del timer prima di poter riattivare una nuova sessione di gioco.
- Resa più discreta la UI del timer nella home, mantenendo più evidente il pannello nelle schermate iniziali delle materie.
- FAQ pubbliche aggiornate con spiegazione del flusso `30 minuti di gioco + 60 minuti di pausa`.
- Aggiunti pannelli timer condivisi su home e schermate iniziali delle materie, con conto alla rovescia e attivazione esplicita del tempo di gioco.
- Aggiunto indicatore compatto del tempo residuo nella score bar durante la partita.
- I motori quiz (`subject-quiz-core`, `inglese`, `problemi`, `civica`) bloccano l’avvio se il timer non è attivo e interrompono la sessione quando la finestra dei 30 minuti scade.
- Fase 2 audit tecnico completata: sostituiti i dialog nativi principali con modali condivisi (`SA.ui.confirm` / `SA.ui.alert`) nei motori quiz e nell’update prompt.
- Migliorata la coerenza “Meno animazioni” anche lato runtime JS (`subject-quiz-core`, `inglese`, `problemi`, `civica`, `index-page`), inclusa la disattivazione confetti in inglese.
- Automatizzato l’aggiornamento dei contenuti strutturati e della sitemap prima della pubblicazione.
- Accessibilità/touch ergonomics: aumentate dimensioni minime dei toggle Palette/Animazioni (target 44px+) nel pannello Info.
- Testi privacy/FAQ allineati al nuovo comando “Cancella dati locali”.

## 4.5.8 - 2026-05-07

- Migliorati i segnali per i crawler per separare meglio i contenuti pubblici dalle aree tecniche.
- Aggiornata la sitemap con date di modifica più affidabili per riflettere meglio gli ultimi cambiamenti.
- Ottimizzati i contenuti dati del sito per ridurre il peso dei caricamenti e migliorare la rapidità d’uso.
- Ridotto ulteriormente l’uso di stili inline con una struttura CSS più ordinata e sicura.

## 4.5.7 - 2026-05-07

- Allineata la versione applicativa a `4.5.7` con sincronizzazione del footer dal runtime condiviso e aggiornamento dei riferimenti statici residui.
- Aggiunte alle pagine informative le funzioni condivise principali: pannello Info, palette accessibile e preferenza “Meno animazioni”.
- Allineati i segnali per motori di ricerca e sistemi di risposta con una comunicazione pubblica più coerente.
- Ottimizzati gli asset della mascotte “Cervellino” per ridurre il peso delle immagini e migliorare la velocità su mobile.

- Mascotte “Cervellino” integrata in PNG trasparente con 4 stati (`neutral`, `happy`, `sad`, `celebrate`) su tutte le materie.
- Allineati i motori quiz (`subject-quiz-core`, `inglese`, `problemi`, `civica`) al nuovo stato mascotte con feedback dinamico durante partita/bonus/risultato.
- Pagine informative (`chi-siamo`, `per-insegnanti`, `per-genitori`, `ai-info`) rese più sobrie con stylesheet dedicato `info-pages.css`.
- Service Worker: precache esteso ai nuovi asset mascotte PNG e al nuovo stylesheet informativo.
- Audit UX/UI bambini: aumentata la leggibilità dei microtesti (classi/ambiti, score label, breadcrumb) e migliorato il contrasto dei tag/card in home.
- Quiz feedback: progress dots più grandi, stato risposta corretto/sbagliato più evidente (non solo colore), animazione feedback estesa e celebrativa.
- Mascotte estesa alle pagine quiz materie (🦉) con stato dinamico nei motori quiz condivisi e dedicati.
- Riduzione distrazioni: diminuito il numero/opacity degli elementi decorativi animati nelle pagine principali.
- Accessibilità movimento: aggiunto toggle “Animazioni: Automatiche / Meno animazioni” nel pannello Info con preferenza persistente sul dispositivo.
- Layout contenuti: spostate le sezioni `seo-static` fuori dalla card interattiva principale nelle pagine quiz.
- SEO social: create e collegate 8 Open Graph image dedicate per le materie (`og-<materia>-1200x630.jpg`).
- Nuova pagina pubblica `chi-siamo` con metadata SEO/OG/JSON-LD, breadcrumb e integrazione in sitemap.
- Info Hub: aggiunto link rapido “Chi siamo” nel pannello Info condiviso (`shared.js`).
- PWA hardening: introdotte favicon/icone fisiche (`favicon.svg`, `.ico`, `icons/*.png`) e manifest aggiornato senza data URI SVG.
- Allineamento runtime script IIFE: rimossi `type=\"module\"` in favore di script `defer` classici.
- Sicurezza policy: rimossi meta CSP/Permissions-Policy duplicati dalle pagine HTML e centralizzata la gestione degli header di sicurezza.
- Accessibilità/robustezza: aggiunto fallback `<noscript>` su tutte le pagine pubbliche.
- README: rimosso percorso locale iCloud personale dalla sezione avvio in locale.
- GEO: aggiunto file `llms.txt` alla radice progetto.
- Nuove pagine informative pubbliche: `per-insegnanti`, `per-genitori`, `ai-info`.
- FAQ: refactor semantico elenco domande (`ul/li` + `details`) per maggiore robustezza screen reader.
- Accessibilità: aggiunti skip link e `id=\"contenuto-principale\"` alle pagine statiche mancanti.
- SEO social: aggiunte Open Graph image dedicate per `faq`, `supporta`, `accessibilita`, `per-insegnanti`, `per-genitori`, `ai-info`.
- Routing/sitemap: estese rotte pulite e sitemap alle nuove pagine informative.
- Licenza repository: aggiunto file `LICENSE` (MIT) e aggiornato `README.md`.

- Config materie: priorità a `window.SA.subjectConfig` con alias legacy mantenuto su `window.SUBJECT_CONFIG`.
- Aggiunto controllo prepublish che blocca riferimenti runtime diretti a `questions.json` (architettura split JSON enforced).
- Core quiz: rimosso fallback a `window.SUBJECT_CONFIG`, ora usa configurazione da `window.SA.subjectConfig`.
- Config materie (matematica/geografia/scienze/storia/italiano): eliminate assegnazioni globali dirette, mantenuta sola scrittura su namespace `SA`.
- Avviata migrazione ES modules: `index.html` e `faq.html` ora caricano `js/index-page.js` e `js/faq-page.js` con `type="module"`.
- Estesa migrazione ES modules a tutte le pagine applicative: tutti gli script runtime `src` ora usano `type="module"`.
- Rimossi alias globali legacy a favore del namespace `window.SA.*`.
- Deprecato e rimosso `questions.json` dal repo runtime; build aggiornata per generarlo solo su richiesta (`GENERATE_LEGACY_QUESTIONS_JSON=true`).
- Aggiornata la documentazione tecnica per allineare l’architettura dati a una struttura più modulare.
- Merge completo dei nuovi dataset domande validati (`8` materie) nei file `json/*.json`.
- Aggiornato `json/index.json` con nuove cardinalità per materia e totale complessivo (`7348` domande).
- Verifica integrità post-merge completata su tutte le materie con esito `PASS`.
- Corretto un refuso strutturale nel dataset italiano (`ita-2-ortografia-005`) per rimuovere un'opzione duplicata.
- Hardening CSP: rimossi gli script inline eseguibili dalle pagine pubbliche e spostati in `js/*.js`.
- Aggiornata la policy CSP nelle pagine principali con `script-src 'self'` (senza `unsafe-inline`).
- Aggiornato `sw.js` per includere in precache i nuovi script pagina.
- Migliorata la resilienza errori: rimossi i `catch` vuoti nei moduli principali, con logging silenzioso in modalità debug (`?debug` / localhost).
- Aggiunto fallback UX nel motore quiz: se il caricamento domande fallisce viene mostrato un messaggio chiaro all’utente.
- Verifiche tecniche completate con `node --check` e `prepublish-check.sh` (esito OK).
- Aggiornato il sistema di selezione domande con planner stocastico a slot (`area + difficoltà`) per ridurre pattern ripetitivi tra sessioni.
- Potenziata la logica anti-ripetizione multi-sessione con cooldown su ID e firma domanda, più selezione `softmax` dei candidati.
- Introdotte metriche locali di qualità sessione (`repeat rate`, `coverage`, `entropy`, `novelty`) salvate sul dispositivo con media rolling.
- Allineata la nuova logica algoritmo su tutte le materie quiz:
  - motore condiviso `subject-quiz-core.js` per matematica, italiano, geografia, storia, scienze
  - motori dedicati `js/inglese-page.js`, `js/problemi-page.js`, `js/civica-page.js` con la stessa strategia avanzata
- Esteso il generatore parametrico con profili `small`/`extended` e seed configurabile.
- Aggiunto un report CSV automatico di copertura domande generato a ogni esecuzione del generatore.
- Aggiunto anche un report CSV di sintesi con una riga per materia.
- Aggiunto flag `--report-only` per produrre solo il report CSV senza modificare i dataset.
- Eseguito il profilo `extended` sui dataset domande con controllo anti-duplicati e ID incrementali:
  - `matematica`: +128 domande parametriche (`totalQuestions=1716`)
  - `problemi`: +120 domande parametriche (`totalQuestions=920`)
  - `inglese`: +51 domande parametriche (`totalQuestions=334`)
- Aggiornati automaticamente `json/index.json`, `stats.rows`, `stats.areas`, `stats.classes` e timestamp `generatedAt`.

## 4.5.5 - 2026-05-01

- Aggiornata la versione applicativa a `4.5.5` (`app-version.js`, fallback runtime, footer pagine e metadati operativi).
- Aggiornata la sezione “Ultimi aggiornamenti” con lo storico dal 29 aprile al 1 maggio 2026.
- Completata la Fase 2 runtime: modali condivisi (`SA.ui.confirm` / `SA.ui.alert`) per dialog principali e update prompt.
- Migliorata la coerenza “Meno animazioni” lato JavaScript su home e motori quiz dedicati, con confetti disattivati quando richiesto.
- Automatizzati gli aggiornamenti dei contenuti strutturati e della sitemap prima della pubblicazione.
- Completata la Fase 3: aggiunto comando “Cancella dati locali” nel pannello Info e allineati i testi Privacy/FAQ.
- Accessibilità/touch ergonomics: target minimi dei toggle Palette/Animazioni portati a 44px+.

## 4.5.6 - 2026-05-06

- Migliorata la stabilità offline delle pagine principali e ridotti i redirect non necessari durante l’uso del sito.
- Rafforzata la continuità di navigazione sulle URL canoniche anche senza connessione.
- Versione applicativa aggiornata a `4.5.6` per riallineare la cache locale dei client.

## 4.5.2 - 2026-04-29

- Aggiornata la versione applicativa a `4.5.2` (`app-version.js`, fallback runtime e footer pagine).
- Service Worker: corretta gestione offline delle URL pulite con fallback cache più robusto.
- Service Worker: bump cache runtime a `lascuolaamica-v455` per forzare reinstallazione client con gli ultimi asset/fix.
- Allineato il meta `mobile-web-app-capable` su tutte le pagine HTML pubbliche.
- Font self-hosted consolidati su asset locali e documentazione tecnica sincronizzata (README + wiki).

## 4.5.1 - 2026-04-28

- Aggiornata la versione applicativa a `4.5.1` (`app-version.js`, footer pagine e fallback runtime).
- Rafforzata la parte GEO con `founder` + `foundingDate` nell’Organization JSON-LD.
- Aggiunto `numberOfQuestions` nei JSON-LD delle 8 pagine materia.
- FAQ e `llms.txt` allineati con dati quantitativi progetto (oltre 7.300 domande, totale 7.348).
- Esteso il supporto `data-motion="reduce"` a `faq.css` e `info-pages.css`.
- Aggiornata la pagina Accessibilità con la nuova versione portale.
- Aggiornati gli asset PNG della mascotte “Gufo Cervellino” (`neutral`, `happy`, `sad`, `celebrate`) e aggiunto il nuovo stato homepage `cervellino-waving-03.png`.
- Homepage: introdotta la mascotte di benvenuto nell’header (`.mascot-home`) con animazione di entrata + idle, sincronizzata con il toggle “Meno animazioni”.
- Quiz: mascotte domanda ridimensionata in modo responsive (88/128 base, 96/138 da tablet) e aggiunta mascotte grande nella schermata risultato con stato emotivo dinamico.
- Service Worker: precache esteso al nuovo asset `assets/mascotte/cervellino-waving-03.png`.

## 4.2.1 - 2026-04-18

- Completata validazione WCAG 2.1 A/AA manuale su tastiera, modali, zoom/reflow, VoiceOver e riduzione movimento.
- Corretto il reflow della home a zoom 200% (evitati tagli di card e testi).
- Pubblicata la pagina `accessibilita` con dichiarazione, metodologia e canale segnalazioni.
- Aggiunti link alla pagina Accessibilità in FAQ, Supporto e pannello Info.
- Aggiornati `sitemap.xml` e precache service worker con la nuova pagina.
- Versione portale aggiornata alla `4.2.1`.

## 4.2 - 2026-04-18

- Audit WCAG 2.1 AA automatico sulle pagine principali (rule set `wcag2a` e `wcag2aa`).
- Impostata la palette standard come default e mantenuto il toggle Standard/Accessibile.
- Rigenerati screenshot social home (`390x844`, `1280x720`, `1200x630`) senza footer.
- Deduplicati i dataset domande con rinumerazione ID e allineamento JSON aggregati.
- Aggiornata la versione applicativa e la sezione “Ultimi aggiornamenti” alla `4.2`.

## 4.1.1 - 2026-04-13

- Uniformate canonical, Open Graph URL, JSON-LD e link interni alle rotte senza estensione `.html`.
- Aggiornata la sitemap con URL canonici senza estensione.
- Aggiornata la pagina supporto con indicazione email `supporto@lascuolaamica.it`.

## 4.1 - 2026-04-12

- Revisione linguistica estesa (accenti, apostrofi, forme corrette).
- Correzione refusi in domande e testi informativi.
- Fix stringhe JS con apostrofi che causavano errori di sintassi.
- Allineamento dati in JSON materia e aggregato.
- Sincronizzazione `export` con stato aggiornato.

## Nota

Lo storico funzionale dettagliato mostrato all'utente è mantenuto nel pannello “Ultimi aggiornamenti” (`shared.js`).
