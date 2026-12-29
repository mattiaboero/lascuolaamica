(async function () {
  'use strict';

  /*
    Il Sistema Solare in 3D — interfaccia.

    Il disegno sta in js/sistema-solare-motore.js, i dati in
    js/sistema-solare-dati.json (generato da scripts/build_sistema_solare.py a
    partire da docs/sistema-solare/*.json, dove ogni numero ha la sua fonte),
    scaricato qui sotto con fetch.

    I pezzi che non guidano la scena stanno in js/sistema-solare/ e si
    caricano prima di questo file: strumenti (DOM, numeri, annunci, memoria),
    testi (numeri detti a parole), ascolto (pulsanti «Ascolta»), schede
    (schede e calcolatore «Tu su…»), cartellino (cartellino e curiosita') e
    missioni (missioni e passaporto). Ognuno espone una funzione su window.SA
    che questo file chiama con i dati e gli helper. Qui restano dati, regia
    della scena (apertura, viaggio, film, confronti, etichette, tempo, vista),
    input e avvio.

    Regole di questo file:
    - Nessun numero scritto qui: ogni valore mostrato viene dai dati o e' un
      calcolo esplicito su di essi (rapporti con la Terra, peso sulla bilancia,
      tempo della luce, Sole grande come un pallone).
    - La scena e' un di piu': tutto quello che si impara sta anche nelle schede,
      raggiungibili da tastiera e lette dallo screen reader. Le etichette sulla
      scena sono solo per il puntatore (aria-hidden), il percorso accessibile e'
      la barra di navigazione.
    - Il DOM si costruisce con createElement/textContent: la CSP del sito impone
      Trusted Types, e assegnare HTML come stringa verrebbe rifiutato.
  */

  const SA = window.SA = window.SA || {};
  // app-version.js e shared.js arrivano dopo: i dati si scaricano con la ?v=
  // di questo script (scripts/versiona_asset.js), come in lazy-css.js, cosi' un
  // worker di un'altra versione non li serve dalla sua cache.
  const QUERY_VERSIONE = document.currentScript ? new URL(document.currentScript.src).search : '';

  // Il benvenuto della prima visita e' testo statico nell'HTML ed e' la cosa
  // piu' grande del primo schermo: si mostra subito, senza aspettare i dati.
  // Il focus arriva dopo il primo disegno (avvia): chiederlo qui forzerebbe
  // il layout di tutta la pagina dentro questo script.
  const KEY_BENVENUTO = 'lascuolaamica_sistema_solare_benvenuto_v1';
  const benvenutoSubito = (() => {
    if (!document.body.classList.contains('ss-immersivo') || !('WebGLRenderingContext' in window)) return false;
    try { return !localStorage.getItem(KEY_BENVENUTO); } catch (_) { return true; }
  })();
  if (benvenutoSubito) document.getElementById('ssBenvenuto').hidden = false;

  // I dati della scena (90 KB) arrivano come JSON: nessuno script da eseguire
  // in apertura. Senza dati (offline, mai aperta) restano le schede statiche.
  const DATI = await fetch('/js/sistema-solare-dati.json' + QUERY_VERSIONE)
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null);
  if (!DATI) {
    if (benvenutoSubito) document.getElementById('ssBenvenuto').hidden = true;
    return;
  }

  // Cede il thread principale fra un passo e l'altro dell'avvio: un tocco del
  // bambino non aspetta la fine di tutto. scheduler.yield dove c'e', che
  // riprende prima degli altri compiti; altrimenti requestIdleCallback.
  function cedi() {
    if (window.scheduler && typeof window.scheduler.yield === 'function') return window.scheduler.yield();
    return new Promise((fatto) => {
      if (window.requestIdleCallback) window.requestIdleCallback(() => fatto(), { timeout: 100 });
      else window.setTimeout(fatto, 0);
    });
  }

  // Dopo il primo disegno della pagina: due fotogrammi.
  const dopoIlDisegno = () => new Promise((fatto) => requestAnimationFrame(() => window.setTimeout(fatto, 0)));

  const UA_KM = 149597870.7;           // unita' astronomica, valore esatto IAU 2012
  const LUCE_KMS = 299792.458;         // velocita' della luce, valore esatto
  const G_TERRA = 9.80665;             // gravita' standard (CGPM 1901)
  const PALLONE_M = 0.22;              // diametro di un pallone da calcio taglia 5, circa

  const corpi = new Map(DATI.corpi.map((c) => [c.id, c]));
  const sciami = new Map((DATI.sciami || []).map((s) => [s.id, s]));
  const schede = new Map((DATI.schede || []).map((s) => [s.id, s]));
  const TERRA = corpi.get('terra');
  const SOLE = corpi.get('sole');

  // DOM, numeri, annunci, movimento ridotto e memoria: js/sistema-solare/strumenti.js.
  const {
    $, fmt, fmtSig, fmtData, el, annuncia, movimentoRidotto,
    KEY_PASSAPORTO, KEY_MISSIONI, KEY_MISSIONE_CHIUSA, KEY_CARTELLINO_RIDOTTO, storageGet, storageSet, leggiElenco,
  } = SA.ssStrumenti({ SA });

  /* ------------------------------------------------------- etichette */

  // Nomi dei tipi e numeri detti a parole: js/sistema-solare/testi.js.
  const {
    NOMI_TIPO, distanzaKm, di, a, durataUmana, tempoLuce, temperaturaLeggibile, inclinazioneLeggibile,
  } = SA.ssTesti({ fmt, LUCE_KMS, TERRA });

  // In che ordine si viaggia con Precedente / Successivo: dal Sole verso
  // l'esterno, con i pianeti nani al loro posto.
  const ORDINE_VIAGGIO = DATI.corpi
    .filter((c) => c.tipo === 'stella' || c.tipo === 'pianeta' || c.tipo === 'pianeta-nano')
    .sort((a, b) => (a.distanza_ua || 0) - (b.distanza_ua || 0))
    .map((c) => c.id);

  /* ----------------------------------------------------- navigazione */

  // Miniatura tonda di un corpo, ritagliata dalla sua mappa vera
  // (assets/sistema-solare/mini/). Senza mappa: il colore misurato, o grigio.
  function mini(c, grande) {
    const m = el('span', { classe: 'ss-mini' + (grande ? ' ss-mini-grande' : ''), 'aria-hidden': 'true' });
    impostaMini(m, c);
    return m;
  }

  function impostaMini(m, c) {
    m.className = m.className.replace(/ ?ss-mini-(sole|buco|grigio)/g, '');
    m.style.backgroundImage = '';
    m.style.backgroundColor = '';
    if (!c) return;
    if (c.tipo === 'stella') m.classList.add('ss-mini-sole');
    else if (c.tex) m.style.backgroundImage = 'url("/assets/sistema-solare/mini/' + c.tex + '")';
    else if (c.colore) m.style.backgroundColor = 'rgb(' + c.colore.map((x) => Math.round(x * 255)).join(',') + ')';
    else m.classList.add('ss-mini-grigio');
  }

  function bottoneVoce(chiave, testo, extra) {
    const [tipo, id] = chiave.split(':');
    const b = el('button', Object.assign({ type: 'button', classe: 'ss-btn ss-voce', 'data-voce': chiave, 'aria-pressed': 'false' }, extra || {}));
    if (tipo === 'c' && corpi.get(id)) b.append(mini(corpi.get(id)));
    else b.append(el('span', { classe: 'ss-mini-icona', 'aria-hidden': 'true', testo: tipo === 's' ? '🌠' : (id === 'buco-nero' ? '🕳️' : '✨') }));
    b.append(el('span', { testo }));
    return b;
  }

  function costruisciNavigazione() {
    // La riga dei pianeti e' un piccolo «poster»: dal Sole al piu' lontano, ognuno
    // grande come la radice del suo raggio vero (Giove 56 px, Mercurio 20). Non e'
    // in scala vera, e lo dice; l'ordine delle grandezze invece si'. Il Sole e'
    // uno spicchio che entra dal bordo: troppo grande per starci intero.
    const riga = $('ssNavPianeti');
    const rMax = Math.max(...DATI.corpi.filter((c) => c.tipo === 'pianeta').map((c) => c.raggio_km));
    DATI.corpi.filter((c) => c.tipo === 'stella' || c.tipo === 'pianeta').forEach((c) => {
      const b = el('button', { type: 'button', classe: 'ss-pianetino' + (c.tipo === 'stella' ? ' ss-pianetino-sole' : ''), 'data-voce': 'c:' + c.id, 'aria-pressed': 'false' });
      const m = mini(c);
      if (c.tipo !== 'stella') {
        const px = Math.round(12 + 44 * Math.sqrt(c.raggio_km / rMax));
        m.style.width = px + 'px';
        m.style.height = px + 'px';
      }
      b.append(el('span', { classe: 'ss-pianetino-posto' }, [m]), el('span', { classe: 'ss-pianetino-nome', testo: c.nome }));
      riga.append(b);
    });

    const gruppi = $('ssNavGruppi');
    function gruppo(titolo, contenuto) {
      if (!contenuto.length) return;
      gruppi.append(el('details', { classe: 'ss-gruppo' }, [
        el('summary', { testo: titolo }),
        el('div', { classe: 'ss-gruppo-corpo' }, contenuto)
      ]));
    }
    const perTipo = (t) => DATI.corpi.filter((c) => c.tipo === t && !c.solo_confronto);

    gruppo('Pianeti nani', perTipo('pianeta-nano').map((c) => bottoneVoce('c:' + c.id, c.nome)));

    // Lune raggruppate per pianeta, nell'ordine dei pianeti.
    const lune = [];
    DATI.corpi.filter((g) => DATI.corpi.some((c) => c.tipo === 'luna' && c.genitore === g.id)).forEach((g) => {
      const sue = DATI.corpi.filter((c) => c.tipo === 'luna' && c.genitore === g.id);
      lune.push(el('div', { classe: 'ss-sottogruppo', role: 'group', 'aria-label': 'Lune ' + di(g) }, [
        el('span', { classe: 'ss-sottotitolo', testo: g.nome, 'aria-hidden': 'true' })
      ].concat(sue.map((c) => bottoneVoce('c:' + c.id, c.nome)))));
    });
    gruppo('Lune', lune);

    gruppo('Stazioni spaziali', perTipo('stazione').map((c) => bottoneVoce('c:' + c.id, c.nome)));
    const sonde = perTipo('sonda').map((c) => bottoneVoce('c:' + c.id, c.nome));
    if (sonde.length && DATI.film) sonde.unshift(el('button', { type: 'button', classe: 'ss-btn ss-c-verde ss-film-btn', 'data-ss': 'film', testo: '🎬 Guarda il viaggio delle Voyager' }));
    gruppo('Sonde Voyager', sonde);
    gruppo('Asteroidi', perTipo('asteroide').map((c) => bottoneVoce('c:' + c.id, c.nome)));
    gruppo('Comete', perTipo('cometa').map((c) => bottoneVoce('c:' + c.id, c.nome)));

    const lontani = perTipo('oggetto-kuiper').map((c) => bottoneVoce('c:' + c.id, c.nome));
    ['fascia-asteroidi', 'fascia-kuiper', 'nube-oort'].forEach((id) => {
      if (schede.has(id)) lontani.push(bottoneVoce('k:' + id, schede.get(id).titolo));
    });
    gruppo('Fasce e oggetti lontani', lontani);

    const stelle = [];
    if (schede.has('meteora-meteoroide-meteorite')) stelle.push(bottoneVoce('k:meteora-meteoroide-meteorite', schede.get('meteora-meteoroide-meteorite').titolo));
    sciami.forEach((s) => stelle.push(bottoneVoce('s:' + s.id, s.nome)));
    gruppo('Stelle cadenti', stelle);

    const buchi = [];
    if (schede.has('buco-nero')) buchi.push(bottoneVoce('k:buco-nero', schede.get('buco-nero').titolo));
    gruppo('Buchi neri', buchi);

    // Pianeti nella barra in basso e gruppi nel pannello Esplora.
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-voce]');
      if (!b) return;
      apri(b.dataset.voce, { daNav: true });
      if (b.closest('.ss-cassetto')) chiudiCassetto();
    });
  }

  function segnaVoce(chiave) {
    document.querySelectorAll('[data-voce]').forEach((b) => {
      b.setAttribute('aria-pressed', b.dataset.voce === chiave ? 'true' : 'false');
    });
  }

  /* ------------------------------------------------------- scheda */

  let motore = null;
  let corrente = null;

  // Audio e voce dei pulsanti «Ascolta»: js/sistema-solare/ascolto.js.
  const {
    aggiornaPulsantiAscolto, fermaAudio, parla, premiAscolta, testoParlato, bottoneAscolta,
  } = SA.ssAscolto({ SA, DATI, corpi, sciami, schede, el });

  // Schede di corpi, sciami e concetti, calcolatore «Tu su…»: js/sistema-solare/schede.js.
  const { schedaCorpo, mostraScheda, schedaSciame, schedaConcetto, getPesoTerra } = SA.ssSchede({
    $, UA_KM, G_TERRA, PALLONE_M, corpi, TERRA, SOLE, apri, mostraFatti: (c) => mostraFatti(c), confronta, fmt, fmtSig, fmtData, el, annuncia,
    distanzaKm, di, a, durataUmana, tempoLuce, temperaturaLeggibile, inclinazioneLeggibile, bottoneAscolta,
  });

  function aggiornaOggi() {
    const box = $('ssOggi');
    if (!box || !motore || !corrente || corrente.tipo !== 'c') return;
    const c = corpi.get(corrente.id);
    if (!c || c.id === 'terra' || c.tipo === 'buco-nero' || (c.tipo === 'sonda' && !motore.haTraiettoria(c.id))) { box.textContent = ''; return; }
    // Distanza dalla Terra calcolata dalle posizioni del modello (UA). Per le
    // lune si usa il loro pianeta: la differenza e' piccola rispetto al viaggio.
    let rif = c;
    while (rif && rif.genitore && rif.genitore !== 'sole' && corpi.get(rif.genitore)) rif = corpi.get(rif.genitore);
    const pc = rif.id === 'sole' ? [0, 0, 0] : motore.posizioneVeraUA(rif.id);
    const pt = motore.posizioneVeraUA('terra');
    if (!pc || !pt) return;
    const d = Math.hypot(pc[0] - pt[0], pc[1] - pt[1], pc[2] - pt[2]) * UA_KM;
    const minuti = d / LUCE_KMS / 60;
    const quando = fmtData.format(motore.dataDaJd(motore.jd));
    const luce = minuti < 1 ? fmt(minuti * 60) + ' secondi' : (minuti < 120 ? fmt(minuti) + ' minuti' : fmt(minuti / 60, 1) + ' ore');
    const titolo = '📡 Il ' + quando;
    const testo = (c.genitore !== 'sole' && c.id !== 'sole' ? c.nome + ' e ' + rif.nome + ' sono' : c.nome + ' è') + ' a circa ' + distanzaKm(d) + ' dalla Terra. La luce, la cosa più veloce che esista, impiega circa ' + luce + ' per fare questo viaggio.';
    // Gira ogni secondo: il riquadro si riscrive solo se il testo cambia.
    if (box.textContent === titolo + testo) return;
    box.replaceChildren(el('h3', { testo: titolo }), el('p', { testo }));
  }

  /* ------------------------------------------------------- apertura */

  function mostraCorpo(c) {
    mostraScheda(NOMI_TIPO[c.tipo] + (c.tipo === 'luna' ? ' ' + di(corpi.get(c.genitore)) : ''), c.nome, schedaCorpo(c));
    aggiornaOggi();
    mostraCartellino(c);
  }

  function apri(chiave, opz) {
    const o = opz || {};
    const [tipo, id] = chiave.split(':');
    if (motore && confrontoAttivo) chiudiConfronto(true);
    corrente = { tipo, id };
    segnaVoce(chiave);
    // Una scelta fatta dal bambino interrompe il viaggio guidato e la lettura
    // della scheda di prima.
    if (!o.viaggio) {
      fineViaggio();
      fineFilm();
      fermaAudio();
    }
    const asc = document.querySelector('[data-ss="ascolta-cartellino"]');
    if (asc) asc.dataset.ascolta = tipo + ':' + id;
    aggiornaPulsantiAscolto();
    if (motore) motore.evidenziaOrbita(null);
    const istantaneo = movimentoRidotto() || o.istantaneo;

    if (tipo === 'c') {
      const c = corpi.get(id);
      if (!c) return;
      if (motore && c.tipo === 'sonda' && !motore.haTraiettoria(id)) {
        caricaTraiettorie().then((ok) => { if (ok && corrente && corrente.id === id) motore.seleziona(id, istantaneo); });
      } else if (motore) {
        assicuraVisibile(c);
        motore.seleziona(id, istantaneo);
      }
      mostraCorpo(c);
      // Aperta prima dei testi (un tocco nei primi istanti): la si rifa'
      // quando arrivano, se e' ancora lei.
      if (!testiPronti) {
        caricaTesti().then((ok) => { if (ok && corrente && corrente.tipo === 'c' && corrente.id === id) mostraCorpo(c); });
      }
      registraVisita(id);
      // Il viaggio guidato e l'apertura da un link non valgono come risposta.
      if (!o.viaggio && !o.daHash) controllaMissione(c);
      annuncia('Stai guardando ' + c.nome + '.' + (immersivo() ? ' Premi Scopri per saperne di più.' : ''));
    } else if (tipo === 's') {
      const s = sciami.get(id);
      if (!s) return;
      if (motore) {
        motore.vistaSistema(istantaneo);
        if (corpi.has(s.progenitore_id)) {
          assicuraVisibile(corpi.get(s.progenitore_id));
          motore.evidenziaOrbita(s.progenitore_id);
        }
      }
      mostraScheda('Sciame di stelle cadenti', s.nome, schedaSciame(s));
      mostraCartellinoTesto(s.nome, ['🌠 Il massimo: ' + s.picco, s.zhr ? '✨ Fino a circa ' + fmt(s.zhr) + ' meteore all\'ora' : null, '☄️ Nascono da: ' + s.progenitore_nome], s.descrizione);
      annuncia(s.nome + '.' + (immersivo() ? ' Premi Scopri per saperne di più.' : ''));
    } else if (tipo === 'k') {
      const k = schede.get(id);
      if (!k) return;
      if (motore && (id === 'fascia-asteroidi' || id === 'fascia-kuiper')) {
        motore.setFiltri({ fasce: true });
        sincronizzaFiltri();
        motore.vistaSistema(istantaneo);
      }
      mostraScheda('Scheda', k.titolo, schedaConcetto(k));
      mostraCartellinoTesto(k.titolo, [], k.testo);
      annuncia(k.titolo + '.' + (immersivo() ? ' Premi Scopri per saperne di più.' : ''));
    }
    if (!o.daHash) {
      try { history.replaceState(null, '', '#' + id); } catch (_) { /* file:// o sandbox */ }
    }
  }

  // Se il bambino ha spento le lune e sceglie una luna, la riaccendiamo.
  function assicuraVisibile(c) {
    const f = motore.filtri;
    const mappa = { luna: 'lune', 'pianeta-nano': 'nani', asteroide: 'asteroidi', 'oggetto-kuiper': 'asteroidi', cometa: 'comete' };
    const chiave = mappa[c.tipo];
    if (chiave && !f[chiave]) {
      motore.setFiltri({ [chiave]: true });
      sincronizzaFiltri();
    }
    if (c.tipo === 'luna' && corpi.get(c.genitore)) assicuraVisibile(corpi.get(c.genitore));
  }

  function viaggia(passo) {
    const attuale = corrente && corrente.tipo === 'c' ? ORDINE_VIAGGIO.indexOf(corrente.id) : -1;
    let k = attuale + passo;
    if (attuale < 0) k = passo > 0 ? 0 : ORDINE_VIAGGIO.length - 1;
    k = (k + ORDINE_VIAGGIO.length) % ORDINE_VIAGGIO.length;
    apri('c:' + ORDINE_VIAGGIO[k]);
  }

  // Cartellino sulla scena e curiosita': js/sistema-solare/cartellino.js.
  const {
    curiosita, mostraCartellino, mostraCartellinoTesto, mostraFatti, mostraCuriosita, riduciCartellino, programmaCuriosita,
  } = SA.ssCartellino({
    G_TERRA, corpi, TERRA, impostaMini, getMotore: () => motore, $, fmt, fmtSig, fmtData, el, NOMI_TIPO, di, a, durataUmana,
    getPesoTerra,
  });

  /* ------------------------------------------------------- viaggio */

  // Il viaggio guidato e' un autopilota: vola da solo dal Sole alla fascia di
  // Kuiper, si ferma su ogni tappa il tempo di leggere (o di ascoltare, con la
  // voce) e intanto gira piano attorno al corpo. «Avanti» salta alla tappa
  // dopo. Con il movimento ridotto la camera non gira e non si avanza da soli.
  const TAPPE = ['c:sole', 'c:mercurio', 'c:venere', 'c:terra', 'c:iss', 'c:luna', 'c:marte', 'k:fascia-asteroidi', 'c:cerere',
    'c:giove', 'c:io', 'c:saturno', 'c:titano', 'c:urano', 'c:nettuno', 'c:plutone', 'k:fascia-kuiper']
    .filter((k) => {
      const [t, id] = k.split(':');
      return t === 'c' ? corpi.has(id) : schede.has(id);
    });
  const TAPPA_MS = 10000;
  const viaggio = { attivo: false, i: 0, pausa: false, timer: 0 };

  function impostaPulsanteViaggio(attivo) {
    const b = document.querySelector('[data-ss="viaggio"]');
    b.dataset.attivo = attivo ? 'true' : 'false';
    b.replaceChildren(document.createTextNode(attivo ? '✋ ' : '🚀 '), el('span', { classe: 'ss-lungo', testo: attivo ? 'Ferma il viaggio' : 'Parti per il viaggio' }),
      el('span', { classe: 'ss-corto', 'aria-hidden': 'true', testo: 'Viaggio' }));
  }

  function nomeTappa(k) {
    const [t, id] = k.split(':');
    return t === 'c' ? corpi.get(id).nome : schede.get(id).titolo;
  }

  function avviaViaggio() {
    if (!motore) return;
    if (confrontoAttivo) chiudiConfronto(true);
    chiudiCassetto();
    viaggio.attivo = true;
    document.body.classList.add('ss-in-viaggio');
    viaggio.i = 0;
    viaggio.pausa = false;
    $('ssViaggioBarra').hidden = false;
    impostaPulsanteViaggio(true);
    tappa();
    annuncia('Si parte! ' + TAPPE.length + ' tappe. Vado avanti da solo; premi Vai avanti per saltare una tappa.');
  }

  function tappa() {
    const k = TAPPE[viaggio.i];
    apri(k, { viaggio: true });
    $('ssViaggioTappa').textContent = (viaggio.i + 1) + ' di ' + TAPPE.length + ': ' + nomeTappa(k);
    motore.giroLento(!movimentoRidotto());
    programmaTappa();
  }

  function barraProgresso(ms) {
    const b = $('ssViaggioProgresso');
    b.classList.remove('ss-in-corso');
    if (!ms) return;
    void b.offsetWidth; // fa ripartire l'animazione
    b.style.setProperty('--ss-durata', ms + 'ms');
    b.classList.add('ss-in-corso');
  }

  function programmaTappa() {
    window.clearTimeout(viaggio.timer);
    if (!viaggio.attivo || viaggio.pausa) { barraProgresso(0); return; }
    const k = TAPPE[viaggio.i];
    const automatico = !movimentoRidotto();
    if ($('ssViaggioVoce').checked) {
      // Con la voce la tappa finisce quando finisce la lettura, ma non prima
      // di 6 secondi: c'e' anche da guardare.
      const inizio = Date.now();
      barraProgresso(0);
      const [t, id] = k.split(':');
      parla(id, testoParlato(t, id), () => {
        if (!automatico || !viaggio.attivo || viaggio.pausa || TAPPE[viaggio.i] !== k) return;
        const resto = Math.max(1500, 6000 - (Date.now() - inizio));
        barraProgresso(resto);
        viaggio.timer = window.setTimeout(prossimaTappa, resto);
      }, t);
    } else if (automatico) {
      barraProgresso(TAPPA_MS);
      viaggio.timer = window.setTimeout(prossimaTappa, TAPPA_MS);
    }
  }

  function prossimaTappa() {
    if (!viaggio.attivo) return;
    if (viaggio.i >= TAPPE.length - 1) {
      fineViaggio();
      // Finiti i pianeti, si va oltre: il viaggio delle Voyager.
      if (FILM && FILM.capitoli && FILM.capitoli.length) {
        mostraToast('🚀 E ora seguiamo le sonde Voyager, oltre i pianeti!');
        avviaFilm();
        return;
      }
      annuncia('Viaggio finito: ' + TAPPE.length + ' tappe!');
      $('ssMissioneEsito').textContent = '🏁 Viaggio finito: ' + TAPPE.length + ' tappe, dal Sole alla fascia di Kuiper!';
      return;
    }
    viaggio.i += 1;
    tappa();
  }

  function pausaViaggio() {
    viaggio.pausa = !viaggio.pausa;
    const b = document.querySelector('[data-ss="viaggio-pausa"]');
    b.dataset.attivo = viaggio.pausa ? 'true' : 'false';
    b.textContent = viaggio.pausa ? '▶ Continua' : '⏸ Aspetta';
    motore.giroLento(!viaggio.pausa && !movimentoRidotto());
    if (viaggio.pausa) {
      window.clearTimeout(viaggio.timer);
      fermaAudio();
    }
    programmaTappa();
  }

  function fineViaggio() {
    if (!viaggio.attivo) return;
    viaggio.attivo = false;
    document.body.classList.remove('ss-in-viaggio');
    window.clearTimeout(viaggio.timer);
    fermaAudio();
    barraProgresso(0);
    if (motore) motore.giroLento(false);
    $('ssViaggioBarra').hidden = true;
    impostaPulsanteViaggio(false);
  }

  /* ------------------------------------------------------- film Voyager */

  // Il viaggio delle Voyager: un film a capitoli di circa due minuti e mezzo,
  // dal lancio del 1977 al 2050. Il tempo e' quello vero (le date dei pianeti e
  // delle sonde coincidono con quelle dei sorvoli): fra un capitolo e l'altro la
  // data corre, e la camera segue la sonda; in ogni capitolo si ferma e mostra
  // il testo, una foto vera quando c'e', e volendo lo legge.
  const FILM = DATI.film;
  const FILM_FINE = 2469807.0; // 31 dicembre 2049: gli elementi dei pianeti valgono fino al 2050
  // Per ogni capitolo: secondi di viaggio per arrivarci, secondi di sosta,
  // sonda da seguire durante il viaggio. Totale circa 150 secondi.
  const REGIA = {
    lancio: { viaggio: 0, sosta: 10, segui: 'voyager-1' },
    giove: { viaggio: 7, sosta: 11, segui: 'voyager-1' },
    saturno: { viaggio: 5, sosta: 11, segui: 'voyager-1' },
    urano: { viaggio: 7, sosta: 11, segui: 'voyager-2' },
    nettuno: { viaggio: 6, sosta: 11, segui: 'voyager-2' },
    // La foto fu scattata da Voyager 1 voltata verso il Sole: la camera guarda
    // da dietro la sonda.
    'pale-blue-dot': { viaggio: 3, sosta: 12, segui: 'voyager-1', foto: 'pale-blue-dot', guarda: 'voyager-1', distanza: 6 },
    'bolla-del-sole': { viaggio: 8, sosta: 11, segui: 'voyager-1', eliopausa: true },
    oggi: { viaggio: 7, sosta: 11, segui: 'voyager-1', eliopausa: true },
    futuro: { viaggio: 8, sosta: 12, segui: 'voyager-1', eliopausa: true, foto: 'futuro' }
  };
  const film = { attivo: false, i: 0, pausa: false, timer: 0, raf: 0, inViaggio: null };
  // Descrizioni, curiosita', fonti, missioni dei corpi arrivano a parte (vedi
  // scripts/build_sistema_solare.py): servono alle schede, non alla scena, e
  // il benvenuto non li aspetta. Una richiesta sola, che parte appena finiti
  // gli script. Ogni campo testuale e' facoltativo: se il file non arriva le
  // schede escono piu' corte, e si riprova alla prossima scheda aperta.
  let testiCaricati = null;
  let testiPronti = false;
  function caricaTesti() {
    if (!testiCaricati) {
      testiCaricati = fetch('/js/sistema-solare-testi.json' + QUERY_VERSIONE)
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status))))
        .then((t) => {
          Object.keys(t.corpi || {}).forEach((id) => {
            const c = corpi.get(id);
            if (c && c.scheda) Object.assign(c.scheda, t.corpi[id]);
          });
          testiPronti = true;
          return true;
        })
        .catch(() => { testiCaricati = null; return false; });
    }
    return testiCaricati;
  }

  let traiettorieCaricate = null;

  function caricaTraiettorie() {
    if (traiettorieCaricate) return traiettorieCaricate;
    const file = (DATI.corpi.find((c) => c.tipo === 'sonda') || {}).traiettoria;
    traiettorieCaricate = !file || !motore ? Promise.resolve(false) : fetch('/assets/sistema-solare/' + file)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status))))
      .then((t) => { motore.aggiungiTraiettorie(t); return true; })
      .catch(() => { traiettorieCaricate = null; return false; });
    return traiettorieCaricate;
  }

  const jdDi = (data) => motore.jdDaData(new Date(data + 'T12:00:00Z'));
  const fmtMeseAnno = new Intl.DateTimeFormat('it-IT', { month: 'long', year: 'numeric', timeZone: 'UTC' });

  function avviaFilm() {
    if (!motore || !FILM || !FILM.capitoli || !FILM.capitoli.length) return;
    fineViaggio();
    fermaAudio();
    chiudiCassetto();
    if (confrontoAttivo) chiudiConfronto(true);
    caricaTraiettorie().then((ok) => {
      if (!ok) { mostraToast('Non riesco a caricare il viaggio delle Voyager: riprova fra poco.'); return; }
      film.attivo = true;
      film.pausa = false;
      film.i = 0;
      document.body.classList.add('ss-in-film');
      motore.setEstetico(false);
      motore.setVelocita(0);
      motore.setFiltri({ sonde: true });
      // I pianeti girano piano dal giorno di partenza; la data del film muove
      // solo le sonde (vedi tempiDisegno in js/sistema-solare-motore.js).
      motore.setFilm(jdDi(FILM.capitoli[0].data) - 1);
      $('ssFilmFine').hidden = true;
      $('ssViaggioBarra').hidden = false;
      const b = document.querySelector('[data-ss="viaggio-pausa"]');
      b.textContent = '⏸ Aspetta';
      b.dataset.attivo = 'false';
      // Si parte dalla Terra il giorno prima del primo lancio.
      motore.setJd(jdDi(FILM.capitoli[0].data) - 1);
      annuncia('Il viaggio delle Voyager: ' + FILM.capitoli.length + ' capitoli. Vado avanti da solo.');
      capitoloFilm();
    });
  }

  function capitoloFilm() {
    const ch = FILM.capitoli[film.i];
    const r = REGIA[ch.id] || { viaggio: 5, sosta: 11, segui: 'voyager-1' };
    const da = motore.jd;
    const a = ch.id === 'futuro' ? Math.min(FILM_FINE, motore.intervallo('voyager-1')[1]) : jdDi(ch.data);
    $('ssViaggioTappa').textContent = '🎬 ' + (film.i + 1) + ' di ' + FILM.capitoli.length + ': ' + ch.titolo;
    $('ssFilm').hidden = false;
    $('ssFilmTitolo').textContent = ch.titolo;
    $('ssFilmTesto').textContent = '';
    $('ssFilmFoto').hidden = true;
    $('ssFilmSonda').textContent = ch.sonda === 'entrambe' ? 'Voyager 1 e Voyager 2' : (corpi.get(ch.sonda) || {}).nome || '';
    // Il confine della bolla alla distanza in cui l'ha attraversato Voyager 1.
    const ev = (FILM.eventi || []).find((x) => x.sonda === 'Voyager 1' && x.evento === 'eliopausa');
    motore.setEliopausa(r.eliopausa && ev ? ev.distanza_dal_sole_ua : null);
    // In viaggio: la camera segue la sonda, da lontano quando la sonda e' lontana.
    const durata = movimentoRidotto() ? 0 : r.viaggio * 1000;
    if (durata > 0 && a > da) {
      motore.seleziona(r.segui, false, distanzaSeguito(a));
      const inizio = performance.now();
      film.inViaggio = { da, a, inizio, durata, pausaDa: 0, passo: null };
      // In pausa il ciclo si ferma: pausaFilm sposta l'inizio del tempo
      // passato in pausa e lo riavvia. Prima l'inizio avanzava di 16 ms a
      // fotogramma: a 30 Hz il film non si fermava, a 120 Hz saltava al 2050.
      const passo = (t) => {
        if (!film.attivo || !film.inViaggio || film.pausa) return;
        const x = Math.max(0, Math.min(1, (t - film.inViaggio.inizio) / durata));
        const e = x * x * (3 - 2 * x);
        motore.setJd(da + (a - da) * e);
        aggiornaDataFilm(ch);
        if (x < 1) film.raf = requestAnimationFrame(passo);
        else { film.inViaggio = null; sostaFilm(ch, r); }
      };
      film.inViaggio.passo = passo;
      film.raf = requestAnimationFrame(passo);
    } else {
      motore.setJd(a);
      aggiornaDataFilm(ch);
      sostaFilm(ch, r);
    }
  }

  // Da quanto lontano seguire la sonda: piu' e' lontana dal Sole, piu' si
  // allarga l'inquadratura, cosi' si vedono la scia e i pianeti.
  function distanzaSeguito(jdArrivo) {
    const anni = (jdArrivo - jdDi('1977-09-05')) / 365.25;
    return anni < 4 ? 14 : (anni < 13 ? 40 : 120);
  }

  function aggiornaDataFilm(ch) {
    $('ssFilmData').textContent = ch.id === 'futuro' && motore.jd > jdDi('2027-01-01')
      ? '🔭 Il futuro: ' + fmtMeseAnno.format(motore.dataDaJd(motore.jd))
      : '📅 ' + fmtData.format(motore.dataDaJd(motore.jd));
  }

  function sostaFilm(ch, r) {
    $('ssFilmTesto').textContent = ch.testo;
    const f = FILM.foto && FILM.foto[r.foto || ch.id];
    if (f) {
      // Larghezza e altezza prima della foto: il pannello tiene lo spazio
      // giusto invece di saltare quando la foto arriva.
      $('ssFilmImg').width = f.w;
      $('ssFilmImg').height = f.h;
      $('ssFilmImg').src = '/assets/sistema-solare/' + f.file;
      $('ssFilmImg').alt = f.titolo;
      $('ssFilmDidascalia').textContent = f.titolo + '. ' + f.credito + '.';
      $('ssFilmFoto').hidden = false;
    }
    // Dove guardare durante la sosta.
    if (r.guarda) motore.seleziona(r.guarda, movimentoRidotto(), r.distanza);
    else if (ch.corpo && corpi.has(ch.corpo) && ch.corpo !== 'sole') motore.seleziona(ch.corpo, movimentoRidotto());
    else if (r.eliopausa) motore.vistaSistema(movimentoRidotto(), 330);
    annuncia(ch.titolo + '. ' + ch.testo);
    programmaSostaFilm(ch, r);
  }

  function programmaSostaFilm(ch, r) {
    window.clearTimeout(film.timer);
    if (!film.attivo || film.pausa) return;
    const avanti = () => { if (film.attivo && !film.pausa) prossimoCapitolo(); };
    if ($('ssViaggioVoce').checked) {
      const inizio = Date.now();
      parla('film-' + ch.id, ch.titolo + '. ' + ch.testo, () => {
        if (!film.attivo || film.pausa || movimentoRidotto()) return;
        film.timer = window.setTimeout(avanti, Math.max(1500, 6000 - (Date.now() - inizio)));
      }, 'f');
      barraProgresso(0);
    } else if (!movimentoRidotto()) {
      barraProgresso(r.sosta * 1000);
      film.timer = window.setTimeout(avanti, r.sosta * 1000);
    }
  }

  function prossimoCapitolo() {
    window.clearTimeout(film.timer);
    cancelAnimationFrame(film.raf);
    fermaAudio();
    if (film.inViaggio) {
      // «Vai avanti» durante il viaggio: si arriva subito al capitolo.
      const ch = FILM.capitoli[film.i];
      motore.setJd(film.inViaggio.a);
      film.inViaggio = null;
      aggiornaDataFilm(ch);
      sostaFilm(ch, REGIA[ch.id] || { sosta: 11 });
      return;
    }
    if (film.i >= FILM.capitoli.length - 1) { finaleFilm(); return; }
    film.i += 1;
    capitoloFilm();
  }

  function pausaFilm() {
    film.pausa = !film.pausa;
    const b = document.querySelector('[data-ss="viaggio-pausa"]');
    b.dataset.attivo = film.pausa ? 'true' : 'false';
    b.textContent = film.pausa ? '▶ Continua' : '⏸ Aspetta';
    if (film.pausa) {
      window.clearTimeout(film.timer);
      fermaAudio();
      barraProgresso(0);
      if (film.inViaggio) {
        film.inViaggio.pausaDa = performance.now();
        cancelAnimationFrame(film.raf);
      }
    } else if (!film.inViaggio) {
      const ch = FILM.capitoli[film.i];
      programmaSostaFilm(ch, REGIA[ch.id] || { sosta: 11 });
    } else if (film.inViaggio.passo) {
      const v = film.inViaggio;
      if (v.pausaDa) { v.inizio += performance.now() - v.pausaDa; v.pausaDa = 0; }
      cancelAnimationFrame(film.raf);
      film.raf = requestAnimationFrame(v.passo);
    }
  }

  function finaleFilm() {
    window.clearTimeout(film.timer);
    barraProgresso(0);
    $('ssFilmFine').hidden = false;
    // La scheda ha i suoi pulsanti per finire: la barra non serve piu'. Chi la
    // usava da tastiera non perde il punto: passa al primo pulsante della scheda.
    const daBarra = $('ssViaggioBarra').contains(document.activeElement);
    $('ssViaggioBarra').hidden = true;
    if (daBarra) document.querySelector('[data-ss="film-ancora"]').focus();
    mostraToast('🏁 Hai seguito le Voyager fino al 2050!');
  }

  // Esce dal film: torna al giorno di oggi e al movimento rallentato.
  function fineFilm() {
    if (!film.attivo) return;
    film.attivo = false;
    film.inViaggio = null;
    window.clearTimeout(film.timer);
    cancelAnimationFrame(film.raf);
    fermaAudio();
    barraProgresso(0);
    document.body.classList.remove('ss-in-film');
    $('ssFilm').hidden = true;
    $('ssViaggioBarra').hidden = true;
    motore.setEliopausa(null);
    motore.setFilm(null);
    motore.setJd(motore.jdDaData(new Date()));
    impostaModo('estetico');
    ultimaData = '';
  }

  const perTipo = (t) => DATI.corpi.filter((c) => c.tipo === t && !c.solo_confronto);
  // Missioni e passaporto: js/sistema-solare/missioni.js.
  const {
    missioni, prossimaMissione, telefonoVerticale, apriMissione, alternaMissione, controllaMissione, registraVisita,
    aggiornaPassaporto, azzeraPassaporto,
  } = SA.ssMissioni({
    SA, DATI, G_TERRA, corpi, mini, apri, perTipo, mostraToast, chiudiCassetto, $, fmt, el, annuncia,
    KEY_PASSAPORTO, KEY_MISSIONI, KEY_MISSIONE_CHIUSA, storageSet, leggiElenco, durataUmana, getPesoTerra,
  });
  // Un avviso breve in alto: timbri e missioni compiute.
  let toastTimer = 0;
  let avviato = false; // all'apertura della pagina niente avvisi
  function mostraToast(testo, durata) {
    const t = $('ssToast');
    if (!t || !avviato) return;
    t.textContent = testo;
    t.hidden = false;
    annuncia(testo);
    t.classList.remove('ss-toast-via');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => { t.hidden = true; }, durata || 3200);
  }

  /* ------------------------------------------------------- confronto */

  const CONFRONTI = [
    { id: 'pianeti', testo: 'I pianeti', ids: ['mercurio', 'venere', 'terra', 'marte', 'giove', 'saturno', 'urano', 'nettuno'] },
    { id: 'sole', testo: 'Il Sole e i pianeti', ids: ['sole', 'giove', 'saturno', 'urano', 'nettuno', 'terra', 'venere', 'marte', 'mercurio'] },
    { id: 'lune', testo: 'Le lune più grandi', ids: ['ganimede', 'titano', 'callisto', 'io', 'luna', 'europa', 'tritone', 'mercurio'] },
    { id: 'nani', testo: 'I pianeti nani', ids: ['plutone', 'eris', 'haumea', 'makemake', 'cerere', 'luna'] },
    { id: 'piccoli', testo: 'Asteroidi e comete', ids: ['vesta', 'pallade', 'igea', 'eros', 'halley', '67p', 'ryugu', 'bennu', 'itokawa'] },
    { id: 'buco-nero', testo: 'Il Sole e un buco nero', ids: ['sole', 'sgr-a'] }
  ];

  let confrontoAttivo = null;

  function costruisciConfronti() {
    const box = $('ssConfronti');
    CONFRONTI.forEach((p) => {
      p.ids = p.ids.filter((id) => corpi.has(id));
      if (p.ids.length < 2) return;
      box.append(el('button', { type: 'button', classe: 'ss-btn ss-chip', 'data-confronto': p.id, 'aria-pressed': 'false', testo: p.testo }));
    });
    box.append(el('button', { type: 'button', classe: 'ss-btn', 'data-ss': 'fine-confronto', hidden: true, testo: '✕ Torna al Sistema Solare' }));
    box.addEventListener('click', (e) => {
      const b = e.target.closest('[data-confronto]');
      if (b) confronta(b.dataset.confronto);
    });
  }

  function confronta(idPreset) {
    const p = CONFRONTI.find((x) => x.id === idPreset);
    if (!p || !motore) return;
    confrontoAttivo = p;
    motore.confronta(p.ids);
    document.querySelectorAll('[data-confronto]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.confronto === idPreset ? 'true' : 'false'));
    document.querySelector('[data-ss="fine-confronto"]').hidden = false;
    $('ssAvvisoScala').textContent = 'Grandezze in scala vera fra loro. Le distanze qui non contano: sono messi in fila.';
    const nomi = p.ids.map((id) => corpi.get(id).nome);
    const rif = corpi.get(p.ids[0]);
    const righe = p.ids.map((id) => {
      const c = corpi.get(id);
      const d = c.scheda.raggio_medio_km * 2;
      // Il raggio del buco nero viene da una massa "circa 4 milioni di Soli":
      // due cifre bastano e non promettono una precisione che non c'e'.
      const diametro = c.tipo === 'buco-nero' ? 'circa ' + fmtSig(d / 1e6, 2) + ' milioni di km' : (d < 10 ? fmt(d, 2) : fmt(d)) + ' km';
      const confronto = id === rif.id ? '' : ' (' + (rif.scheda.raggio_medio_km > c.scheda.raggio_medio_km
        ? 'circa ' + fmtSig(rif.scheda.raggio_medio_km / c.scheda.raggio_medio_km, 3) + ' volte più piccolo ' + di(rif)
        : 'circa ' + fmtSig(c.scheda.raggio_medio_km / rif.scheda.raggio_medio_km, 2) + ' volte più grande ' + di(rif)) + ')';
      return el('li', { testo: c.nome + ': ' + diametro + confronto });
    });
    mostraScheda('Confronto delle grandezze', p.testo, [
      el('p', { classe: 'ss-descrizione', testo: 'In fila da sinistra: ' + nomi.join(', ') + '. Qui le grandezze sono vere, una rispetto all\'altra. Gira e avvicina la scena per guardarli meglio.' }),
      el('h3', { testo: 'Diametri' }),
      el('ul', { classe: 'ss-curiosita' }, righe),
      p.id === 'buco-nero' ? el('p', { classe: 'ss-nota', testo: 'Il buco nero è disegnato come una sfera nera grande quanto il suo orizzonte degli eventi, il confine da cui nemmeno la luce può uscire. L\'alone arancione è un disegno: rappresenta il gas caldo che gli gira attorno, che non ha questa forma precisa.' }) : null,
      p.ids.some((id) => corpi.get(id).scheda.raggio_medio_km < 2) ? el('p', { classe: 'ss-nota', testo: 'I più piccoli sono così piccoli che vanno cercati avvicinandosi molto con il pulsante ＋.' }) : null
    ]);
    corrente = null;
    segnaVoce(null);
    annuncia('Confronto delle grandezze vere: ' + nomi.join(', ') + '.');
  }

  function chiudiConfronto(silenzioso) {
    confrontoAttivo = null;
    motore.confronta(null);
    document.querySelectorAll('[data-confronto]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
    document.querySelector('[data-ss="fine-confronto"]').hidden = true;
    $('ssAvvisoScala').textContent = 'Distanze accorciate e corpi ingranditi: non è in scala';
    if (!silenzioso) {
      apri('c:sole');
      motore.vistaSistema(movimentoRidotto());
    }
  }

  /* ------------------------------------------------------- etichette */

  const etichette = new Map();
  const posaEtichetta = new WeakMap();   // ultimo transform scritto
  let nomiAccesi = true;

  function costruisciEtichette() {
    const box = $('ssEtichette');
    DATI.corpi.forEach((c) => {
      const e = el('button', { type: 'button', classe: 'ss-etichetta ss-et-' + c.tipo, tabindex: '-1', testo: c.nome });
      e.addEventListener('click', () => apri('c:' + c.id));
      e.hidden = true;
      box.append(e);
      etichette.set(c.id, e);
    });
  }

  function priorita(c) {
    if (c.tipo === 'stella') return 0;
    if (c.tipo === 'pianeta') return 1;
    if (c.tipo === 'pianeta-nano') return 2;
    return 3;
  }

  const ordineEtichette = DATI.corpi.slice().sort((a, b) => priorita(a) - priorita(b));

  function aggiornaEtichette() {
    const posate = [];
    const bersaglio = motore.bersaglio;
    const bersaglioDati = corpi.get(bersaglio);
    ordineEtichette.forEach((c) => {
      const e = etichette.get(c.id);
      let mostra = nomiAccesi;
      let s = null;
      if (mostra) s = motore.schermo(c.id);
      if (!s || s.x < 0 || s.y < 0 || s.x > motore.larghezza || s.y > motore.altezza) mostra = false;
      // Nel primo piano della ISS conta solo lei.
      if (mostra && bersaglioDati && bersaglioDati.tipo === 'stazione' && c.id !== bersaglio) mostra = false;
      if (mostra && !confrontoAttivo) {
        // Lune, asteroidi e comete: solo quando ci si e' vicini, per non
        // coprire la scena di nomi.
        const famiglia = c.id === bersaglio || c.genitore === bersaglio || (bersaglioDati && c.id === bersaglioDati.genitore)
          || (bersaglioDati && c.genitore && c.genitore === bersaglioDati.genitore);
        if ((c.tipo === 'luna' || c.tipo === 'stazione') && !famiglia) mostra = false;
        if ((c.tipo === 'asteroide' || c.tipo === 'cometa' || c.tipo === 'oggetto-kuiper') && c.id !== bersaglio && s.r < 4) mostra = false;
      }
      if (mostra) {
        // Rettangolo stimato dell'etichetta: circa 7 px per lettera, 18 di altezza.
        // Il modello di Voyager e' lungo quanto il braccio del magnetometro ma
        // basso: sotto la sonda il nome va molto piu' vicino del raggio.
        const y = s.y + Math.max(c.tipo === 'sonda' ? s.r * 0.4 : s.r, 3) + 4;
        const mezza = c.nome.length * 3.6 + 8;
        if (posate.some((p) => Math.abs(p.x - s.x) < p.mezza + mezza && Math.abs(p.y - y) < 18)) mostra = false;
        else posate.push({ x: s.x, y, mezza });
        if (mostra) {
          // Si riscrive solo se l'etichetta si e' spostata: aggiornaEtichette
          // gira dopo ogni disegno, e ogni scrittura costa un ricalcolo di stile.
          const t = 'translate(' + Math.round(s.x) + 'px,' + Math.round(y) + 'px) translateX(-50%)';
          if (posaEtichetta.get(e) !== t) {
            posaEtichetta.set(e, t);
            e.style.transform = t;
          }
        }
      }
      if (e.hidden !== !mostra) e.hidden = !mostra;
    });
  }

  /* ------------------------------------------------------- tempo */

  let ultimaData = '';
  // Velocita' automatica: 1 mese al secondo quando si guarda tutto il sistema
  // (si vedono i pianeti girare attorno al Sole), 1 ora al secondo vicino a un
  // corpo (si vede girare su se stesso: la Terra fa un giro in 24 secondi).
  // Sono velocita' vere tutte e due: cambia solo quale si sceglie.
  const VEL_SISTEMA = 30.436875;
  const VEL_VICINO = 1 / 24;
  let velocitaScelta = 'auto';
  let velocitaAttuale = null;
  let inPausa = false;

  function nomeVelocita(v) {
    if (Math.abs(v - VEL_SISTEMA) < 1e-4) return '1 mese al secondo';
    if (Math.abs(v - VEL_VICINO) < 1e-4) return '1 ora al secondo';
    if (Math.abs(v - 1) < 1e-4) return '1 giorno al secondo';
    if (Math.abs(v - 365.25) < 1e-4) return '1 anno al secondo';
    return '';
  }

  function velocitaVoluta() {
    if (velocitaScelta !== 'auto') return velocitaScelta;
    return !motore || motore.bersaglio === 'sole' || motore.distanzaCamera() > 40 ? VEL_SISTEMA : VEL_VICINO;
  }

  // Chiamata a ogni disegno: in automatico la velocita' segue la camera.
  function applicaVelocita() {
    if (!motore) return;
    // Durante il film la data la decide il film; i pianeti girano piano.
    if (film.attivo) {
      motore.setVelocita(0);
      motore.setFattoreEstetico(inPausa ? 0 : 1);
      return;
    }
    if (motore.estetico) {
      motore.setVelocita(0);
      motore.setFattoreEstetico(inPausa ? 0 : 1);
      velocitaAttuale = null;
      scriviNota(inPausa ? 'Il movimento è fermo.' : '');
      return;
    }
    motore.setFattoreEstetico(0);
    const v = inPausa ? 0 : velocitaVoluta();
    if (v === velocitaAttuale) return;
    velocitaAttuale = v;
    motore.setVelocita(v);
    scriviNota(inPausa ? 'Il tempo è fermo.'
      : (velocitaScelta === 'auto' ? 'Adesso: ' + nomeVelocita(v) + '. Più veloce quando guardi tutto il sistema, più lenta vicino a un pianeta.' : ''));
  }

  // applicaVelocita gira dopo ogni disegno: lo stesso testo riscritto
  // rimpiazzerebbe il nodo e invaliderebbe lo stile a ogni fotogramma.
  function scriviNota(testo) {
    const nota = $('ssVelocitaNota');
    if (nota.textContent !== testo) nota.textContent = testo;
  }

  function aggiornaData() {
    if (!motore) return;
    const d = motore.dataDaJd(motore.jd);
    const testo = fmtData.format(d) + (motore.estetico ? ' · movimento rallentato' : '');
    if (testo !== ultimaData) {
      ultimaData = testo;
      $('ssData').textContent = testo;
    }
  }

  function impostaVelocita(v) {
    velocitaScelta = v;
    document.querySelectorAll('#ssVelocita [data-vel]').forEach((b) => {
      const sua = b.dataset.vel === 'auto' ? 'auto' : Number(b.dataset.vel);
      b.setAttribute('aria-pressed', (sua === 'auto' ? v === 'auto' : v !== 'auto' && Math.abs(sua - v) < 1e-4) ? 'true' : 'false');
    });
    if (inPausa) impostaPausa(false);
    velocitaAttuale = null;
    applicaVelocita();
  }

  // Rallentato per guardare (di partenza) o tempo vero, con le sue velocita'.
  function impostaModo(modo) {
    const estetico = modo === 'estetico';
    motore.setEstetico(estetico);
    document.querySelectorAll('[data-modo]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.modo === modo ? 'true' : 'false'));
    $('ssVelocita').hidden = estetico;
    $('ssModoNota').textContent = estetico
      ? 'I pianeti partono dalla posizione vera di oggi, poi si muovono più piano o più in fretta del vero, per guardarli meglio: chi è più veloce resta più veloce.'
      : 'Tempo vero: ogni corpo si muove alla sua velocità vera, accelerata quanto scegli. Le date sono quelle vere.';
    ultimaData = '';
    velocitaAttuale = null;
    if (!estetico) impostaVelocita(velocitaScelta);
    applicaVelocita();
    aggiornaData();
    annuncia(estetico ? 'Movimento rallentato per guardare.' : 'Tempo vero.');
  }

  function impostaPausa(p) {
    inPausa = p;
    const b = document.querySelector('[data-ss="pausa"]');
    // Etichetta che cambia: niente aria-pressed (vedi aggiornaPulsantiAscolto).
    b.dataset.attivo = p ? 'true' : 'false';
    b.setAttribute('aria-label', p ? 'Muovi i pianeti' : 'Ferma il movimento dei pianeti');
    velocitaAttuale = null;
    applicaVelocita();
  }

  /* ------------------------------------------------------- vista */

  const immersivo = () => document.body.classList.contains('ss-immersivo');

  function impostaImmersivo(si) {
    document.body.classList.toggle('ss-immersivo', si);
    if (!si && document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
    if (si) chiudiCassetto(); else document.querySelectorAll('.ss-pannello').forEach((x) => x.classList.add('ss-attivo'));
    misuraBasso();
    if (motore) motore.ridisegna();
    annuncia(si ? 'Vista a tutto schermo.' : 'Vista normale: le schede sono accanto alla scena.');
  }

  function apriCassetto(nome) {
    if (!immersivo()) {
      const sez = document.querySelector('[data-pannello-corpo="' + nome + '"]');
      if (sez) sez.scrollIntoView({ behavior: movimentoRidotto() ? 'auto' : 'smooth', block: 'start' });
      return;
    }
    const c = $('ssCassetto');
    c.classList.add('ss-aperto');
    document.querySelectorAll('.ss-pannello').forEach((x) => x.classList.toggle('ss-attivo', x.dataset.pannelloCorpo === nome));
    document.querySelectorAll('[data-pannello]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.pannello === nome ? 'true' : 'false'));
    const sez = document.querySelector('[data-pannello-corpo="' + nome + '"]');
    c.scrollTop = 0;
    const primo = sez && sez.querySelector('h2');
    if (primo) { primo.setAttribute('tabindex', '-1'); primo.focus({ preventScroll: true }); }
  }

  function chiudiCassetto() {
    const c = $('ssCassetto');
    if (!c.classList.contains('ss-aperto')) return;
    c.classList.remove('ss-aperto');
    const ritorno = document.querySelector('[data-ss="scopri"]');
    if (ritorno && !$('ssCartellino').hidden) ritorno.focus({ preventScroll: true });
  }

  // Quanto e' alta la barra in basso: cartellino e avvisi si mettono sopra.
  // E dove finisce la riga in alto: la missione cambia altezza con il testo e
  // con la larghezza, il cartellino non deve salirle sopra. Durante il viaggio
  // la barra del viaggio prende il posto della missione e puo' scendere piu' giu'.
  function misuraBasso() {
    const h = document.querySelector('.ss-hud-basso').offsetHeight;
    const alto = document.querySelector('.ss-hud-alto');
    const barra = $('ssViaggioBarra');
    const fondo = Math.max(alto.offsetTop + alto.offsetHeight, barra.hidden ? 0 : barra.offsetTop + barra.offsetHeight);
    const destra = document.querySelector('.ss-hud-destra').offsetWidth;
    const scena = $('ssScena');
    // Si scrive solo cio' che cambia: un valore uguale riscritto invalida il
    // layout, e le letture qui sotto lo ricalcolerebbero ogni volta.
    const imposta = (nome, valore) => {
      if (scena.style.getPropertyValue(nome) !== valore) scena.style.setProperty(nome, valore);
    };
    imposta('--ss-basso', h + 'px');
    imposta('--ss-alto', fondo + 'px');
    imposta('--ss-destra', destra + 'px');
    if (!motore) return;
    // Il corpo scelto va al centro del cielo che resta libero. Il cartellino
    // largo (telefono in verticale) toglie spazio sotto, quello stretto (a
    // colonna, finestre basse) a sinistra.
    const cart = $('ssCartellino');
    const W = scena.clientWidth;
    let sotto = scena.clientHeight - h;
    let sinistra = 0;
    if (cart.offsetHeight) {
      if (cart.offsetWidth > W * 0.6) sotto = Math.min(sotto, cart.offsetTop);
      else sinistra = cart.offsetLeft + cart.offsetWidth;
    }
    motore.inquadra((sinistra + W) / 2, (fondo + sotto) / 2);
  }

  function schermoIntero() {
    const root = document.documentElement;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (root.requestFullscreen) {
      if (!immersivo()) impostaImmersivo(true);
      root.requestFullscreen().catch(() => {});
    }
  }

  /* ------------------------------------------------------- filtri */

  function sincronizzaFiltri() {
    const f = motore.filtri;
    document.querySelectorAll('[data-filtro]').forEach((i) => {
      if (i.dataset.filtro === 'nomi') i.checked = nomiAccesi;
      else i.checked = !!f[i.dataset.filtro];
    });
  }

  /* ------------------------------------------------------- input */

  function collegaInput(canvas) {
    const punti = new Map();
    let trascinato = 0;
    let pinch = 0;

    canvas.addEventListener('pointerdown', (e) => {
      canvas.setPointerCapture(e.pointerId);
      punti.set(e.pointerId, { x: e.clientX, y: e.clientY });
      trascinato = 0;
      if (punti.size === 2) {
        const [a, b] = [...punti.values()];
        pinch = Math.hypot(a.x - b.x, a.y - b.y);
      }
    });
    canvas.addEventListener('pointermove', (e) => {
      const p = punti.get(e.pointerId);
      if (!p) return;
      const dx = e.clientX - p.x;
      const dy = e.clientY - p.y;
      p.x = e.clientX;
      p.y = e.clientY;
      if (punti.size === 1) {
        trascinato += Math.abs(dx) + Math.abs(dy);
        motore.ruota(-dx * 0.006, dy * 0.006);
      } else if (punti.size === 2) {
        const [a, b] = [...punti.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinch > 0) motore.zoom(pinch / d);
        pinch = d;
        trascinato = 99;
      }
    });
    function fine(e) {
      if (!punti.has(e.pointerId)) return;
      punti.delete(e.pointerId);
      if (punti.size < 2) pinch = 0;
      if (e.type === 'pointerup' && trascinato < 6 && punti.size === 0) {
        const r = canvas.getBoundingClientRect();
        const id = motore.scegli(e.clientX - r.left, e.clientY - r.top);
        if (id) apri('c:' + id);
      }
    }
    canvas.addEventListener('pointerup', fine);
    canvas.addEventListener('pointercancel', fine);
    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      motore.zoom(Math.exp(e.deltaY * 0.0015));
    }, { passive: false });
    canvas.addEventListener('keydown', (e) => {
      const passo = 0.12;
      const azioni = {
        ArrowLeft: () => motore.ruota(passo, 0),
        ArrowRight: () => motore.ruota(-passo, 0),
        ArrowUp: () => motore.ruota(0, passo),
        ArrowDown: () => motore.ruota(0, -passo),
        '+': () => motore.zoom(0.8),
        '=': () => motore.zoom(0.8),
        '-': () => motore.zoom(1.25),
        Home: () => apri('c:sole'),
        PageDown: () => viaggia(1),
        PageUp: () => viaggia(-1)
      };
      const f = azioni[e.key];
      if (f) {
        e.preventDefault();
        f();
      }
    });
  }

  function collegaBottoni() {
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-ss]');
      if (b) {
        const a = b.dataset.ss;
        const senzaScena = ['prec', 'succ', 'missione-prossima', 'missione-salta', 'passaporto-azzera', 'curiosita-pausa', 'curiosita-avanti',
          'scopri', 'chiudi-cassetto', 'riduci-cartellino', 'missione-apri', 'esci', 'entra', 'ascolta-cartellino', 'benvenuto-chiudi', 'benvenuto-apri'];
        if (!motore && !senzaScena.includes(a)) return;
        const azioni = {
          prec: () => viaggia(-1),
          succ: () => viaggia(1),
          sistema: () => { if (confrontoAttivo) chiudiConfronto(true); apri('c:sole'); motore.vistaSistema(movimentoRidotto()); },
          sx: () => motore.ruota(0.3, 0),
          dx: () => motore.ruota(-0.3, 0),
          su: () => motore.ruota(0, 0.25),
          giu: () => motore.ruota(0, -0.25),
          vicino: () => motore.zoom(0.7),
          lontano: () => motore.zoom(1.4),
          pausa: () => impostaPausa(!inPausa),
          oggi: () => { motore.setJd(motore.jdDaData(new Date())); motore.azzeraEstetico(); ultimaData = ''; aggiornaData(); aggiornaOggi(); },
          'fine-confronto': () => chiudiConfronto(false),
          viaggio: () => (viaggio.attivo ? fineViaggio() : avviaViaggio()),
          'viaggio-pausa': () => (film.attivo ? pausaFilm() : pausaViaggio()),
          'viaggio-avanti': () => {
            if (film.attivo) { prossimoCapitolo(); return; }
            window.clearTimeout(viaggio.timer); fermaAudio(); prossimaTappa();
          },
          'viaggio-fine': () => (film.attivo ? fineFilm() : fineViaggio()),
          film: avviaFilm,
          'film-ancora': () => { fineFilm(); avviaFilm(); },
          'film-esci': fineFilm,
          'curiosita-pausa': () => {
            curiosita.ferma = !curiosita.ferma;
            // Il nome accessibile comincia con la parola scritta sul pulsante (WCAG 2.5.3).
            b.textContent = curiosita.ferma ? 'Falle scorrere' : 'Fermale';
            b.setAttribute('aria-label', curiosita.ferma ? 'Falle scorrere: le curiosità tornano a cambiare da sole' : 'Fermale: le curiosità smettono di cambiare da sole');
            programmaCuriosita();
          },
          'curiosita-avanti': () => { curiosita.i += 1; mostraCuriosita(); programmaCuriosita(); },
          'missione-prossima': () => prossimaMissione(missioni.corrente && missioni.corrente.id),
          'missione-salta': () => {
            if (!missioni.corrente) { missioni.fatte.clear(); storageSet(KEY_MISSIONI, '[]'); prossimaMissione(); return; }
            prossimaMissione(missioni.corrente.id);
          },
          'passaporto-azzera': azzeraPassaporto,
          scopri: () => apriCassetto('scheda'),
          'chiudi-cassetto': chiudiCassetto,
          'riduci-cartellino': () => {
            const ridotto = !$('ssCartellino').classList.contains('ss-cart-ridotto');
            riduciCartellino(ridotto);
            storageSet(KEY_CARTELLINO_RIDOTTO, ridotto ? '1' : '0');
          },
          'missione-apri': alternaMissione,
          esci: () => impostaImmersivo(false),
          entra: () => impostaImmersivo(true),
          'schermo-intero': schermoIntero,
          'benvenuto-viaggio': () => { chiudiBenvenuto(); avviaViaggio(); },
          'benvenuto-chiudi': chiudiBenvenuto,
          'benvenuto-apri': mostraBenvenuto,
          'ascolta-cartellino': () => { if (corrente) premiAscolta(corrente.tipo, corrente.id); }
        };
        if (azioni[a]) azioni[a]();
        return;
      }
      const modo = e.target.closest('[data-modo]');
      if (modo && motore) { impostaModo(modo.dataset.modo); return; }
      const v = e.target.closest('#ssVelocita [data-vel]');
      if (v && motore) { impostaVelocita(v.dataset.vel === 'auto' ? 'auto' : Number(v.dataset.vel)); return; }
      const tab = e.target.closest('[data-pannello]');
      if (tab) { apriCassetto(tab.dataset.pannello); return; }
      const apre = e.target.closest('[data-pannello-apri]');
      if (apre) {
        const giaAperto = $('ssCassetto').classList.contains('ss-aperto')
          && document.querySelector('[data-pannello-corpo="' + apre.dataset.pannelloApri + '"]').classList.contains('ss-attivo');
        if (giaAperto) chiudiCassetto(); else apriCassetto(apre.dataset.pannelloApri);
      }
    });

    // Un tocco sulla missione (non sui suoi pulsanti) la apre o la chiude: sul
    // telefono il pulsante e' piccolo per un dito di bambino. Da tastiera c'e'
    // il pulsante nel titolo.
    $('ssMissione').addEventListener('click', (e) => {
      if (!e.target.closest('button')) alternaMissione();
    });

    // Esc: prima chiude il benvenuto, il pannello o il cartellino, poi esce dalla vista a tutto schermo.
    // Con un modale di shared.js aperto (.modal-overlay.open: chiuso resta nel
    // DOM, senza hidden) quell'Esc chiude solo il modale, e lo fa shared.js.
    // In cattura perche' shared.js registra il suo Esc prima di noi: in bolla
    // troveremmo il modale gia' chiuso e usciremmo anche dalla vista.
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || document.fullscreenElement) return;
      if (document.querySelector('.modal-overlay.open')) return;
      if (!$('ssBenvenuto').hidden) { chiudiBenvenuto(); return; }
      if ($('ssCassetto').classList.contains('ss-aperto')) { chiudiCassetto(); return; }
      if (immersivo() && !$('ssCartellino').hidden && !$('ssCartellino').classList.contains('ss-cart-ridotto')) {
        riduciCartellino(true);
        storageSet(KEY_CARTELLINO_RIDOTTO, '1');
        return;
      }
      if (immersivo()) impostaImmersivo(false);
    }, true);
    document.addEventListener('fullscreenchange', () => {
      const b = document.querySelector('[data-ss="schermo-intero"]');
      b.setAttribute('aria-pressed', document.fullscreenElement ? 'true' : 'false');
      misuraBasso();
    });
    window.addEventListener('resize', misuraBasso);
    // Missione e dock cambiano altezza anche senza resize (testo nuovo, il
    // contatore del passaporto che manda a capo un pulsante, la barra del
    // viaggio che compare).
    if (window.ResizeObserver) {
      const ro = new window.ResizeObserver(misuraBasso);
      document.querySelectorAll('.ss-hud-alto, .ss-hud-basso, .ss-viaggio-barra, .ss-cartellino').forEach((n) => ro.observe(n));
    }

    document.querySelectorAll('[data-filtro]').forEach((i) => {
      i.addEventListener('change', () => {
        if (!motore) return;
        if (i.dataset.filtro === 'nomi') {
          nomiAccesi = i.checked;
          motore.ridisegna();
        } else {
          motore.setFiltri({ [i.dataset.filtro]: i.checked });
        }
      });
    });

    $('ssDataInput').addEventListener('change', (e) => {
      if (!motore || !e.target.value) return;
      const [a, m, g] = e.target.value.split('-').map(Number);
      motore.setJd(motore.jdDaData(new Date(Date.UTC(a, m - 1, g, 12))));
      motore.azzeraEstetico();
      ultimaData = '';
      aggiornaData();
      aggiornaOggi();
      annuncia('Data cambiata: ' + fmtData.format(new Date(Date.UTC(a, m - 1, g, 12))) + '.');
    });
  }

  /* ------------------------------------------------------- benvenuto */

  function mostraBenvenuto() {
    chiudiCassetto();
    const b = $('ssBenvenuto');
    b.hidden = false;
    const primo = b.querySelector('button');
    if (primo) primo.focus({ preventScroll: true });
  }

  function chiudiBenvenuto() {
    $('ssBenvenuto').hidden = true;
    storageSet(KEY_BENVENUTO, '1');
    $('ssCanvas').focus({ preventScroll: true });
  }

  /* ------------------------------------------------------- avvio */

  // A passi, cedendo il thread fra l'uno e l'altro (cedi). Prima la parte di
  // pagina che si legge (navigazione, missione, benvenuto), poi, dopo il
  // primo disegno, la scena: crearla costa il grosso dell'avvio (contesto,
  // shader, orbite), e il benvenuto non deve aspettarla. fatto() arriva quando
  // c'e' anche la scena.
  async function avvia(fatto) {
    caricaTesti();
    costruisciNavigazione();
    await cedi();
    costruisciConfronti();
    collegaBottoni();
    await cedi();
    aggiornaPassaporto();
    prossimaMissione();
    const missioneChiusa = storageGet(KEY_MISSIONE_CHIUSA);
    const cartRidotto = storageGet(KEY_CARTELLINO_RIDOTTO);
    apriMissione(missioneChiusa ? missioneChiusa !== '1' : !telefonoVerticale());
    riduciCartellino(cartRidotto ? cartRidotto === '1' : telefonoVerticale());
    // Prima visita: due righe di benvenuto e due scelte. Poi non torna piu',
    // si puo' rivedere da Opzioni. Senza WebGL lo si richiude (avviaScena).
    // Gia' visibile da prima dei dati (benvenutoSubito): qui solo il focus,
    // dopo il primo disegno.
    const benvenuto = benvenutoSubito && !storageGet(KEY_BENVENUTO);
    await dopoIlDisegno();
    if (benvenuto) mostraBenvenuto();
    await cedi();
    try {
      await avviaScena(benvenuto, fatto);
    } catch (err) {
      fatto();
      throw err;
    }
  }

  async function avviaScena(benvenuto, fatto) {
    const canvas = $('ssCanvas');
    try {
      motore = SA.SistemaMotore.crea(canvas, DATI, {
        cartellaTexture: '/assets/sistema-solare/',
        dopoDisegno() {
          aggiornaEtichette();
          aggiornaData();
          applicaVelocita();
        }
      });
    } catch (err) {
      motore = null;
    }

    if (!motore) {
      if (benvenuto) $('ssBenvenuto').hidden = true;
      canvas.hidden = true;
      $('ssNoWebgl').hidden = false;
      $('ssAvvisoScala').hidden = true;
      document.querySelectorAll('.ss-zoom, .ss-tempo, .ss-filtri, .ss-confronto').forEach((n) => { n.hidden = true; });
      // Il dock sparisce ma tiene il suo posto: toglierlo spostava il carosello.
      document.querySelector('.ss-dock').classList.add('ss-spento');
      // Si resta nella vista a tutto schermo, col messaggio al posto della
      // scena: passare qui alle schede spostava tutta la pagina dopo il primo
      // disegno (CLS 0,72 con WebGL spento). «Vai alle schede» fa il cambio
      // dopo un tocco, che non conta come spostamento.
    } else {
      // Le orbite e le fasce a pezzi, cedendo il thread fra un pezzo e
      // l'altro: tutte insieme erano un'attivita' da 50-70 ms a CPU 4x.
      await motore.preparaGeometria(cedi);
      costruisciEtichette();
      collegaInput(canvas);
      // Contesto WebGL perso (memoria, GPU, Safari a lungo in background):
      // la scena non si ricostruisce da sola. Messaggio vero e pulsante per
      // ricaricare; se il browser ridà il contesto, si ricarica da sé.
      motore.perdita(() => {
        canvas.hidden = true;
        const box = $('ssNoWebgl');
        const p = document.createElement('p');
        p.textContent = 'La scena 3D si è interrotta. Ricaricala per riprendere: le schede con i dati funzionano lo stesso.';
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ss-btn';
        b.textContent = 'Ricarica la scena';
        b.addEventListener('click', () => window.location.reload());
        box.replaceChildren(p, b);
        box.hidden = false;
      }, () => window.location.reload());
      if (document.documentElement.requestFullscreen) document.querySelector('[data-ss="schermo-intero"]').hidden = false;
      misuraBasso();
      velocitaScelta = 'auto';
      impostaModo('estetico');
      // Senza GPU la scena parte ferma: girando, ogni fotogramma terrebbe
      // occupato il processore (e la ventola) per niente.
      if (movimentoRidotto() || motore.leggero) impostaPausa(true);
      // La scena si ferma quando non si vede: niente batteria sprecata.
      // Senza GPU il primo disegno costa centinaia di millisecondi (gli shader
      // si compilano in software) e la scena parte comunque ferma: si disegna
      // al primo gesto (tocco, tasto, mouse, rotella), non prima. Fino ad
      // allora la pagina risponde subito.
      let scenaVisibile = !('IntersectionObserver' in window);
      let disegnoPermesso = !motore.leggero;
      const muovi = () => {
        if (disegnoPermesso && scenaVisibile && !document.hidden) motore.avvia();
        else motore.ferma();
      };
      if (!disegnoPermesso) {
        const GESTI = ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart'];
        const permetti = () => {
          GESTI.forEach((g) => window.removeEventListener(g, permetti, true));
          disegnoPermesso = true;
          muovi();
        };
        GESTI.forEach((g) => window.addEventListener(g, permetti, { capture: true, passive: true }));
      }
      if ('IntersectionObserver' in window) {
        new IntersectionObserver((voci) => {
          voci.forEach((v) => { scenaVisibile = v.isIntersecting; });
          muovi();
        }).observe(canvas);
      }
      muovi();
      document.addEventListener('visibilitychange', muovi);
      window.setInterval(() => { if (!document.hidden) aggiornaOggi(); }, 1000);
    }

    const chiave = chiaveDaHash() || 'c:sole';
    if (motore && chiave === 'c:sole') motore.vistaSistema(true);
    // Il primo cartellino aspetta i testi: aperto senza, cambierebbe misura
    // quando arrivano. Se non arrivano si apre lo stesso, piu' corto.
    caricaTesti().then(() => {
      apri(chiave, { istantaneo: true, daHash: true });
      if (motore && chiave === 'c:sole') motore.vistaSistema(true);
      avviato = true;
      if (motore && motore.leggero && !movimentoRidotto()) {
        mostraToast('Questo computer disegna senza scheda grafica: i pianeti partono fermi. Premi «Muovi» per farli girare.', 9000);
      }
      // Un link interno o il tasto Indietro cambiano solo l'ancora, senza ricaricare.
      window.addEventListener('hashchange', () => {
        const k = chiaveDaHash();
        if (k && (!corrente || k !== corrente.tipo + ':' + corrente.id)) apri(k, { daHash: true });
      });
    }).finally(fatto);
  }

  function chiaveDaHash() {
    let hash = '';
    try { hash = decodeURIComponent((location.hash || '').slice(1)); } catch (_) { return null; }
    if (corpi.has(hash) && !corpi.get(hash).solo_confronto) return 'c:' + hash;
    if (sciami.has(hash)) return 's:' + hash;
    if (schede.has(hash)) return 'k:' + hash;
    return null;
  }

  // avvia() chiede a SA.motion se fermare la scena. SA.motion nasce in
  // shared.js, che come in ogni pagina arriva dopo questo file (defer, in
  // ordine): partire subito vorrebbe dire ignorare il movimento ridotto. A
  // DOMContentLoaded tutti gli script defer sono gia' stati eseguiti.
  // ss-pronta mostra l'HUD in alto (vedi sistema-solare.css), anche se l'avvio
  // si interrompe a meta': meglio un HUD fuori posto che nessun pulsante.
  // Prima si rimisura: data e missione appena scritte cambiano l'altezza della
  // riga in alto, e il cartellino gia' aperto deve stare sotto dal primo paint.
  function parti() {
    const pronta = () => {
      misuraBasso();
      $('ssScena').classList.add('ss-pronta');
    };
    try {
      avvia(pronta);
    } catch (err) {
      pronta();
      throw err;
    }
  }

  // shared.js non aggiorna il sito (service worker) durante viaggio o film.
  SA.sistemaSolare = { inCorso: () => viaggio.attivo || film.attivo };
  document.addEventListener('sa:voices-change', aggiornaPulsantiAscolto);
  if (SA.motion || document.readyState === 'complete') parti();
  else document.addEventListener('DOMContentLoaded', parti, { once: true });
})();
