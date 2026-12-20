(function () {
  'use strict';

  /*
    Il Bosco delle Lettere — mini-gioco didattico a canvas.

    Tutta la scena e' disegnata via codice: nessuno sfondo raster, nessuno sprite
    caricato da file. I colori non sono costanti nel sorgente ma token CSS letti
    da bosco.css (vedi readPalette), cosi' la modalita' accessibile Okabe-Ito
    ridipinge il bosco senza toccare questo file. Stesso meccanismo di
    js/breakout.js.

    I pezzi che non tengono lo stato della partita stanno in js/bosco/ e si
    caricano prima di questo file: parole (banco e regole), tinte (palette),
    acqua (pozzanghere), sessione (memoria delle abilita' e partita) e figure
    (font, primitive e personaggi). Ognuno espone un oggetto o una funzione su
    window.SA. Qui restano stato, scena, audio, DOM, overlay, gioco, disegno,
    input e init.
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

  // Banco parole, regole, confusioni e messaggi d'errore: js/bosco/parole.js.
  const { PAROLE, ETICHETTE, REGOLE, CONFUSIONI, PAROLE_VICINE, parolaCon, messaggioErrore } = SA.boscoParole;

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

  /* ------------------------------------------------------- memoria e classe */

  // Memoria delle abilita', round e partita: js/bosco/sessione.js.
  const {
    leggiAbilita, registraRisposta, peso, classeScelta, modalitaScelta, daRipassare,
    isCorrect, cellsOf, buildRound, buildSession
  } = SA.boscoSessione({
    parole: PAROLE, keyAbilita: KEY_ABILITA, keyClasse: KEY_CLASSE, keyModalita: KEY_MODALITA,
    storageGet, storageSet, debugWarn
  });

  const PUDDLE_W = 48;
  const PUDDLE_H = 32;
  const SPEED = 94;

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

  function clampPosition(x, y) {
    return {
      x: Math.max(122, Math.min(682, x)),
      y: Math.max(202, Math.min(433, y))
    };
  }

  /* ------------------------------------------------------------------ acqua */

  // Onde delle pozzanghere (equazione d'onda alle differenze finite): js/bosco/acqua.js.
  const Water = SA.boscoWater;

  /* ------------------------------------------------------------------ scena */

  const scene = {
    background: null,
    foreground: null,
    waterCanvas: null,
    waterCtx: null,
    waterImage: null
  };

  // Tinte lette da bosco.css (raw, paint, readPalette): js/bosco/tinte.js.
  // Si crea qui perche' readPalette svuota scene.background e scene.foreground.
  const { clamp, shade, raw, paint, readPalette } = SA.boscoTinte({ scene });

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

  // Font a pixel, primitive e personaggi: js/bosco/figure.js. Si crea qui perche'
  // owl legge state.player e le figure usano le tinte create sopra.
  const {
    rect, oval, glyph, star, glow, flower, tree, lantern, mushroom, stone, picture,
    hero, owl, ospiteVisibile, POSTO_OSPITE, squirrel, snail,
    glyphSize, drawGroup, groupWidth, groupSize
  } = SA.boscoFigure({ clamp, shade, raw, paint, random, state });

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
