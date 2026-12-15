#!/usr/bin/env node
'use strict';

const { createRequire } = require('module');

// Aspetta che la condizione sia vera nella pagina, al massimo 5 s. Se scade
// non lancia: il controllo che segue riporta lo stato trovato.
function attendi(page, condizione, arg) {
  return page.waitForFunction(condizione, arg, { timeout: 5000 }).catch(() => {});
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    printHelp();
    return;
  }

  let playwright;
  try {
    const requireFromCwd = createRequire(`${process.cwd()}/`);
    playwright = requireFromCwd('playwright');
  } catch (error) {
    console.error('Playwright non disponibile. Esegui lo script con NODE_PATH che punti a un node_modules contenente "playwright".');
    console.error(String(error));
    process.exit(1);
  }

  const { chromium } = playwright;
  const browser = await chromium.launch({ headless: options.headless });
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    const trackers = { pageErrors: [], consoleErrors: [] };

    page.on('pageerror', (error) => trackers.pageErrors.push(String(error)));
    page.on('console', (msg) => {
      if (msg.type() === 'error') trackers.consoleErrors.push(msg.text());
    });

    // Il timer di gioco e' spento di default (scuolaAmica_play_timer_v1 assente):
    // «Inizia!» parte senza modale. Il timer acceso lo prova timer_gioco_smoke.js.
    await page.goto(buildPageUrl(options.baseUrl, options.page), { waitUntil: 'networkidle' });

    if (options.dialogs) {
      const muto = await checkMutePersisted(page, options);
      const dialogs = await checkDialogFocusAndQueue(page);
      process.stdout.write(`${JSON.stringify({
        page: options.page,
        check: 'dialogs',
        muto,
        dialogs,
        pageErrors: trackers.pageErrors,
        consoleErrors: trackers.consoleErrors
      }, null, 2)}\n`);
      await context.close();
      return;
    }

    await waitForCfg(page);

    if (options.subareas) {
      const subareas = await checkSubareaGrid(page);
      process.stdout.write(`${JSON.stringify({
        page: options.page,
        check: 'subareas',
        subareas,
        pageErrors: trackers.pageErrors,
        consoleErrors: trackers.consoleErrors
      }, null, 2)}\n`);
      await context.close();
      return;
    }

    if (options.classKey) {
      const classButton = page.locator(`[data-action="select-class"][data-class="${options.classKey}"]`).first();
      if (await classButton.count()) {
        await classButton.click();
        await page.waitForSelector('html[data-domande="pronte"]');
      }
    }

    // Dopo la scelta della classe: le domande arrivano per classe, e quelle
    // della classe nuova entrano nei banchi solo ora.
    const maps = await getConfigMaps(page);

    if (options.area) {
      const areaButton = page.locator(`[data-action="select-area"][data-area="${options.area}"]`).first();
      if (await areaButton.count()) {
        await areaButton.click();
      }
    }

    await page.locator('[data-action="start-game"]').click();
    // Materie senza livelli: la schermata non compare e si va al gioco. Solo
    // questo si salta; un livello che manca e' un errore vero (prima lo
    // inghiottiva lo stesso catch).
    const conLivelli = await page.waitForSelector('#screenLevels.active', { timeout: 3000 }).then(() => true, () => false);
    if (conLivelli) {
      let levelKey = options.level;
      if (!levelKey) {
        levelKey = await page.locator('#screenLevels [data-action="start-level"]:not([disabled])').first().getAttribute('data-level') || '';
      }
      if (!levelKey) {
        throw new Error('No available level found for current class');
      }
      await page.locator(`#screenLevels [data-action="start-level"][data-level="${levelKey}"]`).click();
    }
    await page.waitForSelector('#screenGame.active', { timeout: 15000 });

    if (options.interrupt) {
      const interrupted = await checkPendingTimerCleared(page);
      process.stdout.write(`${JSON.stringify({
        page: options.page,
        check: 'interrupt',
        interrupted,
        pageErrors: trackers.pageErrors,
        consoleErrors: trackers.consoleErrors
      }, null, 2)}\n`);
      await context.close();
      return;
    }

    // La sessione puo' essere piu' corta di 10 domande quando il pool filtrato
    // non basta: si gioca finche' non compare la schermata bonus.
    const questions = [];
    for (let index = 0; index < 10; index++) {
      if (await page.locator('#screenBonusPick.active').count()) break;
      const questionText = normalize(await page.locator('#qText').textContent());
      const promptMeta = await readPromptMeta(page, '#qText');
      const domOptions = await readDomOptions(page, '#answers');
      const domOptionMeta = await readDomOptionMeta(page, '#answers');
      const meta = resolveQuestionMeta(maps.questions[questionText], domOptions);
      if (!meta) {
        throw new Error(`Question not found in config map: ${questionText}`);
      }

      // Con --ripassa serve almeno un errore: il mix pseudo-casuale di "mixed"
      // puo' dare 10 risposte giuste (~3% delle partite) e il bottone non compare.
      const questionMode = options.ripassa && index === 0 ? 'worst' : options.mode;
      const answerPlan = await clickPlannedAnswer(page, '#answers', meta, questionMode, domOptions);
      questions.push({
        question: questionText,
        promptHtml: promptMeta.html,
        promptLang: promptMeta.lang,
        expected: meta.correct,
        chosen: answerPlan.chosen,
        correct: answerPlan.correct,
        area: meta.area,
        grade: meta.grade,
        subarea: meta.subarea,
        answerLang: meta.answerLang,
        optionLangs: domOptionMeta.map((item) => item.lang || '')
      });
    }

    // Regressione: due domande con id diverso ma testo e risposta identici
    // potevano uscire nella stessa partita, perche' sessionUsed tracciava solo
    // gli id. Nel banco esistono ancora firme ripetute fra classi diverse.
    const testi = questions.map((q) => q.question);
    const ripetute = testi.filter((t, i) => testi.indexOf(t) !== i);
    if (ripetute.length) {
      throw new Error(`Domande ripetute nella stessa partita: ${[...new Set(ripetute)].join(' | ')}`);
    }
    assertClassOneRule(questions, options.classKey, 'Domande');

    await page.waitForSelector('#screenBonusPick.active');
    let bonus = { mode: options.bonus, attempted: false };
    if (options.bonus === 'skip') {
      await page.locator('[data-action="skip-bonus"]').click();
    } else {
      await page.locator(`[data-action="bonus-pick"][data-bonus="${options.bonus}"]`).click();
      await page.waitForSelector('#screenBonusQuestion.active');
      const bonusText = normalize(await page.locator('#bonusText').textContent());
      const promptMeta = await readPromptMeta(page, '#bonusText');
      const domOptions = await readDomOptions(page, '#bonusAnswers');
      const domOptionMeta = await readDomOptionMeta(page, '#bonusAnswers');
      const meta = resolveQuestionMeta(maps.bonus[bonusText], domOptions);
      if (!meta) {
        throw new Error(`Bonus question not found in config map: ${bonusText}`);
      }
      const answerPlan = await clickPlannedAnswer(page, '#bonusAnswers', meta, options.mode, domOptions);
      bonus = {
        mode: options.bonus,
        attempted: true,
        type: meta.type,
        grade: meta.grade,
        question: bonusText,
        promptHtml: promptMeta.html,
        promptLang: promptMeta.lang,
        expected: meta.correct,
        chosen: answerPlan.chosen,
        correct: answerPlan.correct,
        optionLangs: domOptionMeta.map((item) => item.lang || '')
      };
      assertClassOneRule([bonus], options.classKey, 'Bonus');
      assertBonusClass(bonus, maps, options.classKey);
    }

    await page.waitForSelector('#screenResult.active');
    const result = await page.evaluate(() => {
      const normalizeValue = (value) => String(value || '').replace(/\s+/g, ' ').trim();
      return {
        final: normalizeValue(document.getElementById('rFinal')?.textContent),
        correct: normalizeValue(document.getElementById('rCorrect')?.textContent),
        wrong: normalizeValue(document.getElementById('rWrong')?.textContent),
        area: normalizeValue(document.getElementById('rArea')?.textContent)
      };
    });

    let ripassa = null;
    if (options.ripassa) {
      ripassa = await playRipassaSession(page);
    }

    const payload = {
      page: options.page,
      mode: options.mode,
      bonusMode: options.bonus,
      classKey: options.classKey,
      areaKey: options.area,
      result,
      questions,
      bonus,
      ripassa,
      pageErrors: trackers.pageErrors,
      consoleErrors: trackers.consoleErrors
    };
    process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
    await context.close();
    // Fino alla 4.27.26 errori e punteggio finivano solo nel JSON stampato:
    // nessuno li guardava e la partita passava comunque.
    const problemi = [];
    if (trackers.pageErrors.length) problemi.push(`errori JavaScript: ${trackers.pageErrors.join(' | ')}`);
    if (trackers.consoleErrors.length) problemi.push(`errori in console: ${trackers.consoleErrors.join(' | ')}`);
    const giocate = questions.length;
    if (options.mode === 'perfect' && (result.correct !== String(giocate) || result.wrong !== '0')) problemi.push(`perfect con risultato ${result.correct} giuste e ${result.wrong} sbagliate su ${giocate}`);
    if (options.mode === 'worst' && (result.correct !== '0' || result.wrong !== String(giocate))) problemi.push(`worst con risultato ${result.correct} giuste e ${result.wrong} sbagliate su ${giocate}`);
    if (problemi.length) throw new Error(problemi.join('; '));
  } finally {
    await browser.close();
  }
}

// Il muto del quiz non sopravviveva al ricaricamento della pagina, mentre
// Breakout e Bosco lo ricordavano gia'.
async function checkMutePersisted(page, options) {
  await waitForCfg(page);
  await page.locator('#muteBtn').click();
  const salvato = await page.evaluate(() => localStorage.getItem('lascuolaamica_quiz_muted_v1'));
  if (salvato !== '1') throw new Error(`Muto non salvato: "${salvato}"`);
  await page.goto(buildPageUrl(options.baseUrl, options.page), { waitUntil: 'networkidle' });
  await waitForCfg(page);
  const etichetta = await page.locator('#muteBtn').getAttribute('aria-label');
  if (etichetta !== 'Riattiva audio') throw new Error(`Muto perso dopo il ricaricamento: "${etichetta}"`);
  return { salvato, etichetta };
}

// Regressioni M1 e M2 di shared.js.
// M1: il focus di ritorno era una variabile sola, quindi una modale aperta da
// dentro un'altra perdeva il riferimento e alla chiusura il focus finiva su
// <body>.
// M2: i dialoghi condividono un overlay e il secondo risolveva il primo come
// "rifiutato" invece di aspettare il proprio turno.
async function checkDialogFocusAndQueue(page) {
  const infoBtn = page.locator('footer [data-open-modal="modalInfoHub"]');
  await infoBtn.waitFor({ timeout: 10000 });
  await infoBtn.click();
  await page.waitForSelector('#modalInfoHub.open', { timeout: 5000 });

  // Finestra modale vera e sfondo inerte: un pulsante fuori non prende il
  // focus nemmeno chiamando focus() (showModal rende inerte il resto).
  const modale = await page.evaluate(() => {
    const d = document.getElementById('modalInfoHub');
    const fuori = [...document.querySelectorAll('button, a[href]')].find((e) => !d.contains(e) && e.offsetParent);
    if (fuori) fuori.focus();
    return { modal: d.matches(':modal'), fuori: !!fuori, focusDentro: d.contains(document.activeElement) };
  });
  if (!modale.modal || !modale.fuori || !modale.focusDentro) {
    throw new Error(`Info non e' una finestra modale con sfondo inerte: ${JSON.stringify(modale)}`);
  }

  const clearBtn = page.locator('#modalInfoHub .info-hub-btn-danger');
  await clearBtn.click();
  await page.waitForSelector('#modalPromptShared.open', { timeout: 5000 });
  await page.locator('#sharedPromptCancel').click();
  await attendi(page, () => (document.activeElement.textContent || '').trim().startsWith('Cancella dati locali'));

  const afterNested = await page.evaluate(() => {
    const el = document.activeElement;
    return { tag: el && el.tagName, text: el && (el.textContent || '').trim().slice(0, 40) };
  });
  if (afterNested.text !== 'Cancella dati locali') {
    throw new Error(`Focus perso dopo la modale annidata: atteso "Cancella dati locali", trovato "${afterNested.text}"`);
  }

  await page.locator('#modalInfoHub .modal-close').click();
  await attendi(page, () => (document.activeElement.textContent || '').trim().startsWith('Info'));
  const afterOuter = await page.evaluate(() => (document.activeElement.textContent || '').trim().slice(0, 40));
  if (afterOuter !== 'Info') {
    throw new Error(`Focus perso alla chiusura della modale esterna: atteso "Info", trovato "${afterOuter}"`);
  }

  // Modale aperto da dentro Info (Versione -> Ultimi aggiornamenti), chiuso
  // con Esc: si torna dentro Info, sul pulsante «Versione»; un secondo Esc
  // chiude Info e torna a «Info». Prima il focus saltava al footer.
  await infoBtn.click();
  await page.waitForSelector('#modalInfoHub.open', { timeout: 5000 });
  await page.locator('#modalInfoHub .info-hub-btn', { hasText: 'Versione' }).click();
  await page.waitForSelector('#modalUpdates.open', { timeout: 5000 });
  // openModal sposta il focus nel modale con un setTimeout: Esc va premuto
  // dopo, altrimenti quel setTimeout arriva a modale gia' chiuso.
  await page.waitForFunction(() => document.querySelector('#modalUpdates.open').contains(document.activeElement), null, { timeout: 5000 });
  await page.keyboard.press('Escape');
  await attendi(page, () => !document.querySelector('#modalUpdates.open')
    && (document.activeElement.textContent || '').trim().startsWith('Versione'));
  const afterEscNested = await page.evaluate(() => ({
    text: (document.activeElement.textContent || '').trim().slice(0, 40),
    hubOpen: !!document.querySelector('#modalInfoHub.open')
  }));
  if (!afterEscNested.hubOpen || !afterEscNested.text.startsWith('Versione')) {
    throw new Error(`Esc sul modale annidato: atteso Info aperto e focus su "Versione", trovato "${afterEscNested.text}" (Info aperto: ${afterEscNested.hubOpen})`);
  }
  await page.keyboard.press('Escape');
  await attendi(page, () => !document.querySelector('#modalInfoHub.open'));
  const afterEscOuter = await page.evaluate(() => (document.activeElement.textContent || '').trim().slice(0, 40));
  if (afterEscOuter !== 'Info') {
    throw new Error(`Secondo Esc: atteso focus su "Info", trovato "${afterEscOuter}"`);
  }

  // due dialoghi in rapida successione: il primo non deve essere annullato
  await page.evaluate(() => {
    window.__saQueue = [];
    window.SA.ui.confirm('PRIMO').then((v) => window.__saQueue.push('primo:' + v));
    window.SA.ui.confirm('SECONDO').then((v) => window.__saQueue.push('secondo:' + v));
  });
  await attendi(page, () => !!document.querySelector('#modalPromptShared.open')
    && document.getElementById('sharedPromptMessage').textContent.trim() !== '');
  const firstMsg = await page.locator('#sharedPromptMessage').textContent();
  if (firstMsg.trim() !== 'PRIMO') {
    throw new Error(`Il secondo dialogo ha scavalcato il primo: mostrato "${firstMsg.trim()}"`);
  }
  await page.locator('#sharedPromptConfirm').click();
  await attendi(page, () => window.__saQueue.length === 1 && !!document.querySelector('#modalPromptShared.open')
    && document.getElementById('sharedPromptMessage').textContent.trim() !== 'PRIMO');
  const secondMsg = await page.locator('#sharedPromptMessage').textContent();
  if (secondMsg.trim() !== 'SECONDO') {
    throw new Error(`Il dialogo in coda non e' stato mostrato: trovato "${secondMsg.trim()}"`);
  }
  await page.locator('#sharedPromptConfirm').click();
  await attendi(page, () => window.__saQueue.length === 2);
  const resolved = await page.evaluate(() => window.__saQueue);
  if (resolved.join(',') !== 'primo:true,secondo:true') {
    throw new Error(`Risoluzioni inattese dei dialoghi: ${resolved.join(',')}`);
  }

  // "Cancella dati locali" deve cancellare davvero tutto: la whitelist di
  // isProjectStorageKey non copriva le chiavi di Breakout, quindi il record
  // restava sul dispositivo mentre l'alert dichiarava di averlo rimosso.
  const chiaviRimaste = await checkClearLocalData(page);

  return { focusDopoAnnidata: afterNested.text, focusDopoEsterna: afterOuter, focusDopoEscAnnidata: afterEscNested.text, focusDopoEscEsterna: afterEscOuter, coda: resolved, chiaviRimaste };
}

async function checkClearLocalData(page) {
  const seeded = await page.evaluate(() => {
    const keys = {
      lascuolaamica_breakout_highscore_v1: '4242',
      lascuolaamica_breakout_class_v1: '4',
      lascuolaamica_breakout_muted_v1: '1',
      lascuolaamica_quiz_muted_v1: '1',
      lascuolaamica_rewards_v1: '{}',
      subject_lb_v1: '[]'
    };
    Object.entries(keys).forEach(([k, v]) => localStorage.setItem(k, v));
    return Object.keys(keys);
  });

  await page.locator('footer [data-open-modal="modalInfoHub"]').click();
  await page.waitForSelector('#modalInfoHub.open', { timeout: 5000 });
  await page.locator('#modalInfoHub .info-hub-btn-danger').click();
  await page.waitForSelector('#modalPromptShared.open', { timeout: 5000 });
  await page.locator('#sharedPromptConfirm').click();
  await attendi(page, (keys) => keys.every((k) => localStorage.getItem(k) === null), seeded);

  const rimaste = await page.evaluate((keys) => keys.filter((k) => localStorage.getItem(k) !== null), seeded);
  if (rimaste.length) {
    throw new Error(`"Cancella dati locali" ha lasciato queste chiavi: ${rimaste.join(', ')}`);
  }
  return rimaste;
}

// Regressione: la griglia delle sottoaree guardava una classe piu' in la' del
// pool della partita e offriva bottoni con il pool vuoto: «Inizia!» apriva
// «Domande non disponibili». Ogni bottone deve avere, nel pool da cui pesca la
// partita, almeno mezza partita di domande. Il conto e' rifatto qui dai banchi,
// senza passare dal motore.
async function checkSubareaGrid(page) {
  if (!(await page.locator('#areaGrid').count())) return { griglia: false, bottoni: 0 };
  const classes = await page.locator('[data-action="select-class"]').evaluateAll((els) => els.map((el) => el.dataset.class));
  const scarsi = [];
  let bottoni = 0;
  for (const cls of classes) {
    await page.locator(`[data-action="select-class"][data-class="${cls}"]`).click();
    // Le domande arrivano per classe: la griglia si ricostruisce quando ci sono.
    await page.waitForSelector('html[data-domande="pronte"]');
    if (await page.locator('#areaMoreBtn').count()) await page.locator('#areaMoreBtn').click();
    const areas = await page.locator('[data-action="select-area"]').evaluateAll((els) => els.map((el) => el.dataset.area));
    for (const area of areas.filter((key) => key !== 'mixed')) {
      await page.locator(`[data-action="select-area"][data-area="${area}"]`).click();
      const shown = await page.locator('#subareaGrid [data-subarea]').evaluateAll((els) => els.map((el) => el.dataset.subarea).filter(Boolean));
      const { sizes, minPool } = await page.evaluate(({ classNum, areaKey }) => {
        const cfg = window.SA.subjectConfig;
        const maxDistance = Number.isFinite(Number(cfg.maxGradeDistance)) ? Number(cfg.maxGradeDistance) : 1;
        const out = {};
        (cfg.banks[areaKey] || []).forEach((q) => {
          const grade = Number(q.grade);
          if ((grade === 1) !== (classNum === 1) || Math.abs(grade - classNum) > maxDistance || !q.subarea) return;
          out[q.subarea] = (out[q.subarea] || 0) + 1;
        });
        return { sizes: out, minPool: Math.ceil((Number(cfg.totalQ) || 10) / 2) };
      }, { classNum: Number(cls), areaKey: area });
      bottoni += shown.length;
      shown.forEach((sub) => {
        if ((sizes[sub] || 0) < minPool) scarsi.push(`${cls}ª ${area}/${sub}: ${sizes[sub] || 0}`);
      });
    }
  }
  if (scarsi.length) {
    throw new Error(`Sottoaree in griglia con troppe poche domande nel pool della partita: ${scarsi.join(' | ')}`);
  }
  return { griglia: true, bottoni };
}

// Regressione A2: un tempo checkAnswer avanzava con un timer da 2200 ms, e chi
// usciva dal gioco in quella finestra (qui: apre la classifica; in produzione
// anche la scadenza della play window) veniva riportato dentro la partita fino
// al bonus. Oggi si avanza solo con "Avanti": uscire dopo l'ultima risposta deve
// lasciare l'utente dove e' andato.
async function checkPendingTimerCleared(page) {
  const totalQ = await page.evaluate(() => Number((window.SA && window.SA.subjectConfig || {}).totalQ) || 10);
  for (let i = 0; i < totalQ - 1; i++) {
    await page.locator('#answers .answer-btn:not([disabled])').first().click();
    await page.locator('#qNext').click();
  }
  await page.locator('#answers .answer-btn:not([disabled])').first().click();
  await page.locator('[data-action="show-leaderboard"]').first().click();
  await page.waitForSelector('#screenLeaderboard.active', { timeout: 5000 });
  // Attesa fissa voluta: prova che in 3 s non succede niente (il vecchio
  // timer di avanzamento scattava a 2200 ms). Un'assenza non ha condizione.
  await page.waitForTimeout(3000);
  const active = await page.evaluate(() => document.querySelector('.screen.active')?.id || '');
  if (active !== 'screenLeaderboard') {
    throw new Error(`Timer di avanzamento non annullato: schermata attiva "${active}" 3 s dopo l'uscita dal gioco`);
  }
  return { active };
}

// Regressione A1: la sessione di ripasso e' piu' corta di TOTAL_Q, quindi la fine
// partita va riconosciuta su questions.length. Se torna la guardia sbagliata il
// gioco resta congelato sull'ultima domanda e questa attesa scade.
async function playRipassaSession(page) {
  // piu' schermate hanno un go-start: prendere quello della schermata risultato
  await page.locator('#screenResult [data-action="go-start"]').first().click();
  const ripassaBtn = page.locator('#ripassaBtn');
  await ripassaBtn.waitFor({ timeout: 5000 });
  const label = String(await ripassaBtn.textContent() || '');
  const count = Number((label.match(/\((\d+)\)/) || [])[1] || 0);
  if (!count) {
    throw new Error(`Bottone ripasso senza conteggio leggibile: "${label}"`);
  }
  await ripassaBtn.click();
  await page.waitForSelector('#screenGame.active', { timeout: 15000 });

  for (let i = 0; i < count; i++) {
    await page.locator('#answers .answer-btn:not([disabled])').first().click();
    await page.locator('#qNext').click();
  }

  if (await page.locator('#screenBonusPick.active').count()) {
    await page.locator('[data-action="skip-bonus"]').click();
  }
  await page.waitForSelector('#screenResult.active', { timeout: 10000 });

  const scored = await page.evaluate(() => ({
    correct: String(document.getElementById('rCorrect')?.textContent || '').trim(),
    wrong: String(document.getElementById('rWrong')?.textContent || '').trim()
  }));
  const answered = Number(scored.correct) + Number(scored.wrong);
  if (answered !== count) {
    throw new Error(`Ripasso: attese ${count} domande, il risultato ne conta ${answered}`);
  }
  return { count, ...scored };
}

function parseArgs(argv) {
  const options = {
    baseUrl: 'http://127.0.0.1:4173',
    page: 'civica',
    mode: 'perfect',
    bonus: 'skip',
    classKey: '3',
    area: 'mixed',
    level: '',
    ripassa: false,
    interrupt: false,
    dialogs: false,
    subareas: false,
    headless: true,
    help: false
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    switch (arg) {
      case '--base-url':
        options.baseUrl = String(argv[++i] || options.baseUrl);
        break;
      case '--page':
        options.page = String(argv[++i] || options.page);
        break;
      case '--mode':
        options.mode = String(argv[++i] || options.mode);
        break;
      case '--bonus':
        options.bonus = String(argv[++i] || options.bonus);
        break;
      case '--class':
        options.classKey = String(argv[++i] || options.classKey);
        break;
      case '--area':
        options.area = String(argv[++i] || options.area);
        break;
      case '--level':
        options.level = String(argv[++i] || options.level);
        break;
      case '--ripassa':
        options.ripassa = true;
        break;
      case '--interrupt':
        options.interrupt = true;
        break;
      case '--dialogs':
        options.dialogs = true;
        break;
      case '--subareas':
        options.subareas = true;
        break;
      case '--headed':
        options.headless = false;
        break;
      case '--help':
      case '-h':
        options.help = true;
        break;
      default:
        throw new Error(`Argomento non riconosciuto: ${arg}`);
    }
  }

  if (!['perfect', 'mixed', 'worst'].includes(options.mode)) {
    throw new Error(`mode non supportato: ${options.mode}`);
  }
  if (!['easy', 'medium', 'hard', 'skip'].includes(options.bonus)) {
    throw new Error(`bonus non supportato: ${options.bonus}`);
  }
  if (options.ripassa && options.interrupt) {
    throw new Error('--ripassa e --interrupt sono alternativi: --interrupt esce dalla partita prima del risultato');
  }
  if (options.ripassa && options.mode === 'perfect') {
    throw new Error('--ripassa richiede --mode mixed o worst: senza errori il bottone di ripasso non compare');
  }
  return options;
}

function printHelp() {
  process.stdout.write([
    'Uso:',
    '  NODE_PATH=/path/to/node_modules node scripts/subject_quiz_test_harness.js \\',
    '    --base-url http://127.0.0.1:4173 --page civica --mode mixed --bonus skip',
    '',
    'Opzioni:',
    '  --page <slug>        materia/page html senza estensione (default: civica)',
    '  --mode <mode>        perfect | mixed | worst',
    '  --bonus <mode>       easy | medium | hard | skip',
    '  --class <n>          classe iniziale (default: 3)',
    '  --area <key>         area iniziale (default: mixed)',
    '  --level <key>        livello da selezionare se la materia usa screenLevels',
    '  --ripassa            dopo il risultato gioca la sessione "Ripassa i tuoi errori" (richiede mode mixed/worst)',
    '  --interrupt          risponde fino all\'ultima domanda, esce subito dal gioco e verifica di non esserne riportato dentro',
    '  --dialogs            verifica il focus di ritorno delle modali annidate e la coda dei dialoghi condivisi',
    '  --subareas           verifica che ogni sottoarea in griglia abbia domande nel pool della partita',
    '  --base-url <url>     host locale del test server',
    '  --headed             avvia il browser non-headless',
    '  --help               mostra questo messaggio'
  ].join('\n') + '\n');
}

function buildPageUrl(baseUrl, page) {
  return `${String(baseUrl).replace(/\/+$/, '')}/${String(page).replace(/^\//, '')}.html`;
}

async function waitForCfg(page) {
  await page.waitForFunction(() => {
    const cfg = window.SA && window.SA.subjectConfig;
    return !!(cfg && cfg.banks && Object.keys(cfg.banks).length);
    // Il secondo argomento di waitForFunction e' `arg`: le opzioni vanno al
    // terzo posto. Qui c'era `{ timeout: 15000 }` al secondo, quindi valeva il
    // default di 30 s. Resta 30 s, ma scritto: il dataset arriva di solito in
    // 1-4 s, con la macchina carica si sono visti 10,8 s (matematica).
  }, null, { timeout: 30000 });
}

async function getConfigMaps(page) {
  return page.evaluate(() => {
    const normalizeValue = (value) => String(value || '').replace(/\s+/g, ' ').trim();
    const cfg = window.SA && window.SA.subjectConfig;
    const questions = {};
    const bonus = {};

    Object.entries((cfg && cfg.banks) || {}).forEach(([area, rows]) => {
      (rows || []).forEach((row) => {
        const key = normalizeValue(row.q);
        const entry = {
          correct: normalizeValue(row.a),
          distractors: (row.d || []).map((item) => normalizeValue(item)).filter(Boolean),
          area,
          grade: row.grade ?? row.g ?? null,
          subarea: row.subarea || null,
          answerLang: row.answerLang || null
        };
        if (!questions[key]) questions[key] = [];
        questions[key].push(entry);
      });
    });

    Object.entries((cfg && cfg.bonusQuestions) || {}).forEach(([type, rows]) => {
      (rows || []).forEach((row) => {
        const key = normalizeValue(row.q);
        const entry = {
          correct: normalizeValue(row.a),
          distractors: (row.d || []).map((item) => normalizeValue(item)).filter(Boolean),
          type,
          grade: row.grade ?? null,
          answerLang: row.answerLang || null
        };
        if (!bonus[key]) bonus[key] = [];
        bonus[key].push(entry);
      });
    });

    const maxGradeDistance = Number(cfg && cfg.maxGradeDistance);
    return { questions, bonus, maxGradeDistance: Number.isFinite(maxGradeDistance) ? Math.max(0, maxGradeDistance) : 1 };
  });
}

function pickAnswer(question, mode, domOptions) {
  const correct = normalize(question.correct);
  const distractors = Array.isArray(question.distractors) ? question.distractors.map(normalize).filter(Boolean) : [];
  const visible = Array.isArray(domOptions) ? domOptions.map(normalize).filter(Boolean) : [];
  const wrongVisible = visible.find((value) => value !== correct);
  const wrong = wrongVisible || distractors.find((value) => value !== correct) || correct;

  if (mode === 'perfect') {
    return { chosen: correct, correct: true };
  }
  if (mode === 'worst') {
    return { chosen: wrong, correct: wrong === correct };
  }

  const hashBase = `${question.area || ''}|${question.grade || ''}|${question.correct || ''}|${distractors.join('|')}`;
  const shouldBeCorrect = hashString(hashBase) % 10 < 7;
  return {
    chosen: shouldBeCorrect ? correct : wrong,
    correct: shouldBeCorrect || wrong === correct
  };
}

function hashString(text) {
  let value = 0;
  const source = String(text || '');
  for (let index = 0; index < source.length; index++) {
    value = ((value * 31) + source.charCodeAt(index)) >>> 0;
  }
  return value;
}

async function clickPlannedAnswer(page, rootSelector, question, mode, domOptions) {
  const buttons = page.locator(`${rootSelector} .answer-btn`);
  const answerPlan = pickAnswer(question, mode, domOptions);
  const targetIndex = domOptions.findIndex((value) => value === normalize(answerPlan.chosen));
  if (targetIndex === -1) {
    throw new Error(`Risposta non trovata nel DOM: ${normalize(answerPlan.chosen)}`);
  }

  // Si aspetta che la domanda cambi davvero, o che compaia la schermata bonus
  // se era l'ultima. Dopo la risposta al bonus #qText non cambia piu': la
  // partita finisce sulla schermata del risultato. Nelle domande normali si
  // avanza con "Avanti", che deve ricevere il focus e poi ridarlo al testo.
  // Le domande normali si rispondono con i tasti 1-4, il bonus con il clic.
  const prima = normalize(await page.locator('#qText').textContent());
  if (rootSelector === '#answers') await page.keyboard.press(String(targetIndex + 1));
  else await buttons.nth(targetIndex).click();
  if (rootSelector === '#answers') {
    const next = page.locator('#qNext');
    await next.waitFor({ state: 'visible', timeout: 5000 });
    const focused = await page.evaluate(() => document.activeElement && document.activeElement.id);
    if (focused !== 'qNext') throw new Error(`Dopo la risposta il focus e' su "${focused}", non su Avanti`);
    // Invio e non clic: il puntatore resta dove era l'Avanti di prima, e se
    // il nuovo compare con il bordo sotto il puntatore l'hover di .btn-replay
    // (translateY + scale) lo fa oscillare e Playwright non lo trova mai fermo.
    await page.keyboard.press('Enter');
    const onBonus = await page.locator('#screenBonusPick.active, #screenResult.active').count();
    const focusedAfter = await page.evaluate(() => document.activeElement && document.activeElement.id);
    if (!onBonus && focusedAfter !== 'qText') throw new Error(`Nuova domanda senza focus sul testo: "${focusedAfter}"`);
  }
  await page.waitForFunction((testo) => {
    if (document.querySelector('#screenBonusPick.active, #screenResult.active')) return true;
    const el = document.getElementById('qText');
    return el && el.textContent.replace(/\s+/g, ' ').trim() !== testo;
  }, prima, { timeout: 10000 });
  return answerPlan;
}

async function readDomOptions(page, rootSelector) {
  const buttons = page.locator(`${rootSelector} .answer-btn`);
  const count = await buttons.count();
  const out = [];
  for (let index = 0; index < count; index++) {
    // data-voce: il testo della risposta senza il prefisso nascosto «Risposta in inglese: ».
    out.push(normalize(await buttons.nth(index).evaluate((b) => b.dataset.voce ?? b.textContent)));
  }
  return out;
}

async function readDomOptionMeta(page, rootSelector) {
  const buttons = page.locator(`${rootSelector} .answer-btn`);
  const count = await buttons.count();
  const out = [];
  for (let index = 0; index < count; index++) {
    out.push(await buttons.nth(index).evaluate((b) => ({
      text: String(b.dataset.voce ?? b.textContent).replace(/\s+/g, ' ').trim(),
      lang: String(b.dataset.lingua || b.getAttribute('lang') || '').trim()
    })));
  }
  return out;
}

async function readPromptMeta(page, selector) {
  const target = page.locator(selector).first();
  return {
    text: normalize(await target.textContent()),
    // Lettura per il test (Playwright locator.innerHTML), nessuna scrittura nel DOM.
    // eslint-disable-next-line no-restricted-properties
    html: normalize(await target.innerHTML()),
    lang: normalize(await target.getAttribute('lang'))
  };
}

function resolveQuestionMeta(candidates, domOptions) {
  if (!Array.isArray(candidates) || !candidates.length) return null;
  if (candidates.length === 1) return candidates[0];

  const visible = Array.isArray(domOptions) ? domOptions.map(normalize).filter(Boolean) : [];
  let best = candidates[0];
  let bestScore = -1;

  for (const candidate of candidates) {
    const optionSet = new Set([normalize(candidate.correct), ...(candidate.distractors || []).map(normalize)]);
    let score = 0;
    visible.forEach((value) => {
      if (optionSet.has(value)) score += 1;
    });
    if (score > bestScore) {
      best = candidate;
      bestScore = score;
    }
  }

  return best;
}

function normalize(value) {
  return String(value || '').replace(/\s+/g, ' ').trim();
}

// Regola della 1ª (fitsClassOneRule in subject-quiz-core.js): le domande di 1ª
// escono solo nelle partite di 1ª, e la 1ª usa solo quelle. Vale anche per il
// bonus. Si controlla in ogni partita, cosi' anche le altre classi verificano
// di non ricevere domande di 1ª.
function assertClassOneRule(items, classKey, what) {
  const isClassOne = String(classKey) === '1';
  const fuori = items.filter((item) => (Number(item.grade) === 1) !== isClassOne);
  if (fuori.length) {
    throw new Error(`${what} fuori dalla regola della 1ª (classe ${classKey}): ${fuori.map((item) => `[${item.grade}] ${item.question}`).join(' | ')}`);
  }
}

// Classe del bonus (getBonusPool in subject-quiz-core.js): tra le righe del
// livello scelto che passano la regola della 1ª, il bonus sta entro
// maxGradeDistance dalla classe della partita; se a quella distanza non ce ne
// sono, sta alla distanza minima disponibile.
function assertBonusClass(bonus, maps, classKey) {
  const classNum = Number(classKey);
  const distance = (grade) => (Number(grade) ? Math.abs(Number(grade) - classNum) : 99);
  const sameLevel = Object.values(maps.bonus).flat()
    .filter((row) => row.type === bonus.type && (Number(row.grade) === 1) === (classNum === 1));
  const minDistance = sameLevel.reduce((best, row) => Math.min(best, distance(row.grade)), 99);
  const limit = Math.max(maps.maxGradeDistance, minDistance);
  if (distance(bonus.grade) > limit) {
    throw new Error(`Bonus ${bonus.type} di classe ${bonus.grade} in una partita di ${classKey}ª: distanza ammessa ${limit}, minima disponibile ${minDistance}: ${bonus.question}`);
  }
}

main().catch((error) => {
  console.error(String(error));
  process.exit(1);
});
