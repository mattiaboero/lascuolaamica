// Keyboard & mouse cheat-sheet (Italian UI; key names stay as printed on the keyboard).
import { icon } from "../ui/icon.js";

const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
const MOD = isMac ? "⌘" : "Ctrl";

const ROWS = [
  ["Muovi", [
    [["Trascina", "←↑→↓", "WASD"], "Sposta la mappa"],
    [["Rotella", "+", "–"], "Ingrandisci e riduci"],
    [["Doppio clic"], "Ingrandisci su un punto"],
    [["Due dita"], "Pizzica per lo zoom, trascina per spostare (touch)"],
    [["Minimappa"], "Clic o trascina per saltare"],
  ]],
  ["Esplora", [
    [["Clic su città"], "Apri la Vista Città"],
    [["Clic sul terreno"], "Apri quella regione"],
    [["/", `${MOD} K`], "Cerca città, comuni e regioni"],
    [["L", "Maiusc L"], "Lente successiva / precedente"],
    [["Legenda"], "Passa sopra o trascina la scala per mostrare solo quell'intervallo"],
    [["R"], "Mostra o nascondi le risorse"],
  ]],
  ["Pannelli", [
    [["?"], "Questo aiuto"],
    [["Esc"], "Chiude aiuto, ricerca, Almanacco, poi il pannello"],
  ]],
];

export function initHelp() {
  const modal = document.getElementById("help");
  if (!modal) return { open() {}, close() {}, get isOpen() { return false; } };
  const card = modal.querySelector(".help-card");
  let restore = null;
  card.innerHTML = `
    <button class="icon-btn help-close" data-close aria-label="Chiudi l'aiuto">${icon("close", "✕", { size: 13 })}</button>
    <h2 id="help-title">${icon("help", "?", { size: 22 })}<span>Comandi</span></h2>
    <div class="help-cols">${ROWS.map(([title, rows]) => `
      <section><h3>${title}</h3>${rows.map(([keys, what]) => `
        <div class="help-row"><span class="keys">${keys.map((k) => `<kbd>${k}</kbd>`).join("")}</span><span>${what}</span></div>`).join("")}
      </section>`).join("")}</div>
    <p class="help-foot">Ogni numero viene da dati pubblici (ISTAT, Eurostat, MEF, INGV, ISPRA, OpenStreetMap…): apri
      l'<b>Almanacco</b> per le fonti e le licenze. Il link nella barra degli indirizzi riapre sempre questa vista.
      Codice sorgente: <a href="https://github.com/mattiaboero/lascuolaamica/tree/main/piemonte-interattivo"
      target="_blank" rel="noopener noreferrer">GitHub</a> (<a href="LICENSE.txt">licenza MIT</a>). Adattamento
      al Piemonte di <a href="/chi-siamo">Mattia Boero</a> per La Scuola Amica, da <a href="https://karpathy.ai/usaciv/"
      target="_blank" rel="noopener noreferrer">usaciv</a> di Andrej Karpathy. <a href="/">Torna a La Scuola Amica</a>.</p>`;

  const close = () => {
    if (modal.hidden) return;
    modal.hidden = true;
    if (restore && document.contains(restore)) restore.focus();
    restore = null;
  };
  modal.addEventListener("click", (e) => {
    if (e.target === modal || e.target.closest("[data-close]")) close();
  });
  modal.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    e.preventDefault(); // the only focusable control is the close button
    card.querySelector("[data-close]").focus();
  });

  return {
    open() {
      if (!modal.hidden) return;
      restore = document.activeElement;
      modal.hidden = false;
      card.querySelector("[data-close]").focus();
    },
    close,
    toggle() { modal.hidden ? this.open() : close(); },
    get isOpen() { return !modal.hidden; },
  };
}
