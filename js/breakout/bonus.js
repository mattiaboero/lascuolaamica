// Bonus di js/breakout.js: capsule che cadono dai mattoni, bonus attivi e
// loro scadenza, mattoni di un colore distrutti in blocco e progressi inviati
// ai trofei. js/breakout.js chiama SA.bkBonus con configurazione, stato e
// funzioni del gioco.
(function () {
  'use strict';

  const SA = window.SA = window.SA || {};

  SA.bkBonus = function creaBonus({ VIEW, PADDLE, CAPSULE, BONUS_DURATION_MS, BONUS_SPAWN_CHANCE, BONUS_ALLOWED_BY_TIER, state, handlers, announce, pop, applyPaddleWidth, spawnBrickEffects, checkRowCleared, nextLevel, updateHUD, beep, handleBonusCaught }) {
    function maybeSpawnBonus(brick) {
      if (state.capsule) return;
      if (Math.random() > BONUS_SPAWN_CHANCE) return;
      const allowed = BONUS_ALLOWED_BY_TIER[brick.tier];
      const type = allowed[Math.floor(Math.random() * allowed.length)];
      state.capsule = {
        type: type,
        x: brick.x + brick.w / 2,
        y: brick.y + brick.h / 2,
        vy: CAPSULE.vy
      };
    }

    function updateCapsule(dt) {
      const capsule = state.capsule;
      if (!capsule) return;
      capsule.y += capsule.vy * dt;

      const paddle = state.paddle;
      const caught = capsule.y + CAPSULE.r >= PADDLE.y && capsule.y - CAPSULE.r <= PADDLE.y + PADDLE.h &&
        capsule.x >= paddle.x - CAPSULE.r && capsule.x <= paddle.x + paddle.w + CAPSULE.r;

      if (caught) {
        const type = capsule.type;
        state.capsule = null;
        beep(600, 0.08, 'triangle', 0.05);
        handleBonusCaught(type);
        return;
      }
      if (capsule.y - CAPSULE.r > VIEW.h) state.capsule = null;
    }

    function activateBonus(type) {
      const isNewBonusType = !!(state.bonusTypesUsedThisGame && !state.bonusTypesUsedThisGame.has(type));
      if (state.bonusTypesUsedThisGame) state.bonusTypesUsedThisGame.add(type);
      const until = state.gameTime + BONUS_DURATION_MS;
      if (type === 'wide') {
        state.bonuses.wide.active = true;
        state.bonuses.wide.until = until;
        SA.breakout.paddleBonusFactor = 1.5;
        applyPaddleWidth();
        pop('Barra larga!', 'ok');
        announce('Bonus attivato: barra larga per 15 secondi.');
      } else if (type === 'sticky') {
        state.bonuses.sticky.active = true;
        state.bonuses.sticky.until = until;
        SA.breakout.stickyActive = true;
        pop('Palla appiccicosa!', 'ok');
        announce('Bonus attivato: la pallina si attacca alla barra per 15 secondi.');
      } else if (type === 'extraLife') {
        state.lives += 1;
        updateHUD();
        pop('+1 vita!', 'ok');
        announce('Bonus attivato: hai guadagnato una vita.');
      } else if (type === 'destroyColor') {
        destroyRandomColor();
      }
      beep(880, 0.15, 'triangle', 0.06);
      if (handlers.onBonusActivated) handlers.onBonusActivated(type);
      // Nuovo tipo di bonus: salva subito, cosi' il trofeo "poker di bonus" non si
      // perde se la partita finisce prima del prossimo salvataggio.
      if (isNewBonusType) flushBreakoutProgress(false);
    }

    // Invia a rewards.js solo cio' che non e' ancora stato salvato per questa partita
    // (differenza rispetto all'ultimo flush), cosi' chiamarla piu' volte non conta doppio.
    // final=true segna la partita come conclusa (incrementa il contatore partite) ed e'
    // idempotente: una volta sessionSettled, ulteriori chiamate final non ripetono il conteggio.
    function flushBreakoutProgress(final) {
      if (final && state.sessionSettled) return;
      if (!handlers.onGameOver) return;

      handlers.onGameOver({
        score: state.score,
        schoolClass: state.schoolClass,
        bricksDestroyed: state.bricksDestroyed - state.recordedBricks,
        wallsCleared: state.wallsClearedTotal - state.recordedWalls,
        wallsClearedNoLifeLost: state.wallsClearedNoLifeLost - state.recordedWallsNoLifeLost,
        ballSaves: state.ballSaves - state.recordedSaves,
        terracottaRowCleared: state.terracottaRowCleared,
        bonusTypesUsed: state.bonusTypesUsedThisGame ? Array.from(state.bonusTypesUsedThisGame) : [],
        final: !!final
      });

      state.recordedBricks = state.bricksDestroyed;
      state.recordedWalls = state.wallsClearedTotal;
      state.recordedWallsNoLifeLost = state.wallsClearedNoLifeLost;
      state.recordedSaves = state.ballSaves;
      if (final) state.sessionSettled = true;
    }

    function destroyRandomColor() {
      const tiersAlive = [];
      for (let tier = 0; tier < 4; tier++) {
        if (state.bricks.some(function (b) { return b.alive && b.tier === tier; })) tiersAlive.push(tier);
      }
      if (!tiersAlive.length) return;
      const tier = tiersAlive[Math.floor(Math.random() * tiersAlive.length)];
      state.bricks.forEach(function (brick) {
        if (brick.alive && brick.tier === tier) destroyBrickSilent(brick);
      });
      pop('Colore distrutto!', 'ok');
      announce('Bonus: tutti i mattoni di un colore sono stati distrutti.');
      if (state.bricksLeft === 0) nextLevel();
    }

    // Distruzione "silenziosa" usata dal bonus: assegna punti/hook come un colpo normale,
    // ma senza far avanzare la progressione di velocita' (altrimenti un solo bonus potrebbe
    // far scattare piu' aumenti di colpo).
    function destroyBrickSilent(brick) {
      brick.alive = false;
      state.bricksLeft -= 1;
      state.bricksDestroyed += 1;
      state.score += brick.points;
      updateHUD();
      checkRowCleared(brick);
      spawnBrickEffects(brick);
      if (handlers.onBrickDestroyed) handlers.onBrickDestroyed(brick);
    }

    function expireBonuses(now) {
      const wide = state.bonuses.wide;
      if (wide.active && now >= wide.until) {
        wide.active = false;
        SA.breakout.paddleBonusFactor = 1;
        applyPaddleWidth();
        announce('Il bonus barra larga è terminato.');
      }
      const sticky = state.bonuses.sticky;
      if (sticky.active && now >= sticky.until) {
        sticky.active = false;
        SA.breakout.stickyActive = false;
        announce('Il bonus palla appiccicosa è terminato.');
      }
    }

    return { maybeSpawnBonus, updateCapsule, activateBonus, flushBreakoutProgress, expireBonuses };
  };
})();
