#!/usr/bin/env node
// Nei problemi un numero non deve contraddire il soggetto: un aereo a 15 km/h
// o una piscina da 88 litri.
//
// Il controllo copre solo i soggetti che hanno un ordine di grandezza noto e
// senza eccezioni ragionevoli. Gli intervalli sono larghi di proposito: servono
// a intercettare l'assurdo, non a discutere il caso limite.

const fs = require('fs');
const path = require('path');

const DIR = path.join(__dirname, '..', 'json');

const REGOLE = [
  { re: /\b(aereo)\b[^.?!]{0,40}?(\d[\d.]*)\s*km\/h/gi, min: 300, max: 1000, cosa: 'velocita di un aereo' },
  { re: /\b(nave)\b[^.?!]{0,40}?(\d[\d.]*)\s*km\/h/gi, min: 10, max: 60, cosa: 'velocita di una nave' },
  { re: /\b(treno)\b[^.?!]{0,40}?(\d[\d.]*)\s*km\/h/gi, min: 40, max: 350, cosa: 'velocita di un treno' },
  { re: /\b(bicicletta|ciclista)\b[^.?!]{0,40}?(\d[\d.]*)\s*km\/h/gi, min: 5, max: 45, cosa: 'velocita in bicicletta' },
  { re: /\b(automobile|auto)\b[^.?!]{0,40}?(\d[\d.]*)\s*km\/h/gi, min: 20, max: 140, cosa: "velocita di un'automobile" },
  { re: /\b(piscina)\b[^.?!]{0,50}?(\d[\d.]*)\s*litri/gi, min: 1000, max: 1e9, cosa: 'capienza di una piscina' },
  { re: /\b(bottiglia|bottiglietta|bicchiere)\b[^.?!]{0,40}?(\d[\d.]*)\s*litri/gi, min: 0, max: 10, cosa: 'capienza di una bottiglia' },
  { re: /\b(maratona)\b[^.?!]{0,40}?(\d[\d.]*)\s*km\b/gi, min: 40, max: 44, cosa: 'lunghezza di una maratona' },
  { re: /\b(allenatore)\b[^.?!]{0,40}?(\d[\d.]*)\s*atleti/gi, min: 1, max: 60, cosa: 'atleti di un allenatore' },
  { re: /\b(una scuola)\b[^.?!]{0,40}?(\d[\d.]*)\s*classi/gi, min: 1, max: 60, cosa: 'classi di una scuola' },
  { re: /\b(ricetta)\b[^.?!]{0,60}?(\d[\d.]*)\s*millilitri/gi, min: 50, max: 5000, cosa: 'millilitri in una ricetta' },
  { re: /\b(treno)\b[^.?!]{0,40}?(\d[\d.]*)\s*vagoni/gi, min: 1, max: 30, cosa: 'vagoni di un treno' },
  { re: /\b(classe)\b[^.?!]{0,20}?(\d[\d.]*)\s*alunni/gi, min: 12, max: 30, cosa: 'alunni di una classe' },
  { re: /\b(ricetta)\b[^.?!]{0,60}?(\d[\d.]*)\s*grammi/gi, min: 50, max: 5000, cosa: 'grammi in una ricetta' },
  { re: /\b(libro)\s+costa\s+(\d[\d.]*)\s*euro/gi, min: 1, max: 60, cosa: 'prezzo di un libro' },
  { re: /\b(zaino)\s+costa\s+(\d[\d.]*)\s*euro/gi, min: 5, max: 150, cosa: 'prezzo di uno zaino' },
  { re: /\b(classi con)\s*(\d[\d.]*)\s*alunni\s+(?:ciascuna|ognuna|l'una|per classe)/gi,
    min: 15, max: 28, cosa: 'alunni per classe' },
  { re: /kg di (banane|arance|mele|pere|pesche|kiwi|mandarini|ananas)\s+a\s+(\d[\d.]*)\s*euro al kg/gi,
    min: 1, max: 8, cosa: 'prezzo della frutta al kg' },
  { re: /(biscotti|caramelle|merendine) possibile a\s+(\d[\d.]*)\s*euro l'uno/gi,
    min: 1, max: 3, cosa: "prezzo di un dolcetto" },
  { re: /(figurine|caramelle|adesivi) possibile a\s+(\d[\d.]*)\s*euro l'un[ao]/gi,
    min: 1, max: 3, cosa: 'prezzo di una figurina' },
  { re: /\b(produce)\s+(\d[\d.]*)\s*kg di grano per ettaro/gi,
    min: 3000, max: 9000, cosa: 'resa di grano per ettaro' },
  { re: /\b(campo da calcetto) misura\s+(\d[\d.]*)\s*m per/gi,
    min: 25, max: 45, cosa: 'lunghezza di un campo da calcetto' },
  { re: /\b(atleta) percorre\s+(\d[\d.]*)\s*m al minuto/gi,
    min: 80, max: 500, cosa: 'metri al minuto di un atleta' },
  { re: /\b(famiglia) spende\s+(\d[\d.]*)\s*euro al mese/gi,
    min: 500, max: 9000, cosa: 'spesa mensile di una famiglia' },
  { re: /\b(vagoni) con\s+(\d[\d.]*)\s*posti/gi, min: 40, max: 130, cosa: 'posti in un vagone' },
  { re: /\bogni (righello|quaderno|penna|evidenziatore|gomma|matita) costa\s+(\d[\d.]*)\s*euro/gi,
    min: 1, max: 3, cosa: 'prezzo di un articolo di cartoleria' },
  { re: /\b(In ogni camera) dormono\s+(\d[\d.]*)\s*persone/gi,
    min: 1, max: 4, cosa: "persone in una camera d'albergo" },
  { re: /\b(ripete)\s+(\d[\d.]*)\s*scatti/gi, min: 1, max: 30, cosa: 'scatti ripetuti in allenamento' },
];

function main() {
  const errori = [];
  for (const file of fs.readdirSync(DIR).filter((n) => n.endsWith('.json'))) {
    if (file.includes('index') || file.includes('changelog')) continue;
    const dati = JSON.parse(fs.readFileSync(path.join(DIR, file), 'utf8'));
    const domande = Array.isArray(dati) ? dati : dati.questions;
    if (!Array.isArray(domande)) continue;
    for (const q of domande) {
      const testo = String(q.question || '');
      for (const regola of REGOLE) {
        regola.re.lastIndex = 0;
        for (const m of testo.matchAll(regola.re)) {
          const v = Number(m[2].replace(/\./g, ''));
          if (!Number.isFinite(v)) continue;
          if (v < regola.min || v > regola.max) {
            errori.push(`  [${q.id}] ${regola.cosa}: ${v} (plausibile ${regola.min}-${regola.max}) — "${m[0].trim()}"`);
          }
        }
      }
    }
  }
  if (errori.length) {
    console.error(`[ERROR] ${errori.length} dati fisicamente implausibili:`);
    errori.forEach((e) => console.error(e));
    process.exit(1);
  }
  console.log('plausibilita dei dati nei problemi: nessun valore fuori scala.');
}

main();
