(function () {
  'use strict';

  const SA = window.SA = window.SA || {};
  const KEY_HIGHSCORE = 'lascuolaamica_breakout_highscore_v1';
  const KEY_CLASS = 'lascuolaamica_breakout_class_v1';
  const KEY_MUTED = 'lascuolaamica_breakout_muted_v1';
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

  const VIEW = { w: 900, h: 600 };
  const WALL = { top: 74, padX: 10, rows: 8, cols: 12, gap: 4, brickH: 22 };
  const PADDLE = { baseW: 132, h: 16, y: 548, keySpeed: 660, tapStep: 22 };
  const BALL = { r: 8, baseSpeed: 300, maxAngle: Math.PI / 3, minVyRatio: 0.30 };

  // Progressione velocita': 4 mattoni, poi altri 12, poi prima fila gialla, poi rossa.
  const SPEED_STEPS = [1, 1.12, 1.24, 1.36, 1.48];
  const SPEEDUP_AT_HITS = [4, 16];
  const LEVEL_SPEEDUP = 1.10;

  // Riga 0 = in alto. Coppie di righe -> fascia colore (0 = 1 punto ... 3 = 7 punti).
  const ROW_TIER = [3, 3, 2, 2, 1, 1, 0, 0];
  const TIER_POINTS = [1, 3, 5, 7];
  const TIER_VARS = ['--breakout-brick-1', '--breakout-brick-2', '--breakout-brick-3', '--breakout-brick-4'];
  const TIER_FALLBACK = ['#009E73', '#0072B2', '#E69F00', '#D55E00'];
  const START_LIVES = 3;

  const BRICK_W = (VIEW.w - 2 * WALL.padX - (WALL.cols - 1) * WALL.gap) / WALL.cols;

  // Materie da cui pescare le domande: stesso pool dei giochi materia (json/*.json).
  const SUBJECTS = ['matematica', 'inglese', 'problemi', 'civica', 'geografia', 'storia', 'scienze', 'italiano'];

  const CAPSULE = { r: 13, vy: 130 };
  const BONUS_DURATION_MS = 15000;
  const BONUS_SPAWN_CHANCE = 0.08;
  // Fascia 0=verde, 1=blu, 2=gialla, 3=rossa. "Barra larga" solo dai rossi,
  // "+1 vita" da blu/gialli/rossi, gli altri due bonus da qualsiasi mattone.
  const BONUS_ALLOWED_BY_TIER = [
    ['sticky', 'destroyColor'],
    ['sticky', 'destroyColor', 'extraLife'],
    ['sticky', 'destroyColor', 'extraLife'],
    ['sticky', 'destroyColor', 'extraLife', 'wide']
  ];
  const BONUS_LABELS = {
    wide: { symbol: '⇔', intro: 'Rispondi bene per allargare la barra per 15 secondi.', label: 'Barra larga' },
    extraLife: { symbol: '❤', intro: 'Rispondi bene per guadagnare una vita in più.', label: 'Vita extra' },
    destroyColor: { symbol: '✳', intro: 'Rispondi bene per distruggere tutti i mattoni di un colore.', label: 'Colore distrutto' },
    sticky: { symbol: '●', intro: 'Rispondi bene per rendere la pallina appiccicosa per 15 secondi.', label: 'Palla appiccicosa' }
  };
  // Colora ogni capsula come la fascia di mattoni da cui puo' cadere: stesso hue di
  // tierColors, quindi resta corretta anche in modalita' Okabe senza calcoli in piu'.
  const BONUS_TIER_COLOR = { wide: 3, extraLife: 1, destroyColor: 2, sticky: 0 };
  const SQUASH_MS = 130;

  /* ----------------------------------------------------------------- stato */

  const state = {
    running: false,
    paused: false,
    waiting: false,
    locked: false,
    now: 0,
    // Orologio di gioco in ms: avanza solo in update(), cioe' non in pausa,
    // con la domanda aperta o con la scheda nascosta. I bonus contano su
    // questo, non su state.now, che segue il tempo vero.
    gameTime: 0,
    schoolClass: storageGet(KEY_CLASS) || '',
    score: 0,
    lives: START_LIVES,
    level: 1,
    highScore: Number(storageGet(KEY_HIGHSCORE)) || 0,
    bricksDestroyed: 0,
    bricks: [],
    bricksLeft: 0,
    brickHits: 0,
    speedStep: 0,
    tierBumped: [false, false, false, false],
    paddleHalved: false,
    paddle: { x: (VIEW.w - PADDLE.baseW) / 2, w: PADDLE.baseW, bounceUntil: 0 },
    ball: { x: VIEW.w / 2, y: PADDLE.y - BALL.r, vx: 0, vy: 0, stuck: true, squashUntil: 0, squashAxis: 'y' },
    keys: { left: false, right: false },
    capsule: null,
    bonuses: {
      wide: { active: false, until: 0 },
      sticky: { active: false, until: 0 }
    },
    questionPool: [],
    rawPool: [],
    poolClass: '',
    // Dati per i trofei (azzerati a ogni beginGame). wallsClearedTotal e i campi
    // recordedX tracciano quanto e' gia' stato inviato a rewards.js: flushBreakoutProgress
    // invia solo la differenza, cosi' salvare piu' volte per partita non conta doppio.
    ballSaves: 0,
    lifeLostThisLevel: false,
    wallsClearedTotal: 0,
    wallsClearedNoLifeLost: 0,
    terracottaRowCleared: false,
    bonusTypesUsedThisGame: null,
    sessionSettled: false,
    recordedBricks: 0,
    recordedWalls: 0,
    recordedWallsNoLifeLost: 0,
    recordedSaves: 0,
    last: 0
  };

  // Ganci per le fasi successive (trofei).
  const handlers = {
    onBrickDestroyed: null,
    onBallLost: null,
    onLevelCleared: null,
    onGameOver: null,
    onBonusActivated: null
  };

  let canvas = null;
  let rafId = 0;
  let muted = storageGet(KEY_MUTED) === '1';

  /* ----------------------------------------------------------------- audio */

  // Bip del gioco: js/breakout/audio.js.
  const { beep } = SA.bkAudio({ isMuted: () => muted });

  /* -------------------------------------------------------------- utilita' */

  function clamp(value, min, max) {
    return value < min ? min : (value > max ? max : value);
  }

  // true se l'utente ha chiesto meno animazioni (toggle del sito o preferenza di
  // sistema): spegne solo gli effetti decorativi (particelle, wobble, squash), mai
  // il movimento di gioco vero e proprio.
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

  function hexToRgb(hex) {
    const raw = String(hex || '').replace('#', '');
    const v = raw.length === 3 ? raw.split('').map(function (c) { return c + c; }).join('') : raw;
    const num = parseInt(v, 16) || 0;
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  }

  // Schiarisce (amt>0) o scurisce (amt<0) un colore esadecimale, amt in [-1, 1].
  // Usato per i gradienti "candy" dei mattoni/pallina/barra: parte sempre dal colore
  // token attuale (Wada o Okabe), mai da un valore fisso, cosi' resta corretto in
  // entrambe le palette senza calcoli dedicati.
  function shade(hex, amt) {
    const rgb = hexToRgb(hex);
    const mixed = amt >= 0
      ? rgb.map(function (c) { return c + (255 - c) * amt; })
      : rgb.map(function (c) { return c * (1 + amt); });
    return 'rgb(' + mixed.map(function (c) { return Math.round(clamp(c, 0, 255)); }).join(',') + ')';
  }

  function announce(message) {
    const node = document.getElementById('gameStatus');
    if (node) node.textContent = message;
  }

  function pop(text, kind) {
    const node = document.getElementById('feedback');
    if (!node) return;
    node.className = 'feedback';
    node.textContent = text;
    void node.offsetWidth;
    node.className = 'feedback show ' + (kind || 'ok');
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

  // Colori, sprite, effetti e scena sul canvas: js/breakout/disegno.js.
  const { monta, fitCanvas, readPalette, render, spawnBrickEffects, updateEffects, azzeraEffetti } = SA.bkDisegno({
    VIEW, WALL, PADDLE, BALL, TIER_VARS, TIER_FALLBACK, BRICK_W, CAPSULE, BONUS_LABELS, BONUS_TIER_COLOR, SQUASH_MS,
    state, clamp, motionReduced, shade,
  });

  /* -------------------------------------------------------------- domande */

  // Pool di domande, finestra della domanda, salvataggio e bonus: js/breakout/domande.js.
  const { loadQuestionPool, handleBallLostQuestion, handleBonusCaught } = SA.bkDomande({
    SUBJECTS, BONUS_LABELS, state, beep, announce, pop, shuffle, sveglia,
    // Da js/breakout/bonus.js, che arriva piu' sotto.
    activateBonus: (type) => activateBonus(type),
  });

  /* --------------------------------------------------------------- bonus */

  // Capsule, bonus, mattoni di un colore e progressi dei trofei: js/breakout/bonus.js.
  const { maybeSpawnBonus, updateCapsule, activateBonus, flushBreakoutProgress, expireBonuses } = SA.bkBonus({
    VIEW, PADDLE, CAPSULE, BONUS_DURATION_MS, BONUS_SPAWN_CHANCE, BONUS_ALLOWED_BY_TIER,
    state, handlers, announce, pop, spawnBrickEffects, updateHUD, beep, handleBonusCaught,
    // Da js/breakout/simulazione.js, che arriva piu' sotto.
    applyPaddleWidth: () => applyPaddleWidth(),
    checkRowCleared: (brick) => checkRowCleared(brick),
    nextLevel: () => nextLevel(),
  });

  /* ------------------------------------------------------------- simulazione */

  // Muro, barra, pallina e passo di gioco: js/breakout/simulazione.js.
  const {
    buildWall, paddleWidth, applyPaddleWidth, setPaddleX, resetBall, launchBall, update, nudgePaddle,
    checkRowCleared, nextLevel,
  } = SA.bkSimulazione({
    VIEW, WALL, PADDLE, BALL, SPEED_STEPS, SPEEDUP_AT_HITS, LEVEL_SPEEDUP, ROW_TIER, TIER_POINTS, BRICK_W,
    SQUASH_MS, state, handlers, clamp, motionReduced, announce, pop, spawnBrickEffects, updateEffects,
    sveglia, updateHUD, gameOver, beep, maybeSpawnBonus, updateCapsule, flushBreakoutProgress, expireBonuses,
  });

  /* -------------------------------------------------------------- rendering */

  // In pausa, con una domanda aperta o fuori schermo la scena non cambia: un
  // fotogramma e poi niente, finche' sveglia() non riparte.
  let visibile = true;
  function frame(timestamp) {
    const attivo = state.running && !state.paused && !state.waiting && !state.locked;
    rafId = attivo && visibile ? requestAnimationFrame(frame) : 0;
    const dt = Math.min((timestamp - state.last) / 1000, 1 / 30);
    state.last = timestamp;
    state.now = timestamp;
    if (attivo) update(dt);
    render();
  }

  function sveglia() {
    if (state.running) startLoop();
  }

  function startLoop() {
    if (rafId) return;
    state.last = performance.now();
    rafId = requestAnimationFrame(frame);
  }

  function stopLoop() {
    if (!rafId) return;
    cancelAnimationFrame(rafId);
    rafId = 0;
  }

  /* ------------------------------------------------------------------- HUD */

  function updateHUD() {
    setText('scorePoints', state.score);
    setText('scoreLives', state.lives);
    setText('scoreLevel', state.level);
    setText('scoreHighscore', Math.max(state.highScore, state.score));
  }

  function setText(id, value) {
    const node = document.getElementById(id);
    if (node) node.textContent = String(value);
  }

  function showScreen(id) {
    const screens = document.querySelectorAll('.screen');
    for (let i = 0; i < screens.length; i++) screens[i].classList.remove('active');
    const target = document.getElementById(id);
    if (target) target.classList.add('active');
    document.body.classList.toggle('is-playing', id === 'screenGame');
  }

  /* --------------------------------------------------------------- partita */

  // Stesso controllo dei quiz materia: con il timer di gioco acceso (pannello
  // Info) durante la pausa non si parte.
  function ensurePlayWindow() {
    const api = SA.playWindow;
    if (!api || typeof api.ensureActive !== 'function') return Promise.resolve(true);
    return api.ensureActive();
  }

  function onPlayWindowExpired() {
    if (!state.running) return;
    goStart();
    announce('I 30 minuti di gioco sono terminati.');
    if (SA.ui && typeof SA.ui.alert === 'function') {
      SA.ui.alert(SA.playWindow.pauseMessage(), {
        title: 'Tempo di gioco terminato',
        okLabel: 'Va bene'
      });
    }
  }

  async function startGame() {
    if (!state.schoolClass) {
      pop('Scegli la classe', 'ko');
      announce('Scegli prima la classe.');
      return;
    }
    try {
      const allowed = await ensurePlayWindow();
      if (!allowed) return;
      await loadQuestionPool(state.schoolClass);
      beginGame();
    } catch (e) {
      // Se il caricamento delle domande fallisce si gioca comunque: bonus e
      // salvataggio restano semplicemente non disponibili (getNextQuestion torna null).
      beginGame();
    }
  }

  function beginGame() {
    // "Ricomincia" durante la partita salta goStart() e riparte diretto da qui:
    // salda la partita abbandonata prima di azzerare lo stato, altrimenti si perde.
    if (state.running) flushBreakoutProgress(true);
    azzeraEffetti();
    state.running = true;
    state.paused = false;
    state.waiting = false;
    state.locked = false;
    state.score = 0;
    state.lives = START_LIVES;
    state.level = 1;
    state.bricksDestroyed = 0;
    state.brickHits = 0;
    state.speedStep = 0;
    state.tierBumped = [false, false, false, false];
    state.paddleHalved = false;
    state.capsule = null;
    state.bonuses.wide.active = false;
    state.bonuses.wide.until = 0;
    state.bonuses.sticky.active = false;
    state.bonuses.sticky.until = 0;
    SA.breakout.paddleBonusFactor = 1;
    SA.breakout.stickyActive = false;
    state.ballSaves = 0;
    state.lifeLostThisLevel = false;
    state.wallsClearedTotal = 0;
    state.wallsClearedNoLifeLost = 0;
    state.terracottaRowCleared = false;
    state.bonusTypesUsedThisGame = new Set();
    state.sessionSettled = false;
    state.recordedBricks = 0;
    state.recordedWalls = 0;
    state.recordedWallsNoLifeLost = 0;
    state.recordedSaves = 0;
    state.paddle.w = paddleWidth();
    setPaddleX((VIEW.w - state.paddle.w) / 2);
    buildWall();
    resetBall();
    readPalette();
    updateHUD();
    setPauseLabel();
    showScreen('screenGame');
    startLoop();
    announce('Partita iniziata. Muovi la barra per lanciare la pallina.');
  }

  function gameOver() {
    state.running = false;
    state.paused = false;
    stopLoop();
    if (state.score > state.highScore) {
      state.highScore = state.score;
      storageSet(KEY_HIGHSCORE, state.highScore);
    }
    setText('rFinal', state.score);
    setText('rHighscore', state.highScore);
    setText('rBricks', state.bricksDestroyed);
    setText('resultTitle', state.score >= state.highScore ? 'Nuovo record!' : 'Partita finita!');
    setText('resultMsg', 'Hai raggiunto il livello ' + state.level + ' con ' + state.score + ' punti.');
    const emoji = document.getElementById('resultEmoji');
    if (emoji) emoji.textContent = state.score >= state.highScore ? '🏆' : '🏁';
    showScreen('screenGameOver');
    announce('Partita finita con ' + state.score + ' punti.');
    flushBreakoutProgress(true);
  }

  function goStart() {
    // Si esce da "Cambia classe", da tastiera o perche' sono finiti i 30 minuti:
    // il progresso fatto finora non deve andare perso solo perche' non e' Game Over.
    if (state.running) flushBreakoutProgress(true);
    state.running = false;
    state.paused = false;
    stopLoop();
    showScreen('screenStart');
  }

  function togglePause(force) {
    if (!state.running || state.locked) return;
    state.paused = typeof force === 'boolean' ? force : !state.paused;
    setPauseLabel();
    sveglia();
    if (state.paused) announce('Gioco in pausa.');
  }

  function setPauseLabel() {
    const button = document.getElementById('pauseBtn');
    if (button) button.textContent = state.paused ? '▶ Riprendi' : '⏸ Pausa';
  }

  function toggleMute() {
    muted = !muted;
    storageSet(KEY_MUTED, muted ? '1' : '0');
    const button = document.getElementById('muteBtn');
    if (button) {
      button.textContent = muted ? '🔇 Audio' : '🔊 Audio';
      button.setAttribute('aria-pressed', muted ? 'true' : 'false');
    }
  }

  /* ----------------------------------------------------------------- input */

  function renderClassGrid() {
    const grid = document.getElementById('classGrid');
    if (!grid) return;
    grid.replaceChildren();
    ['2', '3', '4', '5'].forEach(function (value) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'class-btn' + (state.schoolClass === value ? ' selected' : '');
      button.textContent = 'Classe ' + value + 'ª';
      button.setAttribute('aria-pressed', state.schoolClass === value ? 'true' : 'false');
      button.addEventListener('click', function () {
        state.schoolClass = value;
        storageSet(KEY_CLASS, value);
        // Aggiorna i pulsanti esistenti: ridisegnarli faceva perdere il focus.
        grid.querySelectorAll('.class-btn').forEach(function (b) {
          const on = b === button;
          b.classList.toggle('selected', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
      });
      grid.appendChild(button);
    });
  }

  function pointerToPaddle(event) {
    if (state.locked || state.paused) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width) return;
    const x = (event.clientX - rect.left) * (VIEW.w / rect.width);
    setPaddleX(x - state.paddle.w / 2);
    launchBall();
  }

  function bindInput() {
    window.addEventListener('keydown', function (event) {
      // Con una domanda aperta i tasti di gioco non devono interferire: lo spazio
      // deve restare libero di attivare il pulsante di risposta che ha il focus.
      if (state.locked) return;

      if (event.key === 'ArrowLeft') {
        state.keys.left = true;
        if (!event.repeat) nudgePaddle(-1);
      }
      if (event.key === 'ArrowRight') {
        state.keys.right = true;
        if (!event.repeat) nudgePaddle(1);
      }
      if (!state.running) return;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') event.preventDefault();

      if (event.key === ' ') {
        // Se il focus e' su un pulsante lascia fare al browser, altrimenti lo spazio
        // farebbe sia il click nativo sia la pausa, annullandosi.
        if (event.target && typeof event.target.closest === 'function' && event.target.closest('button, a')) return;
        event.preventDefault();
        if (state.paused) togglePause(false);
        else if (state.ball.stuck) launchBall();
        else togglePause(true);
      }

      if (event.key === 'p' || event.key === 'P' || event.key === 'Escape') togglePause();
    });

    window.addEventListener('keyup', function (event) {
      if (event.key === 'ArrowLeft') state.keys.left = false;
      if (event.key === 'ArrowRight') state.keys.right = false;
    });

    canvas.addEventListener('pointerdown', function (event) {
      canvas.setPointerCapture(event.pointerId);
      pointerToPaddle(event);
    });

    canvas.addEventListener('pointermove', function (event) {
      if (event.pointerType === 'mouse' && event.buttons === 0 && state.ball.stuck) return;
      pointerToPaddle(event);
    });

    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) return;
      togglePause(true);
      // Scheda nascosta o chiusa senza passare da un pulsante: salva quello che c'e'
      // (non final, non conta come partita completata, ma i progressi restano).
      if (state.running) flushBreakoutProgress(false);
    });

    const playWindowEvent = (SA.playWindow && SA.playWindow.eventName) || 'sa:play-window-change';
    document.addEventListener(playWindowEvent, function (event) {
      if (!event || !event.detail || !event.detail.expired) return;
      onPlayWindowExpired();
    });

    window.addEventListener('resize', function () {
      fitCanvas();
      sveglia();
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (voci) {
        visibile = voci[voci.length - 1].isIntersecting;
        if (visibile) sveglia();
      }).observe(canvas);
    }

    new MutationObserver(readPalette).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-palette']
    });
  }

  function bindActions() {
    document.querySelectorAll('[data-action]').forEach(function (node) {
      node.addEventListener('click', function () {
        const action = node.getAttribute('data-action');
        if (action === 'start-game' || action === 'play-again') startGame();
        else if (action === 'go-start') goStart();
        else if (action === 'toggle-pause') togglePause();
        else if (action === 'toggle-mute') toggleMute();
      });
    });
  }

  /* ------------------------------------------------------------------- init */

  function init() {
    canvas = document.getElementById('gameCanvas');
    if (!canvas) return;
    monta(canvas);
    fitCanvas();
    readPalette();
    renderClassGrid();
    bindInput();
    bindActions();
    buildWall();
    resetBall();
    updateHUD();
    handlers.onBallLost = handleBallLostQuestion;
    handlers.onGameOver = function (payload) {
      if (SA.rewards && typeof SA.rewards.recordBreakout === 'function') SA.rewards.recordBreakout(payload);
    };
    if (muted) {
      const button = document.getElementById('muteBtn');
      if (button) {
        button.textContent = '🔇 Audio';
        button.setAttribute('aria-pressed', 'true');
      }
    }
  }

  SA.breakout = {
    state: state,
    handlers: handlers,
    config: { VIEW: VIEW, WALL: WALL, PADDLE: PADDLE, BALL: BALL, TIER_POINTS: TIER_POINTS },
    paddleBonusFactor: 1,
    stickyActive: false,
    applyPaddleWidth: applyPaddleWidth,
    togglePause: togglePause,
    resetBall: resetBall,
    updateHUD: updateHUD,
    announce: announce,
    pop: pop
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
