// Archivio di shared.js: URL con la versione, avvisi in debug, localStorage
// con riserva in memoria e pulizia dei dati del progetto. shared.js chiama
// SA.shArchivio con la versione, la modalita' debug e la memoria di riserva.
(function () {
  'use strict';

  const SA = window.SA = window.SA || {};

  SA.shArchivio = function creaArchivio({ APP_VERSION, DEBUG_MODE, memoryStorage }) {
    // ?v=<versione> sugli URL locali scaricati con fetch, come CSS e JS delle
    // pagine (scripts/versiona_asset.js): un worker di un'altra versione non li
    // trova in cache e va in rete, e il JS nuovo non legge dati vecchi.
    function urlVersione(path) {
      if (!APP_VERSION) return path;
      return `${path}${path.includes('?') ? '&' : '?'}v=${encodeURIComponent(APP_VERSION)}`;
    }

    function safeInt(value, fallback) {
      const n = Number(value);
      if (!Number.isFinite(n)) return fallback;
      return Math.max(0, Math.floor(n));
    }

    function debugWarn(context, error) {
      if (!DEBUG_MODE) return;
      try {
        console.warn(`[La Scuola Amica][${context}]`, error);
      } catch (_) {}
    }

    function storageGet(key) {
      try {
        return localStorage.getItem(key);
      } catch (e) {
        debugWarn(`storageGet:${key}`, e);
        return Object.prototype.hasOwnProperty.call(memoryStorage, key) ? memoryStorage[key] : null;
      }
    }

    function storageSet(key, value) {
      const normalized = String(value);
      try {
        localStorage.setItem(key, normalized);
      } catch (e) {
        debugWarn(`storageSet:${key}`, e);
        memoryStorage[key] = normalized;
      }
    }

    function storageRemove(key) {
      try {
        localStorage.removeItem(key);
      } catch (e) {
        debugWarn(`storageRemove:${key}`, e);
      }
      if (Object.prototype.hasOwnProperty.call(memoryStorage, key)) {
        delete memoryStorage[key];
      }
    }

    function isProjectStorageKey(key) {
      const value = String(key || '');
      if (!value) return false;
      return (
        // Prefisso di progetto: copre anche lascuolaamica_rewards_v1 e le tre
        // chiavi di Breakout (highscore, class, muted), che restavano fuori dalla
        // whitelist mentre la modale prometteva di cancellare "progressi,
        // classifiche e preferenze salvate su questo dispositivo".
        value.startsWith('lascuolaamica_') ||
        value.startsWith('scuolaAmica_') ||
        value.startsWith('englishAdventure_') ||
        value.startsWith('educazioneCivica_') ||
        value.startsWith('problemiMatematica_') ||
        value.startsWith('subject_') ||
        value.startsWith('matematica_programma_') ||
        value.startsWith('italiano_') ||
        value.startsWith('storia_') ||
        value.startsWith('scienze_') ||
        value.startsWith('geografia_') ||
        value === 'nina.isole.v1' ||
        value === 'MapleFarm.1'
      );
    }

    function clearAllProjectStorageData() {
      let removed = 0;
      try {
        const keys = [];
        for (let i = 0; i < localStorage.length; i += 1) {
          const key = localStorage.key(i);
          if (isProjectStorageKey(key)) keys.push(String(key));
        }
        keys.forEach((key) => {
          localStorage.removeItem(key);
          removed += 1;
        });
      } catch (e) {
        debugWarn('clearAllProjectStorageData:localStorage', e);
      }

      // Le registrazioni importate in /maple-farm/ (Voci inglesi).
      try {
        window.indexedDB.deleteDatabase('MapleFarmEnglish');
      } catch (e) {
        debugWarn('clearAllProjectStorageData:indexedDB', e);
      }

      Object.keys(memoryStorage).forEach((key) => {
        if (!isProjectStorageKey(key)) return;
        delete memoryStorage[key];
        removed += 1;
      });

      return removed;
    }

    return { urlVersione, safeInt, debugWarn, storageGet, storageSet, storageRemove, clearAllProjectStorageData };
  };
})();
