// Numeri detti a parole nel Sistema Solare 3D: nomi dei tipi, distanze,
// durate, tempo della luce, temperature, assi inclinati, articoli
// ("del Sole", "di Giove"). Nessun numero scritto qui: tutto viene dai dati
// o dalle costanti che js/sistema-solare.js passa a SA.ssTesti.
(function () {
  'use strict';

  const SA = window.SA = window.SA || {};

  SA.ssTesti = function creaTesti({ fmt, LUCE_KMS, TERRA }) {
    const NOMI_TIPO = {
      stella: 'Stella',
      pianeta: 'Pianeta',
      'pianeta-nano': 'Pianeta nano',
      luna: 'Luna',
      asteroide: 'Asteroide',
      cometa: 'Cometa',
      'oggetto-kuiper': 'Oggetto della fascia di Kuiper',
      'buco-nero': 'Buco nero',
      stazione: 'Stazione spaziale',
      sonda: 'Sonda spaziale'
    };

    /* ------------------------------------------------------- calcoli */

    function distanzaKm(km) {
      if (km >= 1e9) return fmt(km / 1e9, 2) + ' miliardi di km';
      if (km >= 1e6) return fmt(km / 1e6, 1) + ' milioni di km';
      return fmt(km) + ' km';
    }

    // "del Sole", "della Terra", "di Giove": i tre nomi che vogliono l'articolo.
    const DEL = { sole: 'del Sole', terra: 'della Terra', luna: 'della Luna' };
    const AL = { sole: 'al Sole', terra: 'alla Terra', luna: 'alla Luna' };
    const di = (c) => DEL[c.id] || 'di ' + c.nome;
    const a = (c) => AL[c.id] || 'a ' + c.nome;

    // Durate dette come le direbbe un bambino: "24 ore e 37 minuti",
    // "6 giorni e 9 ore", "1 anno e 11 mesi", "circa 165 anni".
    function durataUmana(ore) {
      const h = Math.abs(ore);
      if (h < 1) return fmt(h * 60) + ' minuti';
      if (h < 48) {
        const intere = Math.floor(h);
        const min = Math.round((h - intere) * 60);
        if (min === 60) return (intere + 1) + ' ore';
        return intere + (intere === 1 ? ' ora' : ' ore') + (min ? ' e ' + min + ' minuti' : '');
      }
      const giorni = h / 24;
      if (giorni < 400) {
        const g = Math.floor(giorni);
        const resto = Math.round((giorni - g) * 24);
        if (g >= 30 || !resto) return fmt(Math.round(giorni)) + ' giorni';
        return g + (g === 1 ? ' giorno' : ' giorni') + ' e ' + resto + (resto === 1 ? ' ora' : ' ore');
      }
      const anni = giorni / 365.25;
      if (anni >= 10) return 'circa ' + fmt(Math.round(anni)) + ' anni';
      let a1 = Math.floor(anni);
      let mesi = Math.round((giorni - a1 * 365.25) / 30.4375);
      if (mesi === 12) { a1 += 1; mesi = 0; }
      return 'circa ' + a1 + (a1 === 1 ? ' anno' : ' anni') + (mesi ? ' e ' + mesi + (mesi === 1 ? ' mese' : ' mesi') : '');
    }

    // Il tempo che la luce impiega a fare una distanza, detto per bambini.
    function tempoLuce(km) {
      const s = km / LUCE_KMS;
      if (s < 90) return fmt(s) + ' secondi';
      const min = s / 60;
      if (min < 120) {
        const m = Math.floor(min);
        const sec = Math.round((min - m) * 60);
        return m + ' minuti' + (sec ? ' e ' + sec + ' secondi' : '');
      }
      const ore = min / 60;
      return 'circa ' + fmt(ore, 1) + ' ore';
    }

    function temperaturaLeggibile(t) {
      if (!t) return null;
      const media = t.media !== null && t.media !== undefined ? t.media : null;
      const min = t.min !== null && t.min !== undefined ? t.min : null;
      const max = t.max !== null && t.max !== undefined ? t.max : null;
      if (media === null && min === null && max === null) return null;
      const riferimento = media !== null ? media : (max !== null ? max : min);
      let commento = '';
      // Solo confronti con l'acqua, che ogni bambino conosce: 0 °C ghiaccia,
      // 100 °C bolle (al livello del mare).
      if (riferimento >= 100) commento = 'Più caldo dell\'acqua che bolle!';
      else if (riferimento < 0) commento = riferimento <= -100 ? 'Freddissimo: molto sotto zero.' : 'Sotto zero.';
      let valore;
      if (min !== null && max !== null) valore = 'Da ' + fmt(min) + ' °C a ' + fmt(max) + ' °C';
      else valore = 'Circa ' + fmt(riferimento) + ' °C';
      return { valore, commento: (media !== null && min !== null && max !== null ? 'In media circa ' + fmt(media) + ' °C. ' : '') + commento };
    }

    function inclinazioneLeggibile(gradi) {
      if (gradi === null || gradi === undefined || gradi < 60) return null;
      if (gradi <= 120) return { valore: 'Gira sdraiato su un fianco', nota: 'Il suo asse è inclinato di ' + fmt(gradi) + '°: quello della Terra di ' + fmt(TERRA.scheda.inclinazione_asse_gradi) + '°.' };
      return { valore: 'È quasi capovolto', nota: 'Il suo asse è inclinato di ' + fmt(gradi) + '°, e per questo gira al contrario della Terra.' };
    }

    return { NOMI_TIPO, distanzaKm, di, a, durataUmana, tempoLuce, temperaturaLeggibile, inclinazioneLeggibile };
  };
})();
