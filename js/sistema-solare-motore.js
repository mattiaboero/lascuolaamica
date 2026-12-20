(function () {
  'use strict';

  /*
    Sistema Solare 3D — motore di disegno (WebGL 1, nessuna libreria).

    Questo file non sa niente dell'interfaccia: riceve i dati di
    js/sistema-solare-dati.js, calcola dove si trova ogni corpo in una data e lo
    disegna. L'interfaccia (js/sistema-solare.js) lo comanda tramite l'oggetto
    restituito da SA.SistemaMotore.crea().

    I pezzi stanno in js/sistema-solare-motore/ e la pagina li carica prima di
    questo file: calcolo.js (tempo, vettori, orbite, scale), gpu.js (shader e
    mesh), texture.js, geometria.js (posizioni, orbite, fasce, confronto),
    camera.js e disegno.js. Qui restano la preparazione di WebGL, il ciclo dei
    fotogrammi e l'oggetto restituito da crea().

    COSA E' VERO E COSA E' ADATTATO
    - Le posizioni dei pianeti vengono dagli elementi orbitali di Standish (JPL,
      "Approximate Positions of the Planets", validi 1800-2050), quelle di
      pianeti nani, asteroidi e comete dagli elementi osculanti del JPL
      Small-Body Database, quelle delle lune dagli elementi medi JPL. Le
      direzioni sono vere; le distanze, no.
    - Le DISTANZE sono accorciate (scalaDistanza) e le GRANDEZZE ingrandite
      (scalaRaggio): in scala vera il Sole sarebbe un puntino e Nettuno
      invisibile. Entrambe le funzioni sono monotone, quindi l'ordine resta
      giusto: chi e' piu' lontano resta piu' lontano, chi e' piu' grande resta
      piu' grande. La pagina lo dice al bambino.
    - In modalita' "confronto" le grandezze sono invece in scala vera fra loro.
    - L'asse di rotazione e il giorno di ogni pianeta seguono i parametri IAU
      (polo e primo meridiano). Le lune in rotazione sincrona mostrano sempre
      la stessa faccia al pianeta, come succede davvero.

    Sistema di riferimento: eclittica J2000 (x verso il punto vernale, z verso
    il polo nord dell'eclittica). In WebGL l'asse verticale e' y, quindi la
    conversione e' (x, y, z)_ecl -> (x, z, -y)_gl, fatta in un posto solo (glDa).
  */

  const SA = window.SA = window.SA || {};

  // Tempo, vettori, matrici, orbite, scale: js/sistema-solare-motore/calcolo.js.
  const {
    RAD, jdDaData, dataDaJd, diff, lung, eclDaEq, mat4Identita, risolviKepler, posizioneKepler, elementiStandish,
    elementiKepler, baseDaPolo, scalaDistanza, scalaRaggio, scalaLuna, velocitaEstetica, motoMedio,
  } = SA.ssCalcolo();

  // Shader, compila e sfera: js/sistema-solare-motore/gpu.js.
  const {
    VS_CORPO, FS_CORPO, VS_ANELLO, FS_ANELLO, VS_LINEA, FS_LINEA, VS_ALONE, FS_ALONE, VS_MODELLO, FS_MODELLO,
    compila, meshSfera,
  } = SA.ssGpu();

  /* ------------------------------------------------------------- motore */

  function rendererSoftware(gl) {
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const nome = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '');
    return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(nome);
  }

  function crea(canvas, dati, opzioni) {
    const opz = opzioni || {};
    // Senza GPU (WebGL in software: scheda grafica in blocklist, macchine
    // virtuali, runner di CI) ogni fotogramma costa centinaia di millisecondi
    // di CPU. Si chiede prima un contesto che in quel caso il browser puo'
    // rifiutare; se manca si prende quello normale, senza antialias. Chrome
    // con SwiftShader non lo rifiuta: lo dice il nome del renderer, letto qui
    // e mai mandato da nessuna parte. Scena "leggera": DPR 1, e la pagina la
    // fa partire ferma.
    const attributi = { antialias: true, alpha: false, preserveDrawingBuffer: false };
    let gl = canvas.getContext('webgl', Object.assign({ failIfMajorPerformanceCaveat: true }, attributi));
    let leggero = !gl;
    if (leggero) {
      attributi.antialias = false;
      gl = canvas.getContext('webgl', attributi) || canvas.getContext('experimental-webgl', attributi);
    }
    if (!gl) return null;
    if (!leggero) leggero = rendererSoftware(gl);
    const rapportoPixel = () => (leggero ? 1 : Math.min(2, window.devicePixelRatio || 1));

    const progCorpo = compila(gl, VS_CORPO, FS_CORPO);
    const progAnello = compila(gl, VS_ANELLO, FS_ANELLO);
    const progLinea = compila(gl, VS_LINEA, FS_LINEA);
    const progAlone = compila(gl, VS_ALONE, FS_ALONE);
    const progModello = compila(gl, VS_MODELLO, FS_MODELLO);
    const sfera = meshSfera(gl, 48, 96);
    const quadAlone = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadAlone);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const traiettorie = opz.traiettorie || {};
    const corpi = new Map();
    dati.corpi.forEach((c) => corpi.set(c.id, {
      dati: c,
      raggioVis: scalaRaggio(c.raggio_km),
      pos: [0, 0, 0],       // posizione visiva, spazio GL
      posVera: [0, 0, 0],   // posizione vera, eclittica (UA o km dal genitore)
      assi: null,           // assi del corpo in spazio GL
      tex: null,
      texStato: 'no',       // 'pronta' quando c.tex ha una mappa, bassa o grande
      texBassa: 'no',
      texGrande: 'no',
      texLivello: null,     // 'bassa' o 'grande': quella in c.tex
      orbita: null
    }));

    // La ISS e' lunga 109 m: in proporzione alla Terra sarebbe invisibile. La si
    // disegna lunga il 4% del raggio terrestre visivo e la scheda lo dice.
    corpi.forEach((c) => {
      if (c.dati.tipo === 'stazione' && corpi.get(c.dati.genitore)) c.raggioVis = corpi.get(c.dati.genitore).raggioVis * 0.04;
      // Una sonda e' grande pochi metri: la si disegna come un puntino, e da
      // vicino con il modello, molto ingrandita (la scheda lo dice).
      if (c.dati.tipo === 'sonda') c.raggioVis = 0.03;
      c.velOrbita = velocitaEstetica(motoMedio(c.dati.orbita), 6, 0.6, 9);
      c.velRotazione = c.dati.polo ? velocitaEstetica(c.dati.polo.Wd, 0.75, 0.6, 10) : 0;
      c.scartoOrbita = 0;
      c.scartoRotazione = 0;
      c.dal = c.dati.dal ? jdDaData(new Date(c.dati.dal + 'T00:00:00Z')) : 0;
    });

    const stato = {
      estetico: true,
      fattoreEstetico: 1,    // 0 = fermo
      jd: jdDaData(new Date()),
      velocita: 1,           // giorni simulati per secondo
      bersaglio: 'sole',
      inquadro: null,        // centro dello spazio libero, in pixel
      camDist: 80,
      camYaw: -0.6,
      camPitch: 0.45,
      transizione: null,
      filtri: { orbite: true, nani: true, lune: true, asteroidi: true, comete: true, fasce: true, sonde: true },
      evidenzia: null,       // id di un'orbita da evidenziare (sciami meteorici)
      confronto: null,       // elenco di id in modalita' confronto
      film: null,            // { base: jd } durante il film delle Voyager
      sporco: true,
      // Dopo il primo disegno si caricano le mappe. Senza GPU subito: un
      // disegno in piu' solo per chiederle costerebbe centinaia di ms.
      disegnato: leggero,
      ultimo: 0,
      vp: mat4Identita(),
      occhio: [0, 0, 0],
      w: 1,
      h: 1
    };

    // Il ciclo dei fotogrammi gira solo quando c'e' qualcosa da muovere o da
    // ridisegnare: ogni stato.sporco = true (API, input, dimensioni) lo sveglia.
    // fermo resta true fino ad avvia().
    let fermo = true;
    let rafId = 0;
    function sveglia() {
      if (!fermo && !rafId) rafId = requestAnimationFrame(fotogramma);
    }
    let sporco = stato.sporco;
    Object.defineProperty(stato, 'sporco', {
      get: () => sporco,
      set: (v) => { sporco = v; if (v) sveglia(); }
    });
    if (window.ResizeObserver) new window.ResizeObserver(() => { stato.sporco = true; }).observe(canvas);

    // Texture dei corpi: js/sistema-solare-motore/texture.js.
    const { SOGLIA_GRANDE, codaTexture, getTexInArrivo, caricaTexture, caricaSullaGpu } = SA.ssTexture({ opz, gl, stato, sveglia });

    // Posizioni, orbite, fasce e confronto: js/sistema-solare-motore/geometria.js.
    const {
      basePiano, posizioneVera, visivaSonda, preparaAncore, aggiornaPosizioni, dispostiConfronto, costruisciOrbita,
      getFasce, preparaGeometria,
    } = SA.ssGeometria({ gl, dati, traiettorie, corpi, stato });

    // Camera e proiezione: js/sistema-solare-motore/camera.js. nascostoDalPrimoPiano
    // nasce dopo, con il disegno: si passa dentro una funzione.
    const { visibile, rv, puntoBersaglio, aggiornaCamera, proietta, pixelRaggio } = SA.ssCamera({
      traiettorie, corpi, stato, nascostoDalPrimoPiano: (c) => nascostoDalPrimoPiano(c),
    });

    // Disegno della scena: js/sistema-solare-motore/disegno.js.
    const { copertoDa, nascostoDalPrimoPiano, disegna, puntaCamera } = SA.ssDisegno({
      opz, gl, canvas, rapportoPixel, progCorpo, progAnello, progLinea, progAlone, progModello, sfera, quadAlone,
      traiettorie, corpi, stato, SOGLIA_GRANDE, caricaTexture, basePiano, posizioneVera, visivaSonda, getFasce,
      visibile, rv, proietta, pixelRaggio,
    });

    /* ------------------------------------------------------- ciclo */

    function ridimensiona() {
      const dpr = rapportoPixel();
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        stato.sporco = true;
      }
      stato.w = canvas.clientWidth || 1;
      stato.h = canvas.clientHeight || 1;
    }

    function fotogramma(t) {
      rafId = 0;
      if (fermo) return;
      const dt = stato.ultimo ? Math.min(0.1, (t - stato.ultimo) / 1000) : 0;
      stato.ultimo = t;
      ridimensiona();
      // Autopilota del viaggio guidato: la camera gira piano attorno al corpo.
      if (stato.giroLento && dt > 0) {
        stato.camYaw += 0.12 * dt;
        stato.sporco = true;
      }
      if ((stato.estetico || stato.film) && stato.fattoreEstetico && dt > 0) {
        const f = stato.fattoreEstetico * dt;
        corpi.forEach((c) => {
          // Un corpo agganciato alla sua posizione vera (film) non accumula
          // giri: quando si sgancia riparte da dove si trova.
          c.scartoOrbita += c.velOrbita * f * (1 - (c.pesoAncora || 0));
          c.scartoRotazione += c.velRotazione * f;
        });
        stato.sporco = true;
      } else if (!stato.estetico && stato.velocita !== 0 && dt > 0 && !stato.confronto) {
        stato.jd = Math.min(LIMITE_JD[1], Math.max(LIMITE_JD[0], stato.jd + stato.velocita * dt));
        stato.sporco = true;
      }
      // Una mappa per fotogramma, e ogni mappa un ridisegno. Senza GPU un
      // ridisegno costa centinaia di millisecondi: le mappe si caricano tutte
      // insieme quando non ne arrivano altre, e si ridisegna una volta sola.
      if (codaTexture.length && (!leggero || getTexInArrivo() === 0)) {
        do caricaSullaGpu(); while (leggero && codaTexture.length);
      }
      if (stato.sporco || stato.transizione) {
        stato.sporco = false;
        aggiornaPosizioni();
        aggiornaCamera();
        disegna();
        // Il primo disegno e' senza mappe: il prossimo le chiede.
        if (!stato.disegnato) {
          stato.disegnato = true;
          stato.sporco = true;
        }
        if (opz.dopoDisegno) opz.dopoDisegno();
      }
      // A scena ferma niente fotogrammi (prima uno ogni 16 ms, con una lettura
      // di clientWidth): si riparte con sveglia().
      const inMoto = stato.sporco || stato.transizione || stato.giroLento || codaTexture.length
        || ((stato.estetico || stato.film) && stato.fattoreEstetico)
        || (!stato.estetico && stato.velocita !== 0 && !stato.confronto);
      // !rafId: un stato.sporco = true durante il fotogramma ha gia' chiesto il
      // prossimo (sveglia), e due catene di fotogrammi raddoppierebbero il lavoro.
      if (inMoto && !rafId) rafId = requestAnimationFrame(fotogramma);
    }

    // Gli elementi di Standish valgono fra il 1800 e il 2050.
    const LIMITE_JD = [jdDaData(new Date(Date.UTC(1800, 0, 1))), jdDaData(new Date(Date.UTC(2050, 11, 31)))];

    aggiornaPosizioni();
    ridimensiona();
    aggiornaCamera();

    function avvia() {
      fermo = false;
      stato.ultimo = 0;
      if (!rafId) rafId = requestAnimationFrame(fotogramma);
    }

    /* -------------------------------------------------------- API */

    return {
      jdDaData,
      dataDaJd,
      limiti: LIMITE_JD,
      avvia,
      preparaGeometria,
      ferma() {
        fermo = true;
        if (rafId) cancelAnimationFrame(rafId);
        rafId = 0;
      },
      get jd() { return stato.jd; },
      setJd(jd) {
        stato.jd = Math.min(LIMITE_JD[1], Math.max(LIMITE_JD[0], jd));
        corpi.forEach((c) => { if (c.dati.orbita && c.dati.orbita.tipo === 'standish') c.orbita = costruisciOrbita(c); });
        stato.sporco = true;
      },
      // true se il WebGL non e' accelerato (vedi l'inizio di crea).
      leggero,
      get velocita() { return stato.velocita; },
      // Solo se cambia: la pagina li richiama dopo ogni disegno, e un sporco
      // messo sempre farebbe ridisegnare la scena anche ferma.
      setVelocita(v) {
        if (stato.velocita === v) return;
        stato.velocita = v;
        stato.sporco = true;
      },
      get bersaglio() { return stato.bersaglio; },
      // Centro dello spazio libero sulla scena, in pixel del canvas.
      inquadra(x, y) {
        const q = stato.inquadro;
        if (q && Math.abs(q[0] - x) < 1 && Math.abs(q[1] - y) < 1) return;
        stato.inquadro = [x, y];
        stato.sporco = true;
      },
      get larghezza() { return stato.w; },
      get altezza() { return stato.h; },
      // Vola verso un corpo.
      // distanzaVoluta: per il film di Voyager, che sceglie da quanto lontano guardare.
      seleziona(id, istantaneo, distanzaVoluta) {
        const c = corpi.get(id);
        if (!c) return;
        const daYaw = stato.camYaw;
        const daPitch = stato.camPitch;
        const r = rv(c);
        let dist;
        if (id === 'sole' && !stato.confronto) dist = stato.distSistema || 80;
        else if (c.dati.tipo === 'pianeta' || c.dati.tipo === 'pianeta-nano') dist = r * 5;
        else dist = Math.max(r * 5, 0.05);
        // Gli anelli ben visibili devono stare tutti nell'inquadratura; quelli
        // quasi trasparenti (l'anello E di Saturno, gli aloni di Giove) no.
        const visibili = (c.dati.anelli || []).filter((a) => a.alfa >= 0.3);
        if (visibili.length) {
          const kR = r / c.dati.raggio_km;
          dist = Math.max(dist, Math.max(...visibili.map((a) => a.esterno_km)) * kR * 3.2);
        }
        if (stato.confronto) dist = Math.max(r * 4, 3);
        // Schermo verticale (telefono): il campo orizzontale e' piu' stretto,
        // ci si allontana perche' il corpo e i suoi anelli entrino in larghezza.
        if (stato.h > stato.w) dist *= Math.min(2.2, stato.h / stato.w);
        if (distanzaVoluta) dist = distanzaVoluta;
        if (!stato.confronto && id !== 'sole') puntaCamera(c, visibili.length > 0);
        if (!istantaneo) {
          stato.transizione = { inizio: performance.now(), durata: 1400, daCentro: stato.centro || puntoBersaglio(), daDist: stato.camDist, daYaw, daPitch };
        }
        stato.bersaglio = id;
        stato.camDist = dist;
        stato.sporco = true;
      },
      vistaSistema(istantaneo, distanza) {
        if (!istantaneo) {
          stato.transizione = { inizio: performance.now(), durata: 1400, daCentro: stato.centro || puntoBersaglio(), daDist: stato.camDist };
        }
        stato.bersaglio = 'sole';
        stato.camDist = distanza || stato.distSistema || 80;
        stato.camPitch = 0.55;
        stato.sporco = true;
      },
      ruota(dYaw, dPitch) {
        stato.camYaw += dYaw;
        stato.camPitch = Math.max(-1.45, Math.min(1.45, stato.camPitch + dPitch));
        stato.sporco = true;
      },
      zoom(fattore) {
        const c = corpi.get(stato.bersaglio);
        const min = c ? rv(c) * 1.6 : 1;
        stato.camDist = Math.max(min, Math.min(stato.confronto ? 200 : 600, stato.camDist * fattore));
        stato.sporco = true;
      },
      setDistanzaSistema(d) { stato.distSistema = d; },
      setFiltri(f) { Object.assign(stato.filtri, f); stato.sporco = true; },
      get filtri() { return Object.assign({}, stato.filtri); },
      evidenziaOrbita(id) { stato.evidenzia = id; stato.sporco = true; },
      confronta(ids) {
        stato.confronto = ids && ids.length ? ids.slice() : null;
        if (stato.confronto) {
          dispostiConfronto();
          // Inquadra tutta la fila: dal bordo sinistro del primo al bordo
          // destro dell'ultimo, con un margine.
          const primo = corpi.get(ids[0]);
          const ultimo = corpi.get(ids[ids.length - 1]);
          const sx = -primo.raggioVisConfronto;
          const dx = ultimo.pos[0] + ultimo.raggioVisConfronto;
          const tanMezzo = Math.tan(22.5 * RAD);
          stato.bersaglio = '__confronto';
          stato.centroConfronto = [(sx + dx) / 2, 0, 0];
          stato.camDist = Math.max((dx - sx) / 2 / (tanMezzo * (stato.w / stato.h)) * 1.15, 10 / tanMezzo * 1.2);
          stato.camYaw = 0;
          stato.camPitch = 0.15;
        } else {
          corpi.forEach((c) => { delete c.raggioVisConfronto; });
          stato.bersaglio = 'sole';
          stato.camDist = stato.distSistema || 80;
          stato.camPitch = 0.55;
        }
        stato.transizione = null;
        stato.sporco = true;
      },
      // Per le etichette: posizione sullo schermo (px CSS) e raggio apparente.
      schermo(id) {
        const c = corpi.get(id);
        if (!c || !visibile(c) || nascostoDalPrimoPiano(c)) return null;
        // Una luna o la ISS dietro il suo pianeta non ha etichetta.
        const g = c.dati.genitore && c.dati.genitore !== 'sole' ? corpi.get(c.dati.genitore) : null;
        if (g && !nascostoDalPrimoPiano(g) && copertoDa(g, c.pos)) return null;
        // ...e cosi' un corpo dietro il Sole o dietro il corpo che si sta guardando.
        const sole = corpi.get('sole');
        if (c !== sole && sole && visibile(sole) && copertoDa(sole, c.pos)) return null;
        const b = corpi.get(stato.bersaglio);
        if (b && b !== c && b !== g && visibile(b) && !nascostoDalPrimoPiano(b) && copertoDa(b, c.pos)) return null;
        const pr = proietta(c.pos);
        if (!pr) return null;
        const r = rv(c);
        return { x: pr.x, y: pr.y, r: pixelRaggio(r, pr.w), dist: lung(diff(stato.occhio, c.pos)) };
      },
      // Il corpo piu' vicino a un punto dello schermo (tocco o clic).
      scegli(x, y) {
        let migliore = null;
        let dMin = Infinity;
        corpi.forEach((c, id) => {
          if (!visibile(c)) return;
          const s = this.schermo(id);
          if (!s) return;
          const d = Math.hypot(s.x - x, s.y - y);
          const soglia = Math.max(18, s.r + 6);
          if (d <= soglia && (d - s.r) < dMin) {
            dMin = d - s.r;
            migliore = id;
          }
        });
        return migliore;
      },
      distanzaCamera() {
        return lung(diff(stato.occhio, stato.centro || [0, 0, 0]));
      },
      // Posizione vera nel giorno mostrato, senza il movimento estetico: serve
      // per le distanze vere scritte nelle schede.
      posizioneVeraUA(id) {
        const c = corpi.get(id);
        return c ? posizioneVera(c, stato.jd) : null;
      },
      get estetico() { return stato.estetico; },
      setEstetico(si) {
        stato.estetico = !!si;
        corpi.forEach((c) => { c.scartoOrbita = 0; c.scartoRotazione = 0; });
        stato.sporco = true;
      },
      // Film delle Voyager: i corpi girano col movimento estetico a partire dal
      // giorno base, la data del film muove le sonde (null per uscire).
      setFilm(base) {
        stato.film = base === null || base === undefined ? null : { base };
        corpi.forEach((c) => { c.scartoOrbita = 0; c.scartoRotazione = 0; c.giriAncora = null; });
        stato.sporco = true;
      },
      setFattoreEstetico(f) {
        if (stato.fattoreEstetico === f) return;
        stato.fattoreEstetico = f;
        stato.sporco = true;
      },
      // Riporta tutti i corpi alla posizione vera del giorno mostrato.
      azzeraEstetico() {
        corpi.forEach((c) => { c.scartoOrbita = 0; c.scartoRotazione = 0; });
        stato.sporco = true;
      },
      ridisegna() { stato.sporco = true; },
      giroLento(si) { stato.giroLento = !!si; stato.sporco = true; },
      // Le traiettorie delle sonde arrivano dopo, solo quando servono.
      aggiungiTraiettorie(t) {
        Object.assign(traiettorie, t);
        preparaAncore();
        corpi.forEach((c) => { if (c.dati.tipo === 'sonda') c.scia = null; });
        stato.sporco = true;
      },
      haTraiettoria(id) { return !!traiettorie[id]; },
      // ua: distanza dal Sole del confine (null per toglierlo).
      setEliopausa(ua) { stato.eliopausa = ua ? { ua } : null; stato.sporco = true; },
      // Primo e ultimo giorno della traiettoria di una sonda.
      intervallo(id) {
        const T = traiettorie[id];
        if (!T) return null;
        return [T.punti[0], T.punti[T.punti.length - 4]];
      },
      perdita(cb, ripristino) {
        canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); cb(); });
        if (ripristino) canvas.addEventListener('webglcontextrestored', ripristino);
      }
    };
  }

  SA.SistemaMotore = {
    crea,
    // Esposti per i controlli automatici (scripts/check_sistema_solare.js).
    calcolo: { risolviKepler, posizioneKepler, elementiStandish, elementiKepler, jdDaData, scalaDistanza, scalaRaggio, scalaLuna, baseDaPolo, eclDaEq }
  };
})();
