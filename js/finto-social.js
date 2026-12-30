// Il finto social per fare pratica, /finto-social: feed, storie, chat, profili e riepilogo.
// Un episodio e' un grafo di scene (js/finto-social/<percorso>.json) collegate dalle
// scelte. Il formato e' controllato da scripts/check_finto_social.js.
// Tutto con createElement: la CSP del sito ha Trusted Types.
// Nel browser si salva solo l'elenco degli episodi finiti, mai le scelte.
(function () {
  'use strict';

  const CHIAVE = 'scuolaAmica_finto_social_v1';
  const radice = document.getElementById('finto-social');
  if (!radice) return;

  const PERCORSI = {
    bambini: { nome: 'Bambini', chi: 'Da 8 a 10 anni, con un adulto accanto' },
    ragazzi: { nome: 'Ragazzi', chi: 'Da 11 a 17 anni' },
    genitori: { nome: 'Genitori', chi: 'Per chi ha figli o alunni' },
    nonni: { nome: 'Nonni', chi: 'Per chi usa il telefono con meno pratica' }
  };

  // Icone a tratto su griglia 24, disegnate per il finto social.
  const ICONE = {
    cuore: 'M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.2 4.3 4.3 0 0 1 19.500 10c0 5.400-7.500 10-7.500 10z',
    commenta: 'M5 5h14v10h-8l-4 4v-4H5z',
    repost: 'M7 8h9a2 2 0 0 1 2 2v3M17 16H8a2 2 0 0 1-2-2v-3M10 5 7 8l3 3M14 13l3 3-3 3',
    condividi: 'M20 4 4 11l6 2.500L13 20z M10 13.500 20 4',
    bandierina: 'M6 21V4M6 4.500c4-2 7 2 12 0v8.500c-5 2-8-2-12 0',
    profilo: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.500 20.500c1-4 4-5.500 7.500-5.500s6.500 1.500 7.500 5.500',
    prova: 'M4 7h4l1.500-2h5L16 7h4v12H4zM12 16a3.200 3.200 0 1 0 0-6.400 3.200 3.200 0 0 0 0 6.400z',
    segnala: 'M12 4 2.800 19.500h18.400zM12 10v4.500M12 17v.2',
    blocca: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM5.700 5.700l12.600 12.600',
    chiedi: 'M8.500 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2.500 19c.6-3.500 3-5 6-5s5.400 1.500 6 5M16.500 11.500a2.500 2.500 0 1 0 0-5M17.500 14.200c2.300.4 3.600 1.900 4 4.800',
    telefona: 'M6 4h3.500l1.500 4.500-2 1.500a11 11 0 0 0 5 5l1.500-2 4.500 1.500V18a2 2 0 0 1-2 2C10.500 20 4 13.500 4 6a2 2 0 0 1 2-2z',
    silenzio: 'M5 5h14v10h-8l-4 4v-4H5zM9 8l6 4M15 8l-6 4',
    rispondi: 'M9 6 4 11l5 5M4 11h9c4 0 7 2 7 7',
    esci: 'M14 5l-7 7 7 7',
    ascolta: 'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11',
    guarda: 'M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    aspetta: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3.500 2',
    chiudi: 'M6 6l12 12M18 6 6 18',
    spunta: 'M5 12.500 10 17.500 19 7',
    altro: 'M5.500 12h.1M12 12h.1M18.500 12h.1',
    avanti: 'M5 12h14M13 6l6 6-6 6',
    impostazioni: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 9.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM9 19.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z'
  };

  // I link esterni solo nei percorsi per i piu' grandi: nel percorso Bambini i
  // contatti sono numeri da chiamare con un adulto.
  const CONTATTI = {
    emergenza: { nome: '112', per: 'C\'è un pericolo adesso.', tel: '112', chiama: 'Chiama il 112' },
    azzurro: { nome: 'Telefono Azzurro, 1.96.96', per: 'Ascolta bambini e ragazzi, gratis, a ogni ora.', tel: '19696', chiama: 'Chiama l\'1.96.96', link: 'https://azzurro.it/', sito: 'Chat di Telefono Azzurro' },
    infanzia: { nome: '114, Emergenza Infanzia', per: 'Un bambino o un ragazzo è in pericolo. Gratis, a ogni ora.', tel: '114', chiama: 'Chiama il 114' },
    banca: { nome: 'La tua banca', per: 'Hai pagato o hai dato i dati della carta: chiama il numero scritto sul retro della carta e falla bloccare.' },
    polizia: { nome: 'Polizia Postale', per: 'Segnalare online truffe, ricatti, adescamento e profili falsi. La segnalazione non è una denuncia: quella si fa in qualsiasi ufficio di Polizia o dai Carabinieri.', link: 'https://www.commissariatodips.it/segnalazioni/segnala-online/index.html', sito: 'Commissariato di P.S. online' },
    bullismo: { nome: 'Garante privacy, cyberbullismo', per: 'Chiedere di togliere un contenuto. Dai 14 anni si può fare da soli.', link: 'https://www.garanteprivacy.it/temi/cyberbullismo', sito: 'Pagina del Garante' },
    intime: { nome: 'Garante privacy, foto intime', per: 'Bloccare la diffusione di immagini private.', link: 'https://www.garanteprivacy.it/temi/revengeporn', sito: 'Pagina del Garante' },
    takeitdown: { nome: 'Take It Down', per: 'Togliere foto intime di chi ha, o aveva, meno di 18 anni dalle piattaforme che aderiscono. È gratis e anonimo, la foto resta sul tuo telefono.', link: 'https://takeitdown.ncmec.org/', sito: 'Sito di Take It Down' },
    stopit: { nome: 'STOP-IT, Save the Children', per: 'Segnalare materiale che riguarda abusi su minori, anche in forma anonima.', link: 'https://stop-it.savethechildren.it/', sito: 'Sito di STOP-IT' }
  };
  // In vista quelli che servono di piu' a chi gioca quel percorso, gli altri sotto.
  const IN_VISTA = {
    bambini: ['emergenza', 'azzurro', 'infanzia'],
    ragazzi: ['emergenza', 'azzurro', 'intime', 'takeitdown'],
    genitori: ['emergenza', 'polizia', 'banca', 'intime'],
    nonni: ['emergenza', 'banca', 'polizia'],
    ingresso: ['emergenza', 'azzurro', 'polizia', 'banca']
  };

  const ATTESA_MS = 450; // un doppio tocco non deve scegliere anche nella scena dopo
  const archivio = new Map(); // percorso -> dati scaricati
  const sospese = new Map(); // episodio -> partita lasciata a meta', finche' la pagina e' aperta
  let percorso = '';
  let dati = null;
  let ep = null;
  let partita = null;
  let figura = '';
  let telefono = null; // contenitore della scena
  let finestra = null;
  let avvisoTimer = 0;

  // ---------- Strumenti ----------

  function el(tag, opzioni, ...figli) {
    const nodo = document.createElement(tag);
    for (const [k, v] of Object.entries(opzioni || {})) {
      if (v === undefined || v === null || v === false) continue;
      if (k === 'class') nodo.className = v;
      else if (k === 'testo') nodo.textContent = v;
      else if (k.startsWith('on')) nodo.addEventListener(k.slice(2), v);
      else nodo.setAttribute(k, v === true ? '' : v);
    }
    nodo.append(...figli.flat(Infinity).filter((f) => f !== null && f !== undefined && f !== false));
    return nodo;
  }

  function icona(nome) {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('class', `icona icona-${nome}`);
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', ICONE[nome] || ICONE.avanti);
    svg.append(p);
    return svg;
  }

  function pulsante(testo, nomeIcona, azione, classe) {
    return el('button', { type: 'button', class: classe || 'c-pulsante', onclick: azione },
      nomeIcona ? icona(nomeIcona) : null, el('span', { testo }));
  }

  function illustrazione(nome, alt) {
    return el('picture', { class: 'c-foto' },
      el('source', { type: 'image/avif', srcset: `assets/finto-social/${nome}.avif` }),
      el('img', { loading: 'lazy', decoding: 'async', width: '640', height: '640', alt: alt || '', src: `assets/finto-social/${nome}.webp` }));
  }

  function miniatura(nome, classe) {
    return el('span', { class: `c-foto ${classe || 'c-foto-piccola'}` },
      el('img', { loading: 'lazy', decoding: 'async', width: '200', height: '200', alt: '', src: `assets/finto-social/mini/${nome}.webp` }));
  }

  function volto(chi, classe) {
    const p = persona(chi);
    return el('img', { class: `c-volto ${classe || ''}`.trim(), src: `assets/finto-social/volti/${p.volto || 'nessuno'}.webp`, alt: '', width: '96', height: '96', decoding: 'async' });
  }

  function persona(chi) {
    if (chi === 'tu') return { nome: 'Tu', volto: figura || (dati && dati.figure[0]) };
    return (ep && ep.persone && ep.persone[chi]) || (dati && dati.persone[chi]) || { nome: chi };
  }

  const elenco = (v) => (v === undefined || v === null ? [] : Array.isArray(v) ? v : [v]);

  // Condizione: "a", "!a" oppure un elenco, tutte da rispettare.
  function vale(se) {
    return elenco(se).every((c) => (c.startsWith('!') ? !partita.segni.has(c.slice(1)) : partita.segni.has(c)));
  }

  // Destinazione: il nome di una scena o un elenco { se, vai }, vince la prima.
  function destinazione(vai) {
    if (typeof vai === 'string') return vai;
    const scelta = vai.find((v) => vale(v.se));
    return scelta ? scelta.vai : '';
  }

  function finiti() {
    try {
      const v = JSON.parse(localStorage.getItem(CHIAVE) || '[]');
      return Array.isArray(v) ? v : [];
    } catch (e) {
      return [];
    }
  }

  function segnaFinito(id) {
    const v = finiti();
    if (v.includes(id)) return;
    try {
      localStorage.setItem(CHIAVE, JSON.stringify([...v, id]));
    } catch (e) { /* memoria piena o navigazione privata: si gioca lo stesso */ }
  }

  // Avviso breve: unica regione live, sempre presente nella pagina. Resta
  // il tempo di leggerlo piano: circa dieci secondi per una frase di 80 lettere.
  function avvisa(testo) {
    const a = document.getElementById('socialAvviso');
    clearTimeout(avvisoTimer);
    a.textContent = '';
    avvisoTimer = setTimeout(() => {
      a.textContent = testo;
      avvisoTimer = setTimeout(() => { a.textContent = ''; }, Math.max(6000, testo.length * 125));
    }, 30);
  }

  function apriFinestra(titolo, ...contenuto) {
    if (finestra.open) finestra.close();
    finestra.replaceChildren(
      el('div', { class: 'c-finestra-testa' },
        el('h2', { id: 'socialFinestraTitolo', testo: titolo }),
        el('button', { type: 'button', class: 'c-tondo', 'aria-label': 'Chiudi', onclick: () => finestra.close() }, icona('chiudi'))),
      el('div', { class: 'c-finestra-corpo' }, ...contenuto));
    finestra.showModal();
  }

  function zitto() {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    segnaVoce(false);
  }

  function segnaVoce(parla) {
    const b = document.getElementById('socialAscolta');
    if (!b) return;
    b.classList.toggle('is-attivo', parla);
    b.lastElementChild.textContent = parla ? 'Ferma' : 'Ascolta';
  }

  // ---------- Aiuto vero ----------

  function contatto(id) {
    const c = CONTATTI[id];
    return el('li', {},
      el('strong', { testo: c.nome }),
      el('span', { testo: c.per }),
      c.tel ? el('a', { class: 'c-chiama', href: `tel:${c.tel}` }, icona('telefona'), c.chiama) : null,
      percorso !== 'bambini' && c.link ? el('a', { href: c.link, target: '_blank', rel: 'noopener noreferrer' }, c.sito, el('span', { class: 'sr-only', testo: ' (si apre in una nuova scheda)' })) : null);
  }

  function apriAiuto() {
    const bimbi = percorso === 'bambini';
    const primi = IN_VISTA[percorso || 'ingresso'];
    const altri = bimbi ? [] : Object.keys(CONTATTI).filter((id) => !primi.includes(id));
    apriFinestra('Ho bisogno di aiuto davvero',
      el('p', { testo: bimbi
        ? 'Il gioco è fermo. Se ti è successo qualcosa di simile, dillo a un adulto di cui ti fidi: potete chiamare insieme. Se non sai a chi dirlo, chiama lo stesso. Rispondono anche a chi non ha un adulto accanto.'
        : 'Il gioco è fermo. Se ti sta succedendo qualcosa di simile, parlane con una persona di cui ti fidi. Questi contatti sono veri.' }),
      el('ul', { class: 'c-contatti' }, primi.map(contatto)),
      altri.length ? el('details', { class: 'c-scheda' }, el('summary', { testo: 'Altri contatti' }), el('ul', { class: 'c-contatti' }, altri.map(contatto))) : null,
      el('p', { class: 'c-nota', testo: 'Il sito non registra che hai aperto questa finestra.' }));
  }

  // ---------- Pezzi con la bandierina ----------

  // Ogni post, messaggio o riga che si puo' segnare passa di qui: resta in
  // partita.pezzi e il riepilogo sa che cosa e' stato visto e che cosa segnato.
  function bandierina(chiave, pezzo, estratto) {
    if (!partita.pezzi.has(chiave)) {
      partita.pezzi.set(chiave, { segnali: elenco(pezzo.segnale), onesto: pezzo.onesto, segnato: false, ...estratto });
    }
    const voce = partita.pezzi.get(chiave);
    const inizio = estratto.testo.length > 40 ? `${estratto.testo.slice(0, 40).replace(/\s\S*$/, '')}…` : estratto.testo;
    return el('button', { type: 'button', class: 'c-bandierina', 'aria-pressed': String(voce.segnato), 'aria-label': `Non mi convince: ${inizio}`, onclick: (e) => {
      if (presto()) return;
      voce.segnato = !voce.segnato;
      e.currentTarget.setAttribute('aria-pressed', String(voce.segnato));
      aggiornaBarra();
    } }, icona('bandierina'), el('span', { class: 'c-bandierina-testo', testo: 'Non mi convince' }));
  }

  function presto() {
    return performance.now() - partita.disegnata < ATTESA_MS;
  }

  function salvaProva(...estratti) {
    estratti.forEach((x) => { if (!partita.prove.some((p) => p.testo === x.testo && p.di === x.di)) partita.prove.push(x); });
    aggiornaBarra();
    avvisa('Schermata salvata fra le prove.');
  }

  function apriProve() {
    apriFinestra('Le tue prove', partita.prove.length
      ? el('ul', { class: 'c-prove' }, partita.prove.map((p) => el('li', {}, el('strong', { testo: p.di ? persona(p.di).nome : p.dove || '' }), el('span', { testo: p.testo }))))
      : el('p', { testo: 'Non hai ancora salvato niente. Le schermate si salvano con i tre puntini di un post, o quando scegli di farlo nella storia. Prima si salva, poi si blocca.' }));
  }

  // ---------- Profili ----------

  function righeProfilo(chi) {
    const p = persona(chi);
    return el('div', { class: 'c-profilo' },
      el('div', { class: 'c-profilo-testa' }, volto(chi, 'c-volto-grande'),
        el('div', {}, el('p', { class: 'c-profilo-nome', testo: p.nome }), p.utente ? el('p', { class: 'c-utente', testo: chiocciola(p) }) : null, p.bio ? el('p', { testo: p.bio }) : null)),
      p.righe ? el('ul', { class: 'c-righe' }, p.righe.filter((r) => vale(r.se)).map((r, i) => el('li', {}, el('span', { testo: r.testo }),
        bandierina(`profilo:${chi}:${i}`, r, { di: chi, testo: `Nel profilo: ${r.testo}` })))) : null,
      p.foto ? el('div', { class: 'c-profilo-foto' }, p.foto.map((f) => miniatura(f))) : null);
  }

  // «numero sconosciuto» non e' un nome utente: la chiocciola solo a chi ce l'ha.
  function chiocciola(p) {
    return p.utente ? (/\s/.test(p.utente) ? p.utente : `@${p.utente}`) : '';
  }

  // Volto, nome e una riga sotto: tocca per aprire il profilo.
  function autore(chi, sotto) {
    const dentro = [volto(chi), el('span', {}, chi === 'tu' ? null : el('span', { class: 'sr-only', testo: 'Profilo di ' }),
      el('strong', { testo: persona(chi).nome }), ' ', el('span', { class: 'c-utente', testo: sotto || '' }))];
    return chi === 'tu' ? el('div', { class: 'c-autore' }, dentro)
      : el('button', { type: 'button', class: 'c-autore', onclick: () => apriProfilo(chi) }, dentro);
  }

  function apriProfilo(chi) {
    apriFinestra('Profilo', righeProfilo(chi));
  }

  // ---------- Scene ----------

  function scelte(scena) {
    const lista = (scena.scelte || []).filter((s) => vale(s.se));
    const domanda = lista.length ? scena.domanda || 'Che cosa fai?' : scena.nota;
    return el('div', { class: 'c-scelte', role: 'group', 'aria-label': domanda ? null : 'Vai avanti', 'aria-labelledby': domanda ? 'socialDomanda' : null },
      domanda ? el('p', { class: 'c-domanda', id: 'socialDomanda', testo: domanda }) : null,
      (lista.length ? lista : [{ testo: scena.avanti || 'Continua', vai: scena.vai, muta: true }])
        .map((s) => pulsante(s.testo, s.icona || 'avanti', () => scegli(s), 'c-scelta')));
  }

  function scegli(s) {
    if (presto()) return;
    elenco(s.metti).forEach((m) => partita.segni.add(m));
    elenco(s.togli).forEach((m) => partita.segni.delete(m));
    // Una scelta buona vale come aver riconosciuto gli indizi visti fin li'; dopo
    // una sbagliata, la stessa scelta buona e' un rimedio.
    const sbagliata = !s.bene && !s.neutra && !s.muta && ep.scene[partita.scena].scelte.some((x) => x.bene);
    if (s.bene || sbagliata) {
      partita.pezzi.forEach((p, chiave) => p.segnali.forEach((n) => {
        if (s.bene) partita.colti.add(n);
        // Quello che avevi gia' riconosciuto in un'altra scena resta riconosciuto.
        else if (chiave.startsWith(`${partita.scena}:`) || !partita.colti.has(n)) {
          partita.colti.delete(n);
          partita.persi.add(n);
        }
      }));
    }
    if (s.effetto) partita.effetti.push({ scelta: s.testo, effetto: s.effetto });
    if (s.icona === 'prova') salvaProva(...[...partita.pezzi.values()].filter((p) => p.segnali.length));
    if (partita.chat && !s.muta) partita.chat.righe.push({ mia: s.detto || (s.icona === 'rispondi' ? s.testo : '') });
    vai(destinazione(s.vai));
  }

  // Una foto con una persona dentro non e' solo tua: prima si chiede.
  function chiediPrima(p, azione, fatto) {
    apriFinestra('Un momento', el('p', { testo: 'Nella foto c\'è una persona. Le hai chiesto se va bene?' }),
      el('div', { class: 'c-scelte' },
        pulsante('Prima glielo chiedo', 'commenta', () => { finestra.close(); avvisa('Buona idea. Decide chi si vede nella foto, anche quando la foto è bella.'); }, 'c-scelta'),
        pulsante('Lo faccio lo stesso', azione, () => {
          finestra.close();
          const scelta = 'Hai fatto girare la foto di una persona senza chiederle il permesso';
          if (!partita.effetti.some((e) => e.scelta === scelta)) partita.effetti.push({ scelta, effetto: 'Da quel momento la vede chi non era previsto, e chi è nella foto non può più decidere dove finisce.' });
          avvisa(fatto);
        }, 'c-scelta')));
  }

  // Sotto le icone il nome si legge nel percorso Nonni; negli altri lo dice il
  // lettore di schermo.
  function nomeAzione(testo) {
    return el('span', { class: 'c-azione-nome', testo });
  }

  function post(scena, id, p, i) {
    const chiave = `${id}:post${i}`;
    const chi = persona(p.di);
    const estratto = { di: p.di, testo: p.testo, img: p.img };
    const art = el('article', { class: 'c-post', 'aria-label': `Post di ${chi.nome}` });

    // Se una scelta della scena parla di questo post, i pulsanti sotto la foto
    // fanno la stessa cosa della scelta scritta in fondo.
    const scelta = (icone) => (scena.scelte || []).find((s) => s.su === i && icone.includes(s.icona) && vale(s.se));

    let messi = p.cuori || 0;
    const numero = el('span', { testo: String(messi) });
    const cuore = el('button', { type: 'button', class: 'c-azione', 'aria-pressed': 'false', 'aria-label': `Mi piace, ${messi}` }, icona('cuore'), numero);
    cuore.addEventListener('click', () => {
      const s = scelta(['cuore']);
      if (s) return scegli(s);
      const acceso = cuore.getAttribute('aria-pressed') !== 'true';
      messi += acceso ? 1 : -1;
      cuore.setAttribute('aria-pressed', String(acceso));
      cuore.setAttribute('aria-label', `Mi piace, ${messi}`);
      numero.textContent = String(messi);
      return undefined;
    });

    const commenti = el('ul', { class: 'c-commenti' }, (p.commenti || []).map((c, n) => {
      const k = `${chiave}:c${n}`;
      return el('li', {}, el('span', {}, el('strong', { testo: persona(c.di).nome }), ` ${c.testo}`),
        c.segnale || c.onesto ? bandierina(k, c, { di: c.di, testo: c.testo }) : null);
    }));

    const azioni = el('div', { class: 'c-azioni' }, cuore);
    if (p.risposte || scelta(['commenta'])) {
      azioni.append(el('button', { type: 'button', class: 'c-azione', onclick: () => {
        const s = scelta(['commenta']);
        if (s) return scegli(s);
        return apriFinestra('Che cosa scrivi?', el('div', { class: 'c-scelte' }, p.risposte.map((r) => pulsante(r, 'commenta', () => {
          finestra.close();
          commenti.append(el('li', {}, el('span', {}, el('strong', { testo: 'Tu' }), ` ${r}`)));
          avvisa('Commento pubblicato.');
        }, 'c-scelta')), pulsante('Non commento', 'silenzio', () => finestra.close(), 'c-scelta')));
      } }, icona('commenta'), nomeAzione('Commenta')));
    }
    azioni.append(
      el('button', { type: 'button', class: 'c-azione', onclick: () => {
        const s = scelta(['repost']);
        if (s) return scegli(s);
        const fatto = 'Ripostato. Ora lo vede anche chi ti segue.';
        return p.persone ? chiediPrima(p, 'repost', fatto) : avvisa(fatto);
      } }, icona('repost'), nomeAzione('Riposta')),
      el('button', { type: 'button', class: 'c-azione', onclick: () => {
        const s = scelta(['condividi']);
        if (s) return scegli(s);
        return apriFinestra('A chi lo mandi?', el('div', { class: 'c-scelte' }, dati.amici.map((a) => pulsante(persona(a).nome, 'condividi', () => {
          finestra.close();
          const fatto = `Mandato a ${persona(a).nome}. Da lì può arrivare ad altri.`;
          if (p.persone && a !== p.di) chiediPrima(p, 'condividi', fatto);
          else avvisa(fatto);
        }, 'c-scelta'))));
      } }, icona('condividi'), nomeAzione('Manda')),
      el('button', { type: 'button', class: 'c-azione c-azione-altro', 'aria-label': `Altro sul post di ${chi.nome}`, onclick: () => apriFinestra(`Post di ${chi.nome}`,
        el('div', { class: 'c-scelte' },
          p.di === 'tu' ? null : pulsante('Guarda il profilo', 'profilo', () => apriProfilo(p.di), 'c-scelta'),
          pulsante('Salva la prova', 'prova', () => { finestra.close(); salvaProva(estratto); }, 'c-scelta'),
          pulsante('Segnala', 'segnala', () => {
            finestra.close();
            const s = scelta(['segnala']);
            if (s) return scegli(s);
            art.classList.add('is-segnalato');
            const esito = el('p', { tabindex: '-1', testo: 'Hai segnalato questo post. Tu non lo vedi più, gli altri sì finché qualcuno non lo controlla.' });
            art.replaceChildren(esito);
            esito.focus();
            return undefined;
          }, 'c-scelta'))) }, icona('altro'), nomeAzione('Altro')));

    art.append(
      el('div', { class: 'c-post-testa' },
        autore(p.di, p.quando),
        bandierina(chiave, p, estratto)));
    if (p.img) art.append(illustrazione(p.img, p.alt));
    if (p.sponsor) art.append(el('p', { class: 'c-sponsor', testo: 'Sponsorizzato' }));
    art.append(azioni, el('p', { class: 'c-testo', testo: p.testo }));
    if (commenti.children.length || p.risposte) art.append(commenti);
    return art;
  }

  function storie(id, lista) {
    return el('ul', { class: 'c-storie', 'aria-label': 'Storie' }, lista.map((s, i) => {
      const chi = persona(s.di);
      const b = el('button', { type: 'button', class: 'c-storia', onclick: () => {
        b.classList.add('is-vista');
        apriFinestra(`Storia di ${chi.nome}`, s.img ? illustrazione(s.img, s.alt) : null, el('p', { class: 'c-testo-grande', testo: s.testo }),
          bandierina(`${id}:storia${i}`, s, { di: s.di, testo: s.testo, img: s.img }));
      } }, volto(s.di), el('span', { testo: chi.nome }));
      return el('li', {}, b);
    }));
  }

  // In una chat a due le confidenze di un amico non si segnano: la bandierina
  // resta sui messaggi di chi, nell'episodio, puo' non convincere.
  function messaggio(id, m, i) {
    const chi = persona(m.di);
    if (m.di === 'tu') return el('li', { class: 'c-messaggio is-mio' }, el('div', { class: 'c-fumetto' }, el('span', { class: 'sr-only', testo: 'Tu: ' }), m.testo));
    return el('li', { class: 'c-messaggio' }, volto(m.di),
      el('div', { class: 'c-fumetto' }, el('strong', { testo: chi.nome }), m.girato ? el('span', { class: 'c-utente', testo: 'Messaggio inoltrato' }) : null, m.img ? illustrazione(m.img, m.alt) : null, el('span', { testo: m.testo }),
        m.intima ? el('span', { class: 'c-avviso-foto', testo: 'La foto non si copia e non si inoltra. I messaggi scritti invece si possono fotografare, senza la foto, per farli vedere alla Polizia.' }) : null),
      segnabile(id, m) ? bandierina(`${id}:m${i}`, m, { di: m.di, testo: m.testo, img: m.img }) : visto(`${id}:m${i}`, m));
  }

  function segnabile(id, m) {
    return !m.amico && (!!ep.scene[id].gruppo || Object.values(ep.scene).some((s) => s.tipo === 'chat' && s.messaggi.some((x) => x.di === m.di && !x.amico && (x.segnale || x.onesto))));
  }

  // Un indizio nelle parole di un amico conta nel riepilogo, senza bandierina.
  function visto(chiave, m) {
    if (m.segnale && !partita.pezzi.has(chiave)) partita.pezzi.set(chiave, { segnali: elenco(m.segnale), segnato: false, di: m.di, testo: m.testo });
    return null;
  }

  const DISEGNA = {
    feed(scena, id) {
      return [
        scena.storie ? storie(id, scena.storie) : null,
        (scena.post || []).map((p, i) => (vale(p.se) ? post(scena, id, p, i) : null)),
        el('p', { class: 'c-finito' }, icona('spunta'), 'Hai visto tutto. Il feed finisce qui.')
      ];
    },
    chat(scena, id) {
      const gruppo = scena.gruppo;
      const con = gruppo ? gruppo.nome : scena.con;
      if (!partita.chat || partita.chat.con !== con) partita.chat = { con, righe: [] };
      // Ripresa di una partita lasciata qui: la scena si ridisegna, non si raddoppia.
      if ((partita.chat.righe.at(-1) || {}).scena === id) partita.chat.righe.pop();
      const lista = el('ol', { class: 'c-chat' });
      partita.chat.righe.forEach((r) => {
        if (r.scena) (ep.scene[r.scena].messaggi || []).forEach((m, i) => { if (r.visti.has(i)) lista.append(messaggio(r.scena, m, i)); });
        else if (r.mia) lista.append(messaggio('', { di: 'tu', testo: r.mia }));
      });
      const riga = { scena: id, visti: new Set() };
      (scena.messaggi || []).forEach((m, i) => {
        if (!vale(m.se)) return;
        const li = messaggio(id, m, i);
        li.classList.add('is-nuovo');
        li.style.setProperty('--i', String(riga.visti.size));
        riga.visti.add(i);
        lista.append(li);
      });
      partita.chat.righe.push(riga);
      return [
        el('div', { class: 'c-chat-testa' }, gruppo
          ? [el('span', { class: 'c-gruppo', 'aria-hidden': 'true' }, icona('chiedi')), el('p', {}, el('strong', { testo: gruppo.nome }), el('span', { class: 'c-utente', testo: gruppo.chi || '' }))]
          : autore(con, chiocciola(persona(con)))),
        lista
      ];
    },
    avvisi(scena, id) {
      return el('ul', { class: 'c-avvisi' }, scena.avvisi.filter((a) => vale(a.se)).map((a, i) => el('li', {}, volto(a.di),
        el('span', {}, el('strong', { testo: persona(a.di).nome }), ` ${a.testo}`),
        bandierina(`${id}:a${i}`, a, { di: a.di, testo: a.testo }))));
    },
    profilo(scena) {
      return righeProfilo(scena.chi);
    },
    pagina(scena, id) {
      return el('div', { class: `c-pagina c-pagina-${scena.forma || 'sito'}` },
        el('p', { class: 'c-indirizzo' }, /\.esempio$/.test(scena.indirizzo) ? 'Indirizzo: ' : null, el('b', { testo: scena.indirizzo || '' })),
        scena.img ? illustrazione(scena.img, scena.alt) : null,
        el('ul', { class: 'c-righe' }, scena.righe.filter((r) => vale(r.se)).map((r, i) => el('li', {}, el('span', { testo: r.testo }),
          bandierina(`${id}:r${i}`, r, { testo: r.testo, dove: scena.indirizzo })))));
    },
    voce(scena) {
      return [
        scena.img ? illustrazione(scena.img, scena.alt) : null,
        scena.foto ? el('div', { class: 'c-due-foto' }, scena.foto.map((f) => illustrazione(f.img, f.alt))) : null,
        el('ul', { class: 'c-voce' }, scena.righe.filter((r) => vale(r.se)).reduce((gruppi, r) => {
          const ultimo = gruppi.at(-1);
          if (r.di && ultimo && ultimo.di === r.di) ultimo.testi.push(r.testo);
          else gruppi.push({ di: r.di, testi: [r.testo] });
          return gruppi;
        }, []).map((g) => el('li', { class: g.di ? '' : 'c-racconto' }, g.di ? volto(g.di) : null,
          el('div', {}, g.testi.map((t, i) => el('p', {}, g.di && !i ? el('strong', { testo: `${persona(g.di).nome}: ` }) : null, t))))))
      ];
    },
    tempo(scena) {
      const parti = [el('p', { class: 'c-tempo', testo: scena.testo })];
      if (scena.visto) {
        // Le finestre del cortile si accendono: una per ogni persona.
        const [a, b, c] = scena.visto;
        const casa = el('div', { class: 'c-casa', role: 'img', 'aria-label': `Chi l'ha vista: prima ${a} persone, poi ${b}, poi ${c}.` });
        for (let n = 0; n < 72; n++) {
          const f = el('span', { class: n < c ? 'c-luce' : '' });
          // 29 e 72 sono primi fra loro: le luci si spargono senza ripetersi
          f.style.order = String((n * 29) % 72);
          f.style.setProperty('--ritardo', `${n < a ? 0 : n < b ? 900 + (n - a) * 25 : 1900 + (n - b) * 25}ms`);
          casa.append(f);
        }
        parti.push(casa, el('p', { class: 'c-visto', 'aria-hidden': 'true' }, `Chi l'ha vista: prima ${a}, poi ${b}, adesso `, el('strong', { testo: String(c) })));
      }
      return parti;
    },
    impostazioni(scena) {
      return el('div', { class: 'c-impostazioni' }, scena.voci.map((v, i) => el('fieldset', {}, el('legend', { testo: v.testo }),
        v.opzioni.map((o, n) => el('label', {},
          el('input', { type: 'radio', name: `voce${i}`, checked: n === 0, onchange: () => {
            v.opzioni.forEach((x) => elenco(x.metti).forEach((m) => partita.segni.delete(m)));
            elenco(o.metti).forEach((m) => partita.segni.add(m));
          } }), el('span', { testo: o.testo }))))));
    }
  };

  function vai(id) {
    zitto();
    const scena = ep.scene[id];
    if (!scena) return;
    const primaVolta = !partita.scena;
    if (telefono.firstChild) partita.prima = telefono.firstChild;
    partita.scena = id;
    partita.disegnata = performance.now();
    if (finestra.open) finestra.close();
    if (scena.tipo === 'impostazioni') {
      scena.voci.forEach((v) => v.opzioni.forEach((o, n) => elenco(o.metti).forEach((m) => partita.segni[n ? 'delete' : 'add'](m))));
    }
    if (scena.tipo !== 'chat') partita.chat = null;
    if (scena.tipo === 'fine') { sospese.delete(ep.id); fine(scena); return; }
    if (!primaVolta) sospese.set(ep.id, partita);
    aggiornaBarra();

    const titolo = el('h3', { class: 'c-titolo-scena', tabindex: '-1', testo: scena.titolo });
    const corpo = el('div', { class: `c-scena c-scena-${scena.tipo}` }, titolo, scena.intro ? el('p', { class: 'c-intro', testo: scena.intro }) : null,
      DISEGNA[scena.tipo](scena, id), scelte(scena));
    telefono.replaceChildren(corpo);
    const ora = document.getElementById('socialOra');
    if (scena.ora) ora.textContent = scena.ora === scena.titolo ? '' : scena.ora;

    // Dentro una chat che continua il punto da cui leggere e' il primo messaggio nuovo.
    const seguito = scena.tipo === 'chat' && partita.chat.righe.length > 1 && corpo.querySelector('.is-nuovo');
    if (primaVolta) {
      // Si comincia da chi sei e da che cosa sta succedendo.
      document.getElementById('socialTitolo').focus({ preventScroll: true });
      telefono.closest('.c-gioco').scrollIntoView({ block: 'start' });
    } else if (seguito) {
      seguito.tabIndex = -1;
      seguito.focus({ preventScroll: true });
      seguito.scrollIntoView({ block: 'center' });
    } else {
      titolo.focus({ preventScroll: true });
      telefono.parentNode.scrollIntoView({ block: 'start' });
    }
  }

  // ---------- Riepilogo ----------

  function fine(scena) {
    if (!scena.pov) segnaFinito(ep.id);
    const pezzi = [...partita.pezzi.values()];
    const visti = Object.entries(ep.segnali).map(([id, s]) => ({ ...s, id, dove: pezzi.filter((p) => p.segnali.includes(id)) })).filter((s) => s.dove.length);
    const notato = (s) => s.dove.some((p) => p.segnato);
    const trovati = visti.filter(notato).length;
    const onesti = pezzi.filter((p) => p.onesto);
    const innocui = pezzi.filter((p) => p.segnato && !p.segnali.length && !p.onesto).length;

    const cita = (p) => el('blockquote', { class: 'c-cita' }, p.img ? miniatura(p.img) : null,
      el('p', {}, el('strong', { testo: p.di ? persona(p.di).nome : p.dove || '' }), ` ${p.testo}`));

    const titolo = el('h3', { class: 'c-titolo-scena', tabindex: '-1', testo: scena.titolo });
    const corpo = el('div', { class: 'c-scena c-scena-fine' }, titolo, elenco(scena.testo).map((t) => el('p', { testo: t })));

    if (!scena.pov) {
      if (partita.effetti.length) {
        corpo.append(el('h4', { testo: 'Le tue scelte, viste dagli altri' }),
          el('ul', { class: 'c-effetti' }, partita.effetti.map((x) => el('li', {}, el('strong', { testo: x.scelta }), el('p', { testo: x.effetto })))));
      }
      const nascosti = Object.keys(ep.segnali).length - visti.length;
      corpo.append(el('h4', { testo: 'Rivediamo la giornata' }),
        trovati ? el('p', { class: 'c-esito', testo: trovati === visti.length ? (visti.length === 1 ? 'C\'era un indizio e l\'hai notato.' : `C'erano ${visti.length} indizi e li hai notati tutti.`) : `Hai notato ${trovati} ${trovati === 1 ? 'indizio' : 'indizi'} su ${visti.length}.` }) : '',
        innocui ? el('p', { testo: innocui === 1 ? 'Hai messo una bandierina anche su un contenuto normale. Capita: nel dubbio si controlla, e poi si decide.' : `Hai messo una bandierina anche su ${innocui} contenuti normali. Capita: nel dubbio si controlla, e poi si decide.` }) : '',
        partita.prove.length ? el('p', { testo: 'Avevi salvato le schermate: sono la prima cosa che chiede chi deve aiutare.' }) : '',
        el('ul', { class: 'c-segnali' }, visti.map((s) => {
          const [nome, stato] = notato(s) ? ['bandierina', 'L\'avevi notato'] : partita.colti.has(s.id) ? (partita.persi.has(s.id) ? ['repost', 'Hai rimediato'] : ['spunta', 'Hai scelto bene']) : ['guarda', 'Guardalo adesso'];
          return el('li', { class: nome === 'guarda' ? '' : 'is-trovato' },
            el('p', { class: 'c-stato' }, icona(nome), stato),
            el('h5', { testo: s.titolo }), cita(s.dove.find((p) => p.segnato) || s.dove[0]),
            el('p', { testo: s.spiega }), el('p', {}, el('strong', { testo: 'Che cosa fare: ' }), s.fai));
        })));
      if (onesti.length) {
        corpo.append(el('h4', { testo: 'Sembrava strano, ma era onesto' }),
          el('ul', { class: 'c-onesti' }, onesti.map((p) => el('li', {}, cita(p), el('p', { testo: p.onesto })))));
      }
      if (nascosti > 0) corpo.append(el('p', { class: 'c-nota', testo: nascosti === 1 ? 'Con altre scelte avresti incontrato un altro indizio.' : `Con altre scelte avresti incontrato altri ${nascosti} indizi.` }));
      if (ep.parlane) corpo.append(el('div', { class: 'c-parlane' }, el('h4', { testo: percorso === 'bambini' ? 'Da chiedersi insieme' : 'Per pensarci su' }), el('p', { testo: ep.parlane })));
      corpo.append(el('div', { class: 'c-anche-a-te' }, el('p', { testo: 'È successo anche a te, o a qualcuno che conosci?' }), pulsante('Ho bisogno di aiuto davvero', 'telefona', apriAiuto, 'c-aiuto')));
    }

    const altri = dati.episodi;
    const dopo = altri[altri.indexOf(ep) + 1];
    corpo.append(el('div', { class: 'c-scelte' },
      dopo ? pulsante(`Prossimo episodio: ${dopo.titolo}`, 'avanti', () => { location.hash = `${percorso}/${dopo.id}`; }, 'c-scelta') : null,
      elenco(ep.altro).filter((a) => a.inizio !== partita.inizio).map((a) => pulsante(a.titolo, 'profilo', () => comincia(a.inizio), 'c-scelta')),
      pulsante('Rigioca con altre scelte', 'repost', () => comincia(), 'c-scelta'),
      pulsante('Torna agli episodi', 'esci', () => { location.hash = percorso; }, 'c-scelta')));

    telefono.replaceChildren(corpo);
    aggiornaBarra();
    document.getElementById('socialOra').textContent = 'Fine della giornata';
    titolo.focus({ preventScroll: true });
    telefono.parentNode.scrollIntoView({ block: 'start' });
  }

  // ---------- Schermate ----------

  function aggiornaBarra() {
    const b = document.getElementById('socialBandierine');
    if (!b) return;
    const n = [...partita.pezzi.values()].filter((p) => p.segnato).length;
    b.textContent = n === 1 ? '1 bandierina' : `${n} bandierine`;
    document.getElementById('socialProve').textContent = `Prove (${partita.prove.length})`;
    document.getElementById('socialPrima').hidden = !partita.prima || ep.scene[partita.scena].tipo === 'fine';
  }

  // La scena appena lasciata, da rileggere: senza pulsanti, perche' la scelta e' fatta.
  function rileggi() {
    const copia = partita.prima.cloneNode(true);
    copia.querySelectorAll('.c-scelte, .c-azioni, .c-bandierina, .c-storie, .c-finito, .c-impostazioni').forEach((n) => n.remove());
    copia.querySelectorAll('button').forEach((n) => n.replaceWith(el('div', { class: n.className }, ...n.childNodes)));
    copia.querySelectorAll('.is-nuovo').forEach((n) => n.classList.remove('is-nuovo'));
    copia.querySelectorAll('[id], [tabindex]').forEach((n) => { n.removeAttribute('id'); n.removeAttribute('tabindex'); });
    apriFinestra('La scena prima', copia);
  }

  function leggi() {
    if (document.getElementById('socialAscolta').classList.contains('is-attivo')) { zitto(); return; }
    // I pulsanti dei post non si leggono: solo racconto, messaggi e scelte.
    const copia = telefono.cloneNode(true);
    copia.querySelectorAll('.c-azioni, .c-bandierina, .c-storie, .c-autore .sr-only, svg').forEach((n) => n.remove());
    copia.querySelectorAll('img[alt]:not([alt=""])').forEach((n) => n.replaceWith(`Immagine: ${n.alt}. `));
    copia.querySelectorAll('p, li, h3, h4, h5, button, strong').forEach((n) => n.append('. '));
    segnaVoce(window.SA.voice.speak(copia.textContent.replace(/([.!?:»])\s*\.(\s|$)/g, '$1 ').replace(/\s+/g, ' '), { lang: 'it', rate: percorso === 'nonni' ? 0.9 : 1, onend: () => segnaVoce(false) }));
  }

  function comincia(inizio) {
    partita = { inizio: inizio || ep.inizio, segni: new Set(), pezzi: new Map(), colti: new Set(), persi: new Set(), effetti: [], prove: [], chat: null, scena: '', prima: null, disegnata: 0 };
    telefono.replaceChildren();
    vai(partita.inizio);
  }

  function gioca(episodio) {
    ep = episodio;
    document.documentElement.classList.add('finto-social-in-gioco');
    telefono = el('div', { class: 'c-telefono-corpo' });
    const ascolta = pulsante('Ascolta', 'ascolta', leggi, 'c-ascolta');
    ascolta.id = 'socialAscolta';
    ascolta.hidden = !(window.SA && window.SA.voice && window.SA.voice.available('it'));
    const indietro = pulsante('Rileggi la scena prima', 'guarda', rileggi);
    indietro.id = 'socialPrima';
    indietro.hidden = true;
    radice.replaceChildren(el('section', { class: 'c-gioco', id: 'socialGioco', 'aria-labelledby': 'socialTitolo' },
      el('div', { class: 'c-lato' },
        el('h2', { id: 'socialTitolo', tabindex: '-1', testo: ep.titolo }),
        el('p', { class: 'c-ruolo', testo: ep.ruolo }),
        el('p', { testo: ep.intro }),
        el('p', { class: 'c-regola' }, icona('bandierina'), el('span', { testo: 'Quando qualcosa non ti convince, mettici una bandierina. Alla fine si vede che cosa c\'era sotto.' }))),
      el('div', { class: 'c-telefono' },
        el('div', { class: 'c-barra' },
          el('button', { type: 'button', class: 'c-tondo', 'aria-label': 'Esci dall\'episodio', onclick: () => { location.hash = percorso; } }, icona('esci')),
          el('p', { class: 'c-marchio' }, el('strong', { testo: 'Il finto social' }), el('span', { class: 'c-simulazione', testo: 'Simulazione' })),
          pulsante('Aiuto vero', 'telefona', apriAiuto, 'c-aiuto')),
        el('div', { class: 'c-testata' }, el('p', { class: 'c-ora', id: 'socialOra' }), ascolta),
        telefono,
        el('div', { class: 'c-strumenti' },
          el('span', { class: 'c-conto' }, icona('bandierina'), el('span', { id: 'socialBandierine', testo: '0 bandierine' })),
          el('button', { type: 'button', onclick: apriProve }, icona('prova'), el('span', { id: 'socialProve', testo: 'Prove (0)' })),
          indietro))));
    // Chi torna in un episodio lasciato a meta' riparte dalla stessa scena.
    if (sospese.has(ep.id)) {
      partita = sospese.get(ep.id);
      const { prima } = partita;
      vai(partita.scena);
      partita.prima = prima;
      aggiornaBarra();
    } else comincia();
  }

  function schede() {
    if (!dati.schede) return null;
    return el('section', { class: 'c-schede', 'aria-labelledby': 'socialSchede' },
      el('h3', { id: 'socialSchede', testo: dati.schedeTitolo }), el('p', { testo: dati.schedeIntro }),
      dati.schede.map((s) => el('details', { class: 'c-scheda' }, el('summary', { testo: s.titolo }),
        elenco(s.testo).map((t) => el('p', { testo: t })), s.fai ? el('ul', {}, s.fai.map((f) => el('li', { testo: f }))) : null)));
  }

  function mostraPercorso() {
    ep = null;
    document.documentElement.classList.remove('finto-social-in-gioco');
    const fatti = finiti();
    const titolo = el('h2', { class: 'c-percorso-titolo', tabindex: '-1', testo: dati.titolo });
    if (!dati.figure.includes(figura)) figura = dati.figure[0];
    radice.replaceChildren(el('section', { class: 'c-percorso' },
      el('div', { class: 'c-percorso-testa' },
        el('a', { class: 'c-indietro', href: '#percorsi' }, icona('esci'), 'Cambia percorso'),
        titolo, el('p', { testo: dati.intro })),
      el('fieldset', { class: 'c-figure' }, el('legend', { testo: 'Scegli la tua figura' }),
        dati.figure.map((f, i) => el('label', {},
          el('input', { type: 'radio', name: 'figura', value: f, checked: f === figura, onchange: () => { figura = f; } }),
          el('img', { src: `assets/finto-social/volti/${f}.webp`, alt: dati.figureAlt[i], width: '96', height: '96' })))),
      el('ol', { class: 'c-episodi' }, dati.episodi.map((e) => el('li', {},
        el('a', { href: `#${percorso}/${e.id}` },
          miniatura(e.copertina, 'c-arco'),
          el('span', { class: 'c-episodio-testo' }, el('strong', { testo: e.titolo }), el('span', { testo: e.ruolo }),
            el('span', { class: 'c-episodio-nota' }, `${e.minuti} minuti`, sospese.has(e.id) ? el('span', { class: 'c-fatto' }, icona('aspetta'), 'Da riprendere')
              : fatti.includes(e.id) ? el('span', { class: 'c-fatto' }, icona('spunta'), 'Finito') : null)))))),
      schede(),
      pulsante('Ho bisogno di aiuto davvero', 'telefona', apriAiuto, 'c-aiuto')));
    titolo.focus({ preventScroll: true });
    radice.scrollIntoView({ block: 'start' });
  }

  function errore() {
    const riprova = pulsante('Riprova', 'repost', () => instrada(), 'c-scelta');
    const titolo = el('h2', { tabindex: '-1', testo: 'Gli episodi non si sono caricati' });
    radice.replaceChildren(el('div', { class: 'c-errore' }, titolo,
      el('p', { testo: 'Controlla la connessione e riprova. Un percorso già aperto si può giocare anche senza rete.' }), riprova,
      el('a', { href: '#percorsi', class: 'c-indietro' }, icona('esci'), 'Cambia percorso')));
    titolo.focus({ preventScroll: true });
  }

  const inizio = [...radice.childNodes]; // le quattro porte, scritte nell'HTML

  async function instrada() {
    zitto();
    if (finestra.open) finestra.close();
    const [nuovo, id] = location.hash.slice(1).split('/');
    if (!Object.hasOwn(PERCORSI, nuovo)) {
      const primo = !percorso;
      percorso = '';
      delete finestra.dataset.percorso;
      ep = null;
      document.documentElement.classList.remove('finto-social-in-gioco');
      delete radice.dataset.percorso;
      radice.replaceChildren(...inizio);
      if (!primo) {
        const t = radice.querySelector('h2');
        t.tabIndex = -1;
        t.focus({ preventScroll: true });
        radice.scrollIntoView({ block: 'start' });
      }
      return;
    }
    percorso = nuovo;
    radice.dataset.percorso = nuovo;
    finestra.dataset.percorso = nuovo;
    if (!archivio.has(nuovo)) {
      radice.replaceChildren(el('p', { class: 'c-attesa', role: 'status', testo: `Apro il percorso ${PERCORSI[nuovo].nome}…` }));
      try {
        const url = `js/finto-social/${nuovo}.json`;
        const r = await fetch(window.SA && window.SA.urlVersione ? window.SA.urlVersione(url) : url);
        if (!r.ok) throw new Error(String(r.status));
        archivio.set(nuovo, await r.json());
      } catch (e) {
        if (percorso === nuovo) errore();
        return;
      }
      if (percorso !== nuovo) return; // nel frattempo si e' cambiata strada
    }
    dati = archivio.get(nuovo);
    if (!dati.figure.includes(figura)) figura = dati.figure[0];
    const episodio = dati.episodi.find((e) => e.id === id);
    if (!episodio) { mostraPercorso(); return; }
    const tempo = window.SA && window.SA.playWindow;
    const qui = location.hash;
    if (tempo && !(await tempo.ensureActive())) { location.hash = nuovo; return; }
    if (location.hash === qui) gioca(episodio);
  }

  function avvia() {
    finestra = el('dialog', { class: 'c-finestra', 'aria-labelledby': 'socialFinestraTitolo' });
    finestra.addEventListener('click', (e) => { if (e.target === finestra) finestra.close(); });
    document.body.append(finestra);
    document.getElementById('socialAiuto').addEventListener('click', apriAiuto);
    // L'hash qui e' la strada del gioco: il salto al contenuto non deve cambiarlo.
    document.querySelector('.skip-link').addEventListener('click', (e) => {
      e.preventDefault();
      const contenuto = document.getElementById('contenuto-principale');
      contenuto.tabIndex = -1;
      contenuto.focus();
    });
    if (window.SA && window.SA.voice) {
      document.addEventListener(window.SA.voice.eventName, () => {
        const b = document.getElementById('socialAscolta');
        if (b) b.hidden = !window.SA.voice.available('it');
      });
    }
    window.addEventListener('hashchange', instrada);
    window.addEventListener('pagehide', zitto);
    const tempo = window.SA && window.SA.playWindow;
    if (tempo) {
      document.addEventListener(tempo.eventName, (e) => {
        if (!ep || !e.detail || !e.detail.expired) return;
        location.hash = percorso;
        window.SA.ui.alert(tempo.pauseMessage(), { title: 'Pausa', okLabel: 'Ho capito' });
      });
    }
    instrada();
  }

  // shared.js e' l'ultimo script: a DOMContentLoaded SA e' completo.
  if (document.readyState === 'complete') avvia();
  else document.addEventListener('DOMContentLoaded', avvia, { once: true });
})();
