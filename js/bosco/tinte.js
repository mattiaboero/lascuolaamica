// Tinte del bosco: token CSS letti da bosco.css (Wada o Okabe-Ito) e colori
// derivati. js/bosco.js lo carica prima di se' e chiama SA.boscoTinte con la
// sua scene, che readPalette svuota a ogni cambio palette: i nomi e il
// comportamento delle funzioni sono quelli del gioco.
(function () {
  'use strict';

  const SA = window.SA = window.SA || {};

  SA.boscoTinte = function creaTinte({ scene }) {
    /* ------------------------------------------------------------------ tinte */

    function clamp(value, min, max) {
      return value < min ? min : (value > max ? max : value);
    }

    function hexToRgb(hex) {
      const raw = String(hex || '').replace('#', '').trim();
      const v = raw.length === 3 ? raw.split('').map(function (c) { return c + c; }).join('') : raw;
      const num = parseInt(v, 16) || 0;
      return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
    }

    function toCss(rgb) {
      return 'rgb(' + rgb.map(function (c) { return Math.round(clamp(c, 0, 255)); }).join(',') + ')';
    }

    // Schiarisce (amt>0) o scurisce (amt<0) un token, amt in [-1, 1]. Parte sempre
    // dal valore CSS attuale (Wada o Okabe): nessun colore derivato e' cablato qui.
    function shade(hex, amt) {
      const rgb = hexToRgb(hex);
      return toCss(amt >= 0
        ? rgb.map(function (c) { return c + (255 - c) * amt; })
        : rgb.map(function (c) { return c * (1 + amt); }));
    }

    function mix(a, b, t) {
      const ra = hexToRgb(a);
      const rb = hexToRgb(b);
      return toCss(ra.map(function (c, i) { return c + (rb[i] - c) * t; }));
    }

    const PALETTE_VARS = {
      ground: ['--bosco-ground', '#dda96b'],
      clearing: ['--bosco-clearing', '#f0be83'],
      leafDark: ['--bosco-leaf-dark', '#164c45'],
      leafLight: ['--bosco-leaf-light', '#94b24c'],
      trunk: ['--bosco-trunk', '#614d2d'],
      water: ['--bosco-water', '#ae99c0'],
      waterEdge: ['--bosco-water-edge', '#deb6c2'],
      wood: ['--bosco-wood', '#ad773c'],
      tile: ['--bosco-tile', '#ffe8ac'],
      ink: ['--bosco-ink', '#49331e'],
      glow: ['--bosco-glow', '#ffc76c'],
      accent: ['--bosco-accent', '#dd6347'],
      hood: ['--bosco-hero-hood', '#edb33e'],
      body: ['--bosco-hero-body', '#29887a'],
      skin: ['--bosco-hero-skin', '#f4c58a']
    };

    // Token grezzi (hex) + tinte derivate, ricalcolati a ogni cambio palette.
    // getComputedStyle e' troppo costoso per chiamarlo a ogni frame.
    const raw = {};
    const paint = {};

    function readPalette() {
      const styles = window.getComputedStyle(document.body);
      Object.keys(PALETTE_VARS).forEach(function (key) {
        const entry = PALETTE_VARS[key];
        raw[key] = styles.getPropertyValue(entry[0]).trim() || entry[1];
      });

      // Rampa a 7 stop per le chiome: dal verde in ombra a quello in piena luce.
      paint.canopy = [];
      for (let i = 0; i < 7; i++) paint.canopy.push(mix(raw.leafDark, raw.leafLight, i / 6));

      paint.ground = raw.ground;
      paint.groundMid = shade(raw.ground, 0.12);
      paint.clearing = raw.clearing;
      paint.specks = [-0.06, 0, 0.06, -0.12, 0.12].map(function (a) { return shade(raw.clearing, a); });
      paint.moss = [0, -0.2, 0.16, -0.32, 0.3].map(function (a) { return shade(raw.leafLight, a); });
      paint.blooms = [raw.glow, raw.accent, raw.tile, raw.water];
      paint.trunk = raw.trunk;
      paint.trunkLight = shade(raw.trunk, 0.22);
      paint.trunkShadow = shade(raw.trunk, -0.25);
      paint.stone = shade(raw.ground, 0.18);
      paint.stoneLight = shade(raw.ground, 0.42);
      paint.stoneShadow = shade(raw.ground, -0.18);
      paint.stoneLit = shade(raw.glow, -0.12);
      paint.stoneLitTop = shade(raw.glow, 0.35);
      paint.wood = raw.wood;
      paint.woodDark = shade(raw.wood, -0.3);
      paint.woodLight = shade(raw.wood, 0.24);
      paint.tile = raw.tile;
      paint.tileLight = shade(raw.tile, 0.4);
      paint.ink = raw.ink;
      paint.glow = raw.glow;
      paint.glowSoft = shade(raw.glow, 0.4);
      paint.accent = raw.accent;
      paint.hood = raw.hood;
      paint.hoodDark = shade(raw.hood, -0.28);
      paint.body = raw.body;
      paint.bodyDark = shade(raw.body, -0.32);
      paint.skin = raw.skin;
      paint.waterRgb = hexToRgb(raw.water);
      paint.waterEdgeRgb = hexToRgb(raw.waterEdge);
      paint.confetti = [raw.glow, raw.accent, paint.tileLight, paint.canopy[6], paint.canopy[3]];

      scene.background = null;
      scene.foreground = null;
    }

    return { clamp, hexToRgb, shade, mix, raw, paint, readPalette };
  };
})();
