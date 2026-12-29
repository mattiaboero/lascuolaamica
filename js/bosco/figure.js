// Figure del bosco: font a pixel, primitive di disegno e personaggi (eroe,
// gufo, scoiattolo, lumaca), con le funzioni che misurano e scrivono i gruppi
// di lettere. js/bosco.js lo carica prima di se' e chiama SA.boscoFigure con
// le sue tinte, il generatore random e lo stato (il gufo guarda il giocatore):
// i nomi e il comportamento delle funzioni sono quelli del gioco.
(function () {
  'use strict';

  const SA = window.SA = window.SA || {};

  SA.boscoFigure = function creaFigure({ clamp, shade, raw, paint, random, state }) {
    // Font 5x7 a bit-mask: una riga per pixel, un bit per colonna (16 = colonna
    // di sinistra). Serve l'alfabeto intero, non solo le lettere di tre parole:
    // le caselle del tabellone ora ospitano gruppi come GN, GLI, CQU.
    const LETTERS = {
      A: [14, 17, 17, 31, 17, 17, 17],
      B: [30, 17, 17, 30, 17, 17, 30],
      C: [14, 17, 16, 16, 16, 17, 14],
      D: [30, 17, 17, 17, 17, 17, 30],
      E: [31, 16, 16, 30, 16, 16, 31],
      F: [31, 16, 16, 30, 16, 16, 16],
      G: [14, 17, 16, 23, 17, 17, 15],
      H: [17, 17, 17, 31, 17, 17, 17],
      I: [31, 4, 4, 4, 4, 4, 31],
      L: [16, 16, 16, 16, 16, 16, 31],
      M: [17, 27, 21, 21, 17, 17, 17],
      N: [17, 25, 25, 21, 19, 19, 17],
      O: [14, 17, 17, 17, 17, 17, 14],
      P: [30, 17, 17, 30, 16, 16, 16],
      Q: [14, 17, 17, 17, 21, 18, 13],
      R: [30, 17, 17, 30, 20, 18, 17],
      S: [15, 16, 16, 14, 1, 1, 30],
      T: [31, 4, 4, 4, 4, 4, 4],
      U: [17, 17, 17, 17, 17, 17, 14],
      V: [17, 17, 17, 17, 17, 10, 4],
      Z: [31, 1, 2, 4, 8, 16, 31],
      /*
        Vocali accentate: l'accento sta nella prima riga e la lettera si stringe in
        sei righe invece di sette. Su cinque pixel la PENDENZA del segno non si
        distingue — provato, a schermo É ed È sembravano identici — quindi la
        direzione la dice la POSIZIONE: grave a sinistra (11000), acuto a destra
        (00011). Distinguere i due accenti e' esattamente cio' che questa famiglia
        di parole deve insegnare, quindi deve leggersi a colpo d'occhio.
      */
      'À': [24, 14, 17, 31, 17, 17, 17],
      'Á': [3, 14, 17, 31, 17, 17, 17],
      'È': [24, 31, 16, 30, 16, 16, 31],
      'É': [3, 31, 16, 30, 16, 16, 31],
      'Ì': [24, 31, 4, 4, 4, 4, 31],
      'Í': [3, 31, 4, 4, 4, 4, 31],
      'Ò': [24, 14, 17, 17, 17, 17, 14],
      'Ó': [3, 14, 17, 17, 17, 17, 14],
      '?': [14, 17, 1, 2, 4, 0, 4],
      '!': [4, 4, 4, 4, 4, 0, 4],
      '+': [0, 4, 4, 31, 4, 4, 0]
    };

    function rect(c, x, y, w, h, color) {
      c.fillStyle = color;
      c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    }

    function oval(c, x, y, rx, ry, color, step) {
      const s = step === undefined ? 3 : step;
      c.fillStyle = color;
      for (let yy = -ry; yy < ry; yy += s) {
        const xx = Math.sqrt(Math.max(0, 1 - ((yy + s / 2) / ry) ** 2)) * rx;
        c.fillRect(
          Math.round((x - xx) / s) * s,
          Math.round((y + yy) / s) * s,
          Math.round((xx * 2) / s) * s,
          s
        );
      }
    }

    function glyph(c, letter, x, y, size, color) {
      const s = size === undefined ? 4 : size;
      (LETTERS[letter] || LETTERS['?']).forEach(function (row, iy) {
        for (let ix = 0; ix < 5; ix++) {
          if (row & (1 << (4 - ix))) rect(c, x + ix * s, y + iy * s, s, s, color || paint.ink);
        }
      });
    }

    function star(c, x, y, r, color) {
      rect(c, x - 1, y - r, 2, r * 2, color);
      rect(c, x - r, y - 1, r * 2, 2, color);
    }

    function glow(c, x, y, r, color, strength) {
      c.save();
      c.globalAlpha = strength === undefined ? 1 : strength;
      c.globalCompositeOperation = 'screen';
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, color);
      g.addColorStop(1, 'transparent');
      c.fillStyle = g;
      c.fillRect(x - r, y - r, r * 2, r * 2);
      c.restore();
    }

    function flower(c, x, y, color, s) {
      const u = s === undefined ? 2 : s;
      rect(c, x, y + u, u, u * 3, paint.canopy[4]);
      rect(c, x - u * 2, y, u * 2, u, color);
      rect(c, x + u, y, u * 2, u, color);
      rect(c, x, y - u * 2, u, u * 2, color);
      rect(c, x, y + u, u, u, color);
      rect(c, x, y, u, u, paint.tileLight);
    }

    function tree(c, x, y, size, seed) {
      const r = random(seed);
      const palette = paint.canopy;
      oval(c, x + 10, y + 12, size * 0.9, size * 0.26, paint.trunkShadow);
      rect(c, x - 9, y - size * 0.7, 20, size * 0.8, paint.trunk);
      rect(c, x - 4, y - size * 0.7, 6, size * 0.75, paint.trunkLight);
      rect(c, x - 15, y, 31, 5, shade(raw.trunk, 0.1));
      oval(c, x, y - size * 0.63, size, size * 0.76, palette[0]);
      for (let i = 0; i < 24; i++) {
        const angle = r() * Math.PI * 2;
        const d = Math.sqrt(r()) * size * 0.7;
        const px = x + Math.cos(angle) * d;
        const py = y - size * 0.74 + Math.sin(angle) * d * 0.8;
        const light = Math.max(1, Math.min(5, Math.floor(3 - (px - x) / size - ((py - (y - size * 0.74)) / size) * 2)));
        oval(c, px, py, size * (0.2 + r() * 0.22), size * (0.15 + r() * 0.22), palette[light]);
      }
      for (let i = 0; i < size * 5; i++) {
        const px = (r() * 2 - 1) * size;
        const py = (r() * 2 - 1) * size * 0.66;
        if ((px * px) / (size * size) + (py * py) / (size * 0.66) ** 2 > 0.82) continue;
        const light = Math.max(1, Math.min(6, Math.floor(3 - px / size - (py / size) * 2 + r() * 2)));
        rect(
          c,
          x + px,
          y - size * 0.72 + py,
          2 + Math.floor(r() * 3) * 2,
          2 + Math.floor(r() * 2) * 2,
          palette[light]
        );
      }
    }

    function lantern(c, x, y) {
      rect(c, x - 3, y - 42, 6, 45, paint.trunk);
      rect(c, x - 5, y + 1, 10, 5, paint.trunkLight);
      rect(c, x - 7, y - 45, 26, 5, shade(raw.wood, -0.2));
      rect(c, x + 12, y - 40, 2, 9, paint.trunkShadow);
      rect(c, x + 4, y - 32, 18, 25, paint.trunk);
      rect(c, x + 7, y - 29, 12, 19, shade(raw.glow, -0.15));
      rect(c, x + 10, y - 28, 6, 17, paint.glowSoft);
      rect(c, x + 2, y - 35, 22, 5, paint.trunkShadow);
      rect(c, x + 4, y - 10, 18, 4, paint.wood);
    }

    function mushroom(c, x, y, scale) {
      const s = scale === undefined ? 1 : scale;
      rect(c, x - 2 * s, y - 8 * s, 5 * s, 10 * s, paint.tileLight);
      oval(c, x, y - 10 * s, 9 * s, 6 * s, paint.accent);
      rect(c, x - 4 * s, y - 14 * s, 4 * s, 3 * s, shade(raw.tile, 0.25));
      rect(c, x + 3 * s, y - 11 * s, 3 * s, 2 * s, paint.tileLight);
    }

    function stone(c, x, y, r, lit) {
      const rr = r === undefined ? 17 : r;
      oval(c, x + 2, y + 4, rr + 3, rr * 0.55, paint.stoneShadow);
      oval(c, x, y, rr, rr * 0.55, lit ? paint.stoneLit : paint.stone);
      oval(c, x - 2, y - 2, rr - 3, rr * 0.45, lit ? paint.stoneLitTop : paint.stoneLight);
      rect(c, x - rr + 7, y - 5, rr * 0.7, 2, lit ? shade(raw.glow, 0.55) : shade(raw.ground, 0.5));
    }

    function picture(c, kind, x, y) {
      if (kind === 'mushroom') {
        mushroom(c, x, y + 20, 3);
      } else if (kind === 'tree') {
        // Non l'albero della radura: rimpicciolito perde il tronco e sembra un
        // cespuglio. Qui tronco e chioma devono leggersi subito.
        rect(c, x - 4, y + 4, 9, 20, paint.trunk);
        rect(c, x - 4, y + 4, 3, 20, paint.trunkLight);
        oval(c, x, y - 6, 22, 18, paint.canopy[2]);
        oval(c, x - 4, y - 10, 15, 12, paint.canopy[4]);
        oval(c, x - 8, y - 14, 6, 5, paint.canopy[6]);
      } else if (kind === 'snail') {
        // Scala intera: i blocchi restano netti come nel resto del disegno.
        c.save();
        c.translate(Math.round(x), Math.round(y));
        c.scale(2, 2);
        snail(c, 1, 8);
        c.restore();
      } else if (kind === 'flower') {
        rect(c, x - 2, y + 2, 4, 24, paint.canopy[3]);
        oval(c, x + 8, y + 16, 7, 4, paint.canopy[4]);
        [[0, -14], [13, -5], [8, 9], [-8, 9], [-13, -5]].forEach(function (d) {
          oval(c, x + d[0], y - 3 + d[1], 8, 8, paint.accent);
        });
        oval(c, x, y - 3, 7, 7, paint.glow);
        rect(c, x - 3, y - 6, 3, 3, paint.glowSoft);
      } else if (kind === 'sun') {
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          rect(c, x + Math.cos(a) * 29 - 2, y + Math.sin(a) * 29 - 2, 5, 7, shade(raw.glow, -0.2));
          rect(c, x + Math.cos(a) * 29 - 2, y + Math.sin(a) * 29 - 3, 4, 6, paint.glowSoft);
        }
        oval(c, x, y, 21, 21, shade(raw.glow, -0.25));
        oval(c, x, y - 2, 19, 19, paint.glow);
        rect(c, x - 12, y - 14, 10, 3, paint.glowSoft);
        rect(c, x - 8, y - 4, 3, 4, paint.ink);
        rect(c, x + 6, y - 4, 3, 4, paint.ink);
        rect(c, x - 3, y + 7, 7, 2, paint.ink);
        rect(c, x - 5, y + 5, 2, 2, paint.ink);
      } else if (kind === 'apple') {
        rect(c, x, y - 26, 4, 11, paint.trunkLight);
        oval(c, x + 10, y - 23, 9, 4, paint.canopy[4]);
        oval(c, x - 8, y, 16, 20, shade(raw.accent, -0.2));
        oval(c, x + 8, y, 16, 20, paint.accent);
        oval(c, x - 8, y - 7, 9, 10, shade(raw.accent, 0.25));
        rect(c, x - 13, y - 13, 5, 7, paint.tileLight);
      } else if (kind === 'moon') {
        oval(c, x, y, 24, 24, shade(raw.tile, -0.15));
        oval(c, x, y - 2, 22, 23, paint.tileLight);
        oval(c, x + 11, y - 10, 19, 21, paint.trunkLight);
        rect(c, x - 10, y + 2, 3, 4, paint.ink);
        rect(c, x - 3, y + 10, 6, 2, paint.ink);
        star(c, x + 30, y - 12, 5, paint.glow);
      }
    }

    // Rasterizza sulla griglia locale dello sprite, poi lo sposta come un blocco
    // rigido: snappare in coordinate mondo faceva scivolare gli ovali da 3px contro
    // i dettagli del viso da 1px.
    function hero(c, x, y, phase, dir, carry) {
      c.save();
      c.translate(Math.round(x), Math.round(y));
      const shift = dir === 'left' ? -3 : (dir === 'right' ? 3 : 0);
      oval(c, 0, 2, 14, 5, 'rgba(70,60,80,0.45)');
      const frame = Math.floor(phase / (Math.PI / 2)) % 4;
      c.translate(0, frame % 2 ? -1 : 0);
      const step = [0, 2, 0, -2][frame];
      rect(c, -8, -7 + step, 6, 9, paint.trunkShadow);
      rect(c, 3, -7 - step, 6, 9, paint.trunkShadow);
      rect(c, -10, -23, 20, 19, paint.bodyDark);
      rect(c, -7, -23, 14, 18, paint.body);
      rect(c, -10, -8, 20, 4, shade(raw.body, -0.15));
      rect(c, -15, -25, 6, 15, shade(raw.skin, -0.12));
      rect(c, 10, -25, 6, 14, paint.skin);
      oval(c, 0, -36, 19, 19, paint.hoodDark);
      oval(c, 0, -38, 18, 18, paint.hood);
      oval(c, -4, -41, 13, 13, shade(raw.hood, 0.18));
      rect(c, -12, -50, 11, 3, shade(raw.hood, 0.45));
      if (dir !== 'up') {
        oval(c, shift, -33, 12, 12, paint.trunkLight);
        oval(c, shift, -31, 11, 10, paint.skin);
        rect(c, -6 + shift, -36, 4, 6, paint.ink);
        rect(c, 4 + shift, -36, 4, 6, paint.ink);
        rect(c, -3, -26, 6, 2, shade(raw.accent, -0.1));
        rect(c, -8, -23, 3, 12, paint.hood);
        rect(c, 5, -23, 3, 12, paint.hood);
        rect(c, -7, -16, 2, 2, shade(raw.hood, 0.45));
        rect(c, 6, -16, 2, 2, shade(raw.hood, 0.45));
        rect(c, -15, -21, 6, 12, paint.accent);
      } else {
        rect(c, -10, -24, 20, 16, shade(raw.accent, -0.2));
        rect(c, -8, -24, 16, 12, paint.accent);
        rect(c, -5, -17, 10, 7, shade(raw.accent, 0.2));
        rect(c, -2, -16, 4, 2, paint.tileLight);
      }
      if (carry) {
        const size = carry.length > 1 ? 3 : 4;
        const half = Math.round(Math.max(32, groupWidth(carry, size) + 14) / 2);
        rect(c, -half, -88, half * 2, 34, paint.woodDark);
        rect(c, -half + 1, -88, half * 2 - 2, 30, paint.tile);
        drawGroup(c, carry, -groupWidth(carry, size) / 2, -83, size, paint.ink);
        glow(c, 0, -74, 40, paint.glow, 0.4);
      }
      c.restore();
    }

    function owl(c, x, y, t) {
      oval(c, x, y + 4, 23, 10, paint.trunkShadow);
      rect(c, x - 18, y - 5, 36, 15, paint.trunkLight);
      oval(c, x, y - 5, 20, 8, shade(raw.trunk, 0.45));
      oval(c, x, y - 25, 17, 23, paint.trunkLight);
      oval(c, x, y - 21, 12, 16, shade(raw.trunk, 0.5));
      rect(c, x - 15, y - 46, 6, 10, paint.trunkLight);
      rect(c, x + 9, y - 46, 6, 10, paint.trunkLight);
      oval(c, x - 8, y - 33, 9, 11, paint.tileLight);
      oval(c, x + 8, y - 33, 9, 11, paint.tileLight);
      /*
        Il gufo guarda il bambino. Le pupille seguono il giocatore di un paio di
        pixel: basta pochissimo perche' smetta di sembrare un disegno appeso e
        cominci a sembrare qualcuno che ti sta accanto. Prima si limitava a
        sbattere le palpebre una volta ogni tanto, e apriva bocca solo per dire
        che avevi sbagliato.
      */
      const verso = clamp((state.player.x - x) / 260, -1, 1);
      const dx = Math.round(verso * 2);
      const dy = Math.round(clamp((state.player.y - y) / 300, -1, 1) * 2);
      // Due battiti ravvicinati ogni circa otto secondi, come un occhio vero.
      const ciclo = (t % 8.2);
      const blink = ciclo < 0.12 || (ciclo > 0.3 && ciclo < 0.42);
      rect(c, x - 10 + dx, y - 36 + (blink ? 2 : dy), 4, blink ? 2 : 6, paint.ink);
      rect(c, x + 6 + dx, y - 36 + (blink ? 2 : dy), 4, blink ? 2 : 6, paint.ink);
      rect(c, x - 2, y - 28, 4, 5, paint.glow);
      rect(c, x - 10, y - 5, 5, 4, paint.glow);
      rect(c, x + 5, y - 5, 5, 4, paint.glow);
    }

    /*
      Lo scoiattolo arriva quando la radura ha gia' due parole: non e' un premio
      da sbloccare e non chiede niente, sta li' e guarda. Serve a far sentire il
      bambino accompagnato invece che esaminato — il gufo, l'unico personaggio che
      c'era, compare solo quando si sbaglia.

      Sta fuori dalla zona calpestabile (clampPosition ferma il giocatore a 682),
      cosi' non finisce mai sotto ai piedi ne' copre un cartello.
    */
    // Dalla seconda parola in poi. Regola in una funzione perche' il controllo la
    // possa interrogare senza disegnare niente.
    function ospiteVisibile(risolte) {
      return risolte >= 2;
    }

    /*
      Sul bordo della radura, dove la terra e' ancora chiara. Il primo posto che
      avevo scelto era piu' in fuori, sul sottobosco scuro: lo scoiattolo veniva
      disegnato — 966 pixel cambiavano — ma marrone su marrone non lo vedeva
      nessuno. Un personaggio che non si vede non e' un personaggio.
    */
    const POSTO_OSPITE = { x: 663, y: 214 };

    function squirrel(c, x, y, t, festeggia) {
      const salto = festeggia ? Math.abs(Math.sin(t * 6)) * 7 : 0;
      const b = y - salto;
      const pelo = shade(raw.trunk, 0.25);
      const peloScuro = shade(raw.trunk, -0.1);

      oval(c, x, y + 3, 13, 4, paint.trunkShadow);
      // Coda: tre ovali sovrapposti che salgono dietro la schiena.
      const guizzo = festeggia ? Math.sin(t * 8) * 4 : Math.sin(t * 1.4) * 2;
      oval(c, x + 11, b - 6, 6, 8, peloScuro);
      oval(c, x + 14 + guizzo * 0.4, b - 16, 7, 9, pelo);
      oval(c, x + 12 + guizzo, b - 26, 6, 7, pelo);
      // Corpo e testa.
      oval(c, x, b - 8, 9, 11, pelo);
      oval(c, x - 1, b - 6, 5, 7, paint.tileLight);
      oval(c, x - 2, b - 20, 8, 8, pelo);
      rect(c, x - 8, b - 27, 3, 5, pelo);
      rect(c, x - 1, b - 28, 3, 5, pelo);
      rect(c, x - 5, b - 21, 3, 3, paint.ink);
      rect(c, x - 8, b - 19, 3, 2, shade(raw.accent, -0.1));
      rect(c, x - 3, b - 12, 4, 4, paint.tileLight);
    }

    function snail(c, x, y) {
      oval(c, x, y + 2, 19, 5, paint.stoneShadow);
      oval(c, x, y - 3, 17, 7, paint.stoneLight);
      oval(c, x - 13, y - 9, 6, 10, paint.tileLight);
      rect(c, x - 18, y - 24, 2, 11, paint.stone);
      rect(c, x - 10, y - 23, 2, 10, paint.stone);
      rect(c, x - 19, y - 25, 4, 4, paint.tileLight);
      rect(c, x - 11, y - 24, 4, 4, paint.tileLight);
      rect(c, x - 16, y - 13, 2, 3, paint.ink);
      oval(c, x + 4, y - 12, 13, 14, shade(raw.water, -0.35));
      oval(c, x + 3, y - 14, 11, 12, raw.water);
      oval(c, x + 4, y - 14, 7, 8, shade(raw.water, -0.3));
      oval(c, x + 4, y - 14, 4, 5, shade(raw.water, 0.3));
      rect(c, x + 2, y - 15, 4, 3, shade(raw.water, -0.2));
    }

    function glyphSize(unit) {
      return Math.max(2, Math.min(5, Math.floor((unit - 12) / 5)));
    }

    function drawGroup(c, text, x, y, size, color) {
      for (let i = 0; i < text.length; i++) {
        glyph(c, text[i], x + i * size * 6, y, size, color);
      }
    }

    function groupWidth(text, size) {
      return text.length * size * 6 - size;
    }

    // Nella caccia al suono i cartelli portano parole intere, non gruppi di due o
    // tre lettere: senza rimpicciolire il glifo due cartelli si sovrapporrebbero.
    function groupSize(group) {
      if (group.length >= 5) return 2;
      return group.length > 1 ? 3 : 4;
    }

    return {
      rect, oval, glyph, star, glow, flower, tree, lantern, mushroom, stone, picture,
      hero, owl, ospiteVisibile, POSTO_OSPITE, squirrel, snail,
      glyphSize, drawGroup, groupWidth, groupSize
    };
  };
})();
