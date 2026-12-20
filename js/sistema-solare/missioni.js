// Missioni e passaporto del Sistema Solare 3D. Ogni missione ha la risposta
// calcolata dai dati delle schede; il passaporto raccoglie i timbri dei corpi
// visitati. Tutto resta nel browser. js/sistema-solare.js chiama
// SA.ssMissioni; il peso scelto nella bilancia si legge con getPesoTerra.
(function () {
  'use strict';

  const SA = window.SA = window.SA || {};

  SA.ssMissioni = function creaMissioni({ SA, DATI, G_TERRA, corpi, mini, apri, perTipo, mostraToast, chiudiCassetto, $, fmt, el, annuncia, KEY_PASSAPORTO, KEY_MISSIONI, KEY_MISSIONE_CHIUSA, storageSet, leggiElenco, durataUmana, getPesoTerra }) {
    /* ------------------------------------------------------- missioni */

    // Ogni missione ha la risposta CALCOLATA dai dati delle schede, non scritta a
    // mano: se un numero cambia dopo una revisione, la risposta lo segue. Una
    // missione senza un'unica risposta valida non viene proposta.

    const larghezza = (c) => 'largo ' + fmt(c.scheda.raggio_medio_km * 2) + ' km';
    const distanzaSole = (c) => 'in media a ' + fmt(c.scheda.distanza_media.valore, 2) + ' UA dal Sole';
    const MISSIONI_DEF = [
      { id: 'grande', testo: 'Trova il pianeta più grande del Sistema Solare.', tipo: 'pianeta',
        valore: (c) => c.scheda.raggio_medio_km, verso: 'max', mostra: larghezza },
      { id: 'vicino', testo: 'Trova il pianeta più vicino al Sole.', tipo: 'pianeta',
        valore: (c) => c.scheda.distanza_media && c.scheda.distanza_media.valore, verso: 'min', mostra: distanzaSole },
      { id: 'caldo', testo: 'Trova il pianeta più caldo, in media.', tipo: 'pianeta',
        valore: (c) => c.scheda.temperatura_c && c.scheda.temperatura_c.media, verso: 'max',
        mostra: (c) => 'in media circa ' + fmt(c.scheda.temperatura_c.media) + ' °C' },
      { id: 'giorno', testo: 'Trova il pianeta dove un giro su se stesso dura più di un anno intero.', tipo: 'pianeta',
        condizione: (c) => c.scheda.rotazione_siderale_ore && c.scheda.periodo_orbitale_giorni
          && Math.abs(c.scheda.rotazione_siderale_ore) / 24 > c.scheda.periodo_orbitale_giorni,
        mostra: (c) => 'un giro su se stesso dura ' + durataUmana(c.scheda.rotazione_siderale_ore) + ', un anno ' + durataUmana(c.scheda.periodo_orbitale_giorni * 24) },
      { id: 'lune', testo: 'Trova il pianeta con più lune conosciute.', tipo: 'pianeta',
        valore: (c) => c.scheda.lune_conosciute, verso: 'max', mostra: (c) => fmt(c.scheda.lune_conosciute || 0) + ' lune conosciute' },
      { id: 'luna-grande', testo: 'Trova la luna più grande del Sistema Solare. Cercala fra le lune!', tipo: 'luna',
        valore: (c) => c.scheda.raggio_medio_km, verso: 'max', mostra: larghezza },
      { id: 'sdraiato', testo: 'Trova il pianeta che gira come una palla che rotola, con l\'asse quasi sdraiato.', tipo: 'pianeta',
        valore: (c) => (c.scheda.inclinazione_asse_gradi === null || c.scheda.inclinazione_asse_gradi === undefined) ? null : -Math.abs(c.scheda.inclinazione_asse_gradi - 90),
        verso: 'max', mostra: (c) => 'asse inclinato di ' + fmt(c.scheda.inclinazione_asse_gradi, 1) + '°' },
      { id: 'leggero', testo: 'Trova il pianeta meno denso dell\'acqua.', tipo: 'pianeta',
        condizione: (c) => c.scheda.densita_gcm3 && c.scheda.densita_gcm3 < 1,
        mostra: (c) => 'densità ' + fmt(c.scheda.densita_gcm3, 2) + ' g/cm³ (l\'acqua: 1)' },
      { id: 'bilancia', testo: 'Trova il pianeta dove la bilancia segnerebbe di più.', tipo: 'pianeta',
        valore: (c) => c.scheda.gravita_superficie_ms2, verso: 'max',
        mostra: (c) => 'la bilancia segnerebbe ' + fmt(getPesoTerra() * c.scheda.gravita_superficie_ms2 / G_TERRA, 1) + ' kg invece di ' + fmt(getPesoTerra()) },
      { id: 'nano-lontano', testo: 'Trova il pianeta nano più lontano dal Sole.', tipo: 'pianeta-nano',
        valore: (c) => c.scheda.distanza_media && c.scheda.distanza_media.unita === 'UA' ? c.scheda.distanza_media.valore : null,
        verso: 'max', mostra: distanzaSole }
    ];
    const NOME_GRUPPO = { pianeta: 'i pianeti', luna: 'le lune', 'pianeta-nano': 'i pianeti nani' };

    function soluzione(m) {
      const candidati = perTipo(m.tipo);
      if (m.condizione) {
        const ok = candidati.filter(m.condizione);
        return ok.length === 1 ? ok[0].id : null;
      }
      const validi = candidati.filter((c) => typeof m.valore(c) === 'number');
      if (validi.length < 2) return null;
      validi.sort((x, y) => (m.verso === 'max' ? m.valore(y) - m.valore(x) : m.valore(x) - m.valore(y)));
      return m.valore(validi[0]) === m.valore(validi[1]) ? null : validi[0].id;
    }

    const MISSIONI = MISSIONI_DEF.map((m) => Object.assign({ risposta: soluzione(m) }, m)).filter((m) => m.risposta);
    const missioni = { fatte: leggiElenco(KEY_MISSIONI), corrente: null, risolta: false };

    function prossimaMissione(dopo) {
      const restanti = MISSIONI.filter((m) => !missioni.fatte.has(m.id));
      if (!restanti.length) {
        missioni.corrente = null;
        $('ssMissioneTesto').textContent = '🏆 Hai completato tutte le ' + MISSIONI.length + ' missioni! Puoi ricominciarle da capo.';
        document.querySelector('[data-ss="missione-salta"]').textContent = '🔄 Ricomincia le missioni';
        document.querySelector('[data-ss="missione-prossima"]').hidden = true;
        aggiornaContoMissioni();
        return;
      }
      const k = dopo ? (restanti.findIndex((m) => m.id === dopo) + 1) % restanti.length : 0;
      missioni.corrente = restanti[Math.max(0, k)];
      missioni.risolta = false;
      $('ssMissioneTesto').textContent = missioni.corrente.testo;
      $('ssMissioneEsito').textContent = '';
      document.querySelector('[data-ss="missione-prossima"]').hidden = true;
      document.querySelector('[data-ss="missione-salta"]').textContent = '🔄 Cambiala';
      aggiornaContoMissioni();
    }

    // Chiusa, la missione e' il suo testo in due righe, senza pulsanti: sul
    // telefono in verticale aperta occupava mezzo cielo. La scelta resta per la
    // visita dopo; senza scelta e' chiusa solo sul telefono in verticale.
    const telefonoVerticale = () => window.matchMedia('(max-width: 700px) and (min-height: 541px)').matches;

    function apriMissione(aperta) {
      $('ssMissione').classList.toggle('ss-missione-chiusa', !aperta);
      document.querySelector('[data-ss="missione-apri"]').setAttribute('aria-expanded', aperta ? 'true' : 'false');
    }

    function alternaMissione() {
      const aperta = $('ssMissione').classList.contains('ss-missione-chiusa');
      apriMissione(aperta);
      storageSet(KEY_MISSIONE_CHIUSA, aperta ? '0' : '1');
    }

    function aggiornaContoMissioni() {
      $('ssMissioneConto').textContent = 'Completate: ' + MISSIONI.filter((m) => missioni.fatte.has(m.id)).length + ' di ' + MISSIONI.length;
    }

    function controllaMissione(c) {
      const m = missioni.corrente;
      if (!m || missioni.risolta) return;
      const esito = $('ssMissioneEsito');
      if (c.id === m.risposta) {
        missioni.risolta = true;
        missioni.fatte.add(m.id);
        storageSet(KEY_MISSIONI, JSON.stringify([...missioni.fatte]));
        esito.textContent = '🎉 Esatto! ' + c.nome + ': ' + m.mostra(c) + '.';
        mostraToast('🎉 Missione compiuta!');
        annuncia(esito.textContent + ' Missione compiuta!');
        document.querySelector('[data-ss="missione-prossima"]').hidden = false;
        apriMissione(true);
        $('ssMissione').classList.add('ss-missione-ok');
        window.setTimeout(() => $('ssMissione').classList.remove('ss-missione-ok'), 1200);
        aggiornaContoMissioni();
      } else if (c.tipo !== m.tipo) {
        esito.textContent = c.nome + ' non è fra ' + NOME_GRUPPO[m.tipo] + ': cerca lì!';
        annuncia(esito.textContent);
      } else {
        esito.textContent = 'Non è ' + c.nome + ' (' + m.mostra(c) + '). Prova ancora!';
        annuncia(esito.textContent);
      }
    }

    /* ------------------------------------------------------- passaporto */

    const GRUPPI_PASSAPORTO = [
      ['stella', 'Il Sole'], ['pianeta', 'Pianeti'], ['pianeta-nano', 'Pianeti nani'], ['luna', 'Lune'],
      ['stazione', 'Stazioni spaziali'], ['sonda', 'Sonde'], ['asteroide', 'Asteroidi'], ['cometa', 'Comete'], ['oggetto-kuiper', 'Oggetti di Kuiper']
    ];
    const visitati = leggiElenco(KEY_PASSAPORTO);

    function registraVisita(id) {
      if (visitati.has(id)) return;
      visitati.add(id);
      storageSet(KEY_PASSAPORTO, JSON.stringify([...visitati]));
      aggiornaPassaporto(id);
      mostraToast('🛂 Nuovo timbro sul passaporto: ' + corpi.get(id).nome + '!');
    }


    function aggiornaPassaporto(nuovo) {
      const badge = $('ssBadgeTimbri');
      if (badge) badge.textContent = visitati.size ? String(visitati.size) : '';
      const conti = $('ssPassaportoConti');
      conti.replaceChildren(...GRUPPI_PASSAPORTO.map(([tipo, nome]) => {
        const tutti = perTipo(tipo);
        if (!tutti.length) return null;
        const fatti = tutti.filter((c) => visitati.has(c.id)).length;
        return el('li', { classe: fatti === tutti.length ? 'ss-completo' : null }, [
          el('span', { testo: nome + ': ' }),
          el('strong', { testo: fatti + ' di ' + tutti.length }),
          fatti === tutti.length ? el('span', { 'aria-hidden': 'true', testo: ' ⭐' }) : null
        ]);
      }).filter(Boolean));
      const timbri = $('ssTimbri');
      timbri.replaceChildren(...DATI.corpi.filter((c) => !c.solo_confronto).map((c) => el('button', {
        type: 'button',
        classe: 'ss-timbro' + (visitati.has(c.id) ? ' ss-timbro-si' : '') + (c.id === nuovo ? ' ss-timbro-nuovo' : ''),
        'aria-label': c.nome + (visitati.has(c.id) ? ', visitato' : ', da visitare'),
        onclick: () => { apri('c:' + c.id); chiudiCassetto(); }
      }, [mini(c), el('span', { testo: c.nome })])));
      document.querySelectorAll('[data-voce^="c:"]').forEach((b) => {
        const id = b.dataset.voce.slice(2);
        const si = visitati.has(id);
        b.classList.toggle('ss-visitato', si);
        let sr = b.querySelector('.sr-only');
        if (si && !sr) b.append(el('span', { classe: 'sr-only', testo: ' (visitato)' }));
        if (!si && sr) sr.remove();
      });
    }

    function azzeraPassaporto() {
      const fai = () => {
        visitati.clear();
        missioni.fatte.clear();
        storageSet(KEY_PASSAPORTO, '[]');
        storageSet(KEY_MISSIONI, '[]');
        aggiornaPassaporto();
        prossimaMissione();
      };
      if (SA.ui && SA.ui.confirm) {
        SA.ui.confirm('Vuoi cancellare tutti i timbri del passaporto e le missioni completate?', { confirmLabel: 'Sì, ricomincia', cancelLabel: 'No' })
          .then((ok) => { if (ok) fai(); });
      } else {
        fai();
      }
    }

    return { missioni, prossimaMissione, telefonoVerticale, apriMissione, alternaMissione, controllaMissione, registraVisita, aggiornaPassaporto, azzeraPassaporto };
  };
})();
