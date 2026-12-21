// Parte comune a tutte le pagine: costanti, service worker, avvio
// dell'interfaccia condivisa e superficie pubblica (SA.motion, SA.ui,
// SA.playWindow, SA.voice, SA.version, SA.urlVersione). Il resto sta in sei
// pezzi in js/shared/, caricati con defer prima di questo file: archivio.js
// (localStorage e URL con la versione), voce.js (sintesi vocale locale),
// timer-gioco.js, tema.js (palette e movimento), modali.js e pannelli.js
// (Aggiornamenti, Progetto, hub Info del footer).
(function () {
  'use strict';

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

  // URL con la versione, localStorage e pulizia dei dati: js/shared/archivio.js.
  const {
    urlVersione, safeInt, debugWarn, storageGet, storageSet, storageRemove, clearAllProjectStorageData,
  } = SA.shArchivio({ APP_VERSION, DEBUG_MODE, memoryStorage });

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

  // Finestre, focus di ritorno e dialoghi in coda: js/shared/modali.js.
  const {
    modalScroll, closeModal, ensurePromptModal, promptConfirm, promptAlert, bindModalEvents, openNestedModal,
  } = SA.shModali({ PROMPT_MODAL_ID });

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

  // Aggiornamenti, Progetto, hub Info e footer: js/shared/pannelli.js.
  const { ensureUpdatesModal, syncFooterVersion, renderQuestionsTotal, ensureSupportFooterLink, ensureFooterInfoHub } = SA.shPannelli({
    UPDATES_MODAL_ID, INFO_HUB_MODAL_ID, PROJECT_MODAL_ID,
    SUPPORT_URL, FAQ_URL, ACCESSIBILITY_URL, ABOUT_URL, TEACHERS_URL, PARENTS_URL, AI_INFO_URL,
    APP_VERSION, PALETTE_MODE, MOTION_MODE,
    urlVersione, clearAllProjectStorageData,
    isPlayTimerOn, clearPlayWindow, setPlayTimer, updatePlayTimerSwitch,
    getFooterEl, applyPaletteMode, updatePaletteToggleState, applyMotionMode, updateMotionToggleState,
    setPaletteMode, setMotionMode, ensurePaletteToggleStyles,
    modalScroll, closeModal, promptConfirm, promptAlert, bindModalEvents, openNestedModal,
  });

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
