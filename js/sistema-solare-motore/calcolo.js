// Calcoli del motore del Sistema Solare 3D, senza WebGL e senza stato: tempo
// (giorno giuliano), vettori, matrici, orbite di Kepler e di Standish, poli
// IAU, traiettorie delle sonde, scale visive e moto estetico.
// js/sistema-solare-motore.js lo carica prima di se' e chiama SA.ssCalcolo;
// scripts/check_sistema_solare.js carica tutti e due.
(function () {
  'use strict';

  const SA = window.SA = window.SA || {};

  SA.ssCalcolo = function creaCalcolo() {
    const RAD = Math.PI / 180;
    const OBLIQUITA = 23.4392911 * RAD; // obliquita' dell'eclittica a J2000 (IAU)
    const J2000 = 2451545.0;

    /* --------------------------------------------------------------- tempo */

    function jdDaData(date) {
      return date.getTime() / 86400000 + 2440587.5;
    }

    function dataDaJd(jd) {
      return new Date((jd - 2440587.5) * 86400000);
    }

    /* ------------------------------------------------------------ vettori */

    function somma(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
    function diff(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
    function per(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
    function punto(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
    function vett(a, b) {
      return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    }
    function lung(a) { return Math.hypot(a[0], a[1], a[2]); }
    function norm(a) {
      const l = lung(a) || 1;
      return [a[0] / l, a[1] / l, a[2] / l];
    }
    function mescola(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }

    // Equatoriale J2000 -> eclittica J2000.
    function eclDaEq(v) {
      const c = Math.cos(OBLIQUITA);
      const s = Math.sin(OBLIQUITA);
      return [v[0], v[1] * c + v[2] * s, -v[1] * s + v[2] * c];
    }

    // Eclittica -> spazio WebGL (y in alto).
    function glDa(v) { return [v[0], v[2], -v[1]]; }

    /* ------------------------------------------------------------ matrici */

    function mat4Identita() {
      return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
    }

    function mat4Mul(a, b) {
      const o = new Float32Array(16);
      for (let c = 0; c < 4; c++) {
        for (let r = 0; r < 4; r++) {
          o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
        }
      }
      return o;
    }

    function mat4Prospettiva(fovy, aspect, near, far) {
      const f = 1 / Math.tan(fovy / 2);
      const nf = 1 / (near - far);
      return new Float32Array([
        f / aspect, 0, 0, 0,
        0, f, 0, 0,
        0, 0, (far + near) * nf, -1,
        0, 0, 2 * far * near * nf, 0
      ]);
    }

    function mat4Guarda(occhio, centro, su) {
      const z = norm(diff(occhio, centro));
      const x = norm(vett(su, z));
      const y = vett(z, x);
      return new Float32Array([
        x[0], y[0], z[0], 0,
        x[1], y[1], z[1], 0,
        x[2], y[2], z[2], 0,
        -punto(x, occhio), -punto(y, occhio), -punto(z, occhio), 1
      ]);
    }

    // Matrice modello da tre assi (colonne), una scala per asse e una posizione.
    function mat4Assi(ax, ay, az, sx, sy, sz, pos) {
      return new Float32Array([
        ax[0] * sx, ax[1] * sx, ax[2] * sx, 0,
        ay[0] * sy, ay[1] * sy, ay[2] * sy, 0,
        az[0] * sz, az[1] * sz, az[2] * sz, 0,
        pos[0], pos[1], pos[2], 1
      ]);
    }

    /* ------------------------------------------------------------ orbite */

    function risolviKepler(M, e) {
      M = Math.atan2(Math.sin(M), Math.cos(M));
      let E = e < 0.8 ? M : (M < 0 ? -Math.PI : Math.PI);
      for (let k = 0; k < 50; k++) {
        const d = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
        E -= d;
        if (Math.abs(d) < 1e-12) break;
      }
      return E;
    }

    // Posizione nel piano dell'orbita ruotata con (nodo, inclinazione, argomento
    // del pericentro) nel piano di riferimento. Unita' quelle di a.
    function posizioneKepler(a, e, i, nodo, w, M) {
      const E = risolviKepler(M, e);
      const xp = a * (Math.cos(E) - e);
      const yp = a * Math.sqrt(1 - e * e) * Math.sin(E);
      const cw = Math.cos(w); const sw = Math.sin(w);
      const cn = Math.cos(nodo); const sn = Math.sin(nodo);
      const ci = Math.cos(i); const si = Math.sin(i);
      return [
        (cw * cn - sw * sn * ci) * xp + (-sw * cn - cw * sn * ci) * yp,
        (cw * sn + sw * cn * ci) * xp + (-sw * sn + cw * cn * ci) * yp,
        (sw * si) * xp + (cw * si) * yp
      ];
    }

    function elementiStandish(o, jd) {
      const T = (jd - J2000) / 36525;
      const v = (k) => o[k][0] + o[k][1] * T;
      const a = v('a');
      const e = v('e');
      const I = v('I') * RAD;
      const L = v('L');
      const wbar = v('wbar');
      const node = v('node');
      return { a, e, i: I, nodo: node * RAD, w: (wbar - node) * RAD, M: (L - wbar) * RAD };
    }

    function elementiKepler(o, jd) {
      return {
        a: o.a,
        e: o.e,
        i: o.i * RAD,
        // nodoRate: rotazione del piano dell'orbita (gradi al giorno), per la ISS.
        nodo: (o.node + (o.nodoRate || 0) * (jd - o.epoca)) * RAD,
        w: o.w * RAD,
        M: (o.M + o.n * (jd - o.epoca)) * RAD
      };
    }

    // Base di un piano di riferimento dato dal suo polo (RA, Dec equatoriali
    // J2000, gradi): asse x sul nodo ascendente del piano sull'equatore ICRF,
    // come nella convenzione IAU/JPL. Restituisce i tre assi in eclittica.
    function baseDaPolo(raDeg, decDeg) {
      const ra = raDeg * RAD;
      const dec = decDeg * RAD;
      const P = [Math.cos(dec) * Math.cos(ra), Math.cos(dec) * Math.sin(ra), Math.sin(dec)];
      const N = [-Math.sin(ra), Math.cos(ra), 0];
      const Y = vett(P, N);
      return [eclDaEq(N), eclDaEq(Y), eclDaEq(P)];
    }

    function nelPiano(base, v) {
      return [
        base[0][0] * v[0] + base[1][0] * v[1] + base[2][0] * v[2],
        base[0][1] * v[0] + base[1][1] * v[1] + base[2][1] * v[2],
        base[0][2] * v[0] + base[1][2] * v[1] + base[2][2] * v[2]
      ];
    }

    /* ------------------------------------------------- traiettorie (sonde) */

    // Le sonde non hanno un'orbita: hanno una tabella di posizioni vere (JPL
    // Horizons) [jd, x, y, z, jd, x, y, z, ...]. Fra due righe si interpola in
    // linea retta: le righe sono fitte (6 ore) vicino ai pianeti.
    function cercaRiga(punti, jd) {
      let lo = 0;
      let hi = punti.length / 4 - 1;
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1;
        if (punti[mid * 4] <= jd) lo = mid; else hi = mid;
      }
      return lo;
    }

    function interpola(punti, jd) {
      const n = punti.length / 4;
      if (jd <= punti[0]) return [punti[1], punti[2], punti[3]];
      if (jd >= punti[(n - 1) * 4]) return [punti[(n - 1) * 4 + 1], punti[(n - 1) * 4 + 2], punti[(n - 1) * 4 + 3]];
      const i = cercaRiga(punti, jd);
      const a = i * 4;
      const b = a + 4;
      const t = (jd - punti[a]) / (punti[b] - punti[a]);
      return [punti[a + 1] + (punti[b + 1] - punti[a + 1]) * t, punti[a + 2] + (punti[b + 2] - punti[a + 2]) * t, punti[a + 3] + (punti[b + 3] - punti[a + 3]) * t];
    }

    function liscio(a, b, x) {
      const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
      return t * t * (3 - 2 * t);
    }

    /* ------------------------------------------------------ scale visive */

    // Distanze dal Sole accorciate: 1 UA -> 18 unita', Nettuno (30 UA) -> ~83.
    function scalaDistanza(ua) {
      return ua <= 0 ? 0 : 18 * Math.pow(ua, 0.45);
    }

    // Raggi ingranditi: Terra -> ~0,47, Giove -> ~1,3, Sole -> ~3,4.
    function scalaRaggio(km) {
      return Math.max(0.03, 0.012 * Math.pow(km, 0.42));
    }

    // Distanza di una luna dal suo pianeta, in raggi visivi del pianeta.
    function scalaLuna(km, raggioPianetaKm, raggioPianetaVis) {
      const rapporto = Math.max(1, km / raggioPianetaKm);
      return raggioPianetaVis * (1 + 0.9 * Math.pow(rapporto, 0.4));
    }

    /* -------------------------------------------------- movimento estetico */

    // In modalita' estetica (quella di partenza) i corpi partono dalla posizione
    // vera del giorno scelto, ma poi si muovono a velocita' "da guardare": la
    // velocita' vera viene compressa con una potenza 0,35 e limitata, cosi' chi e'
    // piu' veloce resta piu' veloce ma tutto sta in un intervallo comodo.
    //   orbita:   gradi al secondo = 6 x n^0,35   (n in gradi al giorno), fra 0,6 e 9
    //             -> la Terra fa un giro attorno al Sole in un minuto, Nettuno in 6,
    //                la Luna, la ISS e Io in 40 secondi;
    //   rotazione: gradi al secondo = 0,75 x |W'|^0,35, fra 0,6 e 10
    //             -> la Terra fa un giro su se stessa in circa un minuto, Giove in 45
    //                secondi, Venere (al contrario) in 10 minuti.
    // Ogni corpo ha il suo "tempo": al giorno vero si aggiungono due scarti che
    // crescono con queste velocita' (vedi aggiornaPosizioni).
    function velocitaEstetica(gradiAlGiorno, k, min, max) {
      const n = Math.abs(gradiAlGiorno);
      if (!n) return 0;
      const gradiAlSecondo = Math.max(min, Math.min(max, k * Math.pow(n, 0.35)));
      return gradiAlSecondo / n; // giorni simulati per secondo, per questo corpo
    }

    function motoMedio(o) {
      if (!o) return 0;
      if (o.tipo === 'standish') return o.L[1] / 36525;
      return o.n || 0;
    }

    return { RAD, J2000, jdDaData, dataDaJd, somma, diff, per, punto, vett, lung, norm, mescola, eclDaEq, glDa, mat4Identita, mat4Mul, mat4Prospettiva, mat4Guarda, mat4Assi, risolviKepler, posizioneKepler, elementiStandish, elementiKepler, baseDaPolo, nelPiano, interpola, liscio, scalaDistanza, scalaRaggio, scalaLuna, velocitaEstetica, motoMedio };
  };
})();
