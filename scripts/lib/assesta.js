'use strict';

// Le etichette delle pagine 3D si spostano finche' la scena non e' pronta: si
// misura quando i pulsanti restano fermi per mezzo secondo (al massimo 10).
async function assesta(page) {
  // Dietro la schermata di caricamento i pulsanti sono gia' fermi: prima deve
  // sparire. Su una macchina lenta (CI) l'Everest ci mette piu' della rete.
  await page.waitForFunction(() => [...document.querySelectorAll('#progress, #loading, #loader')]
    .every((e) => !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })), null, { timeout: 60000 });
  let prima = '';
  for (let i = 0; i < 20; i += 1) {
    const ora = await page.locator('button').evaluateAll((els) => els.map((e) => {
      const r = e.getBoundingClientRect();
      return [r.x, r.y, r.width].map(Math.round).join();
    }).join(' '));
    if (ora === prima) return;
    prima = ora;
    await page.waitForTimeout(500);
  }
}

module.exports = { assesta };
