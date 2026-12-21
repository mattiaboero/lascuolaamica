(function () {
  'use strict';

  // Elemento a cui restituire il focus, per modale. Era una variabile sola:
  // aprendo un dialogo da dentro un'altra modale (Info -> "Cancella dati
  // locali") il riferimento al primo veniva sovrascritto e poi azzerato, cosi'
  // alla chiusura dell'esterna il focus restava su un bottone dentro un overlay
  // ormai aria-hidden e il browser lo scaricava su <body>: chi naviga da
  // tastiera o con screen reader tornava in cima al documento.
  const focusReturn = new Map();
  // Modale aperto da dentro un altro (Info -> Versione): chiudendolo si torna
  // nel primo, sul pulsante che l'aveva aperto.
  const nestedParent = new Map();
  let promptFinalize = null;
  const promptQueue = [];
  // Timer di gioco facoltativo, spento di default: lo accende un adulto dal
  // pannello Info. Acceso, la sessione di 30 minuti parte da sola alla prima
  // partita, poi 60 minuti di pausa. Spento, il record della sessione non
  // conta e viene cancellato (anche quelli rimasti da quando era obbligatorio).
  const PLAY_TIMER_KEY = 'scuolaAmica_play_timer_v1';
  const PLAY_WINDOW_KEY = 'scuolaAmica_play_window_v1';
  const PLAY_WINDOW_DURATION_MS = 30 * 60 * 1000;
  const PLAY_WINDOW_COOLDOWN_MS = 60 * 60 * 1000;
  const PLAY_WINDOW_EVENT = 'sa:play-window-change';
  const UPDATES_MODAL_ID = 'modalUpdates';
  const INFO_HUB_MODAL_ID = 'modalInfoHub';
  const PROJECT_MODAL_ID = 'modalProject';
  const PROMPT_MODAL_ID = 'modalPromptShared';
  const SUPPORT_URL = '/supporta';
  const FAQ_URL = '/faq';
  const ACCESSIBILITY_URL = '/accessibilita';
  const ABOUT_URL = '/chi-siamo';
  const TEACHERS_URL = '/per-insegnanti';
  const PARENTS_URL = '/per-genitori';
  const AI_INFO_URL = '/ai-info';
  const APP_VERSION = (window.SA && window.SA.version) || '';
  const SA = window.SA = window.SA || {};
  const SA_FLAGS = SA.flags = SA.flags || {};
  const PALETTE_KEY = 'scuolaAmica_palette_v2';
  const PALETTE_LINK_ID = 'scuolaAmicaPaletteStyles';
  // Con la ?v= di shared.js (scripts/versiona_asset.js): il foglio e' della
  // stessa versione della pagina.
  const PALETTE_STYLESHEET = 'palette-okabe.css' + (document.currentScript ? new URL(document.currentScript.src).search : '');
  const PALETTE_MODE = {
    LEGACY: 'legacy',
    OKABE: 'okabe-ito'
  };
  const MOTION_KEY = 'scuolaAmica_motion_v1';
  const MOTION_MODE = {
    AUTO: 'auto',
    REDUCE: 'reduce'
  };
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
  let updateLogCache = null;

  // URL con la versione, localStorage e pulizia dei dati: js/shared/archivio.js.
  const {
    urlVersione, safeInt, debugWarn, storageGet, storageSet, storageRemove, clearAllProjectStorageData,
  } = SA.shArchivio({ APP_VERSION, DEBUG_MODE, memoryStorage });

  async function loadUpdateLog() {
    if (updateLogCache) return updateLogCache;
    // Un errore (offline, 404) non si memorizza: alla prossima apertura riprova.
    try {
      const res = await fetch(urlVersione('/json/changelog.json'));
      if (!res.ok) throw new Error(String(res.status));
      updateLogCache = await res.json();
    } catch (e) {
      return [];
    }
    return updateLogCache;
  }

  // Sintesi vocale con voci locali: js/shared/voce.js.
  const { VOICE_EVENT, speech, localVoice, speakLocal, dispatchVoiceChange } = SA.shVoce({ debugWarn });

  // Timer di gioco: js/shared/timer-gioco.js. promptAlert passa da una
  // funzione perche' i modali nascono piu' sotto.
  const {
    isPlayTimerOn, getPlayWindowState, playWindowPauseMessage, dispatchPlayWindowChange, ensurePlayWindowTicker,
    startPlayWindow, clearPlayWindow, setPlayTimer, updatePlayTimerSwitch, ensurePlayWindowActive, bindPlayWindowStorageSync,
  } = SA.shTimerGioco({
    PLAY_TIMER_KEY, PLAY_WINDOW_KEY, PLAY_WINDOW_DURATION_MS, PLAY_WINDOW_COOLDOWN_MS, PLAY_WINDOW_EVENT, SA_FLAGS,
    promptAlert: (message, options) => promptAlert(message, options),
    safeInt, debugWarn, storageGet, storageSet, storageRemove,
  });

  // Palette, movimento e stili degli interruttori: js/shared/tema.js.
  const {
    getFooterEl, applyPaletteMode, updatePaletteToggleState, applyMotionMode, updateMotionToggleState,
    setPaletteMode, setMotionMode, isMotionReduced, initPaletteMode, initMotionMode, ensurePaletteToggleStyles,
  } = SA.shTema({ PALETTE_KEY, PALETTE_LINK_ID, PALETTE_STYLESHEET, PALETTE_MODE, MOTION_KEY, MOTION_MODE, debugWarn, storageGet, storageSet });

  // Le finestre sono <dialog> aperti con showModal(): il browser rende inerte
  // il resto della pagina (niente Tab dietro il velo) e chiude con Esc o con
  // il gesto Indietro. Il velo e' il <dialog> stesso, a tutto schermo, e la
  // scheda (.modal-box) sta dentro: un clic sul velo ha come bersaglio il
  // <dialog>. closedby="any" qui non servirebbe (il dialog copre tutta la
  // finestra, il ::backdrop non si tocca mai) e Safari non lo conosce: il clic
  // fuori lo gestiamo noi, uguale in tutti i browser. Pressione e rilascio
  // devono cadere entrambi sul velo: una selezione di testo trascinata fuori
  // dalla scheda non chiude.
  function onVeilClick(dialog, handler) {
    let downOnVeil = false;
    dialog.addEventListener('pointerdown', (e) => { downOnVeil = e.target === dialog; });
    dialog.addEventListener('click', (e) => {
      if (downOnVeil && e.target === dialog) handler(e);
      downOnVeil = false;
    });
  }

  // Scorre solo il contenuto: la X resta ferma in alto anche a fine testo.
  function modalScroll(...children) {
    const scroll = document.createElement('div');
    scroll.className = 'modal-scroll';
    scroll.append(...children);
    return scroll;
  }

  // Safari non dà il focus ai pulsanti cliccati col mouse: una finestra aperta
  // con un clic non saprebbe a chi restituirlo e il focus finirebbe sul body.
  // Lo diamo noi, prima dei gestori dei clic, come fanno Chrome e Firefox.
  // Solo per i clic veri (detail > 0): Invio in un modulo simula un clic sul
  // pulsante di invio, e lì il focus deve restare nel campo.
  document.addEventListener('click', (e) => {
    if (!e.detail) return;
    const el = e.target instanceof Element ? e.target.closest('button, [role="button"]') : null;
    if (el && !el.disabled && document.activeElement !== el) el.focus({ preventScroll: true });
  }, true);

  // focusEl: dove portare il focus, se non sulla X (es. il testo di un avviso).
  function openModal(id, focusEl) {
    const overlay = document.getElementById(id);
    if (!overlay) return;

    focusReturn.set(id, document.activeElement);
    overlay.classList.add('open');
    if (!overlay.open) overlay.showModal();
    if (window.SADom && typeof window.SADom.lockScroll === 'function') {
      window.SADom.lockScroll(true);
    } else {
      document.body.classList.add('modal-open');
    }

    const target = focusEl || overlay.querySelector('.modal-close');
    if (target) target.focus();
  }

  // Il focus torna all'elemento che aveva aperto il modale. Se non c'e' piu'
  // (o e' nascosto), va al titolo principale della pagina, non a <body>: il
  // Tab successivo ripartirebbe da inizio pagina.
  function restoreFocus(el) {
    const usable = el && el.isConnected && typeof el.focus === 'function'
      && el.getClientRects().length > 0 && !el.closest('[aria-hidden="true"], [hidden], .modal-overlay:not(.open)');
    if (usable) {
      el.focus();
      return;
    }
    const heading = document.querySelector('main h1, h1');
    if (!heading) return;
    if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
    heading.focus();
  }

  function closeModal(id, options) {
    const overlay = document.getElementById(id);
    if (!overlay) return;

    overlay.classList.remove('open');
    if (overlay.open) overlay.close();

    if (!document.querySelector('.modal-overlay.open')) {
      if (window.SADom && typeof window.SADom.lockScroll === 'function') {
        window.SADom.lockScroll(false);
      } else {
        document.body.classList.remove('modal-open');
      }
    }

    const back = focusReturn.get(id);
    focusReturn.delete(id);
    const parent = nestedParent.get(id);
    nestedParent.delete(id);
    if (parent) {
      openModal(parent.fromId, parent.opener);
      focusReturn.set(parent.fromId, parent.back);
      return;
    }
    if (options && options.restoreFocus === false) return;
    restoreFocus(back);
  }

  function ensurePromptModal() {
    if (document.getElementById(PROMPT_MODAL_ID)) return;

    const overlay = document.createElement('dialog');
    overlay.className = 'modal-overlay';
    overlay.id = PROMPT_MODAL_ID;
    overlay.dataset.sharedModalBound = '1';
    overlay.setAttribute('aria-labelledby', 'sharedPromptTitle');
    overlay.setAttribute('aria-describedby', 'sharedPromptMessage');
    // Velo ed Esc li gestisce runPromptDialog: devono risolvere la promessa.
    onVeilClick(overlay, () => { if (promptFinalize) promptFinalize(false); });
    // Chiuso dal browser senza passare da Esc (gesto Indietro su Android):
    // vale come Annulla. Se intanto si e' gia' aperto il dialogo successivo
    // della coda, l'evento e' quello vecchio e non conta.
    overlay.addEventListener('close', () => {
      if (!overlay.open && promptFinalize) promptFinalize(false);
    });

    const box = document.createElement('div');
    box.className = 'modal-box';

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'modal-close';
    closeBtn.id = 'sharedPromptClose';
    closeBtn.setAttribute('aria-label', 'Chiudi messaggio');
    closeBtn.textContent = '✕';

    const title = document.createElement('h2');
    title.className = 'modal-title';
    title.id = 'sharedPromptTitle';
    title.textContent = 'Conferma';

    const body = document.createElement('div');
    body.className = 'modal-body';

    const message = document.createElement('p');
    message.id = 'sharedPromptMessage';
    message.tabIndex = -1;
    body.appendChild(message);

    const actions = document.createElement('div');
    actions.className = 'sa-prompt-actions';

    const confirmBtn = document.createElement('button');
    confirmBtn.type = 'button';
    confirmBtn.id = 'sharedPromptConfirm';
    confirmBtn.className = 'sa-prompt-btn primary';

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.id = 'sharedPromptCancel';
    cancelBtn.className = 'sa-prompt-btn secondary';

    actions.appendChild(confirmBtn);
    actions.appendChild(cancelBtn);
    body.appendChild(actions);

    box.append(closeBtn, modalScroll(title, body));
    overlay.appendChild(box);
    document.body.appendChild(overlay);
  }

  // Tutti i dialoghi condividono un solo overlay. Se ne arrivava un secondo
  // mentre il primo era aperto, il primo veniva risolto come "rifiutato" e
  // sostituito: un service worker che segnalava un aggiornamento nel momento
  // sbagliato annullava il confirm della finestra di gioco, ensurePlayWindow
  // tornava false e la partita non partiva, senza dire niente. Ora il secondo
  // aspetta il suo turno.
  function showPromptDialog(options) {
    if (typeof promptFinalize === 'function') {
      return new Promise((resolve) => {
        promptQueue.push({ options, resolve });
      });
    }
    return runPromptDialog(options);
  }

  function runPromptDialog(options) {
    ensurePromptModal();
    const overlay = document.getElementById(PROMPT_MODAL_ID);
    const titleEl = document.getElementById('sharedPromptTitle');
    const messageEl = document.getElementById('sharedPromptMessage');
    const confirmBtn = document.getElementById('sharedPromptConfirm');
    const cancelBtn = document.getElementById('sharedPromptCancel');
    const closeBtn = document.getElementById('sharedPromptClose');

    const mode = options && options.mode === 'alert' ? 'alert' : 'confirm';
    const message = String(options && options.message ? options.message : '');
    const title = String(
      options && options.title
        ? options.title
        : (mode === 'alert' ? 'Attenzione' : 'Conferma')
    );
    const confirmLabel = String(
      options && options.confirmLabel
        ? options.confirmLabel
        : (mode === 'alert' ? 'Ho capito' : 'Conferma')
    );
    const cancelLabel = String(
      options && options.cancelLabel
        ? options.cancelLabel
        : 'Annulla'
    );

    if (!overlay || !titleEl || !messageEl || !confirmBtn || !cancelBtn || !closeBtn) {
      if (mode === 'alert') {
        window.alert(message);
        return Promise.resolve(true);
      }
      return Promise.resolve(window.confirm(message));
    }

    titleEl.textContent = title;
    messageEl.textContent = message;
    confirmBtn.textContent = confirmLabel;
    cancelBtn.textContent = cancelLabel;
    cancelBtn.hidden = mode === 'alert';
    cancelBtn.setAttribute('aria-hidden', mode === 'alert' ? 'true' : 'false');

    return new Promise((resolve) => {
      let resolved = false;

      const cleanup = () => {
        confirmBtn.removeEventListener('click', onConfirm);
        cancelBtn.removeEventListener('click', onCancel);
        closeBtn.removeEventListener('click', onCancel);
        document.removeEventListener('keydown', onEscCapture, true);
      };

      const finalize = (accepted) => {
        if (resolved) return;
        resolved = true;
        promptFinalize = null;
        cleanup();
        closeModal(PROMPT_MODAL_ID);
        resolve(Boolean(accepted));

        const next = promptQueue.shift();
        if (next) {
          // tick di respiro: closeModal ha appena restituito il focus
          setTimeout(() => {
            runPromptDialog(next.options).then(next.resolve);
          }, 0);
        }
      };

      const onConfirm = () => finalize(true);
      const onCancel = () => finalize(false);
      // Esc lo fermiamo qui (e non con l'evento cancel del <dialog>) perche'
      // non deve arrivare ai tasti dei giochi: nel Bosco e nello Spacca-Muri
      // Esc mette in pausa.
      const onEscCapture = (event) => {
        if (event.key !== 'Escape') return;
        event.preventDefault();
        event.stopPropagation();
        onCancel();
      };

      promptFinalize = finalize;
      confirmBtn.addEventListener('click', onConfirm);
      cancelBtn.addEventListener('click', onCancel);
      closeBtn.addEventListener('click', onCancel);
      document.addEventListener('keydown', onEscCapture, true);
      openModal(PROMPT_MODAL_ID, options && options.focusMessage ? messageEl : null);
    });
  }

  function promptConfirm(message, options) {
    return showPromptDialog({
      mode: 'confirm',
      message,
      title: options && options.title,
      confirmLabel: options && options.confirmLabel,
      cancelLabel: options && options.cancelLabel
    });
  }

  function promptAlert(message, options) {
    return showPromptDialog({
      mode: 'alert',
      message,
      title: options && options.title,
      confirmLabel: options && options.okLabel,
      focusMessage: options && options.focusMessage
    }).then(() => {});
  }

  function bindModalEvents() {
    document.querySelectorAll('.modal-overlay').forEach((overlay) => {
      if (overlay.dataset.sharedModalBound === '1') return;

      onVeilClick(overlay, () => closeModal(overlay.id));
      // Esc o gesto Indietro: il browser ha gia' chiuso il <dialog>, qui si
      // rimette in ordine il resto (classe, scroll, focus, modale di partenza).
      // L'evento arriva dopo: se intanto il dialog e' stato riaperto (Info
      // chiusa da Versione e riaperta tornando indietro) e' vecchio e non conta.
      overlay.addEventListener('close', () => {
        if (overlay.classList.contains('open') && !overlay.open) closeModal(overlay.id);
      });

      overlay.dataset.sharedModalBound = '1';
    });

    document.querySelectorAll('[data-open-modal]').forEach((btn) => {
      if (btn.dataset.sharedOpenBound === '1') return;
      btn.addEventListener('click', () => openModal(btn.dataset.openModal));
      btn.dataset.sharedOpenBound = '1';
    });

    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      if (btn.dataset.sharedCloseBound === '1') return;
      btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
      btn.dataset.sharedCloseBound = '1';
    });
  }

  // La CSP ha require-trusted-types-for 'script': service worker registration e'
  // uno "script URL sink", quindi navigator.serviceWorker.register() rifiuta una
  // stringa semplice e richiede un TrustedScriptURL. La policy accetta solo gli
  // URL dell'elenco (gli stessi della policy sa-sw-import di sw.js) e rifiuta
  // tutto il resto: chi riuscisse a chiamarla non registra uno script suo.
  const TRUSTED_SCRIPT_URLS = ['/sw.js', '/app-version.js'];
  function trustedScriptUrl(url) {
    if (!window.trustedTypes || typeof window.trustedTypes.createPolicy !== 'function') return url;
    try {
      if (!SA._swUrlPolicy) {
        SA._swUrlPolicy = window.trustedTypes.createPolicy('sa-sw-url', {
          createScriptURL: (u) => {
            if (TRUSTED_SCRIPT_URLS.includes(u)) return u;
            throw new TypeError(`sa-sw-url: URL non ammesso: ${u}`);
          }
        });
      }
      return SA._swUrlPolicy.createScriptURL(url);
    } catch (e) {
      return url;
    }
  }

  // Una partita in corso: il sito non si ricarica mai mentre si gioca. Quiz
  // (domande, scelta e domanda bonus), Bosco (dentro la radura), Spacca-Muri
  // (pallina in gioco), Sistema Solare (viaggio guidato o film).
  function isPlaying() {
    const screen = document.documentElement.dataset.screen;
    if (['screenGame', 'screenBonusPick', 'screenBonusQuestion'].includes(screen)) return true;
    try {
      if (SA.bosco && SA.bosco.state && SA.bosco.state.inGioco && SA.bosco.state.mode !== 'complete') return true;
      if (SA.breakout && SA.breakout.state && SA.breakout.state.running) return true;
      if (SA.sistemaSolare && typeof SA.sistemaSolare.inCorso === 'function' && SA.sistemaSolare.inCorso()) return true;
    } catch (e) {
      debugWarn('isPlaying', e);
    }
    return false;
  }

  // Aggiornamento silenzioso, senza modale (prima "Nuova versione disponibile"
  // si riapriva a ogni pagina finche' non si accettava, e intercettava i
  // clic). Con un worker in attesa la versione nuova si attiva:
  // - al clic su un link interno: skipWaiting, si aspetta il controllerchange
  //   al massimo 1 s e poi si naviga comunque. Senza rete il clic non si
  //   trattiene: il link funziona come prima;
  // - quando la scheda torna visibile dopo almeno 30 minuti nascosta e non
  //   c'e' una partita in corso: skipWaiting e ricaricamento. Sotto i 30
  //   minuti si aspetta la navigazione successiva. Nel Sistema Solare mai:
  //   si perderebbe il punto dell'esplorazione.
  // Mai un ricaricamento durante una partita.
  const UPDATE_LINK_TIMEOUT_MS = 1000;
  const UPDATE_HIDDEN_MIN_MS = 30 * 60 * 1000;
  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;

    window.addEventListener(
      'load',
      async () => {
        let waiting = null;
        let reloadOnChange = false;
        let changed = false;

        navigator.serviceWorker.addEventListener('controllerchange', () => {
          changed = true;
          waiting = null;
          if (reloadOnChange && !isPlaying()) window.location.reload();
        });

        const activate = () => {
          if (!waiting || !navigator.serviceWorker.controller) return false;
          waiting.postMessage('skipWaiting');
          return true;
        };

        const onWaiting = (worker) => {
          if (!worker || !navigator.serviceWorker.controller) return;
          waiting = worker;
        };

        document.addEventListener('click', (event) => {
          if (!waiting || event.defaultPrevented || event.button !== 0) return;
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          const link = event.target.closest && event.target.closest('a[href]');
          if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download')) return;
          const url = new URL(link.href, window.location.href);
          if (url.origin !== window.location.origin) return;
          if (url.pathname === window.location.pathname && url.search === window.location.search) return;
          if (navigator.onLine === false || !activate()) return;
          event.preventDefault();
          let gone = false;
          const go = () => {
            if (gone) return;
            gone = true;
            window.location.assign(url.href);
          };
          if (changed) {
            go();
            return;
          }
          window.setTimeout(go, UPDATE_LINK_TIMEOUT_MS);
          navigator.serviceWorker.addEventListener('controllerchange', go, { once: true });
        });

        let hiddenSince = document.visibilityState === 'hidden' ? Date.now() : null;
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'hidden') {
            hiddenSince = Date.now();
            return;
          }
          const away = hiddenSince === null ? 0 : Date.now() - hiddenSince;
          hiddenSince = null;
          if (!waiting || away < UPDATE_HIDDEN_MIN_MS || isPlaying() || SA.sistemaSolare) return;
          reloadOnChange = activate();
        });

        try {
          const reg = await navigator.serviceWorker.register(trustedScriptUrl('/sw.js'), {
            updateViaCache: 'none'
          });

          if (reg.waiting) onWaiting(reg.waiting);

          reg.addEventListener('updatefound', () => {
            const newWorker = reg.installing;
            if (!newWorker) return;

            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed') onWaiting(newWorker);
            });
          });
        } catch (err) {
          console.warn('Service Worker non registrato:', err);
        }
      },
      { once: true }
    );
  }

  async function buildUpdatesModalBody(container) {
    if (container.dataset.loaded === 'true') return;
    const log = await loadUpdateLog();
    log.forEach((section) => {
      const heading = document.createElement('h3');
      heading.textContent = section.date;
      container.appendChild(heading);

      const list = document.createElement('ul');
      (section.items || []).forEach((item) => {
        const li = document.createElement('li');
        li.textContent = item;
        list.appendChild(li);
      });
      container.appendChild(list);
    });
    container.dataset.loaded = 'true';
  }

  function ensureUpdatesModal() {
    if (document.getElementById(UPDATES_MODAL_ID)) return;

    const overlay = document.createElement('dialog');
    overlay.className = 'modal-overlay';
    overlay.id = UPDATES_MODAL_ID;
    overlay.setAttribute('aria-labelledby', 'titleUpdates');

    const box = document.createElement('div');
    box.className = 'modal-box';

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'modal-close';
    closeBtn.setAttribute('data-close-modal', UPDATES_MODAL_ID);
    closeBtn.setAttribute('aria-label', 'Chiudi ultimi aggiornamenti');
    closeBtn.textContent = '✕';

    const title = document.createElement('h2');
    title.className = 'modal-title';
    title.id = 'titleUpdates';
    title.textContent = 'Ultimi aggiornamenti';

    const body = document.createElement('div');
    body.className = 'modal-body';
    body.id = 'modalUpdatesBody';

    box.append(closeBtn, modalScroll(title, body));
    overlay.appendChild(box);

    document.body.appendChild(overlay);
  }

  function ensureProjectModal() {
    if (document.getElementById(PROJECT_MODAL_ID)) return;

    const overlay = document.createElement('dialog');
    overlay.className = 'modal-overlay';
    overlay.id = PROJECT_MODAL_ID;
    overlay.setAttribute('aria-labelledby', 'titleProject');

    const box = document.createElement('div');
    box.className = 'modal-box';

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'modal-close';
    closeBtn.setAttribute('data-close-modal', PROJECT_MODAL_ID);
    closeBtn.setAttribute('aria-label', 'Chiudi la pagina Il progetto educativo');
    closeBtn.textContent = '✕';

    const title = document.createElement('h2');
    title.className = 'modal-title';
    title.id = 'titleProject';
    title.textContent = 'Il progetto educativo';

    const body = document.createElement('div');
    body.className = 'modal-body';

    const intro = document.createElement('p');
    intro.textContent = 'La Scuola Amica è un progetto educativo gratuito per bambine e bambini della scuola primaria italiana.';

    const methodTitle = document.createElement('h3');
    methodTitle.textContent = 'Metodo didattico';

    const methodText1 = document.createElement('p');
    methodText1.textContent = 'Tutti i test, i giochi e i quiz interattivi proposti (Matematica, Italiano, Inglese, Problemi, Geografia, Storia, Scienze, Educazione Civica) sono costruiti sulle Indicazioni Nazionali del 2012 per la scuola primaria. Le nuove Indicazioni (DM 221/2025) valgono dall’a.s. 2026/27: la revisione delle domande è in corso.';

    const methodText2 = document.createElement('p');
    methodText2.textContent = 'Le domande diventano più difficili con la classe e, partita dopo partita, si adattano alle risposte date. Il sito evita di riproporre subito le domande già viste. La classifica resta su questo dispositivo.';

    const inclusionTitle = document.createElement('h3');
    inclusionTitle.textContent = 'Accessibilità';

    const inclusionText = document.createElement('p');
    inclusionText.append('La piattaforma integra una palette cromatica ');
    const okabeItoLink = document.createElement('a');
    okabeItoLink.href = 'https://siegal.bio.nyu.edu/color-palette/';
    okabeItoLink.target = '_blank';
    okabeItoLink.rel = 'noopener noreferrer';
    okabeItoLink.textContent = 'Okabe-Ito';
    okabeItoLink.setAttribute('aria-label', 'Apri la palette Okabe-Ito (si apre in una nuova scheda)');
    inclusionText.appendChild(okabeItoLink);
    inclusionText.append(", pensata per chi distingue male i colori. Il sito si usa da telefono, tablet, computer e LIM, anche solo con la tastiera, e rispetta l'impostazione del sistema per ridurre le animazioni.");

    const privacyTitle = document.createElement('h3');
    privacyTitle.textContent = 'Privacy';

    const privacyText = document.createElement('p');
    privacyText.textContent = 'Il sito non raccoglie dati personali, non chiede registrazione e non usa tracker. Punteggi e progressi restano solo nel browser di questo dispositivo.';

    body.appendChild(intro);
    body.appendChild(methodTitle);
    body.appendChild(methodText1);
    body.appendChild(methodText2);
    body.appendChild(inclusionTitle);
    body.appendChild(inclusionText);
    body.appendChild(privacyTitle);
    body.appendChild(privacyText);

    box.append(closeBtn, modalScroll(title, body));
    overlay.appendChild(box);

    document.body.appendChild(overlay);
    bindModalEvents();
  }

  function syncFooterVersion() {
    if (SA && typeof SA.applyVersionToDom === 'function') {
      SA.applyVersionToDom(document);
      return;
    }
    if (!APP_VERSION) return;
    const versionText = `v${APP_VERSION}`;
    document.querySelectorAll('.footer-version').forEach((node) => {
      node.textContent = versionText;
      node.setAttribute('data-version', APP_VERSION);
    });
  }

  async function fetchQuestionsIndex() {
    const response = await fetch(urlVersione('/json/index.json'), { credentials: 'same-origin' });
    if (!response.ok) {
      throw new Error(`index fetch failed: ${response.status}`);
    }
    return response.json();
  }

  function getTotalQuestionsCount(indexPayload) {
    if (!indexPayload || typeof indexPayload !== 'object') return 0;
    if (Number.isFinite(indexPayload.totalQuestions)) return indexPayload.totalQuestions;
    const subjects = indexPayload.subjects && typeof indexPayload.subjects === 'object'
      ? Object.values(indexPayload.subjects)
      : [];
    return subjects.reduce((sum, subject) => {
      const count = Number(subject && subject.count);
      const rows = Number(subject && subject.rows);
      const statsRows = Number(subject && subject.stats && subject.stats.rows);
      if (Number.isFinite(count) && count > 0) return sum + count;
      if (Number.isFinite(rows) && rows > 0) return sum + rows;
      if (Number.isFinite(statsRows) && statsRows > 0) return sum + statsRows;
      return sum;
    }, 0);
  }

  async function renderQuestionsTotal(elementId = 'questionsTotalCount') {
    const el = document.getElementById(elementId);
    if (!el) return null;
    try {
      const indexPayload = await fetchQuestionsIndex();
      const total = getTotalQuestionsCount(indexPayload);
      if (!Number.isFinite(total) || total <= 0) {
        el.hidden = true;
        return null;
      }
      // useGrouping esplicito: sui numeri di quattro cifre il default ("auto")
      // omette il punto, e il footer scriveva "9223 domande" mentre la home
      // accanto dice "9.200+ domande".
      el.textContent = `${new Intl.NumberFormat('it-IT', { useGrouping: true }).format(total)} domande disponibili`;
      el.hidden = false;
      return total;
    } catch (err) {
      el.hidden = true;
      return null;
    }
  }

  function ensureSupportFooterLink() {
    const footer = getFooterEl();
    if (!footer) return;
    if (footer.querySelector('[data-support-cta="1"]')) return;

    const modelBtn = footer.querySelector('button[data-open-modal], button, .footer-link');
    const link = document.createElement('a');
    link.href = SUPPORT_URL;
    link.className = `${modelBtn ? modelBtn.className : 'footer-link'} footer-support-cta`;
    link.setAttribute('data-support-cta', '1');
    link.setAttribute('aria-label', 'Apri la pagina Supporta il progetto');
    link.setAttribute('title', 'Supporta il progetto');
    const heart = document.createElement('span');
    heart.className = 'support-heart';
    heart.setAttribute('aria-hidden', 'true');
    heart.textContent = '❤';

    const tag = document.createElement('span');
    tag.className = 'support-tag';
    tag.textContent = 'Supporta il progetto';

    link.appendChild(heart);
    link.appendChild(tag);
    footer.appendChild(link);
  }

  function openNestedModal(fromId, toId) {
    if (!toId) return;
    const opener = document.activeElement;
    const back = focusReturn.get(fromId);
    closeModal(fromId, { restoreFocus: false });
    openModal(toId);
    nestedParent.set(toId, { fromId, opener, back });
  }

  function ensureInfoHubModal(ids) {
    if (document.getElementById(INFO_HUB_MODAL_ID)) return;

    const overlay = document.createElement('dialog');
    overlay.className = 'modal-overlay';
    overlay.id = INFO_HUB_MODAL_ID;
    overlay.setAttribute('aria-labelledby', 'titleInfoHub');

    const box = document.createElement('div');
    box.className = 'modal-box';

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'modal-close';
    closeBtn.setAttribute('data-close-modal', INFO_HUB_MODAL_ID);
    closeBtn.setAttribute('aria-label', 'Chiudi pannello informazioni');
    closeBtn.textContent = '✕';

    const title = document.createElement('h2');
    title.className = 'modal-title';
    title.id = 'titleInfoHub';
    title.textContent = 'Info e impostazioni';

    const body = document.createElement('div');
    body.className = 'modal-body info-hub-body';

    const intro = document.createElement('p');
    intro.className = 'info-hub-intro';
    intro.textContent = 'Raccolta rapida di informazioni legali, aggiornamenti, preferenze colore e tempo di gioco.';

    const actions = document.createElement('div');
    actions.className = 'info-hub-actions';

    if (ids.privacyId) {
      const privacy = document.createElement('button');
      privacy.type = 'button';
      privacy.className = 'info-hub-btn';
      privacy.textContent = 'Privacy Policy';
      privacy.addEventListener('click', () => openNestedModal(INFO_HUB_MODAL_ID, ids.privacyId));
      actions.appendChild(privacy);
    }

    if (ids.cookieId) {
      const cookie = document.createElement('button');
      cookie.type = 'button';
      cookie.className = 'info-hub-btn';
      cookie.textContent = 'Cookie Policy';
      cookie.addEventListener('click', () => openNestedModal(INFO_HUB_MODAL_ID, ids.cookieId));
      actions.appendChild(cookie);
    }

    const faq = document.createElement('a');
    faq.href = FAQ_URL;
    faq.className = 'info-hub-btn';
    faq.textContent = 'FAQ';
    actions.appendChild(faq);

    const accessibility = document.createElement('a');
    accessibility.href = ACCESSIBILITY_URL;
    accessibility.className = 'info-hub-btn';
    accessibility.textContent = 'Accessibilità';
    actions.appendChild(accessibility);

    const about = document.createElement('a');
    about.href = ABOUT_URL;
    about.className = 'info-hub-btn';
    about.textContent = 'Chi siamo';
    actions.appendChild(about);

    const teachers = document.createElement('a');
    teachers.href = TEACHERS_URL;
    teachers.className = 'info-hub-btn';
    teachers.textContent = 'Per insegnanti';
    actions.appendChild(teachers);

    const parents = document.createElement('a');
    parents.href = PARENTS_URL;
    parents.className = 'info-hub-btn';
    parents.textContent = 'Per genitori';
    actions.appendChild(parents);

    const aiInfo = document.createElement('a');
    aiInfo.href = AI_INFO_URL;
    aiInfo.className = 'info-hub-btn';
    aiInfo.textContent = 'Info AI';
    actions.appendChild(aiInfo);

    const clearDataBtn = document.createElement('button');
    clearDataBtn.type = 'button';
    clearDataBtn.className = 'info-hub-btn info-hub-btn-danger';
    clearDataBtn.textContent = 'Cancella dati locali';
    clearDataBtn.setAttribute('aria-label', 'Cancella dati locali salvati sul dispositivo');
    clearDataBtn.addEventListener('click', async () => {
      const shouldClear = await promptConfirm(
        'Verranno cancellati progressi, classifiche e preferenze salvate su questo dispositivo. Continuare?',
        {
          title: 'Cancella dati locali',
          confirmLabel: 'Sì, cancella tutto',
          cancelLabel: 'Annulla'
        }
      );
      if (!shouldClear) return;

      const removed = clearAllProjectStorageData();
      applyPaletteMode(PALETTE_MODE.LEGACY);
      applyMotionMode(MOTION_MODE.AUTO);
      clearPlayWindow();
      updatePlayTimerSwitch();
      updatePaletteToggleState();
      updateMotionToggleState();
      closeModal(INFO_HUB_MODAL_ID);
      await promptAlert(
        `Operazione completata. Dati rimossi: ${removed}.`,
        { title: 'Dati locali cancellati', okLabel: 'Va bene' }
      );
    });
    actions.appendChild(clearDataBtn);

    const updates = document.createElement('button');
    updates.type = 'button';
    updates.className = 'info-hub-btn';
    updates.textContent = `Versione ${ids.version || APP_VERSION}`;
    updates.setAttribute('aria-label', `Apri ultimi aggiornamenti (Versione ${ids.version || APP_VERSION})`);
    updates.addEventListener('click', () => {
      const updatesBody = document.getElementById('modalUpdatesBody');
      if (updatesBody) buildUpdatesModalBody(updatesBody);
      openNestedModal(INFO_HUB_MODAL_ID, UPDATES_MODAL_ID);
    });
    actions.appendChild(updates);

    const projectBtn = document.createElement('button');
    projectBtn.type = 'button';
    projectBtn.className = 'info-hub-btn';
    projectBtn.textContent = 'Il Progetto';
    projectBtn.setAttribute('aria-label', 'Apri la pagina Il progetto educativo');
    projectBtn.addEventListener('click', () => {
      ensureProjectModal();
      openNestedModal(INFO_HUB_MODAL_ID, PROJECT_MODAL_ID);
    });
    actions.appendChild(projectBtn);

    const paletteRow = document.createElement('div');
    paletteRow.className = 'palette-toggle info-hub-palette';
    paletteRow.setAttribute('role', 'group');
    paletteRow.setAttribute('aria-label', 'Selezione palette colori');

    const paletteLabel = document.createElement('span');
    paletteLabel.className = 'palette-toggle-label';
    paletteLabel.textContent = 'Palette:';

    const standardBtn = document.createElement('button');
    standardBtn.type = 'button';
    standardBtn.className = 'palette-toggle-btn';
    standardBtn.dataset.paletteMode = PALETTE_MODE.LEGACY;
    standardBtn.textContent = 'Standard';

    const accessibleBtn = document.createElement('button');
    accessibleBtn.type = 'button';
    accessibleBtn.className = 'palette-toggle-btn';
    accessibleBtn.dataset.paletteMode = PALETTE_MODE.OKABE;
    accessibleBtn.textContent = 'Accessibile';

    [standardBtn, accessibleBtn].forEach((btn) => {
      btn.addEventListener('click', () => setPaletteMode(btn.dataset.paletteMode));
    });

    paletteRow.appendChild(paletteLabel);
    paletteRow.appendChild(standardBtn);
    paletteRow.appendChild(accessibleBtn);

    const motionRow = document.createElement('div');
    motionRow.className = 'motion-toggle info-hub-motion';
    motionRow.setAttribute('role', 'group');
    motionRow.setAttribute('aria-label', 'Preferenza animazioni');

    const motionLabel = document.createElement('span');
    motionLabel.className = 'motion-toggle-label';
    motionLabel.textContent = 'Animazioni:';

    const motionAutoBtn = document.createElement('button');
    motionAutoBtn.type = 'button';
    motionAutoBtn.className = 'motion-toggle-btn';
    motionAutoBtn.dataset.motionMode = MOTION_MODE.AUTO;
    motionAutoBtn.textContent = 'Automatiche';

    const motionReduceBtn = document.createElement('button');
    motionReduceBtn.type = 'button';
    motionReduceBtn.className = 'motion-toggle-btn';
    motionReduceBtn.dataset.motionMode = MOTION_MODE.REDUCE;
    motionReduceBtn.textContent = 'Meno animazioni';

    [motionAutoBtn, motionReduceBtn].forEach((btn) => {
      btn.addEventListener('click', () => setMotionMode(btn.dataset.motionMode));
    });

    motionRow.appendChild(motionLabel);
    motionRow.appendChild(motionAutoBtn);
    motionRow.appendChild(motionReduceBtn);

    // Checkbox nativa con role="switch": lo screen reader dice "attivato" o
    // "disattivato", la barra spaziatrice la cambia.
    const timerRow = document.createElement('div');
    timerRow.className = 'info-hub-timer';

    const timerLabel = document.createElement('label');
    timerLabel.className = 'timer-toggle';

    const timerInput = document.createElement('input');
    timerInput.type = 'checkbox';
    timerInput.id = 'playTimerSwitch';
    timerInput.setAttribute('role', 'switch');
    timerInput.setAttribute('aria-describedby', 'playTimerNote');
    timerInput.checked = isPlayTimerOn();
    timerInput.addEventListener('change', () => setPlayTimer(timerInput.checked));

    const timerText = document.createElement('span');
    timerText.textContent = 'Tempo di gioco (per i genitori)';

    const timerNote = document.createElement('p');
    timerNote.id = 'playTimerNote';
    timerNote.className = 'timer-toggle-note';
    timerNote.textContent = 'Con il timer acceso si gioca al massimo 30 minuti, poi si aspetta un’ora prima di ricominciare. Vale per questo dispositivo.';

    timerLabel.append(timerInput, timerText);
    timerRow.append(timerLabel, timerNote);

    body.appendChild(intro);
    body.appendChild(actions);
    body.appendChild(paletteRow);
    body.appendChild(motionRow);
    body.appendChild(timerRow);

    box.append(closeBtn, modalScroll(title, body));
    overlay.appendChild(box);
    document.body.appendChild(overlay);

    updatePaletteToggleState(overlay);
    updateMotionToggleState(overlay);
  }

  // Il bottone "Info" (e il link "Supporta" di ensureSupportFooterLink) sono
  // gia' scritti nel footer di ogni pagina: shared.js e' l'ultimo script defer,
  // e aggiungerli qui faceva andare a capo il footer su mobile dopo il primo
  // paint (117 -> 169 px, CLS 0.013). Il bottone statico salta solo la
  // creazione: modale, stili e versione nascosta servono comunque.
  function ensureFooterInfoHub() {
    const footer = getFooterEl();
    if (!footer) return;

    ensurePaletteToggleStyles();

    const staticModalBtns = Array.from(footer.querySelectorAll('button[data-open-modal]'))
      .filter((btn) => btn.dataset.openModal !== UPDATES_MODAL_ID && btn.dataset.openModal !== INFO_HUB_MODAL_ID);

    let privacyId = null;
    let cookieId = null;
    staticModalBtns.forEach((btn) => {
      const text = String(btn.textContent || '').toLowerCase();
      if (!privacyId && text.includes('privacy')) privacyId = btn.dataset.openModal;
      if (!cookieId && text.includes('cookie')) cookieId = btn.dataset.openModal;
    });
    if (!privacyId && staticModalBtns[0]) privacyId = staticModalBtns[0].dataset.openModal;
    if (!cookieId && staticModalBtns[1]) cookieId = staticModalBtns[1].dataset.openModal;

    staticModalBtns.forEach((btn) => {
      btn.hidden = true;
      btn.setAttribute('aria-hidden', 'true');
    });

    const version = footer.querySelector('.footer-version');
    const versionText = APP_VERSION;
    if (version) {
      version.hidden = true;
      version.setAttribute('aria-hidden', 'true');
    }

    ensureInfoHubModal({ privacyId, cookieId, version: versionText });
    if (footer.querySelector(`[data-open-modal="${INFO_HUB_MODAL_ID}"]`)) return;

    const modelBtn = footer.querySelector('.footer-link, button');
    const infoBtn = document.createElement('button');
    infoBtn.type = 'button';
    infoBtn.className = modelBtn ? modelBtn.className : 'footer-link';
    infoBtn.setAttribute('data-open-modal', INFO_HUB_MODAL_ID);
    infoBtn.setAttribute('aria-haspopup', 'dialog');
    infoBtn.textContent = 'Info';

    if (version?.parentNode) {
      version.parentNode.insertBefore(infoBtn, version.nextSibling);
      return;
    }
    footer.appendChild(infoBtn);
  }

  function initSharedUi() {
    syncFooterVersion();
    renderQuestionsTotal();
    ensureUpdatesModal();
    ensurePromptModal();
    ensureFooterInfoHub();
    ensureSupportFooterLink();
    ensurePlayWindowTicker();
    bindPlayWindowStorageSync();
    bindModalEvents();
  }

  // SA.modal, SA.palette e SA.renderQuestionsTotal erano esposti senza un solo
  // call site in tutto il repo (23 HTML, js/*.js, i moduli root). Le funzioni
  // restano, usate internamente: qui spariva solo la superficie pubblica.
  SA.motion = {
    get mode() {
      return document.documentElement.getAttribute('data-motion') || MOTION_MODE.AUTO;
    },
    set(mode) {
      return setMotionMode(mode);
    },
    isReduced() {
      return isMotionReduced();
    },
    modes: { ...MOTION_MODE }
  };
  SA.ui = SA.ui || {};
  SA.ui.confirm = promptConfirm;
  SA.ui.alert = promptAlert;
  SA.playWindow = {
    key: PLAY_WINDOW_KEY,
    durationMs: PLAY_WINDOW_DURATION_MS,
    getState: getPlayWindowState,
    isActive() {
      return getPlayWindowState().active;
    },
    timerKey: PLAY_TIMER_KEY,
    isEnabled: isPlayTimerOn,
    setEnabled: setPlayTimer,
    start: startPlayWindow,
    clear: clearPlayWindow,
    ensureActive: ensurePlayWindowActive,
    pauseMessage: playWindowPauseMessage,
    eventName: PLAY_WINDOW_EVENT
  };
  SA.version = APP_VERSION;
  SA.urlVersione = urlVersione;
  SA.voice = {
    eventName: VOICE_EVENT,
    available(lang) {
      return !!localVoice(lang || 'it');
    },
    speak: speakLocal
  };
  if (speech) {
    try {
      speech.addEventListener('voiceschanged', dispatchVoiceChange);
    } catch (e) {
      debugWarn('voiceschanged', e);
    }
  }
  dispatchVoiceChange();

  initPaletteMode();
  initMotionMode();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSharedUi, { once: true });
  } else {
    initSharedUi();
  }

  if (!isPlayTimerOn()) storageRemove(PLAY_WINDOW_KEY);
  dispatchPlayWindowChange(getPlayWindowState(), true);
  registerServiceWorker();
})();
