// Pannelli di shared.js: Ultimi aggiornamenti, Il progetto educativo, hub
// Info e impostazioni del footer, link Supporta, versione e totale delle
// domande nel footer. shared.js chiama SA.shPannelli con id, indirizzi e le
// funzioni di archivio, timer, tema e modali.
(function () {
  'use strict';

  const SA = window.SA = window.SA || {};

  let updateLogCache = null;

  SA.shPannelli = function creaPannelli({ UPDATES_MODAL_ID, INFO_HUB_MODAL_ID, PROJECT_MODAL_ID, SUPPORT_URL, FAQ_URL, ACCESSIBILITY_URL, ABOUT_URL, TEACHERS_URL, PARENTS_URL, AI_INFO_URL, APP_VERSION, PALETTE_MODE, MOTION_MODE, urlVersione, clearAllProjectStorageData, isPlayTimerOn, clearPlayWindow, setPlayTimer, updatePlayTimerSwitch, getFooterEl, applyPaletteMode, updatePaletteToggleState, applyMotionMode, updateMotionToggleState, setPaletteMode, setMotionMode, ensurePaletteToggleStyles, modalScroll, closeModal, promptConfirm, promptAlert, bindModalEvents, openNestedModal }) {
    async function loadUpdateLog() {
      if (updateLogCache) return updateLogCache;
      // Un errore (offline, 404) non si memorizza: alla prossima apertura riprova.
      try {
        const res = await fetch(urlVersione('/json/changelog.json'));
        if (!res.ok) throw new Error(String(res.status));
        updateLogCache = await res.json();
      } catch (e) {
        return [];
      }
      return updateLogCache;
    }

    async function buildUpdatesModalBody(container) {
      if (container.dataset.loaded === 'true') return;
      const log = await loadUpdateLog();
      log.forEach((section) => {
        const heading = document.createElement('h3');
        heading.textContent = section.date;
        container.appendChild(heading);

        const list = document.createElement('ul');
        (section.items || []).forEach((item) => {
          const li = document.createElement('li');
          li.textContent = item;
          list.appendChild(li);
        });
        container.appendChild(list);
      });
      container.dataset.loaded = 'true';
    }

    function ensureUpdatesModal() {
      if (document.getElementById(UPDATES_MODAL_ID)) return;

      const overlay = document.createElement('dialog');
      overlay.className = 'modal-overlay';
      overlay.id = UPDATES_MODAL_ID;
      overlay.setAttribute('aria-labelledby', 'titleUpdates');

      const box = document.createElement('div');
      box.className = 'modal-box';

      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'modal-close';
      closeBtn.setAttribute('data-close-modal', UPDATES_MODAL_ID);
      closeBtn.setAttribute('aria-label', 'Chiudi ultimi aggiornamenti');
      closeBtn.textContent = '✕';

      const title = document.createElement('h2');
      title.className = 'modal-title';
      title.id = 'titleUpdates';
      title.textContent = 'Ultimi aggiornamenti';

      const body = document.createElement('div');
      body.className = 'modal-body';
      body.id = 'modalUpdatesBody';

      box.append(closeBtn, modalScroll(title, body));
      overlay.appendChild(box);

      document.body.appendChild(overlay);
    }

    function ensureProjectModal() {
      if (document.getElementById(PROJECT_MODAL_ID)) return;

      const overlay = document.createElement('dialog');
      overlay.className = 'modal-overlay';
      overlay.id = PROJECT_MODAL_ID;
      overlay.setAttribute('aria-labelledby', 'titleProject');

      const box = document.createElement('div');
      box.className = 'modal-box';

      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'modal-close';
      closeBtn.setAttribute('data-close-modal', PROJECT_MODAL_ID);
      closeBtn.setAttribute('aria-label', 'Chiudi la pagina Il progetto educativo');
      closeBtn.textContent = '✕';

      const title = document.createElement('h2');
      title.className = 'modal-title';
      title.id = 'titleProject';
      title.textContent = 'Il progetto educativo';

      const body = document.createElement('div');
      body.className = 'modal-body';

      const intro = document.createElement('p');
      intro.textContent = 'La Scuola Amica è un progetto educativo gratuito per bambine e bambini della scuola primaria italiana.';

      const methodTitle = document.createElement('h3');
      methodTitle.textContent = 'Metodo didattico';

      const methodText1 = document.createElement('p');
      methodText1.textContent = 'Tutti i test, i giochi e i quiz interattivi proposti (Matematica, Italiano, Inglese, Problemi, Geografia, Storia, Scienze, Educazione Civica) sono costruiti sulle Indicazioni Nazionali del 2012 per la scuola primaria. Le nuove Indicazioni (DM 221/2025) valgono dall’a.s. 2026/27: la revisione delle domande è in corso.';

      const methodText2 = document.createElement('p');
      methodText2.textContent = 'Le domande diventano più difficili con la classe e, partita dopo partita, si adattano alle risposte date. Il sito evita di riproporre subito le domande già viste. La classifica resta su questo dispositivo.';

      const inclusionTitle = document.createElement('h3');
      inclusionTitle.textContent = 'Accessibilità';

      const inclusionText = document.createElement('p');
      inclusionText.append('La piattaforma integra una palette cromatica ');
      const okabeItoLink = document.createElement('a');
      okabeItoLink.href = 'https://siegal.bio.nyu.edu/color-palette/';
      okabeItoLink.target = '_blank';
      okabeItoLink.rel = 'noopener noreferrer';
      okabeItoLink.textContent = 'Okabe-Ito';
      okabeItoLink.setAttribute('aria-label', 'Apri la palette Okabe-Ito (si apre in una nuova scheda)');
      inclusionText.appendChild(okabeItoLink);
      inclusionText.append(", pensata per chi distingue male i colori. Il sito si usa da telefono, tablet, computer e LIM, anche solo con la tastiera, e rispetta l'impostazione del sistema per ridurre le animazioni.");

      const privacyTitle = document.createElement('h3');
      privacyTitle.textContent = 'Privacy';

      const privacyText = document.createElement('p');
      privacyText.textContent = 'Il sito non raccoglie dati personali, non chiede registrazione e non usa tracker. Punteggi e progressi restano solo nel browser di questo dispositivo.';

      body.appendChild(intro);
      body.appendChild(methodTitle);
      body.appendChild(methodText1);
      body.appendChild(methodText2);
      body.appendChild(inclusionTitle);
      body.appendChild(inclusionText);
      body.appendChild(privacyTitle);
      body.appendChild(privacyText);

      box.append(closeBtn, modalScroll(title, body));
      overlay.appendChild(box);

      document.body.appendChild(overlay);
      bindModalEvents();
    }

    function syncFooterVersion() {
      if (SA && typeof SA.applyVersionToDom === 'function') {
        SA.applyVersionToDom(document);
        return;
      }
      if (!APP_VERSION) return;
      const versionText = `v${APP_VERSION}`;
      document.querySelectorAll('.footer-version').forEach((node) => {
        node.textContent = versionText;
        node.setAttribute('data-version', APP_VERSION);
      });
    }

    async function fetchQuestionsIndex() {
      const response = await fetch(urlVersione('/json/index.json'), { credentials: 'same-origin' });
      if (!response.ok) {
        throw new Error(`index fetch failed: ${response.status}`);
      }
      return response.json();
    }

    function getTotalQuestionsCount(indexPayload) {
      if (!indexPayload || typeof indexPayload !== 'object') return 0;
      if (Number.isFinite(indexPayload.totalQuestions)) return indexPayload.totalQuestions;
      const subjects = indexPayload.subjects && typeof indexPayload.subjects === 'object'
        ? Object.values(indexPayload.subjects)
        : [];
      return subjects.reduce((sum, subject) => {
        const count = Number(subject && subject.count);
        const rows = Number(subject && subject.rows);
        const statsRows = Number(subject && subject.stats && subject.stats.rows);
        if (Number.isFinite(count) && count > 0) return sum + count;
        if (Number.isFinite(rows) && rows > 0) return sum + rows;
        if (Number.isFinite(statsRows) && statsRows > 0) return sum + statsRows;
        return sum;
      }, 0);
    }

    async function renderQuestionsTotal(elementId = 'questionsTotalCount') {
      const el = document.getElementById(elementId);
      if (!el) return null;
      try {
        const indexPayload = await fetchQuestionsIndex();
        const total = getTotalQuestionsCount(indexPayload);
        if (!Number.isFinite(total) || total <= 0) {
          el.hidden = true;
          return null;
        }
        // useGrouping esplicito: sui numeri di quattro cifre il default ("auto")
        // omette il punto, e il footer scriveva "9223 domande" mentre la home
        // accanto dice "9.200+ domande".
        el.textContent = `${new Intl.NumberFormat('it-IT', { useGrouping: true }).format(total)} domande disponibili`;
        el.hidden = false;
        return total;
      } catch (err) {
        el.hidden = true;
        return null;
      }
    }

    function ensureSupportFooterLink() {
      const footer = getFooterEl();
      if (!footer) return;
      if (footer.querySelector('[data-support-cta="1"]')) return;

      const modelBtn = footer.querySelector('button[data-open-modal], button, .footer-link');
      const link = document.createElement('a');
      link.href = SUPPORT_URL;
      link.className = `${modelBtn ? modelBtn.className : 'footer-link'} footer-support-cta`;
      link.setAttribute('data-support-cta', '1');
      link.setAttribute('aria-label', 'Apri la pagina Supporta il progetto');
      link.setAttribute('title', 'Supporta il progetto');
      const heart = document.createElement('span');
      heart.className = 'support-heart';
      heart.setAttribute('aria-hidden', 'true');
      heart.textContent = '❤';

      const tag = document.createElement('span');
      tag.className = 'support-tag';
      tag.textContent = 'Supporta il progetto';

      link.appendChild(heart);
      link.appendChild(tag);
      footer.appendChild(link);
    }

    function ensureInfoHubModal(ids) {
      if (document.getElementById(INFO_HUB_MODAL_ID)) return;

      const overlay = document.createElement('dialog');
      overlay.className = 'modal-overlay';
      overlay.id = INFO_HUB_MODAL_ID;
      overlay.setAttribute('aria-labelledby', 'titleInfoHub');

      const box = document.createElement('div');
      box.className = 'modal-box';

      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'modal-close';
      closeBtn.setAttribute('data-close-modal', INFO_HUB_MODAL_ID);
      closeBtn.setAttribute('aria-label', 'Chiudi pannello informazioni');
      closeBtn.textContent = '✕';

      const title = document.createElement('h2');
      title.className = 'modal-title';
      title.id = 'titleInfoHub';
      title.textContent = 'Info e impostazioni';

      const body = document.createElement('div');
      body.className = 'modal-body info-hub-body';

      const intro = document.createElement('p');
      intro.className = 'info-hub-intro';
      intro.textContent = 'Raccolta rapida di informazioni legali, aggiornamenti, preferenze colore e tempo di gioco.';

      const actions = document.createElement('div');
      actions.className = 'info-hub-actions';

      if (ids.privacyId) {
        const privacy = document.createElement('button');
        privacy.type = 'button';
        privacy.className = 'info-hub-btn';
        privacy.textContent = 'Privacy Policy';
        privacy.addEventListener('click', () => openNestedModal(INFO_HUB_MODAL_ID, ids.privacyId));
        actions.appendChild(privacy);
      }

      if (ids.cookieId) {
        const cookie = document.createElement('button');
        cookie.type = 'button';
        cookie.className = 'info-hub-btn';
        cookie.textContent = 'Cookie Policy';
        cookie.addEventListener('click', () => openNestedModal(INFO_HUB_MODAL_ID, ids.cookieId));
        actions.appendChild(cookie);
      }

      const faq = document.createElement('a');
      faq.href = FAQ_URL;
      faq.className = 'info-hub-btn';
      faq.textContent = 'FAQ';
      actions.appendChild(faq);

      const accessibility = document.createElement('a');
      accessibility.href = ACCESSIBILITY_URL;
      accessibility.className = 'info-hub-btn';
      accessibility.textContent = 'Accessibilità';
      actions.appendChild(accessibility);

      const about = document.createElement('a');
      about.href = ABOUT_URL;
      about.className = 'info-hub-btn';
      about.textContent = 'Chi siamo';
      actions.appendChild(about);

      const teachers = document.createElement('a');
      teachers.href = TEACHERS_URL;
      teachers.className = 'info-hub-btn';
      teachers.textContent = 'Per insegnanti';
      actions.appendChild(teachers);

      const parents = document.createElement('a');
      parents.href = PARENTS_URL;
      parents.className = 'info-hub-btn';
      parents.textContent = 'Per genitori';
      actions.appendChild(parents);

      const aiInfo = document.createElement('a');
      aiInfo.href = AI_INFO_URL;
      aiInfo.className = 'info-hub-btn';
      aiInfo.textContent = 'Info AI';
      actions.appendChild(aiInfo);

      const clearDataBtn = document.createElement('button');
      clearDataBtn.type = 'button';
      clearDataBtn.className = 'info-hub-btn info-hub-btn-danger';
      clearDataBtn.textContent = 'Cancella dati locali';
      clearDataBtn.setAttribute('aria-label', 'Cancella dati locali salvati sul dispositivo');
      clearDataBtn.addEventListener('click', async () => {
        const shouldClear = await promptConfirm(
          'Verranno cancellati progressi, classifiche e preferenze salvate su questo dispositivo. Continuare?',
          {
            title: 'Cancella dati locali',
            confirmLabel: 'Sì, cancella tutto',
            cancelLabel: 'Annulla'
          }
        );
        if (!shouldClear) return;

        const removed = clearAllProjectStorageData();
        applyPaletteMode(PALETTE_MODE.LEGACY);
        applyMotionMode(MOTION_MODE.AUTO);
        clearPlayWindow();
        updatePlayTimerSwitch();
        updatePaletteToggleState();
        updateMotionToggleState();
        closeModal(INFO_HUB_MODAL_ID);
        await promptAlert(
          `Operazione completata. Dati rimossi: ${removed}.`,
          { title: 'Dati locali cancellati', okLabel: 'Va bene' }
        );
      });
      actions.appendChild(clearDataBtn);

      const updates = document.createElement('button');
      updates.type = 'button';
      updates.className = 'info-hub-btn';
      updates.textContent = `Versione ${ids.version || APP_VERSION}`;
      updates.setAttribute('aria-label', `Apri ultimi aggiornamenti (Versione ${ids.version || APP_VERSION})`);
      updates.addEventListener('click', () => {
        const updatesBody = document.getElementById('modalUpdatesBody');
        if (updatesBody) buildUpdatesModalBody(updatesBody);
        openNestedModal(INFO_HUB_MODAL_ID, UPDATES_MODAL_ID);
      });
      actions.appendChild(updates);

      const projectBtn = document.createElement('button');
      projectBtn.type = 'button';
      projectBtn.className = 'info-hub-btn';
      projectBtn.textContent = 'Il Progetto';
      projectBtn.setAttribute('aria-label', 'Apri la pagina Il progetto educativo');
      projectBtn.addEventListener('click', () => {
        ensureProjectModal();
        openNestedModal(INFO_HUB_MODAL_ID, PROJECT_MODAL_ID);
      });
      actions.appendChild(projectBtn);

      const paletteRow = document.createElement('div');
      paletteRow.className = 'palette-toggle info-hub-palette';
      paletteRow.setAttribute('role', 'group');
      paletteRow.setAttribute('aria-label', 'Selezione palette colori');

      const paletteLabel = document.createElement('span');
      paletteLabel.className = 'palette-toggle-label';
      paletteLabel.textContent = 'Palette:';

      const standardBtn = document.createElement('button');
      standardBtn.type = 'button';
      standardBtn.className = 'palette-toggle-btn';
      standardBtn.dataset.paletteMode = PALETTE_MODE.LEGACY;
      standardBtn.textContent = 'Standard';

      const accessibleBtn = document.createElement('button');
      accessibleBtn.type = 'button';
      accessibleBtn.className = 'palette-toggle-btn';
      accessibleBtn.dataset.paletteMode = PALETTE_MODE.OKABE;
      accessibleBtn.textContent = 'Accessibile';

      [standardBtn, accessibleBtn].forEach((btn) => {
        btn.addEventListener('click', () => setPaletteMode(btn.dataset.paletteMode));
      });

      paletteRow.appendChild(paletteLabel);
      paletteRow.appendChild(standardBtn);
      paletteRow.appendChild(accessibleBtn);

      const motionRow = document.createElement('div');
      motionRow.className = 'motion-toggle info-hub-motion';
      motionRow.setAttribute('role', 'group');
      motionRow.setAttribute('aria-label', 'Preferenza animazioni');

      const motionLabel = document.createElement('span');
      motionLabel.className = 'motion-toggle-label';
      motionLabel.textContent = 'Animazioni:';

      const motionAutoBtn = document.createElement('button');
      motionAutoBtn.type = 'button';
      motionAutoBtn.className = 'motion-toggle-btn';
      motionAutoBtn.dataset.motionMode = MOTION_MODE.AUTO;
      motionAutoBtn.textContent = 'Automatiche';

      const motionReduceBtn = document.createElement('button');
      motionReduceBtn.type = 'button';
      motionReduceBtn.className = 'motion-toggle-btn';
      motionReduceBtn.dataset.motionMode = MOTION_MODE.REDUCE;
      motionReduceBtn.textContent = 'Meno animazioni';

      [motionAutoBtn, motionReduceBtn].forEach((btn) => {
        btn.addEventListener('click', () => setMotionMode(btn.dataset.motionMode));
      });

      motionRow.appendChild(motionLabel);
      motionRow.appendChild(motionAutoBtn);
      motionRow.appendChild(motionReduceBtn);

      // Checkbox nativa con role="switch": lo screen reader dice "attivato" o
      // "disattivato", la barra spaziatrice la cambia.
      const timerRow = document.createElement('div');
      timerRow.className = 'info-hub-timer';

      const timerLabel = document.createElement('label');
      timerLabel.className = 'timer-toggle';

      const timerInput = document.createElement('input');
      timerInput.type = 'checkbox';
      timerInput.id = 'playTimerSwitch';
      timerInput.setAttribute('role', 'switch');
      timerInput.setAttribute('aria-describedby', 'playTimerNote');
      timerInput.checked = isPlayTimerOn();
      timerInput.addEventListener('change', () => setPlayTimer(timerInput.checked));

      const timerText = document.createElement('span');
      timerText.textContent = 'Tempo di gioco (per i genitori)';

      const timerNote = document.createElement('p');
      timerNote.id = 'playTimerNote';
      timerNote.className = 'timer-toggle-note';
      timerNote.textContent = 'Con il timer acceso si gioca al massimo 30 minuti, poi si aspetta un’ora prima di ricominciare. Vale per questo dispositivo.';

      timerLabel.append(timerInput, timerText);
      timerRow.append(timerLabel, timerNote);

      body.appendChild(intro);
      body.appendChild(actions);
      body.appendChild(paletteRow);
      body.appendChild(motionRow);
      body.appendChild(timerRow);

      box.append(closeBtn, modalScroll(title, body));
      overlay.appendChild(box);
      document.body.appendChild(overlay);

      updatePaletteToggleState(overlay);
      updateMotionToggleState(overlay);
    }

    // Il bottone "Info" (e il link "Supporta" di ensureSupportFooterLink) sono
    // gia' scritti nel footer di ogni pagina: shared.js e' l'ultimo script defer,
    // e aggiungerli qui faceva andare a capo il footer su mobile dopo il primo
    // paint (117 -> 169 px, CLS 0.013). Il bottone statico salta solo la
    // creazione: modale, stili e versione nascosta servono comunque.
    function ensureFooterInfoHub() {
      const footer = getFooterEl();
      if (!footer) return;

      ensurePaletteToggleStyles();

      const staticModalBtns = Array.from(footer.querySelectorAll('button[data-open-modal]'))
        .filter((btn) => btn.dataset.openModal !== UPDATES_MODAL_ID && btn.dataset.openModal !== INFO_HUB_MODAL_ID);

      let privacyId = null;
      let cookieId = null;
      staticModalBtns.forEach((btn) => {
        const text = String(btn.textContent || '').toLowerCase();
        if (!privacyId && text.includes('privacy')) privacyId = btn.dataset.openModal;
        if (!cookieId && text.includes('cookie')) cookieId = btn.dataset.openModal;
      });
      if (!privacyId && staticModalBtns[0]) privacyId = staticModalBtns[0].dataset.openModal;
      if (!cookieId && staticModalBtns[1]) cookieId = staticModalBtns[1].dataset.openModal;

      staticModalBtns.forEach((btn) => {
        btn.hidden = true;
        btn.setAttribute('aria-hidden', 'true');
      });

      const version = footer.querySelector('.footer-version');
      const versionText = APP_VERSION;
      if (version) {
        version.hidden = true;
        version.setAttribute('aria-hidden', 'true');
      }

      ensureInfoHubModal({ privacyId, cookieId, version: versionText });
      if (footer.querySelector(`[data-open-modal="${INFO_HUB_MODAL_ID}"]`)) return;

      const modelBtn = footer.querySelector('.footer-link, button');
      const infoBtn = document.createElement('button');
      infoBtn.type = 'button';
      infoBtn.className = modelBtn ? modelBtn.className : 'footer-link';
      infoBtn.setAttribute('data-open-modal', INFO_HUB_MODAL_ID);
      infoBtn.setAttribute('aria-haspopup', 'dialog');
      infoBtn.textContent = 'Info';

      if (version?.parentNode) {
        version.parentNode.insertBefore(infoBtn, version.nextSibling);
        return;
      }
      footer.appendChild(infoBtn);
    }

    return { ensureUpdatesModal, syncFooterVersion, renderQuestionsTotal, ensureSupportFooterLink, ensureFooterInfoHub };
  };
})();
