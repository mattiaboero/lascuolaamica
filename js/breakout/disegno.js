// Disegno di js/breakout.js: colori letti dal CSS, sprite di mattoni e
// pallina, particelle e punteggio volante, scena sul canvas. js/breakout.js
// chiama SA.bkDisegno con configurazione, stato e utilita', poi monta() con il
// canvas della pagina.
(function () {
  'use strict';

  const SA = window.SA = window.SA || {};

  SA.bkDisegno = function creaDisegno({ VIEW, WALL, PADDLE, BALL, TIER_VARS, TIER_FALLBACK, BRICK_W, CAPSULE, BONUS_LABELS, BONUS_TIER_COLOR, SQUASH_MS, state, clamp, motionReduced, shade }) {
    let canvas = null;
    let ctx = null;
    let tierColors = TIER_FALLBACK.slice();
    const paint = { field: '#fffdf7', ink: '#1f2d3d', paddle: '#2f8e86' };

    // Sprite pre-renderizzati (ricostruiti a ogni cambio palette, vedi readPalette):
    // disegnare un mattone/pallina "candy" con drawImage costa meno che ridisegnare
    // gradiente + bordo + riflesso per ognuno dei ~96 mattoni a ogni frame.
    let brickSprites = TIER_FALLBACK.map(function () { return null; });
    let ballSprite = null;

    // Effetti decorativi (particelle, punteggio volante): azzerati a ogni beginGame,
    // spenti del tutto se l'utente preferisce meno animazioni.
    let particles = [];
    let floatTexts = [];

    // Letti una volta per partita e a ogni cambio palette: getComputedStyle e' troppo
    // costoso per chiamarlo a ogni frame.
    function readPalette() {
      const styles = window.getComputedStyle(document.body);
      const pick = function (name, fallback) {
        return styles.getPropertyValue(name).trim() || fallback;
      };
      tierColors = TIER_VARS.map(function (name, i) {
        return pick(name, TIER_FALLBACK[i]);
      });
      paint.field = pick('--breakout-field', '#fffdf7');
      paint.ink = pick('--breakout-ink', '#1f2d3d');
      paint.paddle = pick('--accent-1', '#2f8e86');
      buildBrickSprites();
      buildBallSprite();
    }


    // Scintille + punteggio volante alla distruzione di un mattone. Le particelle si
    // spengono con "riduci animazioni"; il punteggio resta comunque leggibile nell'HUD,
    // quindi disabilitare il volo del testo non toglie informazione, solo movimento.
    function spawnBrickEffects(brick) {
      if (motionReduced()) return;
      const color = tierColors[brick.tier];
      const cx = brick.x + brick.w / 2;
      const cy = brick.y + brick.h / 2;
      for (let i = 0; i < 7; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 60 + Math.random() * 90;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 40,
          color: color,
          size: 2 + Math.random() * 2.5,
          bornAt: state.now,
          life: 420 + Math.random() * 180
        });
      }
      floatTexts.push({
        x: cx,
        y: brick.y,
        text: '+' + brick.points,
        // Variante scurita dello stesso hue: i colori mattone pieni sono troppo
        // chiari per fare da testo sul campo crema (il giallo scende sotto 2:1).
        color: shade(color, -0.45),
        bornAt: state.now,
        life: 650
      });
    }

    function updateEffects(dt) {
      if (particles.length) {
        particles = particles.filter(function (p) {
          if (state.now - p.bornAt > p.life) return false;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += 260 * dt;
          return true;
        });
      }
      if (floatTexts.length) {
        floatTexts = floatTexts.filter(function (t) { return state.now - t.bornAt <= t.life; });
      }
    }

    function fitCanvas() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(VIEW.w * ratio);
      canvas.height = Math.round(VIEW.h * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    function roundRectPath(c, x, y, w, h, r) {
      if (c.roundRect) {
        c.beginPath();
        c.roundRect(x, y, w, h, r);
        return;
      }
      c.beginPath();
      c.moveTo(x + r, y);
      c.arcTo(x + w, y, x + w, y + h, r);
      c.arcTo(x + w, y + h, x, y + h, r);
      c.arcTo(x, y + h, x, y, r);
      c.arcTo(x, y, x + w, y, r);
      c.closePath();
    }

    function roundRect(x, y, w, h, r) {
      roundRectPath(ctx, x, y, w, h, r);
    }

    // Mattone "candy": gradiente chiaro->scuro nello stesso hue del token, bordo e
    // riflesso. Disegnato una volta per fascia colore su un canvas fuori schermo
    // (vedi buildBrickSprites) cosi' a ogni frame basta un drawImage per mattone
    // invece di ricalcolare gradiente + 2 path + 2 fill.
    function drawCandyBrick(c, x, y, w, h, hex) {
      const r = 6;
      roundRectPath(c, x, y, w, h, r);
      const grad = c.createLinearGradient(x, y, x, y + h);
      grad.addColorStop(0, shade(hex, 0.38));
      grad.addColorStop(0.55, hex);
      grad.addColorStop(1, shade(hex, -0.22));
      c.fillStyle = grad;
      c.fill();
      c.lineWidth = 1.5;
      c.strokeStyle = shade(hex, -0.4);
      c.stroke();
      c.fillStyle = 'rgba(255, 255, 255, 0.4)';
      roundRectPath(c, x + w * 0.08, y + h * 0.14, w * 0.55, h * 0.3, 3);
      c.fill();
    }

    function buildBrickSprites() {
      brickSprites = tierColors.map(function (hex) {
        const off = document.createElement('canvas');
        off.width = Math.max(1, Math.ceil(BRICK_W));
        off.height = WALL.brickH;
        drawCandyBrick(off.getContext('2d'), 0, 0, BRICK_W, WALL.brickH, hex);
        return off;
      });
    }

    // Pallina "biglia": gradiente radiale con punto luce, ricostruita col colore
    // ink attuale (cambia con la palette) cosi' lo squash in drawBall resta un
    // semplice drawImage con scale(), non un ridisegno.
    function buildBallSprite() {
      const off = document.createElement('canvas');
      const d = BALL.r * 2;
      off.width = d;
      off.height = d;
      const c = off.getContext('2d');
      const grad = c.createRadialGradient(d * 0.34, d * 0.32, 0.5, d / 2, d / 2, BALL.r);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.4, shade(paint.ink, 0.2));
      grad.addColorStop(1, paint.ink);
      c.beginPath();
      c.arc(d / 2, d / 2, BALL.r, 0, Math.PI * 2);
      c.fillStyle = grad;
      c.fill();
      ballSprite = off;
    }

    function drawBall() {
      const ball = state.ball;
      if (!ballSprite) return;
      const remain = Math.max(0, ball.squashUntil - state.now);
      const amt = (remain / SQUASH_MS) * 0.3;
      const sx = ball.squashAxis === 'x' ? 1 - amt : 1 + amt * 0.7;
      const sy = ball.squashAxis === 'x' ? 1 + amt * 0.7 : 1 - amt;
      ctx.save();
      ctx.translate(ball.x, ball.y);
      ctx.scale(sx, sy);
      ctx.drawImage(ballSprite, -BALL.r, -BALL.r);
      ctx.restore();
    }

    function drawPaddle() {
      const paddle = state.paddle;
      const remain = Math.max(0, (paddle.bounceUntil || 0) - state.now);
      const dip = (remain / SQUASH_MS) * 4;
      const y = PADDLE.y + dip;
      const h = PADDLE.h - dip;
      const grad = ctx.createLinearGradient(0, y, 0, y + h);
      grad.addColorStop(0, shade(paint.paddle, 0.3));
      grad.addColorStop(1, shade(paint.paddle, -0.15));
      ctx.fillStyle = grad;
      roundRect(paddle.x, y, paddle.w, h, 8);
      ctx.fill();
      drawPaddleEyes(paddle, y, h);
    }

    // Due occhietti che seguono la pallina: dettaglio a costo quasi zero che rende
    // la barra un personaggio invece di un rettangolo. Nascosti se la barra e'
    // troppo stretta (dimezzata) per contenerli senza sovrapporsi.
    function drawPaddleEyes(paddle, y, h) {
      if (paddle.w < 46) return;
      const cy = y + h / 2;
      const look = clamp((state.ball.x - (paddle.x + paddle.w / 2)) / (paddle.w / 2), -1, 1) * 1.6;
      [-0.26, 0.26].forEach(function (frac) {
        const ex = paddle.x + paddle.w / 2 + frac * paddle.w;
        ctx.beginPath();
        ctx.arc(ex, cy, 3.4, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(ex + look, cy + 0.6, 1.6, 0, Math.PI * 2);
        ctx.fillStyle = paint.ink;
        ctx.fill();
      });
    }

    // Capsula colorata come la fascia di mattoni da cui puo' cadere (vedi
    // BONUS_TIER_COLOR), con un piccolo ondeggiamento per farla notare mentre cade.
    function drawCapsule() {
      const capsule = state.capsule;
      if (!capsule) return;
      const wobble = motionReduced() ? 0 : Math.sin(state.now / 150) * 4;
      const cx = capsule.x + wobble;
      const color = tierColors[BONUS_TIER_COLOR[capsule.type]];
      ctx.beginPath();
      ctx.arc(cx, capsule.y, CAPSULE.r, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = shade(color, -0.3);
      ctx.stroke();
      // Badge bianco al centro col simbolo scuro: il simbolo resta leggibile su
      // qualunque colore di capsula (il bianco diretto sul giallo non lo sarebbe).
      ctx.beginPath();
      ctx.arc(cx, capsule.y, CAPSULE.r * 0.62, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.fillStyle = shade(color, -0.45);
      ctx.font = '700 13px "Nunito", "Nunito Fallback", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(BONUS_LABELS[capsule.type].symbol, cx, capsule.y + 1);
    }

    function drawParticles() {
      if (!particles.length) return;
      particles.forEach(function (p) {
        const alpha = Math.max(0, 1 - (state.now - p.bornAt) / p.life);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      });
      ctx.globalAlpha = 1;
    }

    function drawFloatTexts() {
      if (!floatTexts.length) return;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '800 15px "Nunito", "Nunito Fallback", sans-serif';
      floatTexts.forEach(function (t) {
        const p = (state.now - t.bornAt) / t.life;
        ctx.globalAlpha = Math.max(0, 1 - p);
        ctx.fillStyle = t.color;
        ctx.fillText(t.text, t.x, t.y - p * 26);
      });
      ctx.globalAlpha = 1;
    }

    function render() {
      ctx.clearRect(0, 0, VIEW.w, VIEW.h);
      ctx.fillStyle = paint.field;
      ctx.fillRect(0, 0, VIEW.w, VIEW.h);

      for (let i = 0; i < state.bricks.length; i++) {
        const brick = state.bricks[i];
        if (!brick.alive) continue;
        const sprite = brickSprites[brick.tier];
        if (sprite) ctx.drawImage(sprite, brick.x, brick.y, brick.w, brick.h);
      }

      drawPaddle();
      drawBall();
      drawParticles();
      drawFloatTexts();
      drawCapsule();
      drawBonusTimers();

      const touch = window.matchMedia('(pointer: coarse)').matches;
      if (state.ball.stuck && !state.paused) {
        drawBanner(touch ? 'Tocca lo schermo per lanciare' : 'Premi spazio o tocca lo schermo per lanciare', paint.ink, 20);
      }
      if (state.paused) {
        ctx.fillStyle = 'rgba(31, 45, 61, 0.55)';
        ctx.fillRect(0, 0, VIEW.w, VIEW.h);
        drawBanner('Pausa', '#ffffff', 46, 0);
        drawBanner(touch ? 'Tocca «Riprendi» per continuare' : 'Premi spazio per riprendere', '#ffffff', 20, 52);
      }
    }

    function drawBonusTimers() {
      const active = [];
      if (state.bonuses.wide.active) active.push({ label: BONUS_LABELS.wide.label, until: state.bonuses.wide.until });
      if (state.bonuses.sticky.active) active.push({ label: BONUS_LABELS.sticky.label, until: state.bonuses.sticky.until });
      if (!active.length) return;

      ctx.textAlign = 'right';
      ctx.textBaseline = 'top';
      ctx.font = '700 14px "Nunito", "Nunito Fallback", sans-serif';
      active.forEach(function (item, i) {
        const remaining = Math.max(0, Math.ceil((item.until - state.gameTime) / 1000));
        const text = item.label + ' ' + remaining + 's';
        const y = 10 + i * 24;
        const width = ctx.measureText(text).width + 16;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
        roundRect(VIEW.w - 10 - width, y - 4, width, 22, 10);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillText(text, VIEW.w - 18, y);
      });
    }

    // Le scritte sono in coordinate di gioco (VIEW.w): su un telefono il canvas
    // e' largo ~340px e 20px diventavano 7-8px. Mai sotto i 15px a schermo, e
    // mai piu' larghe della scena.
    function drawBanner(text, color, size, offsetY) {
      const shown = canvas.clientWidth || VIEW.w;
      const px = Math.max(size, 15 * VIEW.w / shown);
      ctx.fillStyle = color;
      ctx.font = '800 ' + Math.round(px) + 'px "Nunito", "Nunito Fallback", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, VIEW.w / 2, VIEW.h / 2 + (typeof offsetY === 'number' ? offsetY : 120), VIEW.w - 40);
    }

    // Canvas della pagina e suo contesto 2D: init() li passa una volta sola.
    function monta(nodo) {
      canvas = nodo;
      ctx = canvas.getContext('2d');
    }

    // Nuova partita: via gli effetti di quella prima.
    function azzeraEffetti() {
      particles = [];
      floatTexts = [];
    }

    return { monta, fitCanvas, readPalette, render, spawnBrickEffects, updateEffects, azzeraEffetti };
  };
})();
