// Texture del motore del Sistema Solare 3D: le mappe dei corpi in due livelli
// (bassa subito, grande quando il corpo e' vicino), decodificate fuori dal
// ciclo e caricate sulla GPU un po' per fotogramma. crea() in
// js/sistema-solare-motore.js chiama SA.ssTexture con il contesto WebGL e lo
// stato della scena.
(function () {
  'use strict';

  const SA = window.SA = window.SA || {};

  SA.ssTexture = function creaTexture({ opz, gl, stato, sveglia }) {
    /* ---------------------------------------------------- texture */

    // Mappe in due livelli: prima la bassa (512x256, pochi KB, in basse/),
    // la grande solo quando il corpo e' grande sullo schermo o e' il
    // bersaglio. Le immagini si decodificano fuori dal ciclo; texImage2D e
    // generateMipmap sono sincroni, quindi una sola mappa per fotogramma.
    const SOGLIA_GRANDE = 130;   // raggio in pixel CSS oltre cui serve la grande
    const codaTexture = [];
    let texInArrivo = 0;         // immagini chieste e non ancora decodificate

    // Con un <img> texImage2D ridecodifica la mappa sul main thread anche dopo
    // decode(): 50 ms e piu' per le grandi, a meta' di un volo. Un ImageBitmap
    // si decodifica in un altro thread e si carica com'e'. Dove manca
    // createImageBitmap (o non accetta il blob) si torna all'<img>.
    function decodificaImg(url) {
      const img = new Image();
      img.decoding = 'async';
      img.src = url;
      return (img.decode ? img.decode() : new Promise((ok, no) => { img.onload = ok; img.onerror = no; })).then(() => img);
    }

    function decodifica(url) {
      if (typeof window.createImageBitmap !== 'function') return decodificaImg(url);
      return fetch(url)
        .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(r.status))))
        .then((b) => window.createImageBitmap(b))
        .catch(() => decodificaImg(url));
    }

    function caricaTexture(c, grande) {
      const k = grande ? 'texGrande' : 'texBassa';
      if (c[k] !== 'no' || !c.dati.tex) return;
      c[k] = 'carico';
      texInArrivo++;
      const url = (opz.cartellaTexture || '') + (grande ? '' : 'basse/') + c.dati.tex;
      decodifica(url)
        .then((img) => { texInArrivo--; codaTexture.push({ c, img, grande }); sveglia(); })
        .catch(() => {
          texInArrivo--;
          sveglia();
          c[k] = 'errore';
          // Senza la bassa si ripiega sulla grande.
          if (!grande) caricaTexture(c, true);
        });
    }

    function caricaSullaGpu() {
      const { c, img, grande } = codaTexture.shift();
      c[grande ? 'texGrande' : 'texBassa'] = 'pronta';
      // Una bassa arrivata dopo la grande non serve piu'.
      if (!grande && c.texLivello === 'grande') {
        if (img.close) img.close();
        return;
      }
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      const pot = (n) => (n & (n - 1)) === 0;
      if (pot(img.width) && pot(img.height)) {
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      } else {
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      }
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      // REPEAT in orizzontale: le mappe con 180° al centro si spostano di
      // mezzo giro (uLonU) e devono richiudersi sul bordo.
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, pot(img.width) ? gl.REPEAT : gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      // L'ImageBitmap e' ormai sulla GPU: la copia in memoria si libera.
      if (img.close) img.close();
      // La bassa resta in uso finche' la grande non e' pronta: niente buchi.
      if (c.tex) gl.deleteTexture(c.tex);
      c.tex = t;
      c.texStato = 'pronta';
      c.texLivello = grande ? 'grande' : 'bassa';
      stato.sporco = true;
    }

    // Immagini chieste e non ancora decodificate, per il ciclo.
    const getTexInArrivo = () => texInArrivo;

    return { SOGLIA_GRANDE, codaTexture, getTexInArrivo, caricaTexture, caricaSullaGpu };
  };
})();
