// Guida della pagina (La Scuola Amica): testo statico in index.html, aperto alla
// prima visita e dal pulsante "Guida". Fuori dal motore di italciv: i tasti
// premuti dentro la guida non arrivano alle scorciatoie della mappa.
const CHIAVE = "piemonte-interattivo:guida-vista";
const modal = document.getElementById("guida");
const btn = document.getElementById("btn-guida");
let prima = null;

const fuoco = () => [...modal.querySelectorAll("a[href], button")].filter((el) => el.offsetParent !== null);

function apri() {
  prima = document.activeElement;
  modal.hidden = false;
  btn.setAttribute("aria-expanded", "true");
  modal.querySelector(".guida-card").focus();
}

function chiudi() {
  modal.hidden = true;
  btn.setAttribute("aria-expanded", "false");
  try { localStorage.setItem(CHIAVE, "1"); } catch { /* storage negato: la guida riappare, pazienza */ }
  (prima && prima !== document.body && prima.isConnected ? prima : btn).focus();
}

btn.addEventListener("click", () => (modal.hidden ? apri() : chiudi()));
modal.addEventListener("click", (e) => { if (e.target === modal || e.target.closest("[data-chiudi]")) chiudi(); });
modal.addEventListener("keydown", (e) => {
  e.stopPropagation();
  if (e.key === "Escape") { e.preventDefault(); chiudi(); return; }
  if (e.key !== "Tab") return;
  const el = fuoco();
  if (!el.length) return;
  const [primo, ultimo] = [el[0], el[el.length - 1]];
  if (e.shiftKey && (document.activeElement === primo || document.activeElement === modal.querySelector(".guida-card"))) { e.preventDefault(); ultimo.focus(); }
  else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primo.focus(); }
});

let vista = false;
try { vista = localStorage.getItem(CHIAVE) === "1"; } catch { /* storage negato */ }
// Un link condiviso (#city=..., #state=...) porta a una vista precisa: niente guida sopra.
if (!vista && !location.hash) apri();
