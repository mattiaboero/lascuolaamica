// «Ascolta»: lettura ad alta voce di domanda, risposte ed esito (docs/classe-prima.md).
// subject-quiz-core.js lo carica prima di se' e chiama SA.quizAscolta con i suoi
// helper. Classe scelta ed esito dell'ultima risposta cambiano durante la
// partita: arrivano come funzioni e si leggono al momento della chiamata.
(function () {
  'use strict';

  const SA = window.SA = window.SA || {};

  SA.quizAscolta = function creaAscolta({ cursorKey, storageGet, storageSet, debugWarn, $, getSelectedClass, getUltimoEsito }) {
    const CURSOR_KEY = cursorKey;

    // ---- Ascolta: lettura ad alta voce (docs/classe-prima.md) ----
    // Solo voci locali, tramite SA.voice di shared.js: quelle remote mandano il
    // testo a un server, e questo e' un sito per bambini. Senza voce italiana
    // locale il bottone resta nascosto. Si parla solo dopo un tocco esplicito
    // sul bottone.
    const speech = typeof window.SpeechSynthesisUtterance === 'function' && window.speechSynthesis ? window.speechSynthesis : null;
    let speakIt = false;
    let speakOn = false;

    const SPOKEN_OPS = { '+': 'più', '-': 'meno', '−': 'meno', '–': 'meno', '×': 'per', '÷': 'diviso', '>': 'maggiore di', '<': 'minore di', '=': 'uguale a', ':': 'diviso', x: 'per' };

    // Solo il testo pronunciato: "3 + ___ = 5" -> "3 più quanto uguale a 5".
    // I due punti e la x valgono "diviso" e "per" solo se spaziati ("10 : 2",
    // "3 x 3"), non "di 5: 10".
    function toSpokenText(text) {
      return String(text || '')
        .replace(/_{2,}|□/g, '?')
        .replace(/([\d?])\s*([+\-−–×÷<>=])\s*(?=[\d?])/g, (m, left, op) => `${left} ${SPOKEN_OPS[op]} `)
        .replace(/(\d)\s+([:x])\s+(?=\d)/g, (m, left, op) => `${left} ${SPOKEN_OPS[op]} `)
        .replace(/(^|\s)\?(?=\s|$)/g, '$1quanto');
    }

    function speakKey() {
      return `${CURSOR_KEY}_speak_c${getSelectedClass()}_v1`;
    }

    function syncSpeakBtns() {
      speakOn = speakIt && storageGet(speakKey()) === '1';
      document.querySelectorAll('.speak-btn').forEach((btn) => {
        btn.hidden = !speakIt;
        btn.setAttribute('aria-pressed', String(speakOn));
      });
    }

    function refreshSpeakVoices() {
      speakIt = !!(SA.voice && SA.voice.available('it'));
      if (!speakIt) stopSpeaking();
      syncSpeakBtns();
    }

    function stopSpeaking() {
      try {
        if (speech) speech.cancel();
      } catch (e) {
        debugWarn('speech.cancel', e);
      }
    }

    // Domanda e poi le risposte, nell'ordine dei bottoni. Le parti marcate
    // lang="en" (inglese) usano una voce inglese locale, altrimenti si saltano.
    function speakScreen(screen) {
      if (!speakOn || !speakIt || !screen || !screen.classList.contains('active')) return;
      const bonus = screen.id === 'screenBonusQuestion';
      const textEl = $(bonus ? 'bonusText' : 'qText');
      const answersEl = $(bonus ? 'bonusAnswers' : 'answers');
      if (!textEl || !answersEl) return;
      const parts = [];
      textEl.childNodes.forEach((node) => parts.push([node.textContent, node.lang || textEl.lang]));
      answersEl.querySelectorAll('.answer-btn').forEach((btn) => parts.push([btn.dataset.voce ?? btn.textContent, btn.dataset.lingua]));
      stopSpeaking();
      parts.forEach(([text, lang]) => {
        SA.voice.speak(toSpokenText(text).trim(), { lang: lang === 'en' ? 'en' : 'it', rate: 0.9, queue: true });
      });
    }

    // Con Ascolta acceso, dopo la risposta si sente anche l'esito, la risposta
    // giusta (se era sbagliata) e la spiegazione: chi legge poco resta a meta'.
    function speakAfterAnswer(isOk, correctBtn, explanation) {
      const screen = $('screenGame');
      if (!speakOn || !speakIt || !screen || !screen.classList.contains('active')) return;
      const noEmoji = (t) => String(t || '').replace(/\p{Extended_Pictographic}|\uFE0F/gu, '').trim();
      const parts = [[noEmoji(getUltimoEsito()), 'it']];
      if (!isOk && correctBtn) {
        parts.push(['La risposta giusta è', 'it']);
        parts.push([correctBtn.dataset.voce ?? correctBtn.textContent, correctBtn.dataset.lingua]);
      }
      if (explanation) parts.push([explanation, 'it']);
      stopSpeaking();
      parts.forEach(([text, lang]) => {
        const spoken = toSpokenText(text).trim();
        if (spoken) SA.voice.speak(spoken, { lang: lang === 'en' ? 'en' : 'it', rate: 0.9, queue: true });
      });
    }

    function toggleSpeak(btn) {
      speakOn = !speakOn;
      storageSet(speakKey(), speakOn ? '1' : '0');
      syncSpeakBtns();
      if (speakOn) speakScreen(btn && btn.closest('.screen'));
      else stopSpeaking();
    }

    function ensureSpeakBtns() {
      if (!speech) return;
      ['qText', 'bonusText'].forEach((id) => {
        const textEl = $(id);
        if (!textEl) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'icon-btn speak-btn';
        btn.dataset.action = 'toggle-speak';
        btn.textContent = '🗣️ Ascolta';
        // Il nome accessibile contiene il testo visibile (WCAG 2.5.3).
        btn.setAttribute('aria-label', 'Ascolta: leggi ad alta voce la domanda');
        btn.hidden = true;
        textEl.insertAdjacentElement('beforebegin', btn);
      });
      // shared.js arriva dopo questo file: l'evento parte quando SA.voice esiste.
      document.addEventListener('sa:voices-change', refreshSpeakVoices);
      refreshSpeakVoices();
      window.addEventListener('pagehide', stopSpeaking);
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) stopSpeaking();
      });
    }

    return {
      toSpokenText,
      speakKey,
      syncSpeakBtns,
      refreshSpeakVoices,
      stopSpeaking,
      speakScreen,
      speakAfterAnswer,
      toggleSpeak,
      ensureSpeakBtns,
    };
  };
})();
