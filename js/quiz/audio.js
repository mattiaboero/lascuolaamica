// Suoni del quiz (Web Audio) e pulsante Audio: muted e AudioContext vivono qui.
// subject-quiz-core.js lo carica prima di se' e chiama SA.quizAudio con i suoi
// helper: i nomi e il comportamento delle funzioni sono quelli del core.
(function () {
  'use strict';

  const SA = window.SA = window.SA || {};

  SA.quizAudio = function creaAudio({ mutedKey, storageGet, storageSet, debugWarn, $ }) {
    const MUTED_KEY = mutedKey;
    let muted = storageGet(MUTED_KEY) === '1';
    let audioCtx = null;

    function getCtx() {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      return audioCtx;
    }

    // Creare l'AudioContext costa 150-250 ms la prima volta (avvio del servizio
    // audio del browser). Fatto al primo clic su una risposta, finiva tutto
    // nell'INP di quel clic (audit SEO del 15/12/2026). Lo creiamo quando il
    // browser è libero, dopo «Inizia!»: il bambino sta ancora leggendo la
    // domanda. Safari lo crea sospeso perché è fuori da un gesto: note() lo
    // riprende al clic, e resume() non blocca.
    function warmAudio() {
      if (muted || audioCtx) return;
      const run = () => {
        if (muted || audioCtx) return;
        try {
          getCtx();
        } catch (e) {
          debugWarn('warmAudio', e);
        }
      };
      if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(run, { timeout: 1500 });
      else setTimeout(run, 300);
    }

    function note(freq, t, dur, vol) {
      if (muted) return;
      try {
        const ctx = getCtx();
        if (ctx.state === 'suspended') ctx.resume().catch((e) => debugWarn('resume', e));
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.connect(g);
        g.connect(ctx.destination);
        osc.frequency.value = freq;
        g.gain.setValueAtTime(vol, ctx.currentTime + t);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + dur);
        osc.start(ctx.currentTime + t);
        osc.stop(ctx.currentTime + t + dur + 0.05);
      } catch (e) {
        debugWarn('note', e);
      }
    }

    function playOk() {
      note(523, 0, 0.1, 0.24);
      note(659, 0.1, 0.1, 0.24);
      note(784, 0.2, 0.2, 0.24);
    }
    function playKo() {
      note(330, 0, 0.15, 0.2);
      note(262, 0.16, 0.25, 0.2);
    }
    function playPerfect() {
      [523, 587, 659, 784, 880, 1047].forEach((f, i) => note(f, i * 0.07, 0.18, 0.24));
    }

    function toggleMute() {
      muted = !muted;
      storageSet(MUTED_KEY, muted ? '1' : '0');
      syncMuteBtn();
      warmAudio();
    }

    function syncMuteBtn() {
      const btn = $('muteBtn');
      if (!btn) return;
      // Parola in uno span a parte: in partita, sul telefono, resta solo
      // l'icona. Tutto dentro un solo span, come il testo semplice di prima: fra
      // due figli di un pulsante flex lo spazio non si vedrebbe.
      const inner = document.createElement('span');
      const label = document.createElement('span');
      label.className = 'icon-btn-label';
      label.textContent = 'Audio';
      inner.append(`${muted ? '🔇' : '🔊'} `, label);
      btn.replaceChildren(inner);
      btn.setAttribute('aria-label', muted ? 'Riattiva audio' : 'Disattiva audio');
    }

    return {
      getCtx,
      warmAudio,
      note,
      playOk,
      playKo,
      playPerfect,
      toggleMute,
      syncMuteBtn,
    };
  };
})();
