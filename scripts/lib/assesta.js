'use strict';

// Le etichette delle pagine 3D si spostano finche' la scena non e' pronta: si
// misura quando i pulsanti restano fermi per mezzo secondo (al massimo 10).
async function assesta(page) {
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
