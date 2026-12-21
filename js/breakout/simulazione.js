// Simulazione di js/breakout.js: costruzione del muro, barra, velocita' e
// lancio della pallina, poi il passo di gioco: movimento, urti con pareti,
// mattoni e barra, livello successivo e pallina persa. js/breakout.js chiama
// SA.bkSimulazione con configurazione, stato e funzioni del gioco.
(function () {
  'use strict';

  const SA = window.SA = window.SA || {};

  SA.bkSimulazione = function creaSimulazione({ VIEW, WALL, PADDLE, BALL, SPEED_STEPS, SPEEDUP_AT_HITS, LEVEL_SPEEDUP, ROW_TIER, TIER_POINTS, BRICK_W, SQUASH_MS, state, handlers, clamp, motionReduced, announce, pop, spawnBrickEffects, updateEffects, sveglia, updateHUD, gameOver, beep, maybeSpawnBonus, updateCapsule, flushBreakoutProgress, expireBonuses }) {
    function buildWall() {
      state.bricks = [];
      for (let row = 0; row < WALL.rows; row++) {
        for (let col = 0; col < WALL.cols; col++) {
          state.bricks.push({
            x: WALL.padX + col * (BRICK_W + WALL.gap),
            y: WALL.top + row * (WALL.brickH + WALL.gap),
            w: BRICK_W,
            h: WALL.brickH,
            row: row,
            col: col,
            tier: ROW_TIER[row],
            points: TIER_POINTS[ROW_TIER[row]],
            alive: true
          });
        }
      }
      state.bricksLeft = state.bricks.length;
    }

    function paddleWidth() {
      const bonus = SA.breakout && SA.breakout.paddleBonusFactor ? SA.breakout.paddleBonusFactor : 1;
      return PADDLE.baseW * (state.paddleHalved ? 0.5 : 1) * bonus;
    }

    function applyPaddleWidth() {
      const center = state.paddle.x + state.paddle.w / 2;
      state.paddle.w = paddleWidth();
      setPaddleX(center - state.paddle.w / 2);
    }

    function setPaddleX(x) {
      state.paddle.x = clamp(x, 0, VIEW.w - state.paddle.w);
    }

    function currentSpeed() {
      return BALL.baseSpeed * SPEED_STEPS[state.speedStep] * Math.pow(LEVEL_SPEEDUP, state.level - 1);
    }

    function bumpSpeed() {
      if (state.speedStep >= SPEED_STEPS.length - 1) return;
      state.speedStep += 1;
      normalizeVelocity();
      beep(880, 0.09, 'triangle', 0.04);
    }

    function normalizeVelocity() {
      const ball = state.ball;
      if (ball.stuck) return;
      const target = currentSpeed();
      const magnitude = Math.hypot(ball.vx, ball.vy) || target;
      let vx = ball.vx / magnitude * target;
      let vy = ball.vy / magnitude * target;
      const minVy = target * BALL.minVyRatio;
      if (Math.abs(vy) < minVy) {
        vy = (vy < 0 ? -1 : 1) * minVy;
        const vxMagnitude = Math.sqrt(Math.max(target * target - vy * vy, 0));
        vx = (vx < 0 ? -1 : 1) * vxMagnitude;
      }
      ball.vx = vx;
      ball.vy = vy;
    }

    function stickBall() {
      state.ball.x = state.paddle.x + state.paddle.w / 2;
      state.ball.y = PADDLE.y - BALL.r - 1;
      state.ball.vx = 0;
      state.ball.vy = 0;
    }

    function resetBall() {
      state.ball.stuck = true;
      stickBall();
    }

    function launchBall() {
      if (!state.ball.stuck || state.locked) return;
      const speed = currentSpeed();
      const angle = (Math.random() < 0.5 ? -1 : 1) * (0.25 + Math.random() * 0.25);
      state.ball.stuck = false;
      state.ball.vx = speed * Math.sin(angle);
      state.ball.vy = -speed * Math.cos(angle);
      beep(560, 0.08, 'square', 0.04);
    }

    function update(dt) {
      state.gameTime += dt * 1000;
      expireBonuses(state.gameTime);
      updateEffects(dt);
      updateCapsule(dt);
      movePaddle(dt);
      if (state.ball.stuck) {
        stickBall();
        return;
      }
      // Sotto-passi non piu' lunghi del raggio: evita il tunneling nei mattoni.
      const distance = Math.hypot(state.ball.vx, state.ball.vy) * dt;
      const steps = Math.max(1, Math.ceil(distance / BALL.r));
      const stepDt = dt / steps;
      for (let i = 0; i < steps; i++) {
        if (!state.running || state.waiting || state.locked || state.ball.stuck) break;
        stepBall(stepDt);
      }
    }

    // Un tocco breve puo' durare meno di un frame: senza questo scatto non muoverebbe nulla.
    function nudgePaddle(direction) {
      if (!state.running || state.paused || state.locked) return;
      setPaddleX(state.paddle.x + direction * PADDLE.tapStep);
      launchBall();
    }

    function movePaddle(dt) {
      if (state.locked) return;
      let direction = 0;
      if (state.keys.left) direction -= 1;
      if (state.keys.right) direction += 1;
      if (!direction) return;
      setPaddleX(state.paddle.x + direction * PADDLE.keySpeed * dt);
      launchBall();
    }

    function stepBall(dt) {
      const ball = state.ball;
      const prevX = ball.x;
      const prevY = ball.y;

      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;

      if (ball.x - BALL.r < 0) {
        ball.x = BALL.r;
        ball.vx = Math.abs(ball.vx);
        beep(320, 0.04, 'square', 0.03);
      } else if (ball.x + BALL.r > VIEW.w) {
        ball.x = VIEW.w - BALL.r;
        ball.vx = -Math.abs(ball.vx);
        beep(320, 0.04, 'square', 0.03);
      }

      if (ball.y - BALL.r < 0) {
        ball.y = BALL.r;
        ball.vy = Math.abs(ball.vy);
        beep(320, 0.04, 'square', 0.03);
        hitTopWall();
      }

      hitBricks(prevX, prevY);
      hitPaddle();

      if (ball.y - BALL.r > VIEW.h) ballOut();
    }

    function hitTopWall() {
      if (state.paddleHalved) return;
      state.paddleHalved = true;
      applyPaddleWidth();
      pop('Barra dimezzata!', 'ko');
      announce('Hai sfondato il muro: la barra si è dimezzata.');
      beep(200, 0.2, 'sawtooth', 0.05);
    }

    function hitBricks(prevX, prevY) {
      const ball = state.ball;
      for (let i = 0; i < state.bricks.length; i++) {
        const brick = state.bricks[i];
        if (!brick.alive) continue;
        if (ball.x + BALL.r <= brick.x || ball.x - BALL.r >= brick.x + brick.w) continue;
        if (ball.y + BALL.r <= brick.y || ball.y - BALL.r >= brick.y + brick.h) continue;

        const wasAbove = prevY + BALL.r <= brick.y;
        const wasBelow = prevY - BALL.r >= brick.y + brick.h;
        const wasLeft = prevX + BALL.r <= brick.x;
        const wasRight = prevX - BALL.r >= brick.x + brick.w;

        if (wasAbove || wasBelow) {
          ball.vy = -ball.vy;
          ball.y = wasAbove ? brick.y - BALL.r : brick.y + brick.h + BALL.r;
          ball.squashAxis = 'y';
        } else if (wasLeft || wasRight) {
          ball.vx = -ball.vx;
          ball.x = wasLeft ? brick.x - BALL.r : brick.x + brick.w + BALL.r;
          ball.squashAxis = 'x';
        } else {
          ball.vy = -ball.vy;
          ball.squashAxis = 'y';
        }
        if (!motionReduced()) ball.squashUntil = state.now + SQUASH_MS;

        destroyBrick(brick);
        normalizeVelocity();
        return;
      }
    }

    function destroyBrick(brick) {
      brick.alive = false;
      state.bricksLeft -= 1;
      state.bricksDestroyed += 1;
      state.score += brick.points;
      state.brickHits += 1;
      updateHUD();
      beep(420 + brick.tier * 120, 0.05, 'square', 0.045);

      if (SPEEDUP_AT_HITS.indexOf(state.brickHits) !== -1) bumpSpeed();
      if (brick.tier >= 2 && !state.tierBumped[brick.tier]) {
        state.tierBumped[brick.tier] = true;
        bumpSpeed();
      }

      checkRowCleared(brick);
      spawnBrickEffects(brick);
      maybeSpawnBonus(brick);
      if (handlers.onBrickDestroyed) handlers.onBrickDestroyed(brick);
      if (state.bricksLeft === 0) nextLevel();
    }

    // Trofeo "cecchino di precisione": un'intera fila rossa (tier 3) svuotata.
    function checkRowCleared(brick) {
      if (brick.tier !== 3 || state.terracottaRowCleared) return;
      const rowEmpty = state.bricks.every(function (b) { return b.row !== brick.row || !b.alive; });
      if (rowEmpty) state.terracottaRowCleared = true;
    }

    function hitPaddle() {
      const ball = state.ball;
      const paddle = state.paddle;
      if (ball.vy <= 0) return;
      if (ball.y + BALL.r < PADDLE.y || ball.y - BALL.r > PADDLE.y + PADDLE.h) return;
      if (ball.x < paddle.x - BALL.r || ball.x > paddle.x + paddle.w + BALL.r) return;

      if (SA.breakout && SA.breakout.stickyActive) {
        ball.stuck = true;
        stickBall();
        beep(660, 0.06, 'triangle', 0.04);
        return;
      }

      ball.y = PADDLE.y - BALL.r;
      const offset = clamp((ball.x - (paddle.x + paddle.w / 2)) / (paddle.w / 2), -1, 1);
      const angle = offset * BALL.maxAngle;
      const speed = currentSpeed();
      ball.vx = speed * Math.sin(angle);
      ball.vy = -speed * Math.cos(angle);
      normalizeVelocity();
      if (!motionReduced()) {
        ball.squashAxis = 'y';
        ball.squashUntil = state.now + SQUASH_MS;
        paddle.bounceUntil = state.now + SQUASH_MS;
      }
      beep(480, 0.05, 'square', 0.045);
    }

    function nextLevel() {
      state.wallsClearedTotal += 1;
      if (!state.lifeLostThisLevel) state.wallsClearedNoLifeLost += 1;
      state.lifeLostThisLevel = false;
      state.level += 1;
      state.paddleHalved = false;
      state.speedStep = 0;
      state.brickHits = 0;
      state.tierBumped = [false, false, false, false];
      state.capsule = null;
      buildWall();
      applyPaddleWidth();
      resetBall();
      updateHUD();
      pop('Livello ' + state.level + '!', 'ok');
      announce('Muro abbattuto. Inizia il livello ' + state.level + '.');
      beep(720, 0.18, 'triangle', 0.05);
      if (handlers.onLevelCleared) handlers.onLevelCleared(state.level - 1);
      // Muro abbattuto: salva subito, non solo a fine partita.
      flushBreakoutProgress(false);
    }

    function ballOut() {
      if (state.waiting) return;
      state.waiting = true;
      state.locked = true;
      beep(140, 0.3, 'sawtooth', 0.05);
      Promise.resolve(handlers.onBallLost ? handlers.onBallLost() : false)
        .catch(function () { return false; })
        .then(function (saved) {
          state.waiting = false;
          state.locked = false;
          sveglia();
          if (!state.running) return;
          if (saved) {
            state.ballSaves += 1;
            resetBall();
            // Salvataggio riuscito: salva subito, non solo a fine partita.
            flushBreakoutProgress(false);
            return;
          }
          state.lifeLostThisLevel = true;
          state.lives -= 1;
          updateHUD();
          if (state.lives <= 0) {
            gameOver();
            return;
          }
          pop('💔', 'ko');
          announce(state.lives === 1 ? 'Pallina persa. Ti resta una pallina.' : 'Pallina persa. Ti restano ' + state.lives + ' palline.');
          resetBall();
        });
    }

    return { buildWall, paddleWidth, applyPaddleWidth, setPaddleX, resetBall, launchBall, update, nudgePaddle, checkRowCleared, nextLevel };
  };
})();
