// Pulsanti «Ascolta» del Sistema Solare 3D: audio registrato se c'e',
// altrimenti la voce installata sul dispositivo (SA.voice). Un solo ascolto
// alla volta, con gli stati fermo, in corso e in pausa. js/sistema-solare.js
// chiama SA.ssAscolto con i dati e le mappe di corpi, sciami e schede.
(function () {
  'use strict';

  const SA = window.SA = window.SA || {};

  SA.ssAscolto = function creaAscolto({ SA, DATI, corpi, sciami, schede, el }) {
    // Audio: se esiste il file registrato (assets/sistema-solare/audio/<id>.mp3,
    // elencato in DATI.audio solo se il testo non e' cambiato da quando e' stato
    // registrato) si usa quello; altrimenti la voce del browser.
    //
    // Un solo ascolto alla volta, con tre stati che tutti i pulsanti «Ascolta»
    // mostrano (data-ascolta="tipo:id"): fermo -> «🔈 Ascolta», in corso ->
    // «⏸ Pausa», in pausa -> «▶ Riprendi».
    const ascolto = { chiave: null, stato: 'fermo', audio: null, fine: null };

    // Il testo si legge con un audio registrato o con una voce installata sul
    // dispositivo (SA.voice in shared.js, mai voci di rete). Senza nessuno dei
    // due il pulsante resta nascosto.
    const haAudio = (id) => !!(DATI.audio && DATI.audio[id]);
    const voceIt = () => !!(SA.voice && SA.voice.available('it'));

    function aggiornaPulsantiAscolto() {
      document.querySelectorAll('[data-ascolta]').forEach((b) => {
        b.hidden = !haAudio(b.dataset.ascolta.slice(2)) && !voceIt();
        const mio = b.dataset.ascolta === ascolto.chiave;
        const st = mio ? ascolto.stato : 'fermo';
        const [icona, parola] = (st === 'in-corso' ? '⏸ Pausa' : (st === 'pausa' ? '▶ Riprendi' : '🔈 Ascolta')).split(' ');
        b.replaceChildren(document.createTextNode(icona + ' '), el('span', { classe: 'ss-btn-testo', testo: parola }));
        // Stato solo visivo (data-attivo): l'etichetta cambia gia', e con anche
        // aria-pressed VoiceOver leggeva «Pausa, selezionato».
        b.dataset.attivo = st === 'in-corso' ? 'true' : 'false';
        b.setAttribute('aria-label', st === 'in-corso' ? 'Metti in pausa la lettura' : (st === 'pausa' ? 'Riprendi la lettura' : 'Ascolta la scheda'));
      });
    }

    function finito() {
      const cb = ascolto.fine;
      ascolto.chiave = null;
      ascolto.stato = 'fermo';
      ascolto.audio = null;
      ascolto.fine = null;
      aggiornaPulsantiAscolto();
      if (cb) cb();
    }

    function fermaAudio() {
      ascolto.fine = null;
      if (ascolto.audio) ascolto.audio.pause();
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      ascolto.chiave = null;
      ascolto.stato = 'fermo';
      ascolto.audio = null;
      aggiornaPulsantiAscolto();
    }

    // Legge tipo:id dall'inizio. fine() viene chiamata quando la lettura finisce
    // da sola (serve al viaggio guidato), non quando la si ferma.
    function parla(id, testo, fine, tipo) {
      fermaAudio();
      ascolto.chiave = (tipo || 'c') + ':' + id;
      ascolto.stato = 'in-corso';
      ascolto.fine = fine || null;
      aggiornaPulsantiAscolto();
      const file = DATI.audio && DATI.audio[id];
      if (file) {
        const au = new window.Audio('/assets/sistema-solare/audio/' + file);
        ascolto.audio = au;
        au.onended = () => { if (ascolto.audio === au) finito(); };
        au.onerror = () => { if (ascolto.audio === au) { ascolto.audio = null; parlaBrowser(testo); } };
        au.play().catch(() => { if (ascolto.audio === au) { ascolto.audio = null; parlaBrowser(testo); } });
        return;
      }
      parlaBrowser(testo);
    }

    function parlaBrowser(testo) {
      const chiave = ascolto.chiave;
      const onend = () => { if (ascolto.chiave === chiave && ascolto.stato !== 'fermo') finito(); };
      if (!SA.voice || !SA.voice.speak(testo, { lang: 'it', rate: 0.95, onend })) finito();
    }

    function pausaAscolto() {
      if (ascolto.stato !== 'in-corso') return;
      if (ascolto.audio) ascolto.audio.pause();
      else if ('speechSynthesis' in window) window.speechSynthesis.pause();
      ascolto.stato = 'pausa';
      aggiornaPulsantiAscolto();
    }

    function riprendiAscolto() {
      if (ascolto.stato !== 'pausa') return;
      if (ascolto.audio) ascolto.audio.play().catch(() => {});
      else if ('speechSynthesis' in window) window.speechSynthesis.resume();
      ascolto.stato = 'in-corso';
      aggiornaPulsantiAscolto();
    }

    // Un clic su «Ascolta»: parte, mette in pausa o riprende.
    function premiAscolta(tipo, id) {
      const chiave = tipo + ':' + id;
      if (ascolto.chiave === chiave && ascolto.stato === 'in-corso') pausaAscolto();
      else if (ascolto.chiave === chiave && ascolto.stato === 'pausa') riprendiAscolto();
      else parla(id, testoParlato(tipo, id), null, tipo);
    }

    // Il testo letto per un corpo, uno sciame o una scheda. Lo stesso testo va
    // nel file per ElevenLabs (scripts/testi_audio_sistema_solare.py).
    function testoParlato(tipo, id) {
      if (tipo === 'f') {
        const ch = DATI.film && DATI.film.capitoli.find((x) => 'film-' + x.id === id);
        return ch ? ch.titolo + '. ' + ch.testo : '';
      }
      if (tipo === 'c') {
        const c = corpi.get(id);
        return [c.nome + '.', c.scheda.descrizione].concat(c.scheda.curiosita || []).join(' ');
      }
      if (tipo === 's') {
        const x = sciami.get(id);
        return x.nome + '. ' + x.descrizione;
      }
      const k = schede.get(id);
      return k.titolo + '. ' + k.testo;
    }

    function bottoneAscolta(tipo, id) {
      if (!('speechSynthesis' in window) && !haAudio(id)) return null;
      const b = el('button', {
        type: 'button',
        classe: 'ss-btn ss-ascolta',
        'data-ascolta': tipo + ':' + id,
        testo: '🔈 Ascolta',
        onclick: () => premiAscolta(tipo, id)
      });
      // La scheda si ricostruisce: il pulsante nuovo nasce gia' nello stato giusto.
      window.setTimeout(aggiornaPulsantiAscolto, 0);
      return b;
    }

    return { aggiornaPulsantiAscolto, fermaAudio, parla, premiAscolta, testoParlato, bottoneAscolta };
  };
})();
