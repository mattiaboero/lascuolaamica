// Audio di js/breakout.js: i bip del gioco con Web Audio. js/breakout.js
// chiama SA.bkAudio con una funzione che dice se l'audio e' spento.
(function () {
  'use strict';

  const SA = window.SA = window.SA || {};

  let audioCtx = null;

  SA.bkAudio = function creaAudio({ isMuted }) {
    function beep(freq, duration, type, volume) {
      if (isMuted()) return;
      try {
        const Ctor = window.AudioContext || window.webkitAudioContext;
        if (!Ctor) return;
        if (!audioCtx) audioCtx = new Ctor();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type || 'square';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(volume || 0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + duration);
      } catch (e) {
        // audio non disponibile: il gioco resta giocabile
      }
    }

    return { beep };
  };
})();
