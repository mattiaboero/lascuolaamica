// Timer di gioco di shared.js: sessione di 30 minuti e pausa di un'ora,
// facoltativo e spento di default. Stato nel localStorage, ticker,
// evento di cambio, interruttore del pannello Info e allineamento fra
// schede. shared.js chiama SA.shTimerGioco e lo espone come SA.playWindow.
(function () {
  'use strict';

  const SA = window.SA = window.SA || {};

  let playWindowTicker = null;
  let lastPlayWindowBroadcastKey = '';

  SA.shTimerGioco = function creaTimerGioco({ PLAY_TIMER_KEY, PLAY_WINDOW_KEY, PLAY_WINDOW_DURATION_MS, PLAY_WINDOW_COOLDOWN_MS, PLAY_WINDOW_EVENT, SA_FLAGS, promptAlert, safeInt, debugWarn, storageGet, storageSet, storageRemove }) {
    function parsePlayWindowRecord(rawValue) {
      if (!rawValue) return null;
      try {
        const parsed = JSON.parse(rawValue);
        const startedAt = safeInt(parsed?.startedAt, 0);
        const expiresAt = safeInt(parsed?.expiresAt, 0);
        if (!startedAt || !expiresAt || expiresAt <= startedAt) return null;
        const cooldownUntil = Math.max(expiresAt, safeInt(parsed?.cooldownUntil, expiresAt + PLAY_WINDOW_COOLDOWN_MS));
        return { startedAt, expiresAt, cooldownUntil };
      } catch (e) {
        debugWarn('parsePlayWindowRecord', e);
        return null;
      }
    }

    function isPlayTimerOn() {
      return storageGet(PLAY_TIMER_KEY) === '1';
    }

    // expired vale solo a timer acceso: e' il segnale con cui quiz, Bosco e
    // Spacca-Muri chiudono la partita in corso.
    function getPlayWindowState() {
      const enabled = isPlayTimerOn();
      const record = enabled ? parsePlayWindowRecord(storageGet(PLAY_WINDOW_KEY)) : null;
      if (!record) {
        return {
          enabled,
          active: false,
          expired: false,
          coolingDown: false,
          startedAt: null,
          expiresAt: null,
          cooldownUntil: null,
          durationMs: PLAY_WINDOW_DURATION_MS,
          cooldownMs: PLAY_WINDOW_COOLDOWN_MS,
          remainingMs: 0,
          cooldownRemainingMs: 0
        };
      }

      const remainingMs = Math.max(0, record.expiresAt - Date.now());
      const cooldownRemainingMs = Math.max(0, record.cooldownUntil - Date.now());
      return {
        enabled,
        active: remainingMs > 0,
        expired: remainingMs <= 0,
        coolingDown: remainingMs <= 0 && cooldownRemainingMs > 0,
        startedAt: record.startedAt,
        expiresAt: record.expiresAt,
        cooldownUntil: record.cooldownUntil,
        durationMs: PLAY_WINDOW_DURATION_MS,
        cooldownMs: PLAY_WINDOW_COOLDOWN_MS,
        remainingMs,
        cooldownRemainingMs
      };
    }

    function getPlayWindowStateKey(state) {
      return [
        state && state.enabled ? '1' : '0',
        state && state.active ? '1' : '0',
        state && state.coolingDown ? '1' : '0',
        safeInt(state?.startedAt, 0),
        safeInt(state?.expiresAt, 0),
        safeInt(state?.cooldownUntil, 0)
      ].join('|');
    }

    function formatPlayWindowWait(ms) {
      const minutes = Math.max(1, Math.ceil((Number(ms) || 0) / 60000));
      return minutes === 1 ? '1 minuto' : `${minutes} minuti`;
    }

    // Un testo solo per la pausa, nel quiz e nei giochi: dice quanto manca.
    function playWindowPauseMessage(state) {
      const s = state || getPlayWindowState();
      return `I 30 minuti di gioco sono finiti. Si può tornare a giocare tra ${formatPlayWindowWait(s.cooldownRemainingMs)}. Per spegnere il timer, un adulto apre il pannello Info e toglie «Tempo di gioco (per i genitori)».`;
    }

    function dispatchPlayWindowChange(state, force) {
      const snapshot = state || getPlayWindowState();
      syncPlayWindowTicker(snapshot);
      const stateKey = getPlayWindowStateKey(snapshot);
      if (!force && stateKey === lastPlayWindowBroadcastKey) return snapshot;
      lastPlayWindowBroadcastKey = stateKey;
      document.dispatchEvent(new CustomEvent(PLAY_WINDOW_EVENT, { detail: snapshot }));
      return snapshot;
    }

    function syncPlayWindowTicker(state) {
      const snapshot = state || getPlayWindowState();
      const shouldTick = snapshot.active || snapshot.coolingDown;
      if (shouldTick) {
        if (playWindowTicker) return;
        playWindowTicker = window.setInterval(() => {
          dispatchPlayWindowChange(getPlayWindowState());
        }, 1000);
        return;
      }
      if (playWindowTicker) {
        clearInterval(playWindowTicker);
        playWindowTicker = null;
      }
    }

    function ensurePlayWindowTicker() {
      syncPlayWindowTicker(getPlayWindowState());
    }

    function startPlayWindow() {
      const startedAt = Date.now();
      const expiresAt = startedAt + PLAY_WINDOW_DURATION_MS;
      const cooldownUntil = expiresAt + PLAY_WINDOW_COOLDOWN_MS;
      storageSet(PLAY_WINDOW_KEY, JSON.stringify({ startedAt, expiresAt, cooldownUntil }));
      return dispatchPlayWindowChange(getPlayWindowState(), true);
    }

    function clearPlayWindow() {
      storageRemove(PLAY_WINDOW_KEY);
      return dispatchPlayWindowChange(getPlayWindowState(), true);
    }

    // Accendere o spegnere riparte da zero: spento, una pausa in corso sparisce
    // subito; acceso, la sessione parte alla prossima partita.
    function setPlayTimer(on) {
      storageSet(PLAY_TIMER_KEY, on ? '1' : '0');
      updatePlayTimerSwitch();
      return clearPlayWindow();
    }

    function updatePlayTimerSwitch() {
      const input = document.getElementById('playTimerSwitch');
      if (input) input.checked = isPlayTimerOn();
    }

    // Nessuna conferma: con il timer acceso la prima partita fa partire la
    // sessione. Durante la pausa si dice quanto manca e come spegnerlo.
    async function ensurePlayWindowActive() {
      const current = getPlayWindowState();
      if (!current.enabled || current.active) return true;
      if (current.coolingDown) {
        await promptAlert(
          playWindowPauseMessage(current),
          { title: 'Pausa dal gioco', okLabel: 'Va bene', focusMessage: true }
        );
        return false;
      }
      startPlayWindow();
      return true;
    }

    function bindPlayWindowStorageSync() {
      if (SA_FLAGS.playWindowStorageSyncBound) return;
      window.addEventListener('storage', (event) => {
        if (event.key && event.key !== PLAY_WINDOW_KEY && event.key !== PLAY_TIMER_KEY) return;
        updatePlayTimerSwitch();
        dispatchPlayWindowChange(getPlayWindowState(), true);
      });
      SA_FLAGS.playWindowStorageSyncBound = true;
    }

    return { isPlayTimerOn, getPlayWindowState, playWindowPauseMessage, dispatchPlayWindowChange, ensurePlayWindowTicker, startPlayWindow, clearPlayWindow, setPlayTimer, updatePlayTimerSwitch, ensurePlayWindowActive, bindPlayWindowStorageSync };
  };
})();
