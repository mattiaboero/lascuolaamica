# Sicurezza, privacy e minori

Il sito è progettato per bambini tra i 7 e i 10 anni. Questa pagina descrive le scelte tecniche fatte per rispettare quella responsabilità.

`/finto-social` si rivolge anche a ragazzi, genitori e nonni. Il percorso Bambini va dagli 8 ai 10 anni con un adulto accanto. Nessun episodio contiene immagini o parole esplicite, e i contatti di aiuto veri restano raggiungibili in ogni schermata. Le regole di sicurezza dei testi sono in `docs/PIANO-FINTO-SOCIAL.md`, il controllo automatico in `scripts/check_finto_social.js`.

---

## Principi fondamentali

**Nessuna registrazione.** Il sito funziona senza account, senza email, senza nome. Un bambino apre il browser e inizia a giocare.

**Nessun tracciamento di terze parti.** Nessun pixel di analytics, nessun cookie pubblicitario, nessuna integrazione social che trasmette dati a server esterni.

**Dati di gioco solo in locale.** Punteggi, progressi e preferenze restano nella memoria locale del browser sul dispositivo. Non vengono mai inviati a nessun server.

**Zero dipendenze esterne a runtime.** Font self-hosted, nessuna richiesta a CDN di terze parti, nessun SDK esterno caricato lato client.

---

## Hardening tecnico

### Policy di sicurezza dei contenuti

Il sito usa policy restrittive per limitare l’esecuzione di script non previsti e per ridurre la superficie di attacco lato browser.

### Header di sicurezza

Vengono applicati header moderni per impedire embedding indesiderato, ridurre il rischio di interpretazioni errate dei contenuti e limitare l’accesso a funzioni del dispositivo non necessarie.

### JSON domande

I file dati tecnici non sono destinati all’indicizzazione come contenuto standalone.

### Trasporto cifrato

Il sito usa HTTPS e una configurazione conservativa del trasporto cifrato per proteggere la navigazione.

---

## Conformità GDPR

Il sito non chiede dati personali per essere usato. Non ci sono form di contatto con dati identificativi, non ci sono cookie persistenti di terze parti, non c'è profilazione.

Il trattamento dati è limitato a (dettagli, basi giuridiche e conservazione in `privacy.html`):

- **Log tecnici dell’infrastruttura di hosting e protezione**: necessari al funzionamento e alla sicurezza del servizio. Cloudflare li tratta per conto del titolare secondo il suo accordo sul trattamento dei dati (<https://www.cloudflare.com/cloudflare-customer-dpa/>): restano per il tempo necessario a distribuire e proteggere il sito e vengono cancellati alla fine del servizio. Per i trasferimenti negli Stati Uniti vale la certificazione di Cloudflare al Data Privacy Framework UE-USA (decisione di adeguatezza del 10 luglio 2023); se venisse meno, le Clausole Contrattuali Standard
- **Email a supporto@ e ciao@**: solo per rispondere a chi scrive
- **Memoria locale del browser**: dati che restano sul dispositivo dell'utente, mai trasmessi. L'elenco delle chiavi è in `cookie.html`

La sintesi vocale usa solo voci installate sul dispositivo (`SA.voice` in `shared.js`): una voce di rete manderebbe testo e IP a un server esterno. `scripts/check_speech_local.js`, dentro `prepublish-check.sh`, blocca ogni chiamata a `speechSynthesis.speak` fuori dall'helper.

Non è richiesto il consenso esplicito ai cookie perché non ci sono cookie di profilazione. Cloudflare può impostare cookie tecnici di sicurezza quando controlla se il traffico è automatico (per esempio `__cf_bm` e `cf_clearance`): restano tecnici, quindi niente banner. La Cookie Policy e la Privacy Policy sono accessibili dal sito.

In `privacy.html` il diritto di opposizione (art. 21) ha un paragrafo suo, separato dall'elenco degli altri diritti, come chiede l'art. 21, par. 4. In cima alla pagina un box «Per i bambini» spiega in tre frasi che non chiediamo dati e che punti e premi restano sul dispositivo.

---

## Minori e GDPR

Il Regolamento UE 2016/679 prevede tutele specifiche per i minori. Il sito li rispetta strutturalmente:

- Nessun dato identificativo raccolto
- Nessun account, nessuna profilazione
- Nessun contenuto generato dagli utenti
- Nessuna comunicazione verso i bambini (no newsletter, no notifiche push)

---

## Accessibilità

WCAG 2.1 livello AA, validata manualmente con:

- Navigazione da tastiera completa
- VoiceOver (macOS/iOS)
- Zoom 200% e reflow
- Riduzione movimento (con preferenza persistente sul dispositivo)

Dichiarazione di accessibilità disponibile su `/accessibilita`.

---

## Segnalazioni

Per vulnerabilità di sicurezza o problemi di privacy: `supporto@lascuolaamica.it`
