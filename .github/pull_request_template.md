## Cosa cambia

-

## Perché

-

## Test eseguiti

- [ ] `npm run freshness` senza modifiche rimaste
- [ ] `npm run verify` passa (finisce con `prepublish-check.sh` ed `export`)
- [ ] E2E del job smoke in locale (server su 4173: `python3 -m http.server 4173`)
- [ ] Pagine toccate provate da tastiera, a zoom 200% e con «Meno animazioni»
- [ ] `npm run check:contrast` se cambiano colori

## Checklist

- [ ] Versione allineata in `app-version.js`, `package.json`, `llms.txt`, `package-lock.json` (se cambia un asset in precache o cache-first)
- [ ] `json/changelog.json` aggiornato (popup «Ultimi aggiornamenti», al massimo 7 righe)
- [ ] `CHANGELOG.md` aggiornato
- [ ] Niente modifiche a mano in `export/` né nei file generati (`json/<materia>/`, CSS critico, dati del Sistema Solare)
