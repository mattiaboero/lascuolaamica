// The Almanac: what every number means and exactly where it comes from.
import { resolveTables } from "../terrain.js";
import { esc, num, kmOf, km2Of, dataNote } from "../format.js";
import { parseHex, luminance } from "../color.js";
import { icon, glyph } from "./icon.js";
import { u } from "../area.js";

const COVER_ICON = { forest_deciduous: "l-forest", forest_evergreen: "l-forest", forest_mixed: "l-forest", cropland: "l-farmland", pasture: "l-farmland", urban: "l-developed" };
// Glyph colour that reads on a resource medallion (dark on light faces such as solar yellow or salt white).
const inkOn = (hex) => {
  try { return /^#[0-9a-f]{6}$/i.test(hex || "") && luminance(parseHex(hex)) > 0.4 ? "#1c1710" : "#f8f0d8"; } catch { return "#f8f0d8"; }
};
const CATEGORY = { energy: "Energia", mineral: "Minerali", agri: "Agricoltura" };
// Page ids stay English (pedia.open("Yields"), data-pedia="Sources" elsewhere); these are the shown titles.
const TITLE = { "About this map": "Informazioni", Yields: "Rese", States: "Regioni", Terrain: "Terreno", Lenses: "Lenti", Resources: "Risorse", Sources: "Fonti" };
// A domain end: small values keep their decimals (0,014), large ones are grouped (1.500).
const domNum = (v) => (Math.abs(v) < 1 ? num(v, 3).replace(/0+$/, "").replace(/,$/, "") : Math.abs(v) < 10 ? num(v, 1) : num(v));

export function initPedia(data) {
  const modal = document.getElementById("pedia");
  const card = modal.querySelector(".modal-card");
  const nav = document.getElementById("pedia-nav");
  const body = document.getElementById("pedia-body");
  const srcName = (id) => data.sources?.find((s) => s.id === id)?.title || id || "";
  let restoreFocus = null;

  const h2 = (ic, fb, text) => `<h2>${icon(ic, fb, { size: 24 })}<span>${esc(text)}</span></h2>`;
  const R = data.world.grid.radius;
  const hexKm = kmOf(R * 2, data.world);
  const hexKm2 = data.w?.hexKm2 ?? km2Of((3 * Math.sqrt(3) / 2) * R * R, data.world);

  const pages = {
    "About this map": () => `
      ${h2("pedia", "📖", "Informazioni")}
      <p>Questa è l'Italia reale, disegnata come un gioco di strategia. Niente è inventato: ogni casella, città e numero
      viene da dati pubblici, elencati in <i>Fonti</i>.</p>
      <h4>Come è costruita</h4>
      <p>Il territorio è proiettato (Albers equivalente, paralleli standard 38° e 46° N) e diviso in ${data.world.grid.cols}×${data.world.grid.rows}
      esagoni, ciascuno di ${num(hexKm)} km da vertice a vertice (circa ${num(hexKm2)} km²). Ogni esagono appartiene alla regione e
      al comune sotto il suo centro. Il terreno viene dai punti di quota dentro ogni esagono.</p>
      <p>${u("<b>Le città</b> sono i sistemi locali del lavoro ISTAT (SLL 2021): aree di pendolarismo casa-lavoro, collocate nel loro comune principale. I loro numeri coprono l'intero sistema locale, non il solo comune.")} Popolazione al 1° gennaio 2026
      (ISTAT POSAS); lavoro, istruzione e casa dal censimento 2011; PIL ${esc(data.nation?.nation?.gdp_year ?? "")} (Eurostat).</p>
      <h4>Comandi</h4>
      <p>Trascina o usa le frecce / WASD per spostarti · rotella, +/– o doppio clic per lo zoom · clic su una città o una regione
      per aprirla · / o ⌘K per cercare · L per scorrere le lenti · R per mostrare o nascondere le risorse · ? per tutti i
      comandi · Esc per chiudere.</p>
      <p>La barra degli indirizzi contiene sempre un link a ciò che stai guardando (lente, selezione e vista); usa
      <i>Condividi</i> per copiarlo o per scaricare un'immagine.</p>
      <p class="muted">Adattamento al Piemonte di Mattia Boero per La Scuola Amica, da usaciv di Andrej Karpathy.</p>`,
    Yields: () => `
      ${h2("y-production", "⚙️", "Rese")}
      <p>Le rese di Civilization tradotte in misure reali. Le rese basate sul lavoro contano gli <i>addetti</i> delle imprese di
      un settore, dove lavorano (non dove abitano). <b>L'Oro è il PIL</b>: la produzione di un anno, contata dove si lavora.</p>
      <table>${data.nation.yields.map((y) => `<tr><td class="ic" style="color:${esc(y.color)}">${glyph(y, 26)}</td><td><b style="color:${esc(y.color)}">${esc(y.label)}${y.key === "gold" ? " (PIL)" : ""}</b><br>${esc(y.description)}</td></tr>`).join("")}</table>
      <h4>Servizi e casa</h4>
      <p>${esc(data.nation.notes?.unemployment || "Disoccupazione = disoccupati ÷ forze di lavoro (censimento 2011).")}
      ${data.nation.notes?.unemployment_lfs ? `${esc(data.nation.notes.unemployment_lfs)}` : ""}
      ${esc(data.nation.notes?.median_income || "")} Affitti e valori delle case non hanno una fonte per comune e non sono mostrati.</p>`,
    States: () => `
      ${h2("terrain", "🗺️", "Regioni")}
      <p>Clic su un esagono senza città per aprire la sua regione. I numeri di una regione sono i totali e le mediane regionali
      dalle stesse fonti delle città (${esc(data.nation.vintage)}${data.nation.gdp_vintage ? `; PIL da ${esc(data.nation.gdp_vintage)}` : ""}),
      non la somma delle sue città, quindi contano anche le aree rurali.</p>
      <p><b>Le posizioni</b> ("n. 3 su 20") confrontano le 20 regioni; 1 è la più grande.</p>
      ${u("<p>I sistemi locali che attraversano i confini regionali compaiono in ogni regione che toccano, con i numeri dell'intero sistema locale.</p>")}
      ${data.states ? "" : `<p class="muted">Questa build non ha states.json: i pannelli delle regioni mostrano solo nomi e città.</p>`}`,
    Terrain: () => {
      const t = data.w?.tables || resolveTables(data.world.tables);
      const hasCover = Array.isArray(data.world.cover);
      const notes = data.world.tables?.notes || {};
      const row = (x) => `<tr><td class="nm">${x.color ? `<span class="swatch" style="background:${esc(x.color)}"></span>` : ""}${
        COVER_ICON[x.key] ? icon(COVER_ICON[x.key], "", { size: 15 }) + " " : ""}<b>${esc(x.name)}</b></td><td>${esc(x.rule || "")}</td></tr>`;
      return `
      ${h2("terrain", "🗺️", "Terreno")}
      <p>Ogni esagono fa la media dei punti di quota (${esc(srcName("etopo"))}) al suo interno. Il rilievo viene dalla quota
      media e dalla rugosità (deviazione standard) di quei punti; l'ombreggiatura dalle differenze di quota con gli esagoni
      vicini, illuminati da nord-ovest.</p>
      <h4>${icon("l-forest", "🌲", { size: 16 })} Copertura del suolo</h4>
      ${hasCover
        ? `<p>Il colore di base di ogni esagono è il gruppo di copertura prevalente: il più esteso tra i punti di terra al suo
           interno. Piccoli simboli mostrano il miscuglio: gli alberi crescono con la quota di bosco, e campi, canneti, arbusti e
           ciuffi d'erba segnano coltivi, zone umide, macchia e prati.</p>
           <table>${t.cover.filter((x) => x.id > 0).map(row).join("")}</table>`
        : `<p class="muted">Questa build non ha ancora la copertura del suolo; la terra è colorata per quota.</p>`}
      <h4>Rilievo</h4>
      <table>${t.relief.map(row).join("")}</table>
      <h4>${icon("r-hydro", "💧", { size: 16 })} Acque</h4>
      <table>${t.water.filter((x) => x.id > 0).map(row).join("")}</table>
      ${notes.rivers ? `<p class="muted">${esc(notes.rivers)}</p>` : ""}
      <h4>Oltre confine</h4>
      <p class="muted">Le terre straniere (Francia, Svizzera, Austria, Slovenia, Croazia, Corsica, Malta, Tunisia…) e i microstati
      San Marino e Città del Vaticano sono velati da una leggera nebbia: servono da contesto e non sono mappati in dettaglio.</p>`;
    },
    Lenses: () => `
      ${h2("layers", "▤", "Lenti")}
      <p>Le lenti ricolorano la mappa secondo una misura, costruita dai dati dei comuni (${esc(data.lenses.vintage)}). Ogni
      esagono è campionato in più punti: un comune che ne copre alcuni copre quella parte dell'esagono. I comuni piccoli che
      nessun campione colpisce sono aggiunti all'esagono che contiene il loro centro. Le misure per residente sono medie dei
      comuni di un esagono, ponderate per la popolazione.</p>
      <p>La legenda mostra quanti esagoni cadono a ogni valore. Passa sopra o trascina per mostrare sulla mappa solo
      quell'intervallo.</p>
      ${(data.lenses.groups || [{ id: null, name: "" }]).map((g) => {
        const ls = data.lenses.lenses.filter((l) => !g.id || l.group === g.id);
        if (!ls.length) return "";
        return `${g.name ? `<h3 class="grp">${icon(`g-${g.id}`, "", { size: 16 })} ${esc(g.name)}</h3>` : ""}${ls.map((l) => `
          <div class="lens-entry"><div class="le-ic">${glyph(l, 26)}</div><div>
          <h4>${esc(l.name)}</h4><p>${esc(dataNote(l.description))}${l.note ? `<br><i>${esc(dataNote(l.note))}</i>` : ""}<br>
          <i class="le-ramp" style="background:linear-gradient(90deg, ${(l.ramp || []).map(esc).join(",")})"></i>
          <span class="muted">Scala: ${l.scale === "log" ? "logaritmica" : "lineare"}${l.format === "category" || !l.domain ? "" : `, ${domNum(l.domain[0])}–${domNum(l.domain[1])}`} ${esc(l.unit || "")}${
            l.higher_is === "good" ? " · più alto è meglio" : l.higher_is === "bad" ? " · più alto è peggio" : ""}${l.source ? " · " + esc(srcName(l.source)) : ""}</span></p></div></div>`).join("")}`;
      }).join("")}`,
    Resources: () => {
      const r = data.resources;
      if (!r?.types?.length) return `${h2("resources", "⛏️", "Risorse")}<p class="muted">Questa build non ha il livello delle risorse.</p>`;
      const count = new Map();
      for (const it of r.items || []) count.set(it.type, (count.get(it.type) || 0) + 1);
      const cats = [...new Set(r.types.map((t) => t.category || "other"))];
      return `
      ${h2("resources", "⛏️", "Risorse")}
      <p>Le risorse segnano le maggiori centrali elettriche, i giacimenti di idrocarburi, le cave di marmo, le saline e le
      miniere storiche del paese, sugli esagoni dove si trovano. Sono mostrati solo i siti significativi: la soglia di ogni
      tipo è nella sua descrizione. Da lontano un esagono mostra la sua risorsa principale; avvicinati per vederne altre.
      Premi <b>R</b> per mostrarle o nasconderle.</p>
      ${cats.map((c) => `<h4>${esc(CATEGORY[c] || c)}</h4><table class="res-table">
        <tr><th></th><th>Tipo</th><th>Cosa conta</th><th>Siti</th></tr>
        ${r.types.filter((t) => (t.category || "other") === c).map((t) => `<tr>
          <td class="ic"><span class="res-ic" style="background:${esc(t.color || "#24384f")};color:${inkOn(t.color)}">${glyph(t, 20)}</span></td>
          <td class="nm"><b>${esc(t.name)}</b>${t.unit ? `<br><span class="muted">valore in ${esc(t.unit)}</span>` : ""}</td>
          <td>${esc(dataNote(t.description))}<br><span class="muted">Fonte: ${esc(srcName(t.source))}</span></td>
          <td class="num">${count.get(t.id) || 0}</td></tr>`).join("")}</table>`).join("")}`;
    },
    Sources: () => `
      ${h2("pedia", "📖", "Fonti")}
      <p>Dati: ISTAT, MEF, Eurostat, INGV, Dipartimento della Protezione Civile e ISPRA (CC BY 4.0); © contributori di
      OpenStreetMap (ODbL); UNESCO Data Hub e Wikipedia (CC BY-SA 4.0); PyPSA powerplantmatching, MASE–UNMIG, MiC, MUR-USTAT,
      Natural Earth, ETOPO e ESA WorldCover. La licenza di ogni fonte è indicata qui sotto.</p>
      ${data.sources.map((s) => `
        <h4>${esc(s.title)}</h4>
        <p>${esc(dataNote(s.description))}<br>
        <span class="muted">${esc(s.publisher)} · ${esc(s.license)}${s.vintage ? " · " + esc(s.vintage) : ""} ·
        <a href="${esc(s.homepage)}" target="_blank" rel="noopener noreferrer">sito</a></span></p>
        <table>${(s.files || []).map((f) => `<tr><td><code>${esc(f.url)}</code></td><td class="muted" style="white-space:nowrap">${esc((f.retrieved || "").slice(0, 10))}<br>${num((f.bytes || 0) / 1e6, 1)} MB</td></tr>`).join("")}</table>`).join("")}`,
  };

  const show = (name) => {
    if (!pages[name]) name = "About this map";
    body.innerHTML = pages[name]();
    body.scrollTop = 0;
    nav.querySelectorAll("button").forEach((b) => {
      const on = b.dataset.page === name;
      b.classList.toggle("active", on);
      b.setAttribute("aria-current", on ? "page" : "false");
    });
  };
  nav.innerHTML = `<div class="hd">Almanacco</div>` + Object.keys(pages).map((p) => `<button data-page="${esc(p)}">${esc(TITLE[p] || p)}</button>`).join("");
  nav.onclick = (e) => {
    const b = e.target.closest("button[data-page]");
    if (b) show(b.dataset.page);
  };
  const close = () => {
    if (modal.hidden) return;
    modal.hidden = true;
    if (restoreFocus && document.contains(restoreFocus)) restoreFocus.focus();
    restoreFocus = null;
  };
  modal.onclick = (e) => {
    if (e.target === modal || e.target.closest("[data-close]")) close();
  };
  // Keep Tab inside the dialog.
  modal.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    const f = [...card.querySelectorAll("button, a[href], [tabindex]:not([tabindex='-1'])")].filter((x) => x.offsetParent);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  return {
    open(page = "About this map") {
      if (modal.hidden) restoreFocus = document.activeElement;
      show(page);
      modal.hidden = false;
      (nav.querySelector("button.active") || card.querySelector("[data-close]"))?.focus();
    },
    close,
    get isOpen() {
      return !modal.hidden;
    },
  };
}
