// Acqua delle pozzanghere del bosco. js/bosco.js lo carica prima di se' e usa
// SA.boscoWater come costruttore Water: comportamento invariato.
(function () {
  'use strict';

  const SA = window.SA = window.SA || {};

  // Equazione d'onda alle differenze finite. Ogni perturbazione si propaga ai
  // vicini, rimbalza sulla riva e perde energia con lo smorzamento.
  function Water(width, height) {
    this.width = width;
    this.height = height;
    this.front = new Float32Array(width * height);
    this.back = new Float32Array(width * height);
    this.mask = new Uint8Array(width * height);
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const nx = (x - width / 2) / (width / 2 - 4);
        const ny = (y - height / 2) / (height / 2 - 5);
        const angle = Math.atan2(ny, nx);
        this.mask[y * width + x] =
          nx * nx + ny * ny < 1 + 0.065 * Math.sin(angle * 7) + 0.035 * Math.cos(angle * 11) ? 1 : 0;
      }
    }
  }

  Water.prototype.disturb = function (x, y, force, radius) {
    const f = force === undefined ? 4 : force;
    const r = radius === undefined ? 3 : radius;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const px = Math.round(x + dx);
        const py = Math.round(y + dy);
        if (px < 1 || py < 1 || px >= this.width - 1 || py >= this.height - 1) continue;
        const i = py * this.width + px;
        const distance = Math.hypot(dx, dy);
        if (this.mask[i] && distance <= r) this.front[i] += f * (1 - distance / (r + 1));
      }
    }
  };

  Water.prototype.step = function () {
    const w = this.width;
    const a = this.front;
    const b = this.back;
    for (let i = w + 1; i < a.length - w - 1; i++) {
      b[i] = this.mask[i]
        ? Math.max(-18, Math.min(18, ((a[i - 1] + a[i + 1] + a[i - w] + a[i + w]) * 0.5 - b[i]) * 0.972))
        : 0;
    }
    this.front = b;
    this.back = a;
  };

  SA.boscoWater = Water;
})();
