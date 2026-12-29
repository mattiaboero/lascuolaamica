// Pulsante #spin di cellula-umana/ e fiume-dalla-montagna-al-mare/: avvia e
// ferma la rotazione del modello, e il testo passa da «Ruota» o «Gira» a
// «Pausa». Nei progetti il nome accessibile resta «Rotazione automatica», che
// non contiene il testo visibile (WCAG 2.5.3): qui cambia insieme al testo. Via
// aria-pressed, che con un nome che cambia direbbe «Pausa, premuto».
import { readFile } from 'node:fs/promises';

const cambia = (src, da, a) => {
  if (src.split(da).length !== 2) throw new Error('sorgente cambiata, atteso una volta: ' + da);
  return src.replace(da, () => a);
};

export const pulsanteRotazione = (avvia, ferma) => ({
  plugin: {
    name: 'pulsante-rotazione',
    setup(b) {
      b.onLoad({ filter: /[\\/]src[\\/]app\.js$/ }, async (args) => ({
        contents: cambia(await readFile(args.path, 'utf8'), "btn.setAttribute('aria-pressed',String(on));",
          `btn.classList.toggle('on',on);btn.title=on?${JSON.stringify(ferma)}:${JSON.stringify(avvia)};btn.setAttribute('aria-label',btn.title);`),
        loader: 'js',
      }));
    },
  },
  html: (src) => cambia(src, 'title="Rotazione automatica" aria-label="Rotazione automatica" aria-pressed="false"', `title="${avvia}" aria-label="${avvia}"`),
  css: (src) => cambia(src, '.tool[aria-pressed=true] .icon{', '.tool[aria-pressed=true] .icon,#spin.on .icon{'),
});
