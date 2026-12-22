// Domande di js/breakout.js: pool delle 8 materie per la classe scelta, pesca
// senza ripetizioni, finestra della domanda e domande per salvare la pallina
// o prendere un bonus. js/breakout.js chiama SA.bkDomande con lo stato e le
// funzioni del gioco che servono qui.
(function () {
  'use strict';

  const SA = window.SA = window.SA || {};

  SA.bkDomande = function creaDomande({ SUBJECTS, BONUS_LABELS, state, beep, announce, pop, shuffle, activateBonus, sveglia }) {
    // Carica il pool di domande delle 8 materie per la classe scelta: un file per
    // materia, solo quella classe (stesso dataset dei giochi materia). In cache per classe:
    // partite successive con la stessa classe riusano il pool gia' pescato.
    async function loadQuestionPool(schoolClass) {
      if (!SA.questionsLoader) return;
      if (state.poolClass === schoolClass && state.rawPool.length) return;

      const grade = Number(schoolClass);
      const lists = await Promise.all(SUBJECTS.map(function (subject) {
        // Solo la classe scelta: json/<materia>/c<N>.json (questions-loader.js).
        return SA.questionsLoader.getSubjectRows(subject, { path: 'json/index.json', classes: [grade] }).catch(function () {
          return [];
        });
      }));

      const pool = [];
      lists.forEach(function (rows, i) {
        rows.forEach(function (row) {
          if (Number(row.class) !== grade) return;
          if (row.active === false) return;
          // Le domande con figura (F6) hanno senso solo accanto all'immagine, che qui non c'e'.
          if (row.figure) return;
          const options = Array.isArray(row.options) ? row.options.slice(0, 4) : [];
          if (options.length < 2) return;
          const answerIndex = Number.isInteger(row.answerIndex) ? row.answerIndex : options.indexOf(row.answer);
          if (answerIndex < 0 || answerIndex >= options.length) return;
          pool.push({
            question: String(row.question || '').trim(),
            options: options,
            answerIndex: answerIndex,
            explanation: String(row.explanation || '').trim(),
            subject: SUBJECTS[i]
          });
        });
      });

      state.rawPool = pool;
      state.poolClass = schoolClass;
      state.questionPool = shuffle(pool.slice());
    }

    // Pesca senza ripetizioni finche' il mazzo (migliaia di domande per classe) non si
    // esaurisce; in quel caso rimescola da capo. In una partita normale non si esaurisce mai.
    function getNextQuestion() {
      if (!state.questionPool.length) {
        if (!state.rawPool.length) return null;
        state.questionPool = shuffle(state.rawPool.slice());
      }
      return state.questionPool.pop();
    }

    // Mostra la domanda nell'overlay e risolve con true/false in base alla risposta.
    function showQuestion(question, opts) {
      return new Promise(function (resolve) {
        const overlay = document.getElementById('screenQuestionOverlay');
        const titleNode = document.getElementById('questionTitle');
        const textNode = document.getElementById('questionText');
        const optionsNode = document.getElementById('questionOptions');
        const explanationNode = document.getElementById('questionExplanation');
        const continueBtn = document.getElementById('questionContinue');
        if (!overlay || !optionsNode) {
          resolve(false);
          return;
        }

        titleNode.textContent = opts.title || 'Domanda';
        textNode.textContent = (opts.intro ? opts.intro + ' ' : '') + question.question;
        explanationNode.hidden = true;
        explanationNode.textContent = '';
        optionsNode.replaceChildren();
        if (continueBtn) continueBtn.hidden = true;

        const order = shuffle(question.options.map(function (_, i) { return i; }));
        let answered = false;

        order.forEach(function (optIndex) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'question-option';
          btn.textContent = question.options[optIndex];
          btn.addEventListener('click', function () {
            if (answered) return;
            answered = true;
            const correct = optIndex === question.answerIndex;
            Array.prototype.forEach.call(optionsNode.children, function (node, idx) {
              node.disabled = true;
              if (order[idx] === question.answerIndex) node.classList.add('correct');
              else if (node === btn) node.classList.add('wrong');
            });
            // L'esito in parole, non solo nel colore dei pulsanti: «Continua»
            // prende il focus e lo legge (aria-describedby).
            const esito = correct ? 'Giusto!' : 'Non è questa: la risposta giusta è «' + question.options[question.answerIndex] + '».';
            explanationNode.textContent = question.explanation ? esito + ' ' + question.explanation : esito;
            explanationNode.hidden = false;
            beep(correct ? 720 : 220, correct ? 0.18 : 0.25, correct ? 'triangle' : 'sawtooth', 0.05);
            finish(correct);
          });
          optionsNode.appendChild(btn);
        });

        // <dialog> aperto con showModal(): il gioco sotto e' inerte (niente Tab
        // fuori dalla domanda) e alla chiusura il browser rimette il focus dov'era,
        // cosi' chi naviga solo da tastiera non lo perde nel canvas. La domanda va
        // risposta: closedby="none" toglie Esc dove esiste, l'evento cancel lo
        // ferma su Safari, e se un browser la chiudesse lo stesso si riapre.
        let waiting = true;
        const reopen = function () { if (waiting) overlay.showModal(); };
        const keep = function (event) { event.preventDefault(); };
        overlay.addEventListener('cancel', keep);
        overlay.addEventListener('close', reopen);

        function closeOverlay(correct) {
          waiting = false;
          overlay.removeEventListener('cancel', keep);
          overlay.removeEventListener('close', reopen);
          overlay.close();
          // Se prima della domanda il focus era sulla pagina, WebKit lo lascia
          // sul pulsante nascosto e lo Spazio non tornerebbe al gioco.
          if (overlay.contains(document.activeElement)) document.activeElement.blur();
          resolve(correct);
        }

        function finish(correct) {
          if (!continueBtn) {
            closeOverlay(correct);
            return;
          }
          continueBtn.hidden = false;
          continueBtn.focus();
          const onContinue = function () {
            continueBtn.removeEventListener('click', onContinue);
            continueBtn.hidden = true;
            closeOverlay(correct);
          };
          continueBtn.addEventListener('click', onContinue);
        }

        overlay.showModal();
        const firstOption = optionsNode.querySelector('button');
        if (firstOption) firstOption.focus();
      });
    }

    async function handleBallLostQuestion() {
      const question = getNextQuestion();
      if (!question) return false;
      return showQuestion(question, {
        title: 'Salva la palla!',
        intro: 'Rispondi bene per riattaccare la pallina alla barra.'
      });
    }

    async function handleBonusCaught(type) {
      state.locked = true;
      const meta = BONUS_LABELS[type];
      const question = getNextQuestion();
      if (!question) {
        state.locked = false;
        return;
      }
      const correct = await showQuestion(question, { title: 'Bonus!', intro: meta.intro });
      state.locked = false;
      sveglia();
      if (correct) {
        activateBonus(type);
      } else {
        pop('Bonus perso', 'ko');
        announce('Risposta sbagliata: bonus non attivato.');
      }
    }

    return { loadQuestionPool, handleBallLostQuestion, handleBonusCaught };
  };
})();
