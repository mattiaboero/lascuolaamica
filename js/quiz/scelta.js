// Calcoli puri per scegliere le domande: firme e hash dei testi, scelta pesata
// e softmax, mescolamento e misure di qualita' della sessione.
// subject-quiz-core.js lo carica prima di se' e chiama SA.quizScelta con la
// sua config: i nomi e il comportamento delle funzioni sono quelli del core.
(function () {
  'use strict';

  const SA = window.SA = window.SA || {};

  SA.quizScelta = function creaScelta({ softmaxTopK, softmaxTemperature }) {
    const SOFTMAX_TOP_K = softmaxTopK;
    const SOFTMAX_TEMPERATURE = softmaxTemperature;

    function hashText(text) {
      let h = 0;
      for (let i = 0; i < text.length; i++) {
        h = (h * 31 + text.charCodeAt(i)) >>> 0;
      }
      return h.toString(36);
    }

    function normalizeSignatureText(value) {
      return String(value ?? '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/\s+/g, ' ')
        .replace(/[^\w\s]/g, '')
        .trim();
    }

    // sessionUsed contiene gli id gia' usati nella partita. Le firme vengono
    // aggiunte allo stesso insieme con un prefisso: gli id delle domande non
    // iniziano mai per "sig:", quindi i due spazi di nomi non si sovrappongono.
    // Serve perche' la firma e' hash(domanda|risposta): due domande diverse per
    // id ma identiche nel testo e nella risposta potevano uscire entrambe nella
    // stessa partita, e nel banco ce ne sono (sei coppie nella stessa classe).
    function sigKey(q) {
      return `sig:${q && q._sig}`;
    }

    function buildQuestionSignature(q) {
      const qq = normalizeSignatureText(q && q.q);
      const aa = normalizeSignatureText(q && q.a);
      return hashText(`${qq}|${aa}`);
    }

    function clamp01(value) {
      if (!Number.isFinite(value)) return 0;
      return Math.max(0, Math.min(1, value));
    }

    function round3(value) {
      return Math.round((Number(value) || 0) * 1000) / 1000;
    }

    function normalizedEntropyFromCounts(countsObj) {
      if (!countsObj || typeof countsObj !== 'object') return 0;
      const values = Object.values(countsObj).map(Number).filter((n) => Number.isFinite(n) && n > 0);
      if (values.length <= 1) return 0;
      const total = values.reduce((acc, n) => acc + n, 0);
      if (!total) return 0;
      let entropy = 0;
      for (let i = 0; i < values.length; i++) {
        const p = values[i] / total;
        entropy -= p * Math.log2(p);
      }
      const maxEntropy = Math.log2(values.length);
      if (!Number.isFinite(maxEntropy) || maxEntropy <= 0) return 0;
      return clamp01(entropy / maxEntropy);
    }

    function average(entries, key) {
      if (!Array.isArray(entries) || !entries.length) return 0;
      const nums = entries.map((row) => Number(row && row[key])).filter((n) => Number.isFinite(n));
      if (!nums.length) return 0;
      return nums.reduce((acc, n) => acc + n, 0) / nums.length;
    }

    function rankWithScoredMap(items, scoreFn) {
      return items
        .map((item, idx) => ({
          item,
          idx,
          score: Number(scoreFn(item)) || 0
        }))
        .sort((a, b) => {
          if (a.score !== b.score) return a.score - b.score;
          return a.idx - b.idx;
        })
        .map((row) => row.item);
    }

    function pickWithSoftmax(candidates, scoreFn, topK = SOFTMAX_TOP_K, temperature = SOFTMAX_TEMPERATURE) {
      if (!candidates.length) return null;
      const scored = candidates
        .map((item, idx) => ({
          item,
          idx,
          score: Number(scoreFn(item)) || 0
        }))
        .sort((a, b) => {
          if (a.score !== b.score) return a.score - b.score;
          return a.idx - b.idx;
        });

      const narrowed = scored.slice(0, Math.min(topK, scored.length));
      if (!narrowed.length) return scored[0].item;
      const best = narrowed[0].score;
      const tau = Math.max(0.25, temperature);
      const weighted = narrowed.map((row) => ({
        row,
        w: Math.exp(-((row.score - best) / tau))
      }));
      const total = weighted.reduce((acc, x) => acc + x.w, 0);
      if (!Number.isFinite(total) || total <= 0) return narrowed[0].item;
      let r = Math.random() * total;
      for (let i = 0; i < weighted.length; i++) {
        r -= weighted[i].w;
        if (r <= 0) return weighted[i].row.item;
      }
      return weighted[weighted.length - 1].row.item;
    }

    function buildRecentSet(list, count) {
      if (!Array.isArray(list) || !list.length) return new Set();
      return new Set(list.slice(-Math.max(0, count)));
    }

    function pickWeighted(rows, fallbackValue) {
      if (!Array.isArray(rows) || !rows.length) return fallbackValue || null;
      const normalized = rows
        .map((row) => ({
          value: row && row.value !== undefined ? row.value : null,
          weight: Math.max(0, Number(row && row.weight))
        }))
        .filter((row) => row.value !== null && Number.isFinite(row.weight) && row.weight > 0);
      if (!normalized.length) return fallbackValue || rows[0].value || null;
      const total = normalized.reduce((acc, row) => acc + row.weight, 0);
      if (!Number.isFinite(total) || total <= 0) return fallbackValue || normalized[0].value;
      let r = Math.random() * total;
      for (let i = 0; i < normalized.length; i++) {
        r -= normalized[i].weight;
        if (r <= 0) return normalized[i].value;
      }
      return normalized[normalized.length - 1].value;
    }

    function shuffle(arr) {
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const t = arr[i];
        arr[i] = arr[j];
        arr[j] = t;
      }
      return arr;
    }

    return {
      hashText,
      normalizeSignatureText,
      sigKey,
      buildQuestionSignature,
      clamp01,
      round3,
      normalizedEntropyFromCounts,
      average,
      rankWithScoredMap,
      pickWithSoftmax,
      buildRecentSet,
      pickWeighted,
      shuffle,
    };
  };
})();
