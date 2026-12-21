// Camera del motore del Sistema Solare 3D: quali corpi si vedono, il raggio
// disegnato, il punto inquadrato, le matrici di vista e la proiezione sullo
// schermo. crea() in js/sistema-solare-motore.js chiama SA.ssCamera con le
// traiettorie, i corpi e lo stato della scena.
(function () {
  'use strict';

  const SA = window.SA = window.SA || {};

  const { RAD, somma, diff, per, lung, mescola, mat4Mul, mat4Prospettiva, mat4Guarda } = SA.ssCalcolo();

  SA.ssCamera = function creaCamera({ traiettorie, corpi, stato, nascostoDalPrimoPiano }) {
    /* ---------------------------------------------------- camera */

    function visibile(c) {
      const t = c.dati.tipo;
      if (t === 'sonda') return !stato.confronto && stato.filtri.sonde && !!traiettorie[c.dati.id];
      // La ISS non si mostra prima del suo primo modulo (nel film delle Voyager).
      if (c.dal && stato.jd < c.dal) return false;
      if (stato.confronto) return stato.confronto.includes(c.dati.id);
      if (c.dati.solo_confronto) return false;
      if (t === 'pianeta-nano' && !stato.filtri.nani) return false;
      if (t === 'luna' && !stato.filtri.lune) return false;
      if ((t === 'asteroide' || t === 'oggetto-kuiper') && !stato.filtri.asteroidi) return false;
      if (t === 'cometa' && !stato.filtri.comete) return false;
      if (t === 'luna' || t === 'stazione') {
        const g = corpi.get(c.dati.genitore);
        if (g && !visibile(g)) return false;
      }
      return true;
    }

    // Raggio visivo: in confronto quello in scala vera, altrimenti quello ingrandito.
    function rv(c) {
      return stato.confronto && c.raggioVisConfronto ? c.raggioVisConfronto : c.raggioVis;
    }

    function puntoBersaglio() {
      if (stato.bersaglio === '__confronto') return stato.centroConfronto;
      const c = corpi.get(stato.bersaglio);
      return c ? c.pos : [0, 0, 0];
    }

    function aggiornaCamera() {
      let centro = puntoBersaglio();
      let dist = stato.camDist;
      let yaw = stato.camYaw;
      let pitch = stato.camPitch;
      const tr = stato.transizione;
      if (tr) {
        const t = Math.min(1, (performance.now() - tr.inizio) / tr.durata);
        const s = t * t * (3 - 2 * t);
        centro = mescola(tr.daCentro, centro, s);
        dist = Math.exp(Math.log(tr.daDist) + (Math.log(stato.camDist) - Math.log(tr.daDist)) * s);
        if (tr.daYaw !== undefined) {
          // Giro piu' corto fra i due angoli.
          const dy = Math.atan2(Math.sin(stato.camYaw - tr.daYaw), Math.cos(stato.camYaw - tr.daYaw));
          yaw = tr.daYaw + dy * s;
          pitch = tr.daPitch + (stato.camPitch - tr.daPitch) * s;
        }
        if (t >= 1) stato.transizione = null;
        stato.sporco = true;
      }
      const cp = Math.cos(pitch);
      const occhio = somma(centro, [
        dist * cp * Math.sin(yaw),
        dist * Math.sin(pitch),
        dist * cp * Math.cos(yaw)
      ]);
      // La camera non entra mai dentro un corpo: se ci finisce (ruotando vicino
      // alla ISS, o zoomando sulla superficie) la si riporta appena fuori.
      corpi.forEach((c) => {
        if (!visibile(c) || c.dati.modello || nascostoDalPrimoPiano(c)) return;
        const r = rv(c) * 1.06;
        const v = diff(occhio, c.pos);
        const l = lung(v);
        if (l < r && l > 0) {
          const fuori = somma(c.pos, per(v, r / l));
          occhio[0] = fuori[0];
          occhio[1] = fuori[1];
          occhio[2] = fuori[2];
        }
      });
      stato.occhio = occhio;
      stato.centro = centro;
      const near = Math.max(0.0005, dist * 0.02);
      const far = dist + 900;
      const proj = mat4Prospettiva(45 * RAD, stato.w / stato.h, near, far);
      // Pannelli e barre coprono parte della scena: il corpo scelto si mostra
      // al centro dello spazio libero (inquadra). Si sposta l'immagine, non la
      // camera: proiezioni, etichette e tocchi restano coerenti.
      if (stato.inquadro && !stato.confronto) {
        const sx = 2 * stato.inquadro[0] / stato.w - 1;
        const sy = 1 - 2 * stato.inquadro[1] / stato.h;
        for (let k = 0; k < 4; k++) {
          proj[k * 4] += sx * proj[k * 4 + 3];
          proj[k * 4 + 1] += sy * proj[k * 4 + 3];
        }
      }
      const vista = mat4Guarda(occhio, centro, [0, 1, 0]);
      stato.vp = mat4Mul(proj, vista);
      stato.vista = vista;
    }

    function proietta(p) {
      const m = stato.vp;
      const x = m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12];
      const y = m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13];
      const w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15];
      if (w <= 0) return null;
      return { x: (x / w * 0.5 + 0.5) * stato.w, y: (1 - (y / w * 0.5 + 0.5)) * stato.h, w };
    }

    // Raggio apparente in pixel di una sfera di raggio r a distanza w.
    function pixelRaggio(r, w) {
      return (r / w) * (stato.h / 2) / Math.tan(22.5 * RAD);
    }

    return { visibile, rv, puntoBersaglio, aggiornaCamera, proietta, pixelRaggio };
  };
})();
