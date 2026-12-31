# Contenuti e domande

Il dataset conta **9.926 domande** su 8 materie, per classi dalla 2ª alla 5ª. Questa pagina descrive come sono strutturate, come vengono generate e come mantenerle.

---

## Formato JSON

Ogni materia ha un file `json/<materia>.json` con questa struttura:

```json
{
  "schemaVersion": 1,
  "subject": "matematica",
  "totalQuestions": 1934,
  "generatedAt": "2026-07-01T...",
  "stats": { "areas": {...}, "classes": {...} },
  "questions": [
    {
      "id": "mat-2-tabelline-001",
      "subject": "matematica",
      "class": 2,
      "area": "tabelline",
      "subarea": "calcolo_mentale",
      "difficulty": 1,
      "question": "Quanto fa 2 × 4?",
      "options": ["7", "5", "6", "8"],
      "answerIndex": 3,
      "answer": "8",
      "explanation": "2 × 4 significa 2 preso 4 volte...",
      "active": true
    }
  ]
}
```

`json/index.json` è l'entry point caricato dal client (`questions-loader.js`): elenca i path dei file materia e i totali aggregati. Il sito però non scarica `json/<materia>.json`: scarica i file per classe che `scripts/build_json_classi.py` ne ricava (`json/<materia>/c<N>.json`, `bonus.json`), solo quelli che servono. Dopo ogni modifica alle domande: `npm run freshness` (`npm run verify` lo controlla).

**Due consumer, un solo dataset.** Oltre alle 8 pagine materia, anche il gioco arcade `/breakout` (`js/breakout.js`) legge da qui tramite `questions-loader.js`, filtrando per classe. Chi modifica i JSON materia sta quindi modificando anche il pool del gioco — non serve nessun passo aggiuntivo, ma vale la pena saperlo.

L’indice dati tiene il conteggio aggiornato per materia e il timestamp di generazione.

Le bonus questions non vivono più inline nei file pagina: stanno negli stessi JSON materia, con `bonus: true` e `bonusRaw` impostato su `easy`, `medium` o `hard`. Conta anche `class`: a fine partita il motore pesca, nel livello scelto, le righe entro una classe di distanza da quella della partita e, se mancano, quelle più vicine. Un bonus nuovo va quindi scritto per la classe a cui è destinato.

Per inglese il dataset include anche metadata opzionali usati dal core:

- `subarea` per il filtraggio dei livelli
- `answerLang` per il rendering bilingue delle opzioni (`en` oppure `it`)

---

## Regole editoriali

**Linguaggio.** Semplice, inclusivo, adatto all'età. Evitare costruzioni complesse o lessico da scuola media.

**Risposta corretta.** Una sola, univoca. Se la domanda ammette più risposte plausibili, riformularla.

**Distrattori.** Plausibili (errori comuni, misconcezioni tipiche), ma chiaramente sbagliati a riflessione. Non trabocchetti inutilmente sottili.

**Coerenza con le Indicazioni Nazionali.** I contenuti devono corrispondere al curricolo italiano della scuola primaria per la classe indicata. Dall’a.s. 2026/27 valgono le nuove Indicazioni ([DM 9 dicembre 2025, n. 221](https://www.normattiva.it/eli/id/2026/01/27//26G00021/CONSOLIDATED)); le domande esistenti sono costruite su quelle del 2012 (D.M. 254/2012) e la revisione è in corso. Il confronto per materia e classe parte da `reports/indicazioni-2025/temi-per-materia-classe.csv`.

**Qualità linguistica.** Controllare sempre:

- accenti: `è`, `perché`, `qual è`, `cos'è`, `né`
- apostrofi: `l'`, `dell'`, `un'`, `po'`
- assenza di refusi nei testi e nei metadati

**Inclusività.** Niente stereotipi di genere, etnici o culturali. Nomi propri vari nelle domande. Contesti aperti a bambine e bambini.

---

## Prima di pubblicare una domanda

Ogni domanda attiva va riletta prima di andare online. L'impronta del testo verificato (classe, enunciato, opzioni, risposta giusta e spiegazione) sta in `scripts/data/domande-verificate.json`: se il testo cambia, la domanda va riletta e l'impronta aggiornata.

- `npm run check:revisione` controlla che ogni domanda attiva abbia l'impronta giusta e che le opzioni numeriche in serie non facciano indovinare la risposta.
- `npm run check:leggibilita` controlla che enunciati, opzioni e spiegazioni abbiano una lunghezza adatta alla classe.
- `npm run verify` li comprende entrambi.

---

## Anti-duplicati

Il generatore parametrico include controllo anti-duplicati su ID e firma domanda. Eseguire sempre con seed configurabile per riproducibilità.

Per verificare la copertura senza modificare i dataset:

```bash
python3 scripts/append_parametric_pilot.py --report-only
```

Il report CSV viene salvato nell’area report del progetto.

---

## Aggiungere domande manualmente (flusso riservato)

Per collaboratori con accesso al flusso editoriale riservato:

1. Apri l’ambiente editoriale condiviso dal team
2. Seleziona materia e classe
3. Inserisci la domanda — l’ID viene calcolato automaticamente
4. Genera ed esporta il JSON parziale
5. Invia il file per l’integrazione nel dataset principale

I dettagli operativi dell’accesso non sono documentati nella wiki pubblica.
