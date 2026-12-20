// Sessione del bosco: memoria delle abilita' del bambino (localStorage) e
// costruzione dei round e della partita. js/bosco.js lo carica prima di se' e
// chiama SA.boscoSessione con il banco parole, le chiavi e i suoi helper di
// storage: i nomi e il comportamento delle funzioni sono quelli del gioco.
(function () {
  'use strict';

  const SA = window.SA = window.SA || {};

  SA.boscoSessione = function creaSessione({ parole, keyAbilita, keyClasse, keyModalita, storageGet, storageSet, debugWarn }) {
    const PAROLE = parole;
    const KEY_ABILITA = keyAbilita;
    const KEY_CLASSE = keyClasse;
    const KEY_MODALITA = keyModalita;

    /*
      Cosa il bambino ha gia' fatto, per gruppo: {skills: {gn: {visti, ok}}, ripassa}.
      Serve a decidere COSA chiedere, mai quanto essere severi: niente timer, niente
      punteggio, niente vite. L'adattamento cambia il contenuto della partita, non
      la pressione.
    */
    function leggiAbilita() {
      try {
        const raw = storageGet(KEY_ABILITA);
        const dati = raw ? JSON.parse(raw) : null;
        if (!dati || typeof dati !== 'object' || typeof dati.skills !== 'object' || !dati.skills) {
          return { skills: {}, ripassa: null };
        }
        return { skills: dati.skills, ripassa: dati.ripassa || null };
      } catch (e) {
        debugWarn('leggiAbilita', e);
        return { skills: {}, ripassa: null };
      }
    }

    function scriviAbilita(dati) {
      storageSet(KEY_ABILITA, JSON.stringify(dati));
    }

    // Una risposta sbagliata segna il gruppo da ripassare; indovinarlo lo libera.
    function registraRisposta(skill, giusta) {
      const dati = leggiAbilita();
      const voce = dati.skills[skill] || { visti: 0, ok: 0 };
      voce.visti++;
      if (giusta) voce.ok++;
      dati.skills[skill] = voce;
      if (giusta) {
        if (dati.ripassa === skill) dati.ripassa = null;
      } else {
        dati.ripassa = skill;
      }
      scriviAbilita(dati);
      return dati;
    }

    function precisione(skill, dati) {
      const voce = dati.skills[skill];
      if (!voce || !voce.visti) return null;
      return voce.ok / voce.visti;
    }

    // Quanto spesso un gruppo deve ricomparire. Mai visto: va proposto. Sbagliato
    // spesso: torna piu' spesso. Consolidato: si fa da parte per lasciare posto
    // agli altri, senza sparire del tutto.
    function peso(skill, dati) {
      const acc = precisione(skill, dati);
      if (acc === null) return 3;
      if (acc < 0.5) return 5;
      if (acc < 0.7) return 4;
      if (acc < 0.9) return 2;
      return 1;
    }

    function pescaPesata(lista, dati) {
      if (!lista.length) return null;
      const pesi = lista.map(function (w) { return peso(w.skill, dati); });
      const totale = pesi.reduce(function (a, b) { return a + b; }, 0);
      let soglia = Math.random() * totale;
      for (let i = 0; i < lista.length; i++) {
        soglia -= pesi[i];
        if (soglia <= 0) return lista[i];
      }
      return lista[lista.length - 1];
    }

    function classeScelta() {
      return Number(storageGet(KEY_CLASSE)) === 3 ? 3 : 2;
    }

    function modalitaScelta() {
      return storageGet(KEY_MODALITA) === 'suono' ? 'suono' : 'parola';
    }

    // I gruppi su cui il bambino e' sotto il 70%, dopo almeno due tentativi: due
    // tentativi sono pochi per una statistica, ma abbastanza per non dire a un
    // adulto che il figlio "deve ripassare GN" dopo un solo errore.
    function daRipassare(dati) {
      return Object.keys(dati.skills)
        .filter(function (skill) {
          const voce = dati.skills[skill];
          return skill !== 'vocali' && voce.visti >= 2 && voce.ok / voce.visti < 0.7;
        })
        .sort(function (a, b) { return precisione(a, dati) - precisione(b, dati); });
    }

    function isCorrect(round, group) {
      return group === round.answer;
    }

    // Le celle del tabellone: una per lettera, tranne il buco che ne occupa una
    // sola largha quanto il gruppo che ci va dentro.
    function cellsOf(round) {
      const cells = [];
      if (round.tipo === 'suono') {
        return round.target.split('').map(function (ch) {
          return { text: ch, hole: false, units: 1 };
        });
      }
      const word = round.word;
      for (let i = 0; i < word.length;) {
        if (i === round.hole[0]) {
          cells.push({ text: word.slice(i, i + round.hole[1]), hole: true, units: round.hole[1] });
          i += round.hole[1];
        } else {
          cells.push({ text: word[i], hole: false, units: 1 });
          i++;
        }
      }
      return cells;
    }

    function shuffle(list) {
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = list[i];
        list[i] = list[j];
        list[j] = tmp;
      }
      return list;
    }

    function buildRound(entry) {
      const answer = entry.word.slice(entry.hole[0], entry.hole[0] + entry.hole[1]);
      return Object.assign({}, entry, {
        answer: answer,
        choices: shuffle([answer].concat(entry.errate))
      });
    }

    /*
      Caccia al suono: nella radura ci sono tre PAROLE intere e sul tabellone il
      gruppo da trovare. Il compito e' rovesciato rispetto all'altra modalita' —
      li' si va dal suono al segno, qui dal segno al suono — e allena il
      riconoscimento del gruppo dentro una parola invece della sua scrittura.

      I distrattori sono parole del banco che quel gruppo non ce l'hanno: cosi'
      restano parole vere, gia' controllate, e non stringhe inventate.
    */
    function buildRoundSuono(entry, distrattori) {
      return {
        tipo: 'suono',
        skill: entry.skill,
        target: entry.word.slice(entry.hole[0], entry.hole[0] + entry.hole[1]),
        word: entry.word,
        cls: entry.cls,
        diff: entry.diff,
        clue: entry.clue,
        answer: entry.word,
        choices: shuffle([entry.word].concat(distrattori.map(function (w) { return w.word; })))
      };
    }

    function buildSessionSuono(eleggibili, dati) {
      const rest = eleggibili.filter(function (w) { return w.skill !== 'vocali'; });
      const session = [];
      const usati = [];

      for (let giro = 0; giro < 3; giro++) {
        const candidati = shuffle(rest.filter(function (w) {
          return usati.indexOf(w.skill) === -1 && (giro === 0 ? w.diff <= 2 : true);
        }));
        const scelta = pescaPesata(candidati.length ? candidati : shuffle(rest), dati);
        const target = scelta.word.slice(scelta.hole[0], scelta.hole[0] + scelta.hole[1]);
        usati.push(scelta.skill);

        const altri = shuffle(eleggibili.filter(function (w) {
          return w.word !== scelta.word && w.word.indexOf(target) === -1;
        }));
        session.push(buildRoundSuono(scelta, altri.slice(0, 2)));
      }
      return session;
    }

    /*
      Una partita: riscaldamento con il disegno, poi due gruppi ortografici di
      abilita' diverse e difficolta' crescente.

      Cosa esce non e' piu' casuale uniforme. La classe filtra le parole; i gruppi
      piu' deboli pesano di piu'; e il gruppo sbagliato l'ultima volta torna nella
      partita SUCCESSIVA, non subito dopo l'errore: ripetere una cosa appena
      sbagliata allena la memoria a breve, ripeterla dopo una pausa la fissa.
    */
    /*
      Il riscaldamento si pesca a mazzo: tutte le parole una volta, poi si
      rimescola. Estratto a caso e senza memoria, tornava uguale due partite di
      fila (MELA, MELA, SOLE, SOLE...). Fra un mazzo e l'altro l'ultima uscita non
      va in cima, altrimenti ricomparirebbe subito.
    */
    let mazzoRiscaldamento = [];
    let ultimoRiscaldamento = null;

    function pescaRiscaldamento(warmups) {
      mazzoRiscaldamento = mazzoRiscaldamento.filter(function (w) { return warmups.indexOf(w) !== -1; });
      if (!mazzoRiscaldamento.length) {
        mazzoRiscaldamento = shuffle(warmups.slice());
        const cima = mazzoRiscaldamento.length - 1;
        if (cima > 0 && mazzoRiscaldamento[cima] === ultimoRiscaldamento) {
          mazzoRiscaldamento.unshift(mazzoRiscaldamento.pop());
        }
      }
      ultimoRiscaldamento = mazzoRiscaldamento.pop();
      return ultimoRiscaldamento;
    }

    function buildSession(opts) {
      const o = opts || {};
      const classe = o.classe || classeScelta();
      const dati = o.stats || leggiAbilita();

      const eleggibili = PAROLE.filter(function (w) { return w.cls <= classe; });
      if ((o.modalita || modalitaScelta()) === 'suono') return buildSessionSuono(eleggibili, dati);

      const warmups = eleggibili.filter(function (w) { return w.skill === 'vocali'; });
      const rest = eleggibili.filter(function (w) { return w.skill !== 'vocali'; });
      const session = [pescaRiscaldamento(warmups)];

      let primo = null;
      if (dati.ripassa) {
        const stessoGruppo = rest.filter(function (w) { return w.skill === dati.ripassa; });
        const facili = stessoGruppo.filter(function (w) { return w.diff <= 2; });
        const scelta = facili.length ? facili : stessoGruppo;
        if (scelta.length) primo = scelta[Math.floor(Math.random() * scelta.length)];
      }
      if (!primo) {
        primo = pescaPesata(shuffle(rest.filter(function (w) { return w.diff <= 2; })), dati);
      }
      session.push(primo);

      const diversi = rest.filter(function (w) { return w.skill !== primo.skill; });
      const difficili = diversi.filter(function (w) { return w.diff >= 2; });
      session.push(pescaPesata(shuffle(difficili.length ? difficili : diversi), dati));

      return session.map(buildRound);
    }

    return {
      leggiAbilita, registraRisposta, peso, pescaPesata, classeScelta, modalitaScelta, daRipassare,
      isCorrect, cellsOf, shuffle, buildRound, buildSession
    };
  };
})();
