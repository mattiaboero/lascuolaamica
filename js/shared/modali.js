// Modali di shared.js: finestre <dialog> con chiusura sul velo, focus di
// ritorno, modali aperti da dentro un altro e dialogo di conferma o avviso in
// coda (SA.ui.confirm, SA.ui.alert). shared.js chiama SA.shModali con l'id
// del dialogo condiviso.
(function () {
  'use strict';

  const SA = window.SA = window.SA || {};

  // Elemento a cui restituire il focus, per modale. Era una variabile sola:
  // aprendo un dialogo da dentro un'altra modale (Info -> "Cancella dati
  // locali") il riferimento al primo veniva sovrascritto e poi azzerato, cosi'
  // alla chiusura dell'esterna il focus restava su un bottone dentro un overlay
  // ormai aria-hidden e il browser lo scaricava su <body>: chi naviga da
  // tastiera o con screen reader tornava in cima al documento.
  const focusReturn = new Map();
  // Modale aperto da dentro un altro (Info -> Versione): chiudendolo si torna
  // nel primo, sul pulsante che l'aveva aperto.
  const nestedParent = new Map();
  let promptFinalize = null;
  const promptQueue = [];

  SA.shModali = function creaModali({ PROMPT_MODAL_ID }) {
    // Le finestre sono <dialog> aperti con showModal(): il browser rende inerte
    // il resto della pagina (niente Tab dietro il velo) e chiude con Esc o con
    // il gesto Indietro. Il velo e' il <dialog> stesso, a tutto schermo, e la
    // scheda (.modal-box) sta dentro: un clic sul velo ha come bersaglio il
    // <dialog>. closedby="any" qui non servirebbe (il dialog copre tutta la
    // finestra, il ::backdrop non si tocca mai) e Safari non lo conosce: il clic
    // fuori lo gestiamo noi, uguale in tutti i browser. Pressione e rilascio
    // devono cadere entrambi sul velo: una selezione di testo trascinata fuori
    // dalla scheda non chiude.
    function onVeilClick(dialog, handler) {
      let downOnVeil = false;
      dialog.addEventListener('pointerdown', (e) => { downOnVeil = e.target === dialog; });
      dialog.addEventListener('click', (e) => {
        if (downOnVeil && e.target === dialog) handler(e);
        downOnVeil = false;
      });
    }

    // Scorre solo il contenuto: la X resta ferma in alto anche a fine testo.
    function modalScroll(...children) {
      const scroll = document.createElement('div');
      scroll.className = 'modal-scroll';
      scroll.append(...children);
      return scroll;
    }

    // Safari non dà il focus ai pulsanti cliccati col mouse: una finestra aperta
    // con un clic non saprebbe a chi restituirlo e il focus finirebbe sul body.
    // Lo diamo noi, prima dei gestori dei clic, come fanno Chrome e Firefox.
    // Solo per i clic veri (detail > 0): Invio in un modulo simula un clic sul
    // pulsante di invio, e lì il focus deve restare nel campo.
    document.addEventListener('click', (e) => {
      if (!e.detail) return;
      const el = e.target instanceof Element ? e.target.closest('button, [role="button"]') : null;
      if (el && !el.disabled && document.activeElement !== el) el.focus({ preventScroll: true });
    }, true);

    // focusEl: dove portare il focus, se non sulla X (es. il testo di un avviso).
    function openModal(id, focusEl) {
      const overlay = document.getElementById(id);
      if (!overlay) return;

      focusReturn.set(id, document.activeElement);
      overlay.classList.add('open');
      if (!overlay.open) overlay.showModal();
      if (window.SADom && typeof window.SADom.lockScroll === 'function') {
        window.SADom.lockScroll(true);
      } else {
        document.body.classList.add('modal-open');
      }

      const target = focusEl || overlay.querySelector('.modal-close');
      if (target) target.focus();
    }

    // Il focus torna all'elemento che aveva aperto il modale. Se non c'e' piu'
    // (o e' nascosto), va al titolo principale della pagina, non a <body>: il
    // Tab successivo ripartirebbe da inizio pagina.
    function restoreFocus(el) {
      const usable = el && el.isConnected && typeof el.focus === 'function'
        && el.getClientRects().length > 0 && !el.closest('[aria-hidden="true"], [hidden], .modal-overlay:not(.open)');
      if (usable) {
        el.focus();
        return;
      }
      const heading = document.querySelector('main h1, h1');
      if (!heading) return;
      if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
      heading.focus();
    }

    function closeModal(id, options) {
      const overlay = document.getElementById(id);
      if (!overlay) return;

      overlay.classList.remove('open');
      if (overlay.open) overlay.close();

      if (!document.querySelector('.modal-overlay.open')) {
        if (window.SADom && typeof window.SADom.lockScroll === 'function') {
          window.SADom.lockScroll(false);
        } else {
          document.body.classList.remove('modal-open');
        }
      }

      const back = focusReturn.get(id);
      focusReturn.delete(id);
      const parent = nestedParent.get(id);
      nestedParent.delete(id);
      if (parent) {
        openModal(parent.fromId, parent.opener);
        focusReturn.set(parent.fromId, parent.back);
        return;
      }
      if (options && options.restoreFocus === false) return;
      restoreFocus(back);
    }

    function ensurePromptModal() {
      if (document.getElementById(PROMPT_MODAL_ID)) return;

      const overlay = document.createElement('dialog');
      overlay.className = 'modal-overlay';
      overlay.id = PROMPT_MODAL_ID;
      overlay.dataset.sharedModalBound = '1';
      overlay.setAttribute('aria-labelledby', 'sharedPromptTitle');
      overlay.setAttribute('aria-describedby', 'sharedPromptMessage');
      // Velo ed Esc li gestisce runPromptDialog: devono risolvere la promessa.
      onVeilClick(overlay, () => { if (promptFinalize) promptFinalize(false); });
      // Chiuso dal browser senza passare da Esc (gesto Indietro su Android):
      // vale come Annulla. Se intanto si e' gia' aperto il dialogo successivo
      // della coda, l'evento e' quello vecchio e non conta.
      overlay.addEventListener('close', () => {
        if (!overlay.open && promptFinalize) promptFinalize(false);
      });

      const box = document.createElement('div');
      box.className = 'modal-box';

      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'modal-close';
      closeBtn.id = 'sharedPromptClose';
      closeBtn.setAttribute('aria-label', 'Chiudi messaggio');
      closeBtn.textContent = '✕';

      const title = document.createElement('h2');
      title.className = 'modal-title';
      title.id = 'sharedPromptTitle';
      title.textContent = 'Conferma';

      const body = document.createElement('div');
      body.className = 'modal-body';

      const message = document.createElement('p');
      message.id = 'sharedPromptMessage';
      message.tabIndex = -1;
      body.appendChild(message);

      const actions = document.createElement('div');
      actions.className = 'sa-prompt-actions';

      const confirmBtn = document.createElement('button');
      confirmBtn.type = 'button';
      confirmBtn.id = 'sharedPromptConfirm';
      confirmBtn.className = 'sa-prompt-btn primary';

      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.id = 'sharedPromptCancel';
      cancelBtn.className = 'sa-prompt-btn secondary';

      actions.appendChild(confirmBtn);
      actions.appendChild(cancelBtn);
      body.appendChild(actions);

      box.append(closeBtn, modalScroll(title, body));
      overlay.appendChild(box);
      document.body.appendChild(overlay);
    }

    // Tutti i dialoghi condividono un solo overlay. Se ne arrivava un secondo
    // mentre il primo era aperto, il primo veniva risolto come "rifiutato" e
    // sostituito: un service worker che segnalava un aggiornamento nel momento
    // sbagliato annullava il confirm della finestra di gioco, ensurePlayWindow
    // tornava false e la partita non partiva, senza dire niente. Ora il secondo
    // aspetta il suo turno.
    function showPromptDialog(options) {
      if (typeof promptFinalize === 'function') {
        return new Promise((resolve) => {
          promptQueue.push({ options, resolve });
        });
      }
      return runPromptDialog(options);
    }

    function runPromptDialog(options) {
      ensurePromptModal();
      const overlay = document.getElementById(PROMPT_MODAL_ID);
      const titleEl = document.getElementById('sharedPromptTitle');
      const messageEl = document.getElementById('sharedPromptMessage');
      const confirmBtn = document.getElementById('sharedPromptConfirm');
      const cancelBtn = document.getElementById('sharedPromptCancel');
      const closeBtn = document.getElementById('sharedPromptClose');

      const mode = options && options.mode === 'alert' ? 'alert' : 'confirm';
      const message = String(options && options.message ? options.message : '');
      const title = String(
        options && options.title
          ? options.title
          : (mode === 'alert' ? 'Attenzione' : 'Conferma')
      );
      const confirmLabel = String(
        options && options.confirmLabel
          ? options.confirmLabel
          : (mode === 'alert' ? 'Ho capito' : 'Conferma')
      );
      const cancelLabel = String(
        options && options.cancelLabel
          ? options.cancelLabel
          : 'Annulla'
      );

      if (!overlay || !titleEl || !messageEl || !confirmBtn || !cancelBtn || !closeBtn) {
        if (mode === 'alert') {
          window.alert(message);
          return Promise.resolve(true);
        }
        return Promise.resolve(window.confirm(message));
      }

      titleEl.textContent = title;
      messageEl.textContent = message;
      confirmBtn.textContent = confirmLabel;
      cancelBtn.textContent = cancelLabel;
      cancelBtn.hidden = mode === 'alert';
      cancelBtn.setAttribute('aria-hidden', mode === 'alert' ? 'true' : 'false');

      return new Promise((resolve) => {
        let resolved = false;

        const cleanup = () => {
          confirmBtn.removeEventListener('click', onConfirm);
          cancelBtn.removeEventListener('click', onCancel);
          closeBtn.removeEventListener('click', onCancel);
          document.removeEventListener('keydown', onEscCapture, true);
        };

        const finalize = (accepted) => {
          if (resolved) return;
          resolved = true;
          promptFinalize = null;
          cleanup();
          closeModal(PROMPT_MODAL_ID);
          resolve(Boolean(accepted));

          const next = promptQueue.shift();
          if (next) {
            // tick di respiro: closeModal ha appena restituito il focus
            setTimeout(() => {
              runPromptDialog(next.options).then(next.resolve);
            }, 0);
          }
        };

        const onConfirm = () => finalize(true);
        const onCancel = () => finalize(false);
        // Esc lo fermiamo qui (e non con l'evento cancel del <dialog>) perche'
        // non deve arrivare ai tasti dei giochi: nel Bosco e nello Spacca-Muri
        // Esc mette in pausa.
        const onEscCapture = (event) => {
          if (event.key !== 'Escape') return;
          event.preventDefault();
          event.stopPropagation();
          onCancel();
        };

        promptFinalize = finalize;
        confirmBtn.addEventListener('click', onConfirm);
        cancelBtn.addEventListener('click', onCancel);
        closeBtn.addEventListener('click', onCancel);
        document.addEventListener('keydown', onEscCapture, true);
        openModal(PROMPT_MODAL_ID, options && options.focusMessage ? messageEl : null);
      });
    }

    function promptConfirm(message, options) {
      return showPromptDialog({
        mode: 'confirm',
        message,
        title: options && options.title,
        confirmLabel: options && options.confirmLabel,
        cancelLabel: options && options.cancelLabel
      });
    }

    function promptAlert(message, options) {
      return showPromptDialog({
        mode: 'alert',
        message,
        title: options && options.title,
        confirmLabel: options && options.okLabel,
        focusMessage: options && options.focusMessage
      }).then(() => {});
    }

    function bindModalEvents() {
      document.querySelectorAll('.modal-overlay').forEach((overlay) => {
        if (overlay.dataset.sharedModalBound === '1') return;

        onVeilClick(overlay, () => closeModal(overlay.id));
        // Esc o gesto Indietro: il browser ha gia' chiuso il <dialog>, qui si
        // rimette in ordine il resto (classe, scroll, focus, modale di partenza).
        // L'evento arriva dopo: se intanto il dialog e' stato riaperto (Info
        // chiusa da Versione e riaperta tornando indietro) e' vecchio e non conta.
        overlay.addEventListener('close', () => {
          if (overlay.classList.contains('open') && !overlay.open) closeModal(overlay.id);
        });

        overlay.dataset.sharedModalBound = '1';
      });

      document.querySelectorAll('[data-open-modal]').forEach((btn) => {
        if (btn.dataset.sharedOpenBound === '1') return;
        btn.addEventListener('click', () => openModal(btn.dataset.openModal));
        btn.dataset.sharedOpenBound = '1';
      });

      document.querySelectorAll('[data-close-modal]').forEach((btn) => {
        if (btn.dataset.sharedCloseBound === '1') return;
        btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
        btn.dataset.sharedCloseBound = '1';
      });
    }

    function openNestedModal(fromId, toId) {
      if (!toId) return;
      const opener = document.activeElement;
      const back = focusReturn.get(fromId);
      closeModal(fromId, { restoreFocus: false });
      openModal(toId);
      nestedParent.set(toId, { fromId, opener, back });
    }

    return { modalScroll, closeModal, ensurePromptModal, promptConfirm, promptAlert, bindModalEvents, openNestedModal };
  };
})();
