// Cartellino sulla scena del Sistema Solare 3D: nome, tre numeri facili e
// una curiosita' alla volta, che cambia da sola ogni 8 secondi. Tutto viene
// dalla scheda del corpo. js/sistema-solare.js chiama SA.ssCartellino; il
// motore della scena e il peso scelto nella bilancia si leggono con getMotore
// e getPesoTerra, perche' cambiano dopo la creazione.
(function () {
  'use strict';

  const SA = window.SA = window.SA || {};

  SA.ssCartellino = function creaCartellino({ G_TERRA, corpi, TERRA, impostaMini, getMotore, $, fmt, fmtSig, fmtData, el, NOMI_TIPO, di, a, durataUmana, getPesoTerra }) {
    /* ------------------------------------------------------- cartellino */

    // Il cartellino sulla scena: nome, tre numeri facili e una curiosita' alla
    // volta. Tutto viene dalla scheda del corpo: qui si sceglie solo cosa
    // mostrare e come dirlo in breve.
    const CURIOSITA_MS = 8000;
    let curiosita = { elenco: [], i: 0, ferma: false, timer: 0 };

    function fattiRapidi(c) {
      const s = c.scheda;
      const g = corpi.get(c.genitore);
      const f = {};
      if (s.raggio_medio_km && c.id !== 'terra') {
        const r = s.raggio_medio_km / TERRA.scheda.raggio_medio_km;
        f.grandezza = '📏 ' + (r >= 1.05 ? 'Largo circa ' + fmtSig(r, 2) + ' volte la Terra'
          : (s.raggio_medio_km * 2 >= 10 ? 'Largo ' + fmt(s.raggio_medio_km * 2) + ' km' : 'Largo ' + fmt(s.raggio_medio_km * 2, 2) + ' km'));
      }
      if (c.genitore === 'sole' && s.periodo_orbitale_giorni) f.anno = '🗓️ Un anno dura ' + durataUmana(s.periodo_orbitale_giorni * 24);
      if (c.tipo === 'luna' && s.periodo_orbitale_giorni && g) f.anno = '🔄 Fa il giro ' + di(g) + ' in ' + durataUmana(s.periodo_orbitale_giorni * 24);
      if (s.rotazione_sincrona && g) f.giorno = '🌓 Mostra sempre la stessa faccia ' + a(g);
      else if (s.giorno_solare_ore) f.giorno = '🌗 Un giorno, dall\'alba all\'alba, dura ' + durataUmana(s.giorno_solare_ore);
      else if (s.rotazione_siderale_ore) f.giorno = '🌗 Fa un giro su se stesso in ' + durataUmana(s.rotazione_siderale_ore) + (s.rotazione_siderale_ore < 0 ? ', al contrario' : '');
      if (s.gravita_superficie_ms2 && c.id !== 'terra') {
        const kg = getPesoTerra() * s.gravita_superficie_ms2 / G_TERRA;
        f.peso = '⚖️ Qui la bilancia segnerebbe ' + fmt(kg, kg < 10 ? 1 : 0) + ' kg invece di ' + fmt(getPesoTerra());
      }
      if (s.lune_conosciute) f.lune = '🌙 Lune conosciute: ' + fmt(s.lune_conosciute);
      const t = s.temperatura_c;
      if (t && t.media !== null && t.media !== undefined) f.caldo = '🌡️ Circa ' + fmt(t.media) + ' °C';
      if (c.tipo === 'sonda') {
        f.partita = '🚀 Partita il ' + fmtData.format(new Date(s.lancio.data_ora_utc));
        f.pianeti = '🪐 Ha visitato ' + (s.pianeti || []).map((pv) => (corpi.get(pv.corpo) || { nome: pv.corpo }).nome).join(', ');
        if (s.posizione) f.lontano = '📏 Il ' + fmtData.format(new Date(s.posizione.data_utc)) + ' era a ' + fmt(s.posizione.distanza_sole_ua) + ' UA dal Sole';
      }
      if (c.tipo === 'stazione') {
        if (s.quota_km) f.quota = '⬆️ Vola a circa ' + fmt(s.quota_km.tipica) + ' km di altezza';
        if (s.velocita_kmh) f.veloce = '💨 Va a circa ' + fmt(s.velocita_kmh) + ' km all\'ora';
        if (s.equipaggio) f.chi = '🧑‍🚀 A bordo: ' + s.equipaggio;
      }
      const ordine = {
        stazione: ['anno', 'quota', 'veloce', 'chi'],
        sonda: ['partita', 'pianeti', 'lontano'],
        stella: ['grandezza', 'peso', 'caldo'],
        pianeta: c.id === 'terra' ? ['giorno', 'anno', 'lune'] : ['giorno', 'anno', 'peso', 'lune'],
        'pianeta-nano': ['giorno', 'anno', 'peso', 'grandezza'],
        luna: ['anno', 'giorno', 'grandezza', 'peso']
      }[c.tipo] || ['grandezza', 'anno', 'giorno'];
      return ordine.filter((k) => f[k]).slice(0, 3).map((k) => f[k]);
    }

    function mostraCartellino(c) {
      const box = $('ssCartellino');
      if (!c || !getMotore()) {
        box.hidden = true;
        fermaCuriosita();
        return;
      }
      $('ssCartNome').textContent = c.nome;
      $('ssCartTipo').textContent = NOMI_TIPO[c.tipo] + (c.tipo === 'luna' || c.tipo === 'stazione' ? ' ' + di(corpi.get(c.genitore)) : '');
      impostaMini($('ssCartMini'), c);
      $('ssCartMini').hidden = false;
      mostraFatti(c);
      curiosita.elenco = (c.scheda.curiosita || []).slice();
      curiosita.i = 0;
      $('ssCartCuriosita').hidden = !curiosita.elenco.length;
      box.hidden = false;
      mostraCuriosita();
      programmaCuriosita();
    }

    // Cartellino per sciami e schede: righe date e il testo spezzato in frasi,
    // che scorrono come le curiosita'.
    function mostraCartellinoTesto(nome, righe, testo) {
      if (!getMotore()) return;
      $('ssCartNome').textContent = nome;
      $('ssCartTipo').textContent = righe.length ? 'Stelle cadenti' : 'Da sapere';
      $('ssCartMini').hidden = true;
      $('ssCartDati').replaceChildren(...righe.filter(Boolean).map((t) => {
        const [icona, ...resto] = t.split(' ');
        return el('li', {}, [el('span', { 'aria-hidden': 'true', testo: icona + ' ' }), document.createTextNode(resto.join(' '))]);
      }));
      curiosita.elenco = (testo.match(/[^.!?]+[.!?]+/g) || [testo]).map((x) => x.trim()).filter(Boolean);
      curiosita.i = 0;
      $('ssCartCuriosita').hidden = !curiosita.elenco.length;
      $('ssCartellino').hidden = false;
      mostraCuriosita();
      programmaCuriosita();
    }

    function mostraFatti(c) {
      $('ssCartDati').replaceChildren(...fattiRapidi(c).map((t) => {
        // L'emoji e' decorativa: allo screen reader arriva solo la frase.
        const [icona, ...resto] = t.split(' ');
        return el('li', {}, [el('span', { 'aria-hidden': 'true', testo: icona + ' ' }), document.createTextNode(resto.join(' '))]);
      }));
    }

    function mostraCuriosita() {
      if (!curiosita.elenco.length) return;
      $('ssCartTesto').textContent = curiosita.elenco[curiosita.i % curiosita.elenco.length];
    }

    // Sul telefono il cartellino copre la scena: con ✕ o con Esc resta solo il
    // nome, anche alle scelte dopo e nel viaggio, finche' non lo si riapre.
    function riduciCartellino(ridotto) {
      const b = document.querySelector('[data-ss="riduci-cartellino"]');
      $('ssCartellino').classList.toggle('ss-cart-ridotto', ridotto);
      b.textContent = ridotto ? '▴' : '✕';
      b.setAttribute('aria-label', ridotto ? 'Apri il cartellino' : 'Riduci il cartellino');
      b.setAttribute('aria-expanded', ridotto ? 'false' : 'true');
      programmaCuriosita();
    }

    function fermaCuriosita() {
      window.clearInterval(curiosita.timer);
      curiosita.timer = 0;
    }

    // Cambiano da sole ogni 8 secondi; il pulsante ⏸ le ferma (WCAG 2.2.2).
    function programmaCuriosita() {
      fermaCuriosita();
      if (curiosita.ferma || curiosita.elenco.length < 2 || $('ssCartellino').classList.contains('ss-cart-ridotto')) return;
      curiosita.timer = window.setInterval(() => {
        curiosita.i += 1;
        mostraCuriosita();
      }, CURIOSITA_MS);
    }

    return { curiosita, mostraCartellino, mostraCartellinoTesto, mostraFatti, mostraCuriosita, riduciCartellino, programmaCuriosita };
  };
})();
