// Geometria del motore del Sistema Solare 3D: posizioni vere e visive dei
// corpi in una data, orientamento IAU, ancore del film, linee d'orbita, fasce
// di asteroidi e disposizione del confronto delle grandezze. crea() in
// js/sistema-solare-motore.js chiama SA.ssGeometria con il contesto WebGL,
// le traiettorie, i corpi e lo stato della scena.
(function () {
  'use strict';

  const SA = window.SA = window.SA || {};

  const {
    RAD, J2000, somma, diff, per, vett, lung, norm, mescola, eclDaEq, glDa, posizioneKepler, elementiStandish,
    elementiKepler, baseDaPolo, nelPiano, interpola, liscio, scalaDistanza, scalaLuna, motoMedio,
  } = SA.ssCalcolo();
  const { bufferLinea, casuale } = SA.ssGpu();

  SA.ssGeometria = function creaGeometria({ gl, dati, traiettorie, corpi, stato }) {
    /* ---------------------------------------------- posizioni vere */

    const basiPiano = new Map();
    function basePiano(piano) {
      if (piano === 'eclittica') return null;
      const k = piano.ra + ',' + piano.dec;
      if (!basiPiano.has(k)) basiPiano.set(k, baseDaPolo(piano.ra, piano.dec));
      return basiPiano.get(k);
    }

    // Posizione vera: UA dal Sole per le orbite eliocentriche, km dal
    // genitore per le lune. Sempre in eclittica J2000.
    function posizioneVera(c, jd) {
      if (c.dati.tipo === 'sonda') {
        const T = traiettorie[c.dati.id];
        if (!T) return [0, 0, 0];
        // Prima del lancio la sonda e' sulla Terra.
        if (jd < T.punti[0] && corpi.get('terra')) return posizioneVera(corpi.get('terra'), jd);
        return interpola(T.punti, jd);
      }
      const o = c.dati.orbita;
      if (!o) return [0, 0, 0];
      if (o.tipo === 'standish') {
        const el = elementiStandish(o, jd);
        return posizioneKepler(el.a, el.e, el.i, el.nodo, el.w, el.M);
      }
      const el = elementiKepler(o, jd);
      const p = posizioneKepler(el.a, el.e, el.i, el.nodo, el.w, el.M);
      if (o.tipo === 'luna') {
        const b = basePiano(o.piano);
        return b ? nelPiano(b, p) : p;
      }
      return p;
    }

    // Posizione disegnata di una sonda. Lontano dai pianeti: come gli altri
    // corpi, distanza dal Sole accorciata. Durante un sorvolo il pianeta e'
    // ingrandito, e la traiettoria vera gli passerebbe dentro: per quei giorni
    // si usa la posizione vera rispetto al pianeta, accorciata come per le
    // lune, e si sfuma fra le due nell'arco di un giorno.
    function visivaSonda(c, jd, vera, posPianeta) {
      const r = lung(vera);
      let p = glDa(per(vera, scalaDistanza(r) / (r || 1)));
      const T = traiettorie[c.dati.id];
      for (const s of (T && T.sorvoli) || []) {
        const n = s.punti.length / 4;
        const t0 = s.punti[0];
        const t1 = s.punti[(n - 1) * 4];
        if (jd <= t0 || jd >= t1) continue;
        const g = corpi.get(s.genitore);
        if (!g) continue;
        const rel = interpola(s.punti, jd);
        const rr = lung(rel);
        const gp = posPianeta ? posPianeta(g, jd) : g.pos;
        const locale = somma(gp, glDa(per(rel, scalaLuna(rr, g.dati.raggio_km, g.raggioVis) / (rr || 1))));
        // Il peso cresce piano fino al massimo avvicinamento (a meta' della
        // finestra) e poi cala: la scia gira attorno al pianeta senza spigoli.
        const tc = (t0 + t1) / 2;
        const w = Math.min(1, 4 * liscio(t0, tc, jd) * (1 - liscio(tc, t1, jd)));
        p = mescola(p, locale, w);
      }
      return p;
    }

    function posizioneVisiva(c, vera) {
      const d = c.dati;
      if (d.tipo === 'sonda') return visivaSonda(c, stato.jd, vera);
      if (!d.orbita) return [0, 0, 0];
      if (d.orbita.tipo === 'luna') {
        const g = corpi.get(d.genitore);
        const r = lung(vera);
        // La ISS sta a 420 km dal suolo: si usa la proporzione vera con la Terra.
        const dv = d.orbita.scalaVera ? r * g.raggioVis / g.dati.raggio_km : scalaLuna(r, g.dati.raggio_km, g.raggioVis);
        return somma(g.pos, glDa(per(vera, dv / (r || 1))));
      }
      const r = lung(vera);
      return glDa(per(vera, scalaDistanza(r) / (r || 1)));
    }

    // Orientamento: polo e primo meridiano IAU, oppure faccia rivolta al
    // genitore per le lune in rotazione sincrona.
    function orienta(c, jd, jdRotazione) {
      const d = c.dati;
      if (d.polo) {
        const T = (jd - J2000) / 36525;
        const ra = (d.polo.ra0 + (d.polo.ra1 || 0) * T) * RAD;
        const dec = (d.polo.dec0 + (d.polo.dec1 || 0) * T) * RAD;
        const W = (d.polo.W0 + d.polo.Wd * ((jdRotazione === undefined ? jd : jdRotazione) - J2000)) * RAD;
        const P = [Math.cos(dec) * Math.cos(ra), Math.cos(dec) * Math.sin(ra), Math.sin(dec)];
        const N = [-Math.sin(ra), Math.cos(ra), 0];
        const Q = vett(P, N);
        const X = somma(per(N, Math.cos(W)), per(Q, Math.sin(W)));
        const Z = P;
        const Y = vett(Z, X);
        c.assi = [glDa(eclDaEq(X)), glDa(eclDaEq(Y)), glDa(eclDaEq(Z))];
        return;
      }
      if (d.tipo === 'sonda') {
        // L'antenna di Voyager punta sempre verso la Terra.
        const terra = corpi.get('terra');
        const verso = norm(diff(terra ? terra.posVera : [0, 0, 0], c.posVera));
        const laterale = norm(vett([0, 0, 1], verso));
        c.assi = [glDa(verso), glDa(laterale), glDa(vett(verso, laterale))];
        return;
      }
      if (d.tipo === 'stazione' && d.orbita) {
        // La ISS vola con lo stesso lato verso la Terra: asse lungo (traliccio)
        // perpendicolare all'orbita, secondo asse lungo la direzione di volo.
        const ora = c.posVera;
        const vel = norm(diff(posizioneVera(c, jd + 1e-4), ora));
        const normale = norm(vett(ora, vel));
        c.assi = [glDa(normale), glDa(vel), glDa(vett(normale, vel))];
        return;
      }
      if (d.sincrona && d.orbita && d.orbita.tipo === 'luna') {
        // Longitudine 0 verso il pianeta, polo lungo il moto orbitale.
        const ora = c.posVera;
        const dopo = posizioneVera(c, jd + 0.01);
        const verso = norm(per(ora, -1));
        const polo = norm(vett(ora, diff(dopo, ora)));
        const Y = vett(polo, verso);
        c.assi = [glDa(verso), glDa(Y), glDa(polo)];
        return;
      }
      c.assi = [[1, 0, 0], [0, 0, -1], [0, 1, 0]];
    }

    // Nel film delle Voyager la data corre di anni in pochi secondi. I corpi non
    // la seguono: partono dalla posizione vera del primo giorno e poi girano con
    // il movimento estetico. Solo attorno ai sorvoli scivolano lungo l'orbita
    // fino alla posizione vera, cosi' le sonde li incontrano dove li hanno
    // incontrati davvero:
    //  - la Terra (lanci) e i corpi sorvolati (pianeti, Titano) seguono la data
    //    vera dal primo all'ultimo sorvolo: si muovono di pochi gradi;
    //  - le altre lune di un pianeta sorvolato si fermano nella posizione vera
    //    del primo sorvolo, quella che le sonde hanno visto (girano solo su se
    //    stesse). Seguire la data le farebbe girare come trottole.
    // Le sonde seguono sempre la data del film.
    const RAMPA_ANCORA = 200; // giorni di film per scivolare verso il vero
    const ancore = new Map(); // id -> { t0, t1, fisso: JD o null }
    function preparaAncore() {
      ancore.clear();
      const allarga = (id, t0, t1) => {
        const a = ancore.get(id);
        ancore.set(id, a ? { t0: Math.min(a.t0, t0), t1: Math.max(a.t1, t1), fisso: null } : { t0, t1, fisso: null });
      };
      const primi = new Map(); // pianeta -> primo sorvolo
      Object.values(traiettorie).forEach((T) => {
        // Prima del lancio la sonda sta sulla Terra vera: la Terra deve esserci.
        allarga('terra', T.punti[0] - 5, T.punti[0]);
        (T.sorvoli || []).forEach((s) => {
          const t0 = s.punti[0];
          const t1 = s.punti[s.punti.length - 4];
          allarga(s.genitore, t0, t1);
          const g = corpi.get(s.genitore);
          const pianeta = g && g.dati.genitore && g.dati.genitore !== 'sole' ? g.dati.genitore : s.genitore;
          if (pianeta !== s.genitore) allarga(pianeta, t0, t1);
          if (!primi.has(pianeta) || primi.get(pianeta)[0] > t0) primi.set(pianeta, [t0, t1]);
        });
      });
      corpi.forEach((c) => {
        const f = primi.get(c.dati.genitore);
        if (f && !ancore.has(c.dati.id)) ancore.set(c.dati.id, { t0: f[0], t1: f[1], fisso: (f[0] + f[1]) / 2 });
      });
    }

    // Tempo dell'orbita e della rotazione con cui si disegna un corpo.
    function tempiDisegno(c) {
      const jd = stato.jd;
      c.pesoAncora = 0;
      if (stato.film && c.dati.tipo !== 'sonda') {
        const tA = stato.film.base + c.scartoOrbita;
        const tR = stato.film.base + c.scartoRotazione;
        const a = ancore.get(c.dati.id);
        const n = Math.abs(motoMedio(c.dati.orbita));
        if (!a || !n) return [tA, tR];
        const fuori = jd < a.t0 ? a.t0 - jd : (jd > a.t1 ? jd - a.t1 : 0);
        const w = 1 - liscio(0, RAMPA_ANCORA, fuori);
        if (!w) {
          c.giriAncora = null;
          return [tA, tR];
        }
        c.pesoAncora = w;
        const meta = a.fisso !== null ? a.fisso : Math.max(a.t0, Math.min(a.t1, jd));
        // Stessa posizione del giorno vero, a meno di giri interi: il numero di
        // giri si fissa all'inizio della rampa, cosi' il corpo non salta.
        const P = 360 / n;
        if (c.giriAncora === null || c.giriAncora === undefined) c.giriAncora = Math.round((meta - tA) / P);
        return [tA + w * (meta - tA - c.giriAncora * P), tR];
      }
      if (stato.estetico) return [jd + c.scartoOrbita, jd + c.scartoRotazione];
      return [jd, jd];
    }

    function aggiornaPosizioni() {
      // Prima i corpi in orbita attorno al Sole, poi le lune (servono i genitori).
      const ordine = [];
      corpi.forEach((c) => { if (!c.dati.orbita || c.dati.orbita.tipo !== 'luna') ordine.push(c); });
      corpi.forEach((c) => { if (c.dati.orbita && c.dati.orbita.tipo === 'luna') ordine.push(c); });
      // Le sonde per ultime: durante i sorvoli servono le posizioni dei pianeti.
      const sonde = ordine.filter((c) => c.dati.tipo === 'sonda');
      sonde.forEach((c) => ordine.splice(ordine.indexOf(c), 1));
      ordine.push(...sonde);
      for (const c of ordine) {
        const [t, tRot] = tempiDisegno(c);
        c.posVera = posizioneVera(c, t);
        c.pos = posizioneVisiva(c, c.posVera);
        orienta(c, t, tRot);
        // Il piano dell'orbita della ISS ruota: la sua linea si ricalcola.
        if (c.orbita && c.dati.orbita.nodoRate && Math.abs(t - (c.orbitaJd || 0)) > 0.02) {
          c.orbita = costruisciOrbita(c, t);
          c.orbitaJd = t;
        }
      }
      if (stato.confronto) dispostiConfronto();
    }

    /* ------------------------------------------------- linee d'orbita */

    function costruisciOrbita(c, jdOrbita) {
      const jdO = jdOrbita === undefined ? stato.jd : jdOrbita;
      const d = c.dati;
      const o = d.orbita;
      if (!o) return null;
      const punti = [];
      const N = 360;
      if (o.tipo === 'standish' || o.tipo === 'kepler') {
        const el = o.tipo === 'standish' ? elementiStandish(o, stato.jd) : elementiKepler(o, stato.jd);
        for (let k = 0; k <= N; k++) {
          const E = (k / N) * 2 * Math.PI;
          // Passo uniforme in anomalia eccentrica: le comete molto allungate
          // restano lisce anche vicino al perielio.
          const M = E - el.e * Math.sin(E);
          const p = posizioneKepler(el.a, el.e, el.i, el.nodo, el.w, M);
          const r = lung(p);
          const g = glDa(per(p, scalaDistanza(r) / (r || 1)));
          punti.push(g[0], g[1], g[2]);
        }
        return { buf: bufferLinea(gl, punti), relativa: false };
      }
      // Luna: punti relativi al genitore (la matrice li sposta ogni fotogramma).
      const g = corpi.get(d.genitore);
      const b = basePiano(o.piano);
      const el = elementiKepler(o, jdO);
      for (let k = 0; k <= N; k++) {
        const E = (k / N) * 2 * Math.PI;
        const M = E - o.e * Math.sin(E);
        let p = posizioneKepler(o.a, o.e, el.i, el.nodo, el.w, M);
        if (b) p = nelPiano(b, p);
        const r = lung(p);
        const dv = o.scalaVera ? r * g.raggioVis / g.dati.raggio_km : scalaLuna(r, g.dati.raggio_km, g.raggioVis);
        const q = glDa(per(p, dv / (r || 1)));
        punti.push(q[0], q[1], q[2]);
      }
      return { buf: bufferLinea(gl, punti), relativa: true };
    }

    // Fasce: nuvole di punti fra i raggi citati nei dati. Rappresentano dove
    // stanno gli oggetti, non quanti sono ne' dove si trova ciascuno.
    function costruisciFascia(fascia, seme, quanti) {
      const rnd = casuale(seme);
      const punti = [];
      for (let k = 0; k < quanti; k++) {
        const r = fascia.da + (fascia.a - fascia.da) * rnd();
        const t = rnd() * 2 * Math.PI;
        const z = (rnd() - 0.5) * 2 * Math.tan((fascia.spessoreGradi || 10) * RAD) * r * 0.5;
        const p = [r * Math.cos(t), r * Math.sin(t), z];
        const rr = lung(p);
        const g = glDa(per(p, scalaDistanza(rr) / rr));
        punti.push(g[0], g[1], g[2]);
      }
      return bufferLinea(gl, punti);
    }

    // Orbite e fasce a pezzi: fra un pezzo e l'altro cedi() restituisce il
    // thread alla pagina. Finche' non ci sono, la scena si disegna senza.
    let fasce = [];
    async function preparaGeometria(cedi) {
      const pausa = typeof cedi === 'function' ? cedi : () => Promise.resolve();
      const lista = Array.from(corpi.values());
      for (let k = 0; k < lista.length; k++) {
        lista[k].orbita = costruisciOrbita(lista[k]);
        if (k % 10 === 9) await pausa();
      }
      const pronte = [];
      for (const [k, f] of (dati.fasce || []).entries()) {
        await pausa();
        pronte.push({ f, buf: costruisciFascia(f, 7 + k, f.punti || 1500) });
      }
      fasce = pronte;
      stato.sporco = true;
    }

    /* ---------------------------------------------- confronto grandezze */

    // Corpi in fila sull'asse x, con i raggi in scala vera fra loro.
    function dispostiConfronto() {
      const ids = stato.confronto;
      const maxR = Math.max(...ids.map((id) => corpi.get(id).dati.raggio_km));
      let x = 0;
      const gap = 0.15;
      ids.forEach((id, k) => {
        const c = corpi.get(id);
        const r = (c.dati.raggio_km / maxR) * 10;
        c.raggioVisConfronto = r;
        if (k > 0) x += r + gap;
        c.pos = [x, 0, 0];
        x += r;
      });
    }

    // Fasce pronte (preparaGeometria le sostituisce), per il disegno.
    const getFasce = () => fasce;

    return { basePiano, posizioneVera, visivaSonda, preparaAncore, aggiornaPosizioni, dispostiConfronto, costruisciOrbita, getFasce, preparaGeometria };
  };
})();
