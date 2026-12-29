// Tema di shared.js: palette standard o Okabe-Ito, animazioni automatiche o
// ridotte, colore della barra del browser e stili degli interruttori del
// pannello Info. shared.js chiama SA.shTema con chiavi e valori delle
// preferenze ed espone il movimento come SA.motion.
(function () {
  'use strict';

  const SA = window.SA = window.SA || {};

  let cachedThemeMeta = null;
  let cachedFooter = null;

  SA.shTema = function creaTema({ PALETTE_KEY, PALETTE_LINK_ID, PALETTE_STYLESHEET, PALETTE_MODE, MOTION_KEY, MOTION_MODE, debugWarn, storageGet, storageSet }) {
    function getThemeMeta() {
      if (cachedThemeMeta && cachedThemeMeta.isConnected) return cachedThemeMeta;
      cachedThemeMeta = document.querySelector('meta[name="theme-color"]');
      return cachedThemeMeta;
    }

    function getFooterEl() {
      if (cachedFooter && cachedFooter.isConnected) return cachedFooter;
      cachedFooter = document.querySelector('.site-footer, footer');
      return cachedFooter;
    }

    function normalizePalette(mode) {
      const value = String(mode || '').toLowerCase().trim();
      if (value === 'legacy' || value === 'default' || value === 'classic') return PALETTE_MODE.LEGACY;
      if (value === 'okabe' || value === 'okabe-ito' || value === 'okabeito') return PALETTE_MODE.OKABE;
      return null;
    }

    function normalizeMotion(mode) {
      const value = String(mode || '').toLowerCase().trim();
      if (value === 'reduce' || value === 'reduced' || value === 'less-motion') return MOTION_MODE.REDUCE;
      if (value === 'auto' || value === 'system' || value === 'default') return MOTION_MODE.AUTO;
      return null;
    }

    function getQueryPalette() {
      try {
        const mode = new URLSearchParams(window.location.search).get('palette');
        return normalizePalette(mode);
      } catch (e) {
        debugWarn('getQueryPalette', e);
        return null;
      }
    }

    function loadPalettePreference() {
      return normalizePalette(storageGet(PALETTE_KEY));
    }

    function savePalettePreference(mode) {
      storageSet(PALETTE_KEY, mode);
    }

    function loadMotionPreference() {
      return normalizeMotion(storageGet(MOTION_KEY));
    }

    function saveMotionPreference(mode) {
      storageSet(MOTION_KEY, mode);
    }

    function ensurePaletteStylesheet() {
      if (document.getElementById(PALETTE_LINK_ID)) return;
      const link = document.createElement('link');
      link.id = PALETTE_LINK_ID;
      link.rel = 'stylesheet';
      link.href = PALETTE_STYLESHEET;
      document.head.appendChild(link);
    }

    function syncThemeColor(mode) {
      const meta = getThemeMeta();
      if (!meta) return;
      if (!meta.dataset.baseThemeColor) {
        meta.dataset.baseThemeColor = meta.getAttribute('content') || '';
      }
      if (mode === PALETTE_MODE.OKABE) {
        meta.setAttribute('content', '#0072B2');
        return;
      }
      meta.setAttribute('content', meta.dataset.baseThemeColor || '#0072B2');
    }

    function applyPaletteMode(mode) {
      document.documentElement.setAttribute('data-palette', mode);
      syncThemeColor(mode);
    }

    function updatePaletteToggleState(root) {
      const scope = root || document;
      const mode = document.documentElement.getAttribute('data-palette') || PALETTE_MODE.LEGACY;
      scope.querySelectorAll('.palette-toggle-btn').forEach((btn) => {
        const btnMode = normalizePalette(btn.dataset.paletteMode) || PALETTE_MODE.LEGACY;
        const active = btnMode === mode;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    }

    function applyMotionMode(mode) {
      document.documentElement.setAttribute('data-motion', mode);
    }

    function updateMotionToggleState(root) {
      const scope = root || document;
      const mode = document.documentElement.getAttribute('data-motion') || MOTION_MODE.AUTO;
      scope.querySelectorAll('.motion-toggle-btn').forEach((btn) => {
        const btnMode = normalizeMotion(btn.dataset.motionMode) || MOTION_MODE.AUTO;
        const active = btnMode === mode;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    }

    function setPaletteMode(mode) {
      const normalized = normalizePalette(mode) || PALETTE_MODE.LEGACY;
      savePalettePreference(normalized);
      applyPaletteMode(normalized);
      updatePaletteToggleState(document);
      return normalized;
    }

    function setMotionMode(mode) {
      const normalized = normalizeMotion(mode) || MOTION_MODE.AUTO;
      saveMotionPreference(normalized);
      applyMotionMode(normalized);
      updateMotionToggleState(document);
      return normalized;
    }

    function isMotionReduced() {
      const mode = document.documentElement.getAttribute('data-motion') || MOTION_MODE.AUTO;
      if (mode === MOTION_MODE.REDUCE) return true;
      try {
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      } catch (e) {
        debugWarn('isMotionReduced', e);
        return false;
      }
    }

    function initPaletteMode() {
      ensurePaletteStylesheet();

      const queryMode = getQueryPalette();
      const storedMode = loadPalettePreference();
      const activeMode = queryMode || storedMode || PALETTE_MODE.LEGACY;

      setPaletteMode(activeMode);
    }

    function initMotionMode() {
      const activeMode = loadMotionPreference() || MOTION_MODE.AUTO;
      setMotionMode(activeMode);
      // WCAG 2.2.2: nuvole, forme e bolle di sfondo si fermano dopo 5 secondi
      // (regola .ambiente-fermo in tokens.css), cosi' non serve un pulsante di
      // pausa per un movimento che dura.
      setTimeout(() => document.documentElement.classList.add('ambiente-fermo'), 5000);
    }

    function ensurePaletteToggleStyles() {
      if (document.getElementById('paletteToggleStyles')) return;
      const style = document.createElement('style');
      style.id = 'paletteToggleStyles';
      style.textContent = `
      .palette-toggle{
        display:inline-flex;
        flex-wrap:wrap;
        align-items:center;
        gap:6px;
      }
      .palette-toggle-label{
        font-size:.84rem;
        font-weight:900;
        color:#5f6b7a;
      }
      .palette-toggle-btn{
        border:1px solid rgba(95,107,122,.36);
        background:#fff;
        color:#5a6877;
        border-radius:999px;
        min-height:44px;
        padding:10px 14px;
        font-size:.85rem;
        line-height:1.2;
        font-weight:900;
        cursor:pointer;
        transition:background-color .15s,color .15s,border-color .15s;
      }
      .palette-toggle-btn:hover{
        border-color:#2d6cdf;
        color:#2d6cdf;
      }
      .palette-toggle-btn.is-active{
        background:#2d6cdf;
        border-color:#2d6cdf;
        color:#fff;
      }
      .motion-toggle{
        display:inline-flex;
        flex-wrap:wrap;
        align-items:center;
        gap:6px;
      }
      .motion-toggle-label{
        font-size:.84rem;
        font-weight:900;
        color:#5f6b7a;
      }
      .motion-toggle-btn{
        border:1px solid rgba(95,107,122,.36);
        background:#fff;
        color:#5a6877;
        border-radius:999px;
        min-height:44px;
        padding:10px 14px;
        font-size:.85rem;
        line-height:1.2;
        font-weight:900;
        cursor:pointer;
        transition:background-color .15s,color .15s,border-color .15s;
      }
      .motion-toggle-btn:hover{
        border-color:#2d6cdf;
        color:#2d6cdf;
      }
      .motion-toggle-btn.is-active{
        background:#2d6cdf;
        border-color:#2d6cdf;
        color:#fff;
      }
      /* Con i colori forzati (Contrasto elevato di Windows) lo sfondo pieno
         sparisce: la scelta attiva resta riconoscibile dal contorno. */
      @media (forced-colors: active){
        .palette-toggle-btn.is-active,
        .motion-toggle-btn.is-active{
          outline:3px solid Highlight;
          outline-offset:2px;
        }
      }
      /* Il dialogo condiviso viene creato al primo uso, quindi finisce nel DOM
         prima della modale Info (creata dopo): a parita' di z-index vinceva
         l'Info hub, che copriva il dialogo e ne intercettava i click. Con
         "Cancella dati locali" il confirm restava sotto e non era cliccabile. */
      #modalPromptShared{
        z-index:600;
      }
      .sa-prompt-actions{
        display:flex;
        flex-wrap:wrap;
        gap:10px;
        justify-content:center;
        margin-top:16px;
      }
      .sa-prompt-btn{
        border:1px solid rgba(95,107,122,.32);
        border-radius:999px;
        min-height:44px;
        padding:10px 16px;
        font-size:.92rem;
        line-height:1.2;
        font-weight:900;
        cursor:pointer;
      }
      .sa-prompt-btn.primary{
        background:#2d6cdf;
        border-color:#2d6cdf;
        color:#fff;
      }
      .sa-prompt-btn.secondary{
        background:#fff;
        color:#4f6072;
      }
      .sa-prompt-btn.primary:hover{
        filter:brightness(1.05);
      }
      .sa-prompt-btn.secondary:hover{
        border-color:#2d6cdf;
        color:#2d6cdf;
      }
      /* .footer-support-cta vive in utilities.css: il link e' statico nel
         footer, e con gli stili iniettati qui cambiava misura all'arrivo di
         shared.js. */
      html[data-palette="okabe-ito"] .palette-toggle-btn.is-active{
        background:#0072B2;
        border-color:#0072B2;
      }
      html[data-palette="okabe-ito"] .palette-toggle-label{
        color:#4f6174;
      }
      html[data-palette="okabe-ito"] .motion-toggle-btn.is-active{
        background:#0072B2;
        border-color:#0072B2;
      }
      html[data-palette="okabe-ito"] .motion-toggle-label{
        color:#4f6174;
      }
      html[data-motion="reduce"],
      html[data-motion="reduce"] *,
      html[data-motion="reduce"] *::before,
      html[data-motion="reduce"] *::after{
        animation:none !important;
        transition-property:color,background-color,border-color,outline-color,box-shadow,opacity,filter !important;
        scroll-behavior:auto !important;
      }
      .info-hub-body{
        display:grid;
        grid-template-columns:minmax(0,1fr);
        gap:12px;
      }
      .info-hub-intro{
        margin:0;
        color:#55687a;
        font-weight:800;
      }
      .info-hub-actions{
        display:grid;
        grid-template-columns:repeat(2,minmax(0,1fr));
        gap:8px;
      }
      .info-hub-btn{
        text-decoration:none;
        border:1px solid rgba(95,107,122,.28);
        background:#fff;
        color:#5a6877;
        border-radius:12px;
        padding:9px 10px;
        min-height:44px;
        display:flex;
        align-items:center;
        justify-content:center;
        font-size:.82rem;
        line-height:1.2;
        font-weight:900;
        cursor:pointer;
        text-align:center;
      }
      .info-hub-btn:hover{
        border-color:#2d6cdf;
        color:#2d6cdf;
      }
      .info-hub-btn-danger{
        border-color:rgba(166,30,30,.36);
        color:#a61e1e;
        background:#fff5f5;
      }
      .info-hub-btn-danger:hover{
        border-color:#a61e1e;
        color:#8c1d1d;
      }
      .info-hub-palette{
        justify-content:center;
      }
      .info-hub-motion{
        justify-content:center;
      }
      .info-hub-timer{
        text-align:center;
      }
      .timer-toggle{
        display:inline-flex;
        align-items:center;
        gap:10px;
        min-height:44px;
        font-size:.9rem;
        font-weight:900;
        color:#55687a;
        cursor:pointer;
      }
      .timer-toggle input{
        width:24px;
        height:24px;
        margin:0;
        accent-color:#0072B2;
        cursor:pointer;
      }
      .timer-toggle-note{
        margin:0;
        font-size:.84rem;
        line-height:1.45;
        color:#55687a;
      }
      @media (max-width:620px){
        .palette-toggle{
          width:100%;
          justify-content:center;
        }
        .motion-toggle{
          width:100%;
          justify-content:center;
        }
        .info-hub-actions{
          grid-template-columns:1fr;
        }
      }
    `;
      document.head.appendChild(style);
    }

    return { getFooterEl, applyPaletteMode, updatePaletteToggleState, applyMotionMode, updateMotionToggleState, setPaletteMode, setMotionMode, isMotionReduced, initPaletteMode, initMotionMode, ensurePaletteToggleStyles };
  };
})();
