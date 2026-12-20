// Risposte del quiz: confronto fra risposte, opzioni numeriche generate e
// testo di domanda e pulsanti (lingua per inglese e «Ascolta»).
// subject-quiz-core.js lo carica prima di se' e chiama SA.quizRisposte con la
// sua config: i nomi e il comportamento delle funzioni sono quelli del core.
(function () {
  'use strict';

  const SA = window.SA = window.SA || {};

  SA.quizRisposte = function creaRisposte({ answerMode, optionsGenerator, renderMode, safeText, shuffle }) {
    const ANSWER_MODE = answerMode;
    const OPTIONS_GENERATOR = optionsGenerator;
    const RENDER_MODE = renderMode;

    function parseNumericAnswer(value) {
      const raw = String(value ?? '')
        .replace(/\u00a0/g, ' ')
        .replace(/\s+/g, '')
        .trim();
      if (!raw) return null;

      const fractionMatch = raw.match(/^([+-]?\d+(?:[.,]\d+)?)\/([+-]?\d+(?:[.,]\d+)?)$/);
      if (fractionMatch) {
        const numerator = Number(fractionMatch[1].replace(',', '.'));
        const denominator = Number(fractionMatch[2].replace(',', '.'));
        if (Number.isFinite(numerator) && Number.isFinite(denominator) && denominator !== 0) {
          return numerator / denominator;
        }
        return null;
      }

      if (!/^[+-]?\d+(?:[.,]\d+)?$/.test(raw)) return null;
      const parsed = Number(raw.replace(',', '.'));
      return Number.isFinite(parsed) ? parsed : null;
    }

    function normalizeComparableAnswer(value) {
      if (ANSWER_MODE === 'numeric') {
        const parsed = parseNumericAnswer(value);
        if (parsed !== null) {
          const stable = Math.abs(parsed) < 1e-12 ? 0 : parsed;
          return `n:${String(Number(stable.toFixed(12)))}`;
        }
      }
      return `t:${safeText(value, 160).toLowerCase()}`;
    }

    function answersMatch(left, right) {
      return normalizeComparableAnswer(left) === normalizeComparableAnswer(right);
    }

    function inferNumericStep(rawAnswer, baseValue) {
      const raw = String(rawAnswer ?? '').trim();
      if (raw.includes('/')) return 0.5;
      const decimalMatch = raw.match(/[.,](\d+)$/);
      if (decimalMatch) {
        return Math.pow(10, -decimalMatch[1].length);
      }
      const abs = Math.abs(baseValue);
      if (abs >= 1000) return 100;
      if (abs >= 100) return 10;
      if (abs >= 20) return 5;
      return 1;
    }

    function formatNumericLike(value, rawAnswer) {
      const raw = String(rawAnswer ?? '').trim();
      const decimalMatch = raw.match(/[.,](\d+)$/);
      if (decimalMatch) {
        const decimals = decimalMatch[1].length;
        const fixed = Number(value).toFixed(decimals);
        return raw.includes(',') ? fixed.replace('.', ',') : fixed;
      }
      if (raw.includes('/')) {
        return String(Number(value.toFixed(3)));
      }
      return String(Math.round(Number(value)));
    }

    function fillGeneratedOptions(correctAnswer, options) {
      if (OPTIONS_GENERATOR !== 'numeric-close') return options;
      const parsed = parseNumericAnswer(correctAnswer);
      if (parsed === null) return options;

      const next = options.slice();
      const step = inferNumericStep(correctAnswer, parsed);
      const offsets = [step, -step, step * 2, -(step * 2), step * 10, -(step * 10), step * 3, -(step * 3)];
      for (let i = 0; i < offsets.length && next.length < 4; i++) {
        const candidate = formatNumericLike(parsed + offsets[i], correctAnswer);
        if (!next.some((opt) => answersMatch(opt, candidate))) {
          next.push(candidate);
        }
      }
      return next;
    }

    function buildAnswerOptions(question) {
      const rawOptions = [question && question.a, ...((question && question.d) || []).slice(0, 6)]
        .map((opt) => String(opt ?? '').trim())
        .filter(Boolean);
      const deduped = [];
      rawOptions.forEach((opt) => {
        if (!deduped.some((seen) => answersMatch(seen, opt))) {
          deduped.push(opt);
        }
      });
      const filled = fillGeneratedOptions(question && question.a, deduped);
      return shuffle(filled.slice(0, 4));
    }

    function renderPromptBilingual(target, text) {
      if (!target) return;
      const value = String(text || '').trim();
      target.textContent = '';
      target.removeAttribute('lang');
      if (!value) return;

      const quotedParts = value.split(/("[^"]+"|“[^”]+”)/g).filter(Boolean);
      const wrapWhole = quotedParts.length <= 1;

      if (wrapWhole) {
        const span = document.createElement('span');
        span.lang = 'en';
        span.textContent = value;
        target.appendChild(span);
        return;
      }

      quotedParts.forEach((part) => {
        const isAsciiQuote = part.length >= 2 && part.startsWith('"') && part.endsWith('"');
        const isCurlyQuote = part.length >= 2 && part.startsWith('“') && part.endsWith('”');
        if (isAsciiQuote || isCurlyQuote) {
          const span = document.createElement('span');
          span.lang = 'en';
          span.textContent = part;
          target.appendChild(span);
        } else {
          target.appendChild(document.createTextNode(part));
        }
      });
    }

    function renderPrompt(target, question) {
      if (!target) return;
      const text = question && question.q ? question.q : '';
      // Una domanda in italiano (i bonus di inglese) non va letta con la voce inglese.
      if (RENDER_MODE === 'bilingual' && !(question && question.promptLang === 'it')) {
        renderPromptBilingual(target, text);
        return;
      }
      target.textContent = text;
      target.removeAttribute('lang');
    }

    function renderAnswerButtonText(button, text, answerLang) {
      if (!button) return;
      const value = String(text || '').trim();
      button.textContent = '';
      button.removeAttribute('lang');
      button.removeAttribute('aria-label');
      // Testo e lingua per «Ascolta», che non deve leggere il prefisso nascosto.
      button.dataset.voce = value;
      button.dataset.lingua = 'it';

      // Il prefisso italiano sta in uno sr-only e la risposta in uno span
      // lang="en": con l'aria-label italiano sul pulsante (lang="en") la voce
      // inglese del lettore di schermo leggeva anche «Risposta in inglese».
      if (RENDER_MODE === 'bilingual' && answerLang === 'en') {
        const prefix = document.createElement('span');
        prefix.className = 'sr-only';
        prefix.textContent = 'Risposta in inglese: ';
        const span = document.createElement('span');
        span.lang = 'en';
        span.textContent = value;
        button.append(prefix, span);
        button.dataset.lingua = 'en';
        return;
      }

      button.textContent = value;
      if (RENDER_MODE === 'bilingual' && answerLang === 'it') {
        button.setAttribute('aria-label', `Risposta in italiano: ${value}`);
      } else {
        button.setAttribute('aria-label', `Risposta: ${value}`);
      }
    }

    return {
      parseNumericAnswer,
      normalizeComparableAnswer,
      answersMatch,
      inferNumericStep,
      formatNumericLike,
      fillGeneratedOptions,
      buildAnswerOptions,
      renderPromptBilingual,
      renderPrompt,
      renderAnswerButtonText,
    };
  };
})();
