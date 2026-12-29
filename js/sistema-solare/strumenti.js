// Strumenti del Sistema Solare 3D: DOM (el, $), numeri e date in italiano,
// l'unica regione live (annuncia), il movimento ridotto e la memoria nel
// browser (passaporto, missioni, preferenze). js/sistema-solare.js lo carica
// prima di se' e chiama SA.ssStrumenti: nomi e comportamento delle funzioni
// sono quelli di prima.
(function () {
  'use strict';

  const SA = window.SA = window.SA || {};

  SA.ssStrumenti = function creaStrumenti({ SA }) {
    const $ = (id) => document.getElementById(id);
    const fmt = (n, cifre) => new Intl.NumberFormat('it-IT', { maximumFractionDigits: cifre === undefined ? 0 : cifre }).format(n);
    const fmtSig = (n, sig) => new Intl.NumberFormat('it-IT', { maximumSignificantDigits: sig || 3 }).format(n);
    const fmtData = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

    function el(tag, attr, figli) {
      const e = document.createElement(tag);
      if (attr) {
        for (const k of Object.keys(attr)) {
          const v = attr[k];
          if (v === undefined || v === null || v === false) continue;
          if (k === 'testo') e.textContent = v;
          else if (k === 'classe') e.className = v;
          else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
          else e.setAttribute(k, v === true ? '' : v);
        }
      }
      (figli || []).forEach((f) => { if (f) e.append(f); });
      return e;
    }

    // Unica regione live della pagina (#ssStato): toast, esito della missione
    // e calcolatore «Tu su…» passano da qui. Con piu' regioni polite che
    // cambiavano insieme il lettore di schermo ne perdeva qualcuna.
    // Gli annunci che arrivano nello stesso istante (nome del corpo, esito
    // della missione, timbro) si uniscono; quello con attesa (il calcolatore)
    // sostituisce il precedente.
    let annuncioTimer = 0;
    let inAttesa = '';
    function annuncia(testo, attesa) {
      const s = $('ssStato');
      window.clearTimeout(annuncioTimer);
      inAttesa = !attesa && inAttesa ? inAttesa + ' ' + testo : testo;
      s.textContent = '';
      annuncioTimer = window.setTimeout(() => { s.textContent = inAttesa; inAttesa = ''; }, attesa || 30);
    }

    function movimentoRidotto() {
      return !!(SA.motion && SA.motion.isReduced());
    }

    /* ------------------------------------------------------- memoria */

    // Passaporto e missioni restano solo nel browser, come i progressi dei quiz.
    // Stesse funzioni di js/bosco.js (con il ripiego in memoria se localStorage
    // non e' disponibile, per esempio in navigazione privata su Safari).
    const KEY_PASSAPORTO = 'lascuolaamica_sistema_solare_passaporto_v1';
    const KEY_MISSIONI = 'lascuolaamica_sistema_solare_missioni_v1';
    const KEY_MISSIONE_CHIUSA = 'lascuolaamica_sistema_solare_missione_chiusa_v1';
    const KEY_CARTELLINO_RIDOTTO = 'lascuolaamica_sistema_solare_cartellino_ridotto_v1';
    const memoryStorage = SA.memoryStorage = SA.memoryStorage || Object.create(null);

    function storageGet(key) {
      try {
        return localStorage.getItem(key);
      } catch (e) {
        return Object.prototype.hasOwnProperty.call(memoryStorage, key) ? memoryStorage[key] : null;
      }
    }

    function storageSet(key, value) {
      const normalized = String(value);
      try {
        localStorage.setItem(key, normalized);
      } catch (e) {
        memoryStorage[key] = normalized;
      }
    }

    function leggiElenco(key) {
      try {
        const v = JSON.parse(storageGet(key) || '[]');
        return new Set(Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []);
      } catch (_) {
        return new Set();
      }
    }

    return { $, fmt, fmtSig, fmtData, el, annuncia, movimentoRidotto, KEY_PASSAPORTO, KEY_MISSIONI, KEY_MISSIONE_CHIUSA, KEY_CARTELLINO_RIDOTTO, storageGet, storageSet, leggiElenco };
  };
})();
