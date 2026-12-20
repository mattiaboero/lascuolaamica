// Schede del Sistema Solare 3D: corpi, sciami e concetti, con il calcolatore
// «Tu su…» (bilancia ed eta'), i dati per i grandi, le missioni, la scala del
// pallone e le note alle immagini. js/sistema-solare.js chiama SA.ssSchede;
// il peso sulla Terra scelto nella scheda si legge da fuori con getPesoTerra.
(function () {
  'use strict';

  const SA = window.SA = window.SA || {};

  SA.ssSchede = function creaSchede({ $, UA_KM, G_TERRA, PALLONE_M, corpi, TERRA, SOLE, apri, mostraFatti, confronta, fmt, fmtSig, fmtData, el, annuncia, distanzaKm, di, a, durataUmana, tempoLuce, temperaturaLeggibile, inclinazioneLeggibile, bottoneAscolta }) {
    let pesoTerra = 30;

    function riquadro(titolo, valore, nota) {
      return el('div', { classe: 'ss-dato' }, [
        el('dt', { testo: titolo }),
        el('dd', {}, [
          el('span', { classe: 'ss-dato-valore', testo: valore }),
          nota ? el('span', { classe: 'ss-dato-nota', testo: nota }) : null
        ])
      ]);
    }

    function listaFonti(fonti) {
      if (!fonti || !fonti.length) return null;
      return el('details', { classe: 'ss-fonti' }, [
        el('summary', { testo: 'Da dove vengono questi dati' }),
        el('ul', {}, fonti.map((u) => el('li', {}, [el('a', { href: u, rel: 'noopener noreferrer', target: '_blank', testo: u.replace(/^https?:\/\//, '') })])))
      ]);
    }

    // "Tu su Marte": quanto segnerebbe la bilancia e quanti anni avresti.
    let etaTerra = 10;

    function tuSu(c) {
      const s = c.scheda;
      const g = s.gravita_superficie_ms2;
      const anno = c.genitore === 'sole' ? s.periodo_orbitale_giorni : null;
      if ((!g || c.id === 'terra') && !anno) return null;
      const ris = el('ul', { classe: 'ss-tu-risultati' });
      const peso = el('input', { type: 'number', min: '1', max: '200', step: '1', value: String(pesoTerra), inputmode: 'numeric', id: 'ssPeso' });
      const eta = el('input', { type: 'number', min: '1', max: '120', step: '1', value: String(etaTerra), inputmode: 'numeric', id: 'ssEta' });
      function calcola() {
        pesoTerra = Math.max(1, Math.min(200, Number(peso.value) || 1));
        etaTerra = Math.max(1, Math.min(120, Number(eta.value) || 1));
        const righe = [];
        if (g && c.id !== 'terra') {
          const kg = pesoTerra * g / G_TERRA;
          righe.push('⚖️ La bilancia segnerebbe ' + fmt(kg, kg < 10 ? 1 : 0) + ' kg');
        }
        if (anno && c.id !== 'terra') {
          const anni = etaTerra * 365.25 / anno;
          righe.push('🎂 Avresti ' + (anni < 1 ? 'meno di 1 anno (' + fmt(anni, 2) + ')' : fmt(anni, anni < 10 ? 1 : 0) + ' anni'));
        }
        ris.replaceChildren(...righe.map((t) => el('li', { testo: t })));
        // Annuncio dopo una pausa nella digitazione, non a ogni cifra.
        if (document.activeElement === peso || document.activeElement === eta) annuncia(righe.join('. '), 700);
        if (!$('ssCartellino').hidden) mostraFatti(c);
      }
      peso.addEventListener('input', calcola);
      eta.addEventListener('input', calcola);
      calcola();
      const nota = [];
      if (g && c.id !== 'terra') {
        nota.push(c.tipo === 'stella'
          ? 'Il Sole è una palla di gas caldissimo, senza un suolo: il conto usa la gravità della sua superficie visibile.'
          : (c.scheda.superficie_solida === false
            ? c.nome + ' non ha un suolo dove stare in piedi: il conto usa la gravità all\'altezza delle nuvole.'
            : 'Tu resti uguale: cambia quanto ' + c.nome + ' ti tira verso il basso.'));
      }
      if (anno && c.id !== 'terra') nota.push('Un compleanno ogni anno ' + di(c) + ', cioè ogni ' + durataUmana(anno * 24) + ' della Terra.');
      return el('div', { classe: 'ss-tu' }, [
        el('h3', { testo: '🧑‍🚀 Tu ' + (c.tipo === 'stella' ? 'sul Sole' : 'su ' + c.nome) }),
        el('div', { classe: 'ss-tu-campi' }, [
          g && c.id !== 'terra' ? el('label', { for: 'ssPeso' }, [document.createTextNode('Sulla Terra peso'), peso, document.createTextNode('kg')]) : null,
          anno && c.id !== 'terra' ? el('label', { for: 'ssEta' }, [document.createTextNode('e ho'), eta, document.createTextNode('anni')]) : null
        ]),
        ris,
        el('p', { classe: 'ss-nota', testo: nota.join(' ') })
      ]);
    }

    // Tutti i numeri tecnici, per insegnanti e curiosi: nella scheda per i
    // bambini restano solo quelli che si capiscono.
    function datiPerGrandi(c) {
      const s = c.scheda;
      const righe = [];
      const r = (k, v) => { if (v !== null && v !== undefined && v !== '') righe.push([k, v]); };
      r('Diametro medio', s.raggio_medio_km ? fmt(s.raggio_medio_km * 2, s.raggio_medio_km < 5 ? 3 : 0) + ' km' : null);
      r('Misure (tre assi)', s.assi_km ? s.assi_km.map((v) => fmt(v, v < 10 ? 3 : 0)).join(' × ') + ' km' : null);
      r('Massa', s.massa_kg ? s.massa_kg.toExponential(3).replace('e+', ' × 10^').replace('.', ',') + ' kg' + (s.massa_rispetto_terra && s.massa_rispetto_terra !== 1 ? ' (' + fmtSig(s.massa_rispetto_terra, 3) + ' volte la Terra)' : '') : null);
      r('Densità media', s.densita_gcm3 ? fmt(s.densita_gcm3, 3) + ' g/cm³' : null);
      r('Gravità in superficie', s.gravita_superficie_ms2 ? fmt(s.gravita_superficie_ms2, 2) + ' m/s²' : null);
      r('Velocità di fuga', s.velocita_fuga_kms ? fmt(s.velocita_fuga_kms, 2) + ' km/s' : null);
      r('Rotazione siderale', s.rotazione_siderale_ore ? fmt(s.rotazione_siderale_ore, 3) + ' ore' + (s.rotazione_siderale_ore < 0 ? ' (retrograda)' : '') : null);
      r('Giorno solare', s.giorno_solare_ore ? fmt(s.giorno_solare_ore, 2) + ' ore' : null);
      r('Inclinazione dell\'asse', s.inclinazione_asse_gradi !== null && s.inclinazione_asse_gradi !== undefined ? fmt(s.inclinazione_asse_gradi, 2) + '°' : null);
      r('Periodo orbitale', s.periodo_orbitale_giorni ? fmt(s.periodo_orbitale_giorni, 3) + ' giorni' : null);
      if (s.distanza_media) r('Semiasse maggiore', s.distanza_media.unita === 'UA' ? fmt(s.distanza_media.valore, 4) + ' UA (' + distanzaKm(s.distanza_media.valore * UA_KM) + ')' : fmt(s.distanza_media.valore) + ' km');
      r('Eccentricità', s.eccentricita !== null && s.eccentricita !== undefined ? fmt(s.eccentricita, 4) : null);
      r('Inclinazione dell\'orbita', s.inclinazione_orbita_gradi !== null && s.inclinazione_orbita_gradi !== undefined ? fmt(s.inclinazione_orbita_gradi, 2) + '°' : null);
      if (s.temperatura_c && s.temperatura_c.nota) r('Temperatura (note)', s.temperatura_c.nota);
      if (s.lune_conteggio_data) r('Lune: conteggio aggiornato a', meseAnno(s.lune_conteggio_data));
      if (s.note) r('Note', s.note);
      if (!righe.length) return null;
      return el('details', { classe: 'ss-grandi' }, [
        el('summary', { testo: '📊 Dati per i grandi' }),
        el('table', {}, [el('tbody', {}, righe.map(([k, v]) => el('tr', {}, [el('th', { scope: 'row', testo: k }), el('td', { testo: v })])))])
      ]);
    }

    function schedaCorpo(c) {
      const s = c.scheda;
      const g = corpi.get(c.genitore);
      const parti = [];
      parti.push(el('p', { classe: 'ss-descrizione', testo: s.descrizione }));
      parti.push(bottoneAscolta('c', c.id));
      parti.push(tuSu(c));

      const dl = el('dl', { classe: 'ss-dati' });

      if (c.tipo === 'sonda') {
        const quando = new Date(s.lancio.data_ora_utc);
        dl.append(riquadro('🚀 Quando è partita?', fmtData.format(quando), s.lancio.luogo + ', con un razzo ' + s.lancio.razzo + '.'));
        dl.append(riquadro('⚖️ Quanto pesa?', fmt(s.massa_kg) + ' kg'));
        dl.append(riquadro('📡 L\'antenna', 'Larga ' + fmt(s.antenna_parabolica_diametro_m, 2) + ' m', 'Punta sempre verso la Terra.'));
        if (s.energia) dl.append(riquadro('🔋 Da dove prende l\'energia?', s.energia.numero_rtg + ' generatori nucleari (RTG)',
          'Al lancio davano circa ' + fmt(s.energia.potenza_lancio_w) + ' watt; ogni anno ne danno un po\' meno.'));
        if (s.trasmettitore_w) dl.append(riquadro('📶 Con quanta forza trasmette?', fmt(s.trasmettitore_w) + ' watt', 'Eppure le grandi antenne sulla Terra la sentono da miliardi di chilometri.'));
        if (s.strumenti_accesi_ottobre_2026) {
          const nomi = s.strumenti_accesi_ottobre_2026.map((sig) => ((s.strumenti || []).find((x) => x.sigla === sig) || { nome: sig }).nome.replace(/ \(.*\)$/, ''));
          dl.append(riquadro('🔬 Strumenti ancora accesi', nomi.length + ' su ' + (s.strumenti || []).length, nomi.join(', ') + ' (dati NASA di ottobre 2026). Gli altri sono stati spenti per risparmiare energia.'));
        }
        (s.pianeti || []).forEach((pv) => {
          const g = corpi.get(pv.corpo);
          if (!g) return;
          dl.append(riquadro('🪐 ' + g.nome, fmtData.format(new Date(pv.data_ora_utc)), (pv.scoperte || [])[0] || null));
        });
      } else if (c.tipo === 'stazione') {
        dl.append(riquadro('📏 Quanto è grande?', s.assi_km.map((v) => fmt(v * 1000) + ' m').join(' × '), 'Più o meno quanto un campo da calcio.'));
        if (s.quota_km) dl.append(riquadro('⬆️ Quanto è in alto?', 'Circa ' + fmt(s.quota_km.tipica) + ' km', 'Fra ' + s.quota_km.intervallo.map((v) => fmt(v)).join(' e ') + ' km: scende piano piano e ogni tanto la rialzano con i motori.'));
        if (s.velocita_kmh) dl.append(riquadro('💨 Quanto va veloce?', 'Circa ' + fmt(s.velocita_kmh) + ' km all\'ora'));
        if (s.equipaggio) dl.append(riquadro('🧑‍🚀 Chi ci vive?', s.equipaggio[0].toUpperCase() + s.equipaggio.slice(1), s.abitata_dal ? 'C\'è sempre stato qualcuno dal ' + fmtData.format(new Date(s.abitata_dal + 'T12:00:00Z')) + '.' : null));
        if (s.partner) dl.append(riquadro('🤝 Chi l\'ha costruita?', s.partner.join(', ')));
        if (s.ritiro) dl.append(riquadro('🔚 Fino a quando?', s.ritiro));
      } else if (s.assi_km) {
        dl.append(riquadro('📏 Quanto è grande?', s.assi_km.map((v) => (v < 10 ? fmt(v * 1000) + ' m' : fmt(v) + ' km')).join(' × '),
          'Non è una palla: sono le sue misure nelle tre direzioni.'));
      } else if (s.raggio_medio_km && c.id !== 'terra') {
        const r = s.raggio_medio_km / TERRA.scheda.raggio_medio_km;
        dl.append(riquadro('📏 Quanto è grande?', 'Largo ' + fmt(s.raggio_medio_km * 2) + ' km',
          r >= 1.5 ? 'Ci vogliono circa ' + fmt(r) + ' Terre in fila per fare la sua larghezza.'
            : (r > 0.95 ? 'Grande quasi come la Terra.' : 'La Terra è circa ' + fmtSig(1 / r, 2) + ' volte più larga.')));
      } else if (c.id === 'terra') {
        dl.append(riquadro('📏 Quanto è grande?', 'Larga ' + fmt(s.raggio_medio_km * 2) + ' km'));
      }

      if (s.distanza_media && s.distanza_media.unita === 'UA') {
        const km = s.distanza_media.valore * UA_KM;
        dl.append(riquadro('☀️ Quanto è lontano dal Sole?', distanzaKm(km), 'La luce del Sole ci mette ' + tempoLuce(km) + ' ad arrivare fin qui.'));
      } else if (s.distanza_media && g) {
        dl.append(riquadro('🪐 Quanto è lontana ' + (g.id === 'terra' ? 'dalla Terra' : 'da ' + g.nome) + '?', distanzaKm(s.distanza_media.valore)));
      }

      if (s.periodo_orbitale_giorni) {
        if (c.genitore === 'sole') {
          dl.append(riquadro('🗓️ Quanto dura un anno?', durataUmana(s.periodo_orbitale_giorni * 24), 'Il tempo di un giro completo attorno al Sole.'));
        } else if (g) {
          dl.append(riquadro('🔄 Quanto ci mette a girare ' + (g.id === 'terra' ? 'attorno alla Terra' : 'attorno a ' + g.nome) + '?', durataUmana(s.periodo_orbitale_giorni * 24)));
        }
      }

      if (s.rotazione_sincrona && g) {
        dl.append(riquadro('🌓 Come gira?', 'Mostra sempre la stessa faccia ' + a(g), 'Come la Luna con noi: dall\'altra parte non la si vede mai.'));
      } else if (s.giorno_solare_ore) {
        dl.append(riquadro('🌗 Quanto dura un giorno?', durataUmana(s.giorno_solare_ore), 'Da un\'alba alla successiva.'
          + (s.rotazione_siderale_ore < 0 ? ' E gira al contrario della Terra.' : '')));
      } else if (s.rotazione_siderale_ore) {
        dl.append(riquadro('🌗 Quanto ci mette a girare su se stesso?', durataUmana(s.rotazione_siderale_ore),
          s.rotazione_siderale_ore < 0 ? 'E gira al contrario della Terra.' : null));
      }

      const asse = inclinazioneLeggibile(s.inclinazione_asse_gradi);
      if (asse && c.tipo !== 'luna') dl.append(riquadro('🧭 Come sta il suo asse?', asse.valore, asse.nota));

      const t = temperaturaLeggibile(s.temperatura_c);
      if (t) dl.append(riquadro('🌡️ Che temperatura c\'è?', t.valore, t.commento || null));

      if (s.lune_conosciute) {
        dl.append(riquadro('🌙 Quante lune ha?', fmt(s.lune_conosciute), s.lune_conosciute > 20 ? 'E gli astronomi ne scoprono ancora.' : null));
      }
      if (c.tipo === 'pianeta') dl.append(riquadro('💍 Ha gli anelli?', s.anelli ? 'Sì' : 'No'));
      if (s.atmosfera) dl.append(riquadro('💨 Che aria c\'è?', s.atmosfera));
      if (s.scoperta && (s.scoperta.anno || s.scoperta.da)) {
        dl.append(riquadro('🔭 Chi l\'ha scoperto?', [s.scoperta.da, s.scoperta.anno].filter(Boolean).join(', nel ')));
      }
      parti.push(dl);

      parti.push(el('div', { classe: 'ss-oggi', id: 'ssOggi', 'aria-live': 'off' }));
      const pallone = scalaPallone(c);
      if (pallone) parti.push(pallone);

      if (s.curiosita && s.curiosita.length) {
        parti.push(el('h3', { testo: '💡 Lo sapevi?' }));
        parti.push(el('ul', { classe: 'ss-curiosita' }, s.curiosita.map((f) => el('li', { testo: f }))));
      }

      if (s.missioni && s.missioni.length) {
        parti.push(el('h3', { testo: '🛰️ Le sonde che ci sono andate' }));
        parti.push(el('ul', { classe: 'ss-missioni' }, s.missioni.map((m) => el('li', { testo: m.nome + ' (' + m.anno + '): ' + (TIPO_MISSIONE[m.tipo] || m.tipo) }))));
      }

      parti.push(notaImmagine(c));
      parti.push(datiPerGrandi(c));
      parti.push(listaFonti(s.fonti));
      return parti;
    }

    const TIPO_MISSIONE = {
      sorvolo: 'è passata vicino',
      orbita: 'gli ha girato attorno',
      atterraggio: 'ci è atterrata',
      impatto: 'lo ha colpito apposta',
      campione: 'ha riportato un campione sulla Terra'
    };

    function meseAnno(s) {
      const [a, m] = String(s).split('-').map(Number);
      if (!m) return String(a);
      return new Intl.DateTimeFormat('it-IT', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(a, m - 1, 1)));
    }

    // Se il Sole fosse un pallone da calcio: grandezza e distanza nella stessa scala.
    function scalaPallone(c) {
      if (!SOLE || c.id === 'sole' || c.genitore !== 'sole' || !c.scheda.distanza_media || c.scheda.distanza_media.unita !== 'UA') return null;
      const k = PALLONE_M / (SOLE.scheda.raggio_medio_km * 2);
      const diametroMm = c.scheda.raggio_medio_km * 2 * k * 1000;
      const distanzaM = c.scheda.distanza_media.valore * UA_KM * k;
      const grande = diametroMm >= 1 ? 'grande circa ' + fmtSig(diametroMm, 2) + ' mm' : 'più piccolo di un granello di polvere (' + fmtSig(diametroMm * 1000, 2) + ' millesimi di millimetro)';
      const dove = distanzaM >= 1000 ? fmt(distanzaM / 1000, 1) + ' km' : fmt(distanzaM) + ' metri';
      return el('div', { classe: 'ss-pallone' }, [
        el('h3', { testo: '⚽ In scala vera' }),
        el('p', { testo: 'Se il Sole fosse un pallone da calcio largo 22 cm, ' + c.nome + ' sarebbe ' + grande + ' e starebbe a circa ' + dove + ' dal pallone.' })
      ]);
    }

    const TIPO_IMMAGINE = {
      grigi: 'in bianco e nero',
      'colori naturali': 'con i colori che vedrebbero i nostri occhi',
      'colori quasi naturali': 'con colori vicini a quelli veri',
      'colore migliorato': 'con i colori resi più forti per vedere meglio le differenze fra le zone',
      'falsi colori': 'a falsi colori: gli scienziati hanno scelto i colori per mostrare cose che l\'occhio non vede',
      radar: 'fatta con il radar, che vede attraverso le nuvole: i colori li hanno scelti gli scienziati'
    };

    function notaImmagine(c) {
      const s = c.scheda;
      let testo;
      if (c.tex) {
        testo = 'La superficie è una mappa vera, costruita con le fotografie delle sonde o dei telescopi' + (TIPO_IMMAGINE[c.tex_tipo] ? ', ' + TIPO_IMMAGINE[c.tex_tipo] : '') + '. Crediti: ' + c.tex_credito + '.';
        if (s.superficie_nota === 'parziale') testo += ' Le sonde hanno fotografato solo una parte della superficie: le zone mancanti nella mappa sono state completate da chi l\'ha costruita, o restano scure.';
      } else if (c.tipo === 'sonda') {
        testo = 'Il modello 3D è della NASA (' + c.tex_credito + '). Nella scena la sonda è disegnata moltissime volte più grande di com\'è: lunga davvero, sarebbe invisibile. '
          + 'La sua strada (la scia) è quella vera, calcolata dal JPL della NASA; vicino ai pianeti, che nella scena sono ingranditi, la scia gira attorno al pianeta disegnato.';
      } else if (c.tipo === 'stazione') {
        const g = corpi.get(c.genitore);
        const volte = 0.04 * g.scheda.raggio_medio_km / s.raggio_medio_km;
        testo = 'Il modello 3D è della NASA (' + c.tex_credito + '). Nella scena la stazione è disegnata circa ' + fmtSig(volte, 2)
          + ' volte più grande di com\'è: lunga davvero, sarebbe invisibile. La sua distanza dalla Terra invece è in proporzione vera. '
          + 'La posizione lungo l\'orbita è indicativa: è calcolata dai dati del 15 ottobre 2026, e dopo qualche giorno la stazione è già altrove. '
          + 'Quando la guardi da vicino la Terra sparisce, per vedere bene la stazione; la scia rosa mostra la strada che ha appena fatto.';
      } else if (c.tipo === 'stella') {
        testo = 'Qui il Sole è disegnato giallo e arancione, come nei libri. La sua luce in realtà è bianca: dalla Terra lo vediamo giallo per via dell\'aria. La sua superficie cambia di continuo, con macchie che compaiono e spariscono, quindi una mappa fissa non esiste.';
      } else if (c.colore) {
        testo = 'Colore: la media dei colori misurati nelle immagini del telescopio spaziale Hubble (' + c.tex_tipo + '; ' + c.tex_credito + '). Visto da lontano ' + c.nome + ' ha pochissimi dettagli, e Hubble ne vede solo la metà rivolta verso di noi: per questo è disegnato di un colore uniforme.';
      } else if (c.tipo === 'buco-nero') {
        testo = 'Questa è una rappresentazione: nessuno può fotografare un buco nero da vicino.';
      } else {
        testo = 'Di ' + c.nome + ' non esiste una mappa completa fatta con le fotografie delle sonde: per questo nel modello è grigio. Non abbiamo voluto inventare colori che nessuno ha visto.';
      }
      if (s.assi_km && c.tipo !== 'stazione') testo += ' La forma è approssimata con un ellissoide che ha le sue misure vere.';
      return el('p', { classe: 'ss-nota ss-immagine', testo });
    }

    function mostraScheda(tipoTesto, nome, parti) {
      $('ssTipo').textContent = tipoTesto;
      $('ssNome').textContent = nome;
      $('ssSchedaCorpo').replaceChildren(...parti.filter(Boolean));
    }

    function schedaSciame(s) {
      const prog = corpi.get(s.progenitore_id);
      const dl = el('dl', { classe: 'ss-dati' }, [
        riquadro('Quando si vedono di più', s.picco, s.periodo_attivita ? 'Attive ' + s.periodo_attivita + '.' : null),
        s.zhr ? riquadro('Quante meteore', 'fino a circa ' + fmt(s.zhr) + ' all\'ora', 'Con il cielo buio e senza Luna: in città se ne vedono molte meno.') : null,
        s.velocita_kms ? riquadro('Velocità', fmt(s.velocita_kms) + ' km al secondo', 'Entrano nell\'aria così veloci che si scaldano e bruciano.') : null,
        s.radiante_costellazione ? riquadro('Sembrano venire da', 'la costellazione ' + s.radiante_costellazione) : null,
        riquadro('Nascono da', s.progenitore_nome)
      ]);
      return [
        el('p', { classe: 'ss-descrizione', testo: s.descrizione }),
        bottoneAscolta('s', s.id),
        dl,
        prog ? el('p', { classe: 'ss-nota', testo: 'Nella scena è evidenziata in giallo l\'orbita da cui arriva la polvere (' + prog.nome + '): la Terra ne attraversa la scia ogni anno, sempre negli stessi giorni.' }) : null,
        prog ? el('button', { type: 'button', classe: 'ss-btn', testo: 'Vai a ' + prog.nome, onclick: () => apri('c:' + prog.id) }) : null,
        listaFonti(s.fonti)
      ];
    }

    // Etichette leggibili per le chiavi dei dati delle schede. Le chiavi tecniche
    // (note per il revisore, valori usati solo nei calcoli) non si mostrano.
    const ETICHETTE_DATI = {
      distanza_interna_UA: 'Comincia a', distanza_esterna_UA: 'Finisce a',
      bordo_interno_UA: 'Comincia a', fine_regione_principale_UA: 'La parte principale finisce a',
      bordo_esterno_UA: 'Finisce a', massa_totale: 'Massa di tutti insieme',
      quota_massa_cerere: 'Quanto pesa Cerere sul totale', quota_massa_vesta: 'Quanto pesa Vesta sul totale',
      eta_miliardi_anni: 'Età (miliardi di anni)', oggetti_catalogati: 'Oggetti conosciuti',
      oggetti_piu_grandi_di_100_km_stimati: 'Oggetti più grandi di 100 km (stima)', sonde: 'Sonde',
      proposta_da: 'Proposta da', voyager_1: 'La sonda Voyager 1',
      meteoroide: 'Meteoroide', meteora: 'Meteora', meteorite: 'Meteorite', micrometeorite: 'Micrometeorite',
      nota_limiti: 'Attenzione', definizioni: 'Definizioni ufficiali',
      buchi_neri_nel_sistema_solare: 'Buchi neri nel Sistema Solare',
      sagittarius_a_star: 'Sagittarius A*, al centro della Via Lattea', gaia_bh1: 'Gaia BH1, il più vicino conosciuto',
      massa_masse_solari: 'Massa (in Soli)', distanza_anni_luce: 'Distanza (anni luce)', prima_immagine: 'Prima immagine',
      costellazione: 'Costellazione', annuncio: 'Annunciato', ancora_il_piu_vicino: 'È ancora il più vicino?',
      perche_il_sole_no: 'Perché il Sole non diventerà un buco nero'
    };
    const DATI_NASCOSTI = /^(definizione_distanze|ipotizzata|osservata_direttamente|massa_masse_solari_valore|nota_valore)$/;

    function valoreLeggibile(chiave, v) {
      if (typeof v === 'number') return fmt(v, 2) + (/_UA$/.test(chiave) ? ' UA dal Sole' : '');
      if (typeof v === 'boolean') return v ? 'sì' : 'no';
      return String(v);
    }

    function righeDati(dati) {
      return Object.keys(dati).filter((k) => !DATI_NASCOSTI.test(k) && ETICHETTE_DATI[k]).map((k) => {
        const v = dati[k];
        if (v && typeof v === 'object') {
          return el('div', { classe: 'ss-dato ss-dato-largo' }, [
            el('dt', { testo: ETICHETTE_DATI[k] }),
            el('dd', {}, [el('ul', {}, righeDatiLista(v))])
          ]);
        }
        return riquadro(ETICHETTE_DATI[k], valoreLeggibile(k, v));
      });
    }

    function righeDatiLista(obj) {
      return Object.keys(obj).filter((k) => !DATI_NASCOSTI.test(k) && ETICHETTE_DATI[k])
        .map((k) => el('li', { testo: ETICHETTE_DATI[k] + ': ' + valoreLeggibile(k, obj[k]) }));
    }

    function schedaConcetto(k) {
      const dati = k.dati ? righeDati(k.dati) : [];
      return [
        el('p', { classe: 'ss-descrizione', testo: k.testo }),
        bottoneAscolta('k', k.id),
        dati.length ? el('dl', { classe: 'ss-dati' }, dati) : null,
        k.id === 'buco-nero' && corpi.has('sgr-a') ? el('button', { type: 'button', classe: 'ss-btn', testo: '⚖️ Confronta il Sole con Sagittarius A*', onclick: () => confronta('buco-nero') }) : null,
        listaFonti(k.fonti)
      ];
    }

    // Il peso scelto nella bilancia, per il cartellino e le missioni.
    const getPesoTerra = () => pesoTerra;

    return { schedaCorpo, mostraScheda, schedaSciame, schedaConcetto, getPesoTerra };
  };
})();
