// «Meno animazioni» del pannello Info nelle pagine in cartella (atlanti 3D,
// cartine, Maple Farm), che non caricano shared.js. Quelle pagine leggono gia'
// la preferenza di sistema, nel CSS e con matchMedia: con la scelta del sito
// attiva, qui la stessa condizione diventa sempre vera. Va caricato dopo i
// fogli di stile e prima degli script della pagina.
(function () {
  'use strict';

  let scelta = null;
  try {
    scelta = localStorage.getItem('scuolaAmica_motion_v1');
  } catch {
    // Archivio bloccato: vale la preferenza di sistema.
  }
  if (scelta !== 'reduce') return;

  const sempre = (condizione) => String(condizione).replace(/\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/g, '(min-width: 0px)');
  const media = window.matchMedia.bind(window);
  window.matchMedia = (condizione) => media(sempre(condizione));

  const applica = () => {
    for (const foglio of document.styleSheets) {
      for (const regola of foglio.cssRules) {
        if (regola.media && regola.media.mediaText.includes('prefers-reduced-motion')) regola.media.mediaText = sempre(regola.media.mediaText);
      }
    }
  };
  applica();
  // Le cartine aggiungono advisors.css piu' tardi.
  document.addEventListener('load', applica, true);
})();
