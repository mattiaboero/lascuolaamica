// Disegno del motore del Sistema Solare 3D: corpi, modelli delle sonde,
// anelli, scie, eliopausa, orbite, fasce e alone del Sole, piu' disegna(),
// che compone il fotogramma. crea() in js/sistema-solare-motore.js chiama
// SA.ssDisegno con il contesto WebGL, i programmi compilati, i corpi, lo
// stato e le funzioni di texture, geometria e camera.
(function () {
  'use strict';

  const SA = window.SA = window.SA || {};

  const {
    RAD, somma, diff, per, punto, vett, lung, norm, glDa, mat4Identita, mat4Mul, mat4Assi, posizioneKepler,
    elementiKepler, nelPiano, interpola, scalaDistanza, scalaLuna,
  } = SA.ssCalcolo();
  const { meshDa, bufferLinea, casuale } = SA.ssGpu();

  SA.ssDisegno = function creaDisegno({ opz, gl, canvas, rapportoPixel, progCorpo, progAnello, progLinea, progAlone, progModello, sfera, quadAlone, traiettorie, corpi, stato, SOGLIA_GRANDE, caricaTexture, basePiano, posizioneVera, visivaSonda, getFasce, visibile, rv, proietta, pixelRaggio }) {
    /* ---------------------------------------------------- disegno */

    function attiva(prog, mesh) {
      gl.useProgram(prog.p);
      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.bPos);
      gl.enableVertexAttribArray(prog.a.aPos);
      gl.vertexAttribPointer(prog.a.aPos, 3, gl.FLOAT, false, 0, 0);
      if (prog.a.aUv !== undefined) {
        gl.bindBuffer(gl.ARRAY_BUFFER, mesh.bUv);
        gl.enableVertexAttribArray(prog.a.aUv);
        gl.vertexAttribPointer(prog.a.aUv, 2, gl.FLOAT, false, 0, 0);
      }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.bIdx);
    }

    function scalaCorpo(c) {
      // Corpi non sferici: ellissoide con i tre diametri veri, scalato perche'
      // il raggio medio coincida con quello visivo.
      const a = c.dati.assi_km;
      const r = rv(c);
      if (!a) return [r, r, r];
      const media = Math.cbrt(a[0] * a[1] * a[2]) / 2;
      const k = r / media;
      return [a[0] / 2 * k, a[1] / 2 * k, a[2] / 2 * k];
    }

    function caricaModello(c) {
      if (c.modelloStato) return;
      c.modelloStato = 'carico';
      fetch((opz.cartellaTexture || '') + c.dati.modello.file)
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.status))))
        .then((buf) => {
          const b = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, b);
          gl.bufferData(gl.ARRAY_BUFFER, buf, gl.STATIC_DRAW);
          c.modelloBuf = { b, n: buf.byteLength / 10 };
          c.modelloStato = 'pronto';
          stato.sporco = true;
        })
        .catch(() => { c.modelloStato = 'errore'; });
    }

    function disegnaModelli() {
      corpi.forEach((c) => {
        if (!c.dati.modello || !visibile(c)) return;
        const pr = proietta(c.pos);
        if (!pr) return;
        if (pixelRaggio(rv(c), pr.w) > 1 || c.dati.id === stato.bersaglio) caricaModello(c);
        if (c.modelloStato !== 'pronto') return;
        const r = rv(c);
        const modello = mat4Assi(c.assi[0], c.assi[1], c.assi[2], r, r, r, c.pos);
        gl.useProgram(progModello.p);
        gl.bindBuffer(gl.ARRAY_BUFFER, c.modelloBuf.b);
        gl.enableVertexAttribArray(progModello.a.aPos);
        gl.vertexAttribPointer(progModello.a.aPos, 3, gl.SHORT, true, 10, 0);
        gl.enableVertexAttribArray(progModello.a.aNor);
        gl.vertexAttribPointer(progModello.a.aNor, 3, gl.BYTE, true, 10, 6);
        gl.enableVertexAttribArray(progModello.a.aCol);
        gl.vertexAttribPointer(progModello.a.aCol, 1, gl.UNSIGNED_BYTE, false, 10, 9);
        gl.uniformMatrix4fv(progModello.u.uModello, false, modello);
        gl.uniformMatrix4fv(progModello.u.uMvp, false, mat4Mul(stato.vp, modello));
        gl.uniform3fv(progModello.u.uSole, corpi.get('sole') ? corpi.get('sole').pos : [0, 0, 0]);
        const tav = new Float32Array(48);
        c.dati.modello.tavolozza.slice(0, 16).forEach((col, k) => tav.set(col, k * 3));
        gl.uniform3fv(progModello.u['uTav[0]'], tav);
        gl.drawArrays(gl.TRIANGLES, 0, c.modelloBuf.n);
        gl.disableVertexAttribArray(progModello.a.aNor);
        gl.disableVertexAttribArray(progModello.a.aCol);
      });
    }

    // Nel primo piano della ISS la Terra non si disegna: la camera e' a pochi
    // raggi della stazione e il pianeta riempirebbe o taglierebbe la scena.
    // Il segmento dalla camera al punto passa dentro la sfera del corpo g?
    function copertoDa(g, p) {
      const d = diff(p, stato.occhio);
      const L = lung(d);
      if (!L) return false;
      const u = per(d, 1 / L);
      const oc = diff(g.pos, stato.occhio);
      const t = punto(oc, u);
      if (t <= 0 || t >= L) return false;
      const r = rv(g);
      return lung(diff(oc, per(u, t))) < r && t < L - r * 0.05;
    }

    function nascostoDalPrimoPiano(c) {
      const b = corpi.get(stato.bersaglio);
      return !!(b && b.dati.tipo === 'stazione' && b.dati.genitore === c.dati.id && !stato.transizione);
    }

    function disegnaCorpi() {
      attiva(progCorpo, sfera);
      gl.uniform3fv(progCorpo.u.uSole, corpi.get('sole') ? corpi.get('sole').pos : [0, 0, 0]);
      gl.uniform1i(progCorpo.u.uTex, 0);
      corpi.forEach((c) => {
        if (!visibile(c) || c.dati.modello || nascostoDalPrimoPiano(c)) return;
        const pr = proietta(c.pos);
        if (!pr) return;
        const px = pixelRaggio(rv(c), pr.w);
        // Nessuna mappa prima del primo disegno: la scena compare subito.
        if (stato.disegnato && (px > 3 || c.dati.id === stato.bersaglio)) {
          caricaTexture(c, false);
          // La grande solo se il disco tocca lo schermo: un corpo vicino alla
          // camera ma fuori inquadratura ha un raggio enorme e non si vede.
          const inQuadro = pr.x > -px && pr.x < stato.w + px && pr.y > -px && pr.y < stato.h + px;
          if ((px > SOGLIA_GRANDE && inQuadro) || c.dati.id === stato.bersaglio) caricaTexture(c, true);
        }
        const s = scalaCorpo(c);
        const modello = mat4Assi(c.assi[0], c.assi[1], c.assi[2], s[0], s[1], s[2], c.pos);
        gl.uniformMatrix4fv(progCorpo.u.uModello, false, modello);
        gl.uniformMatrix4fv(progCorpo.u.uMvp, false, mat4Mul(stato.vp, modello));
        gl.uniform3fv(progCorpo.u.uScalaInv2, [1 / (s[0] * s[0]), 1 / (s[1] * s[1]), 1 / (s[2] * s[2])]);
        const haTex = c.texStato === 'pronta';
        gl.uniform1f(progCorpo.u.uHaTex, haTex ? 1 : 0);
        if (haTex) {
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, c.tex);
        }
        // La mesh ha la longitudine -180° sul bordo sinistro: una mappa con L
        // gradi al centro va spostata di L/360.
        gl.uniform1f(progCorpo.u.uLonU, -(c.dati.tex_lon_centro || 0) / 360);
        // Senza una mappa vera il corpo resta grigio neutro, a meno che i dati
        // diano un colore misurato (Urano, Nettuno): non si inventa un colore
        // che nessuno ha visto.
        gl.uniform3fv(progCorpo.u.uColore, c.dati.tipo === 'buco-nero' ? [0, 0, 0] : (c.dati.colore || [0.55, 0.55, 0.55]));
        gl.uniform1f(progCorpo.u.uEmissivo, c.dati.tipo === 'stella' ? 2 : (c.dati.tipo === 'buco-nero' ? 1 : 0));
        gl.uniform3fv(progCorpo.u.uOcchio, stato.occhio);
        gl.uniform1f(progCorpo.u.uAmbiente, stato.confronto ? 0.55 : 0.08);
        gl.drawElements(gl.TRIANGLES, sfera.n, gl.UNSIGNED_SHORT, 0);
      });
      // Gli altri programmi usano solo aPos: l'attributo delle coordinate di
      // texture non deve restare acceso su un buffer che non e' il loro.
      gl.disableVertexAttribArray(progCorpo.a.aUv);
    }

    // Anelli: una corona per anello, costruita una volta nello spazio del
    // corpo (piano equatoriale) con i raggi visivi.
    const corone = new Map();
    function corona(c, r) {
      const k = c.dati.id + ':' + r.nome;
      if (corone.has(k)) return corone.get(k);
      const kR = c.raggioVis / c.dati.raggio_km;
      const ri = r.interno_km * kR;
      const re = r.esterno_km * kR;
      const n = 160;
      if (ri === re) {
        // Anello stretto: una linea al raggio vero, senza larghezza inventata.
        const punti = [];
        for (let j = 0; j <= n; j++) {
          const t = (j / n) * 2 * Math.PI;
          punti.push(ri * Math.cos(t), ri * Math.sin(t), 0);
        }
        const linea = bufferLinea(gl, punti);
        corone.set(k, linea);
        return linea;
      }
      const pos = [];
      const uv = [];
      for (let j = 0; j <= n; j++) {
        const t = (j / n) * 2 * Math.PI;
        pos.push(ri * Math.cos(t), ri * Math.sin(t), 0, re * Math.cos(t), re * Math.sin(t), 0);
        uv.push(0, j / n, 1, j / n);
      }
      const idx = [];
      for (let j = 0; j < n; j++) {
        const a = j * 2;
        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
      const mesh = meshDa(gl, pos, uv, idx);
      corone.set(k, mesh);
      return mesh;
    }

    function disegnaCorone() {
      gl.useProgram(progAnello.p);
      corpi.forEach((c) => {
        const an = c.dati.anelli;
        if (!an || !an.length || !visibile(c)) return;
        const a = c.assi;
        const k = rv(c) / c.raggioVis;
        const modello = mat4Assi(a[0], a[1], a[2], k, k, k, c.pos);
        gl.uniformMatrix4fv(progAnello.u.uMvp, false, mat4Mul(stato.vp, modello));
        for (const r of an) {
          const mesh = corona(c, r);
          if (mesh.b) {
            gl.useProgram(progLinea.p);
            gl.uniformMatrix4fv(progLinea.u.uMvp, false, mat4Mul(stato.vp, modello));
            gl.uniform4fv(progLinea.u.uColore, [0.8, 0.78, 0.72, r.alfa]);
            gl.bindBuffer(gl.ARRAY_BUFFER, mesh.b);
            gl.enableVertexAttribArray(progLinea.a.aPos);
            gl.vertexAttribPointer(progLinea.a.aPos, 3, gl.FLOAT, false, 0, 0);
            gl.drawArrays(gl.LINE_STRIP, 0, mesh.n);
            gl.useProgram(progAnello.p);
            gl.uniformMatrix4fv(progAnello.u.uMvp, false, mat4Mul(stato.vp, modello));
            continue;
          }
          gl.bindBuffer(gl.ARRAY_BUFFER, mesh.bPos);
          gl.enableVertexAttribArray(progAnello.a.aPos);
          gl.vertexAttribPointer(progAnello.a.aPos, 3, gl.FLOAT, false, 0, 0);
          gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.bIdx);
          gl.uniform3fv(progAnello.u.uColore, [0.75, 0.72, 0.66]);
          gl.uniform1f(progAnello.u.uAlfa, r.alfa);
          gl.drawElements(gl.TRIANGLES, mesh.n, gl.UNSIGNED_SHORT, 0);
        }
      });
    }

    const ROSA = [1.0, 0.42, 0.76];

    // La ISS e' minuscola: dietro di lei una scia rosa (l'ultimo quarto di
    // giro), e un punto rosa quando e' troppo piccola per vedere il modello.
    function disegnaScia() {
      corpi.forEach((c) => {
        if (c.dati.tipo !== 'stazione' || !c.orbita || !visibile(c)) return;
        const g = corpi.get(c.dati.genitore);
        if (lung(diff(stato.occhio, g.pos)) > g.raggioVis * 120) return;
        const o = c.dati.orbita;
        const el = elementiKepler(o, stato.jd + (stato.estetico ? c.scartoOrbita : 0));
        const b = basePiano(o.piano);
        const punti = [];
        const PASSI = 48;
        for (let k = 0; k <= PASSI; k++) {
          const M = el.M - (1 - k / PASSI) * (Math.PI / 2);
          let p = posizioneKepler(el.a, el.e, el.i, el.nodo, el.w, M);
          if (b) p = nelPiano(b, p);
          const q = somma(g.pos, glDa(per(p, g.raggioVis / g.dati.raggio_km)));
          punti.push(q[0], q[1], q[2]);
        }
        if (!c.sciaBuf) c.sciaBuf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, c.sciaBuf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(punti), gl.DYNAMIC_DRAW);
        gl.useProgram(progLinea.p);
        gl.enableVertexAttribArray(progLinea.a.aPos);
        gl.vertexAttribPointer(progLinea.a.aPos, 3, gl.FLOAT, false, 0, 0);
        gl.uniformMatrix4fv(progLinea.u.uMvp, false, stato.vp);
        // Tre passate sempre piu' corte: la scia sfuma verso la coda.
        [[0, 0.35], [16, 0.6], [32, 1.0]].forEach(([da, alfa]) => {
          gl.uniform4fv(progLinea.u.uColore, [ROSA[0], ROSA[1], ROSA[2], alfa]);
          gl.drawArrays(gl.LINE_STRIP, da, PASSI + 1 - da);
        });
        const pr = proietta(c.pos);
        if (pr && pixelRaggio(rv(c), pr.w) < 16 && stato.bersaglio !== c.dati.id) {
          gl.uniform1f(progLinea.u.uPunto, rapportoPixel() * 10);
          gl.uniform4fv(progLinea.u.uColore, [ROSA[0], ROSA[1], ROSA[2], 1]);
          gl.drawArrays(gl.POINTS, PASSI, 1);
        }
      });
    }

    // Scia delle sonde: tutti i punti della traiettoria (piu' quelli fitti dei
    // sorvoli) gia' nella posizione disegnata, calcolati una volta. Si disegna
    // la parte fino al giorno mostrato, piu' l'ultimo tratto fino alla sonda.
    function preparaScia(c) {
      const T = traiettorie[c.dati.id];
      const tempi = [];
      for (let i = 0; i < T.punti.length; i += 4) tempi.push(T.punti[i]);
      for (const sv of T.sorvoli || []) for (let i = 0; i < sv.punti.length; i += 4) tempi.push(sv.punti[i]);
      tempi.sort((a, b) => a - b);
      const unici = tempi.filter((t, k) => k === 0 || t - tempi[k - 1] > 1e-6);
      // Posizione disegnata di un pianeta, o di una luna attorno al suo
      // pianeta (Titano), in un giorno qualsiasi (tempo vero).
      const pianetaIl = (g, jd) => {
        const v = posizioneVera(g, jd);
        const r = lung(v);
        if (g.dati.orbita && g.dati.orbita.tipo === 'luna') {
          const gg = corpi.get(g.dati.genitore);
          return somma(pianetaIl(gg, jd), glDa(per(v, scalaLuna(r, gg.dati.raggio_km, gg.raggioVis) / (r || 1))));
        }
        return glDa(per(v, scalaDistanza(r) / (r || 1)));
      };
      const punti = [];
      for (const t of unici) {
        const q = visivaSonda(c, t, interpola(T.punti, t), pianetaIl);
        punti.push(q[0], q[1], q[2]);
      }
      c.scia = { tempi: unici, punti: new Float32Array(punti), buf: bufferLinea(gl, punti), coda: gl.createBuffer() };
    }

    // Eliopausa, il confine della bolla del Sole: una sfera di puntini alla
    // distanza dove l'ha attraversata Voyager 1. E' un disegno: la bolla vera
    // non e' una sfera ma e' schiacciata davanti e allungata dietro.
    function disegnaEliopausa() {
      if (!stato.eliopausa) return;
      if (!stato.eliopausa.buf) {
        const rnd = casuale(42);
        const R = scalaDistanza(stato.eliopausa.ua);
        const punti = [];
        for (let k = 0; k < 2600; k++) {
          const z = rnd() * 2 - 1;
          const t = rnd() * 2 * Math.PI;
          const q = Math.sqrt(1 - z * z);
          punti.push(R * q * Math.cos(t), R * z, R * q * Math.sin(t));
        }
        stato.eliopausa.buf = bufferLinea(gl, punti);
      }
      gl.useProgram(progLinea.p);
      gl.enableVertexAttribArray(progLinea.a.aPos);
      gl.uniformMatrix4fv(progLinea.u.uMvp, false, stato.vp);
      gl.uniform1f(progLinea.u.uPunto, rapportoPixel() * 1.6);
      gl.uniform4fv(progLinea.u.uColore, [0.45, 0.7, 1.0, 0.55]);
      gl.bindBuffer(gl.ARRAY_BUFFER, stato.eliopausa.buf.b);
      gl.vertexAttribPointer(progLinea.a.aPos, 3, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.POINTS, 0, stato.eliopausa.buf.n);
    }

    function disegnaSonde() {
      corpi.forEach((c) => {
        if (c.dati.tipo !== 'sonda' || !visibile(c)) return;
        if (!c.scia) preparaScia(c);
        const tempi = c.scia.tempi;
        if (stato.jd <= tempi[0]) return;
        let k = 0;
        let hi = tempi.length - 1;
        while (k < hi) {
          const mid = (k + hi + 1) >> 1;
          if (tempi[mid] <= stato.jd) k = mid; else hi = mid - 1;
        }
        const col = c.dati.colore_scia || [1, 1, 1];
        gl.useProgram(progLinea.p);
        gl.enableVertexAttribArray(progLinea.a.aPos);
        gl.uniformMatrix4fv(progLinea.u.uMvp, false, stato.vp);
        gl.uniform4fv(progLinea.u.uColore, [col[0], col[1], col[2], 0.9]);
        gl.bindBuffer(gl.ARRAY_BUFFER, c.scia.buf.b);
        gl.vertexAttribPointer(progLinea.a.aPos, 3, gl.FLOAT, false, 0, 0);
        if (k > 0) gl.drawArrays(gl.LINE_STRIP, 0, k + 1);
        // Ultimo tratto: dall'ultimo punto della tabella alla sonda.
        const P = c.scia.punti;
        gl.bindBuffer(gl.ARRAY_BUFFER, c.scia.coda);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([P[k * 3], P[k * 3 + 1], P[k * 3 + 2], c.pos[0], c.pos[1], c.pos[2]]), gl.DYNAMIC_DRAW);
        gl.vertexAttribPointer(progLinea.a.aPos, 3, gl.FLOAT, false, 0, 0);
        gl.drawArrays(gl.LINE_STRIP, 0, 2);
        // Puntino luminoso quando il modello e' troppo piccolo per vedersi.
        const pr = proietta(c.pos);
        if (pr && pixelRaggio(rv(c), pr.w) < 10) {
          gl.uniform1f(progLinea.u.uPunto, rapportoPixel() * 9);
          gl.uniform4fv(progLinea.u.uColore, [col[0], col[1], col[2], 1]);
          gl.drawArrays(gl.POINTS, 1, 1);
        }
      });
    }

    const COLORI_ORBITA = {
      pianeta: [0.55, 0.75, 1.0, 0.45],
      'pianeta-nano': [0.95, 0.75, 0.45, 0.4],
      luna: [0.8, 0.8, 0.8, 0.3],
      asteroide: [0.7, 0.65, 0.6, 0.35],
      'oggetto-kuiper': [0.7, 0.65, 0.6, 0.35],
      cometa: [0.5, 0.95, 0.9, 0.4]
    };

    function disegnaOrbite() {
      if (!stato.filtri.orbite || stato.confronto) return;
      gl.useProgram(progLinea.p);
      gl.enableVertexAttribArray(progLinea.a.aPos);
      corpi.forEach((c) => {
        if (!c.orbita || !visibile(c)) return;
        const evid = stato.evidenzia === c.dati.id;
        // Le orbite delle lune solo quando la camera e' vicina al pianeta.
        if (c.orbita.relativa) {
          const g = corpi.get(c.dati.genitore);
          if (!evid && lung(diff(stato.occhio, g.pos)) > g.raggioVis * 60) return;
        }
        const modello = c.orbita.relativa
          ? mat4Assi([1, 0, 0], [0, 1, 0], [0, 0, 1], 1, 1, 1, corpi.get(c.dati.genitore).pos)
          : mat4Identita();
        gl.uniformMatrix4fv(progLinea.u.uMvp, false, mat4Mul(stato.vp, modello));
        const col = evid ? [1.0, 0.85, 0.2, 1.0] : (COLORI_ORBITA[c.dati.tipo] || [0.7, 0.7, 0.7, 0.3]);
        if (c.dati.tipo === 'stazione') { col[0] = ROSA[0]; col[1] = ROSA[1]; col[2] = ROSA[2]; col[3] = 0.55; }
        gl.uniform4fv(progLinea.u.uColore, col);
        gl.bindBuffer(gl.ARRAY_BUFFER, c.orbita.buf.b);
        gl.vertexAttribPointer(progLinea.a.aPos, 3, gl.FLOAT, false, 0, 0);
        gl.drawArrays(gl.LINE_STRIP, 0, c.orbita.buf.n);
      });
    }

    function disegnaFasce() {
      if (!stato.filtri.fasce || stato.confronto) return;
      gl.useProgram(progLinea.p);
      gl.enableVertexAttribArray(progLinea.a.aPos);
      gl.uniformMatrix4fv(progLinea.u.uMvp, false, stato.vp);
      gl.uniform1f(progLinea.u.uPunto, rapportoPixel() * 1.2);
      for (const { buf } of getFasce()) {
        gl.uniform4fv(progLinea.u.uColore, [0.75, 0.7, 0.62, 0.55]);
        gl.bindBuffer(gl.ARRAY_BUFFER, buf.b);
        gl.vertexAttribPointer(progLinea.a.aPos, 3, gl.FLOAT, false, 0, 0);
        gl.drawArrays(gl.POINTS, 0, buf.n);
      }
    }

    // Alone del Sole e, in confronto, del buco nero (gas caldo attorno
    // all'orizzonte: e' un disegno e la scheda lo dice).
    function disegnaAlone() {
      corpi.forEach((c) => {
        if (c.dati.tipo === 'stella') alone(c, 2.6, [1.0, 0.62, 0.2], 0.6);
        else if (c.dati.tipo === 'buco-nero') alone(c, 3.2, [1.0, 0.55, 0.15], 0.9);
      });
    }

    function alone(sole, raggio, colore, forza) {
      if (!visibile(sole)) return;
      gl.useProgram(progAlone.p);
      gl.bindBuffer(gl.ARRAY_BUFFER, quadAlone);
      gl.enableVertexAttribArray(progAlone.a.aAngolo);
      gl.vertexAttribPointer(progAlone.a.aAngolo, 2, gl.FLOAT, false, 0, 0);
      const v = stato.vista;
      gl.uniformMatrix4fv(progAlone.u.uVp, false, stato.vp);
      gl.uniform3fv(progAlone.u.uCentro, sole.pos);
      gl.uniform3fv(progAlone.u.uDestra, [v[0], v[4], v[8]]);
      gl.uniform3fv(progAlone.u.uSu, [v[1], v[5], v[9]]);
      gl.uniform1f(progAlone.u.uRaggio, rv(sole) * raggio);
      gl.uniform3fv(progAlone.u.uColore, colore);
      gl.uniform1f(progAlone.u.uForza, forza);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    function disegna() {
      gl.viewport(0, 0, canvas.width, canvas.height);
      // In confronto lo sfondo e' piu' chiaro: il buco nero deve vedersi.
      if (stato.confronto) gl.clearColor(0.11, 0.13, 0.2, 1);
      else gl.clearColor(0.01, 0.015, 0.035, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      gl.enable(gl.CULL_FACE);
      gl.cullFace(gl.BACK);
      gl.frontFace(gl.CCW);
      disegnaCorpi();
      gl.disable(gl.CULL_FACE);
      disegnaModelli();
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      disegnaCorone();
      disegnaOrbite();
      disegnaScia();
      disegnaSonde();
      disegnaEliopausa();
      disegnaFasce();
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
      disegnaAlone();
      gl.depthMask(true);
    }

    // Da dove guardare un corpo appena scelto: dal lato illuminato, un po' di
    // fianco e un po' dall'alto. Per i pianeti con anelli, a 55° dal polo,
    // altrimenti gli anelli possono capitare di taglio e sparire.
    function puntaCamera(c, conAnelli) {
      const sole = corpi.get('sole');
      const versoSole = norm(diff(sole ? sole.pos : [0, 0, 0], c.pos));
      let d;
      if (c.dati.tipo === 'sonda') {
        // Da dietro la sonda, rivolti verso il Sole: la stessa vista da cui
        // Voyager 1 ha fotografato il «pallido puntino azzurro».
        d = norm(somma(per(versoSole, -1), [0, 0.3, 0]));
      } else if (c.dati.tipo === 'stazione') {
        // Da sopra la stazione, dal lato dello spazio e un po' verso il Sole:
        // la Terra resta sotto, lontana dalla camera.
        const g = corpi.get(c.dati.genitore);
        const su = norm(diff(c.pos, g.pos));
        const laterale = norm(diff(versoSole, per(su, punto(versoSole, su))));
        d = norm(somma(per(su, 0.7), per(laterale, 0.7)));
      } else if (conAnelli && c.assi) {
        const P = c.assi[2];
        const perp = norm(diff(versoSole, per(P, punto(versoSole, P))));
        const lato = punto(P, [0, 1, 0]) >= 0 ? 1 : -1;
        d = norm(somma(per(P, lato * Math.cos(55 * RAD)), per(perp, Math.sin(55 * RAD))));
      } else {
        const fianco = norm(vett([0, 1, 0], versoSole));
        d = norm(somma(somma(per(versoSole, 0.85), per(fianco, 0.45)), [0, 0.3, 0]));
      }
      stato.camPitch = Math.max(-1.45, Math.min(1.45, Math.asin(d[1])));
      stato.camYaw = Math.atan2(d[0], d[2]);
    }

    return { copertoDa, nascostoDalPrimoPiano, disegna, puntaCamera };
  };
})();
