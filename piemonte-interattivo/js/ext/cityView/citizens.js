// City View "Citizens" rows: the SLL's people as rows of small figures (citizens.json: ISTAT POSAS, censimento,
// MEF IRPEF).
//
//   citizensHtml(m, data) → HTML      the rows (placeholders for the figure canvases)
//   mountCitizens(host, m, data)       paints the figures and wires the hover / focus read-out
//
// Each row: N figures (ages 10, commute 10 from the file; the others 10, rounded here with the same
// largest-remainder method), a caption ("ogni figura ≈ 409 mila residenti"), a read-out line that a hovered or
// focused figure fills ("1 su 4 occupati a Roma lavora in un altro comune (Italia: 5 su 10)"), and a thin Italian bar
// for comparison. A row with no source at all (years[row] null: workforce and nativity in the 2011 census) is left
// out and named once in a note; a row missing for this city only says so, never drawn as zeros.
import { esc, int, num, pct, euros } from "../../format.js";
import { compact } from "./fmt.js";
import { CATEGORY_COLOR, figureCanvas, loadPainter } from "./figures.js";
import { AREA } from "../../area.js";

// noun = [singular, plural] of the people the row counts; of = "of the …" with its article.
const ROWS = [
  { id: "workforce", title: "Lavoro", sub: "occupati per settore", noun: ["occupato", "occupati"], of: "degli occupati", n: null },
  { id: "age", title: "Età", sub: "residenti per età", noun: ["residente", "residenti"], of: "dei residenti", n: null },
  { id: "commute", title: "Spostamenti", sub: "dove lavorano gli occupati", noun: ["occupato", "occupati"], of: "degli occupati", n: null },
  { id: "education", title: "Istruzione", sub: "titolo di studio", noun: ["residente", "residenti"], of: "dei residenti", n: 10 },
  { id: "nativity", title: "Origine", sub: "luogo di nascita", noun: ["residente", "residenti"], of: "dei residenti", n: 10 },
  { id: "activity", title: "Condizione", sub: "residenti di 15 anni e più", noun: ["residente", "residenti di 15 anni e più"], of: "dei residenti di 15 anni e più", n: 10 },
  { id: "housing", title: "Casa", sub: "famiglie per titolo di godimento", noun: ["famiglia", "famiglie"], of: "delle famiglie", n: 10 },
  { id: "income", title: "Reddito", sub: "contribuenti IRPEF per classe", noun: ["contribuente", "contribuenti"], of: "dei contribuenti", n: 10 },
];

// [singular verb phrase, plural verb phrase] per category, for "1 su 7 occupati a X lavora …" / "3 su 10 … lavorano …".
const PHRASE = {
  workforce: {
    farmer: ["lavora in agricoltura, silvicoltura o pesca", "lavorano in agricoltura, silvicoltura o pesca"],
    builder: ["lavora nell'industria o nelle costruzioni", "lavorano nell'industria o nelle costruzioni"],
    clerk: ["lavora nel commercio, negli alberghi o nei ristoranti", "lavorano nel commercio, negli alberghi o nei ristoranti"],
    maker: ["lavora nei trasporti, nei magazzini o nelle comunicazioni", "lavorano nei trasporti, nei magazzini o nelle comunicazioni"],
    executive: ["lavora in finanza, immobiliare o servizi alle imprese", "lavorano in finanza, immobiliare o servizi alle imprese"],
    scholar: ["lavora nella pubblica amministrazione, nell'istruzione, nella sanità o in altri servizi", "lavorano nella pubblica amministrazione, nell'istruzione, nella sanità o in altri servizi"],
  },
  age: {
    child: ["ha meno di 18 anni", "hanno meno di 18 anni"],
    young: ["ha tra 18 e 34 anni", "hanno tra 18 e 34 anni"],
    midlife: ["ha tra 35 e 64 anni", "hanno tra 35 e 64 anni"],
    elder: ["ha 65 anni o più", "hanno 65 anni o più"],
  },
  commute: {
    home_comune: ["lavora nel proprio comune", "lavorano nel proprio comune"],
    other_comune: ["lavora in un altro comune", "lavorano in un altro comune"],
  },
  education: {
    less_than_hs: ["non ha titoli o ha la licenza elementare", "non hanno titoli o hanno la licenza elementare"],
    middle_school: ["ha la licenza media", "hanno la licenza media"],
    high_school: ["ha il diploma", "hanno il diploma"],
    graduate: ["ha una laurea o un altro titolo terziario", "hanno una laurea o un altro titolo terziario"],
  },
  nativity: {
    born_in_italy: ["è nato in Italia", "sono nati in Italia"],
    born_eu: ["è nato in un altro paese dell'UE", "sono nati in un altro paese dell'UE"],
    born_non_eu: ["è nato fuori dall'UE", "sono nati fuori dall'UE"],
  },
  activity: {
    employed: ["è occupato", "sono occupati"],
    unemployed: ["cerca lavoro", "cercano lavoro"],
    inactive: ["non lavora e non cerca lavoro", "non lavorano e non cercano lavoro"],
  },
  housing: {
    own: ["vive in una casa di proprietà", "vivono in una casa di proprietà"],
    rent: ["vive in affitto", "vivono in affitto"],
    other: ["vive in una casa ad altro titolo (usufrutto, uso gratuito)", "vivono in una casa ad altro titolo (usufrutto, uso gratuito)"],
  },
  income: {
    under_15k: ["dichiara fino a 15.000 €", "dichiarano fino a 15.000 €"],
    from_15k: ["dichiara tra 15.000 e 26.000 €", "dichiarano tra 15.000 e 26.000 €"],
    from_26k: ["dichiara tra 26.000 e 55.000 €", "dichiarano tra 26.000 e 55.000 €"],
    over_55k: ["dichiara oltre 55.000 €", "dichiarano oltre 55.000 €"],
  },
};

// Short legend labels (the file's labels, groups[row][].label, are long; they stay in the tooltips).
const SHORT = {
  workforce: { farmer: "Agricoltura", builder: "Industria", clerk: "Commercio", maker: "Trasporti", executive: "Finanza e servizi",
    scholar: "PA e servizi" },
  age: { child: "0-17", young: "18-34", midlife: "35-64", elder: "65+" },
  commute: { home_comune: "Stesso comune", other_comune: "Altro comune" },
  education: { less_than_hs: "Elementare o nessuno", middle_school: "Media", high_school: "Diploma", graduate: "Laurea" },
  nativity: { born_in_italy: "Italia", born_eu: "UE", born_non_eu: "Fuori UE" },
  activity: { employed: "Occupati", unemployed: "In cerca", inactive: "Inattivi" },
  housing: { own: "Proprietà", rent: "Affitto", other: "Altro titolo" },
  income: { under_15k: "≤ 15 mila €", from_15k: "15-26 mila €", from_26k: "26-55 mila €", over_55k: "> 55 mila €" },
};

/** Largest-remainder rounding of counts into n figures (the pipeline's method, for rows without figures). */
export function largestRemainder(counts, keys, n) {
  const tot = keys.reduce((a, k) => a + (counts[k] || 0), 0);
  if (!(tot > 0)) return null;
  const raw = keys.map((k) => ((counts[k] || 0) / tot) * n);
  const out = raw.map(Math.floor);
  let left = n - out.reduce((a, v) => a + v, 0);
  const order = raw.map((v, j) => [v - Math.floor(v), j]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  for (let k = 0; k < left; k++) out[order[k][1]]++;
  return Object.fromEntries(keys.map((k, j) => [k, out[j]]));
}

/** "1 su 7", "3 su 10", "meno di 1 su 1.000". */
export function oneIn(share) {
  if (share == null || !Number.isFinite(share)) return null;
  if (share <= 0) return { text: "0 su 10", plural: true };
  if (share < 0.001) return { text: "meno di 1 su 1.000", plural: false };
  if (share >= 0.3) {
    const k = Math.round(share * 10);
    return k >= 10 ? { text: "più di 9 su 10", plural: true } : { text: `${k} su 10`, plural: k !== 1 };
  }
  const n = Math.round(1 / share);
  return { text: `1 su ${int(n)}`, plural: false };
}

function sentence(rowId, key, share, natShare, cityName, noun) {
  const a = oneIn(share);
  if (!a) return "";
  const ph = PHRASE[rowId]?.[key] || ["è in questo gruppo", "sono in questo gruppo"];
  const us = oneIn(natShare);
  const lead = a.text.charAt(0).toUpperCase() + a.text.slice(1);
  return `${lead} ${noun[1]} a ${cityName} ${a.plural ? ph[1] : ph[0]}${us ? ` (${AREA.name}: ${us.text})` : ""}`;
}

function rowModel(rowDef, row, nat, groups, figuresN) {
  const keys = (groups[rowDef.id] || []).map((g) => g.key);
  const n = figuresN[rowDef.id] ?? rowDef.n ?? 10;
  const figs = row.figures || largestRemainder(row.counts || {}, keys, n);
  const natFigs = nat?.figures || (nat ? largestRemainder(nat.counts || {}, keys, n) : null);
  return { keys, n, figs, natFigs };
}

// Specialists by row/key from the file (ratios from unrounded shares).
function specMap(city) {
  const m = new Map();
  for (const s of city?.specialists || []) m.set(`${s.row}|${s.key}`, s);
  return m;
}

/** The Citizens rows. data = citizens.json (or null / undefined while loading). */
export function citizensHtml(m, data) {
  const c = m.city;
  if (data === undefined) return `<p class="muted cv-note">Caricamento dei cittadini…</p>`;
  if (!data || !data.cities) return `<p class="muted cv-note">I dati sui cittadini non sono disponibili.</p>`;
  const row0 = data.cities[c.id];
  if (!row0) {
    return `<p class="muted cv-note">ISTAT non pubblica queste tabelle per ${esc(c.name)}, quindi qui non ci sono figure di cittadini.</p>`;
  }
  const nat = data.national || {};
  const groups = data.groups || {};
  const years = data.years || {};
  const specs = specMap(row0);
  const label = Object.fromEntries(Object.entries(groups).map(([r, gs]) => [r, Object.fromEntries(gs.map((g) => [g.key, g.label]))]));
  // Rows with no source at all (years null and no data anywhere): left out, named once in the note below.
  const noSource = (rd) => years[rd.id] === null && !row0[rd.id] && !nat[rd.id];
  const shown = ROWS.filter((rd) => !noSource(rd));
  const yr = (id) => (years[id] ? ` (${years[id]})` : "");

  // Headline: median age, graduates, median income, and the "great person" call-out (the strongest specialist).
  const med = row0.age?.median, usMed = nat.age?.median;
  const ba = row0.education?.bachelors_plus, usBa = nat.education?.bachelors_plus;
  const inc = row0.income?.median, usInc = nat.income?.median;
  const fb = row0.nativity?.foreign_born ?? null, usFb = nat.nativity?.foreign_born ?? null;
  const chip = (v, us, fmt, lbl, tip) => (v == null ? "" : `<div class="cv-cz-chip" title="${esc(tip)}"><b>${fmt(v)}</b><span>${esc(lbl)}</span>${us != null ? `<small>${AREA.name} ${fmt(us)}</small>` : ""}</div>`);
  const top = (row0.specialists || []).find((s) => s.ratio >= (data.rule?.specialist_high ?? 1.5));
  const topRow = ROWS.find((r) => r.id === top?.row);
  const great = top && topRow ? `<div class="cv-great" style="--fc:${esc(CATEGORY_COLOR[top.row]?.[top.key] || "#c9a45c")}">
      <span class="cv-great-fig" data-great="${esc(top.row)}|${esc(top.key)}" aria-hidden="true"></span>
      <div><small>Cittadini caratteristici</small><b>${esc(label[top.row]?.[top.key] || top.key)}</b>
      <span>${pct(top.share, 1)} ${esc(topRow.of)} qui, ${pct(top.national, 1)} ${AREA.in}: ${num(top.ratio, 1)} volte la quota ${AREA.adj}.</span></div></div>` : "";

  const rows = shown.map((rd) => {
    const row = row0[rd.id];
    const head = `<div class="cv-cz-h" title="${esc(data.rows?.[rd.id] || "")}"><b>${esc(rd.title)}</b><span>${esc(rd.sub)}${yr(rd.id)}</span></div>`;
    if (!row) {
      return `<div class="cv-cz-row missing" data-row="${rd.id}">${head}
        <p class="muted cv-note">Il dato manca per almeno un comune di ${esc(c.name)}, quindi questa riga è omessa.</p></div>`;
    }
    const { keys, n, figs, natFigs } = rowModel(rd, row, nat[rd.id], groups, data.figures || {});
    if (!figs) return `<div class="cv-cz-row missing" data-row="${rd.id}">${head}<p class="muted cv-note">Nessun conteggio per questa riga.</p></div>`;
    const per = row.total / n;
    const cells = [];
    for (const k of keys) {
      for (let j = 0; j < (figs[k] || 0); j++) {
        const sp = specs.get(`${rd.id}|${k}`);
        const mark = sp ? (sp.ratio >= 1 ? "up" : "down") : "";
        // One tab stop per category (its first figure), not one per figure.
        cells.push(`<span class="cv-fig${mark ? ` ${mark}` : ""}" tabindex="${j ? -1 : 0}" role="img" data-k="${esc(k)}" aria-label="${esc(label[rd.id]?.[k] || k)}"></span>`);
      }
    }
    // Legend: every category, with its share, the Italian share and a chevron for specialists. Categories that
    // round to no figure are still listed (greyed), so nothing silently disappears.
    const legend = keys.map((k) => {
      const sh = row.shares?.[k], us = nat[rd.id]?.shares?.[k];
      const sp = specs.get(`${rd.id}|${k}`);
      const chev = sp ? `<em class="${sp.ratio >= 1 ? "up" : "down"}" title="${num(sp.ratio, 1)} volte la quota ${AREA.adj}">${sp.ratio >= 1 ? "▲" : "▼"}</em>` : "";
      return `<span class="cv-cz-k${figs[k] ? "" : " zero"}" data-k="${esc(k)}" title="${esc(label[rd.id]?.[k] || k)}: ${pct(sh, 1)}${us != null ? ` (${AREA.name} ${pct(us, 1)})` : ""}${figs[k] ? "" : ". Arrotondata a nessuna figura."}"><i style="background:${esc(CATEGORY_COLOR[rd.id]?.[k] || "#888")}"></i>${esc(SHORT[rd.id]?.[k] || label[rd.id]?.[k] || k)} <small>${pct(sh, 0)}</small>${chev}</span>`;
    }).join("");
    // Italian comparison bar (shares), aligned with the figures' order.
    const usBar = nat[rd.id]?.shares ? `<div class="cv-cz-us" title="Composizione ${AREA.adj}, stesso ordine"><span>${AREA.code}</span><div>${keys.map((k) => {
      const s = nat[rd.id].shares[k] || 0;
      return s > 0 ? `<i style="flex:${s};background:${esc(CATEGORY_COLOR[rd.id]?.[k] || "#888")}" title="${esc(SHORT[rd.id]?.[k] || k)}: ${pct(s, 1)} ${AREA.in}"></i>` : "";
    }).join("")}</div></div>` : "";
    const cap = `Ogni figura ≈ ${compact(per)} ${rd.noun[1]} · ${compact(row.total)} in tutto${rd.n && !row.figures ? " · arrotondato qui" : ""}`;
    const extra = rd.id === "age" && med != null ? ` · età mediana ${num(med, 1)}${usMed != null ? ` (${AREA.name} ${num(usMed, 1)})` : ""}` : "";
    return `<div class="cv-cz-row" data-row="${rd.id}" style="--n:${n}">${head}
      <div class="cv-figs" role="group" aria-label="${esc(rd.title)}: ${keys.filter((k) => figs[k]).map((k) => `${figs[k]} su ${n} ${SHORT[rd.id]?.[k] || k}`).join(", ")}">${cells.join("")}</div>
      ${usBar}
      <div class="cv-cz-out" aria-live="polite" data-default="${esc(cap + extra)}">${esc(cap + extra)}</div>
      <div class="cv-cz-legend">${legend}</div>
    </div>`;
  }).join("");

  const missing = ROWS.filter(noSource).map((rd) => rd.title.toLowerCase());
  return `
    <div class="cv-cz-top">
      ${chip(med, usMed, (v) => num(v, 1), "età mediana", `Età mediana dei residenti (ISTAT POSAS${yr("age")})`)}
      ${chip(ba, usBa, (v) => pct(v, 0), "laureati", `Residenti con laurea o altro titolo terziario (Censimento${yr("education")}; nel 2011 i residenti di 6 anni e più)`)}
      ${chip(fb, usFb, (v) => pct(v, 0), "nati all'estero", "Residenti nati all'estero (ISTAT, censimento)")}
      ${chip(inc, usInc, euros, "reddito mediano", `Reddito complessivo mediano per contribuente (MEF IRPEF${yr("income")})`)}
    </div>
    ${great}
    <div class="cv-cz">${rows}</div>
    <p class="cv-note">${esc(data.vintage || "ISTAT POSAS; Censimento 2011; MEF IRPEF")}. Le figure sono arrotondate (resti più grandi) così ogni riga torna; passa sopra o tocca una figura per la sua quota. ▲▼ = almeno 1,5 volte o al massimo 0,67 volte la quota ${AREA.adj}. Spostamenti e condizione contano gli occupati e i residenti di 15 anni e più, non tutti i residenti.${
      missing.length ? ` ${missing.join(" e ").replace(/^./, (x) => x.toUpperCase())}: non disponibili nel censimento 2011.` : ""}</p>`;
}

/** Paint the figure canvases and wire the read-outs. */
export function mountCitizens(host, m, data) {
  if (!host || !data?.cities?.[m.city.id]) return;
  const row0 = data.cities[m.city.id];
  const nat = data.national || {};
  const dpr = Math.min(3, Math.max(1, Math.round((devicePixelRatio || 1) * 2) / 2));
  const paintAll = () => {
    host.querySelectorAll(".cv-cz-row[data-row]").forEach((rowEl) => {
      const rid = rowEl.dataset.row;
      rowEl.querySelectorAll(".cv-fig").forEach((el) => {
        const src = figureCanvas(rid, el.dataset.k, 36, dpr);
        const cv = document.createElement("canvas");
        cv.width = src.width;
        cv.height = src.height;
        cv.getContext("2d").drawImage(src, 0, 0);
        el.replaceChildren(cv);
      });
    });
    const g = host.querySelector("[data-great]");
    if (g) {
      const [rid, k] = g.dataset.great.split("|");
      const src = figureCanvas(rid, k, 36, dpr);
      const cv = document.createElement("canvas");
      cv.width = src.width;
      cv.height = src.height;
      cv.getContext("2d").drawImage(src, 0, 0);
      g.replaceChildren(cv);
    }
  };
  paintAll();
  // Once the citizen painter (render/art/people.js) loads, repaint the figures.
  loadPainter().then(() => { if (host.isConnected) paintAll(); });

  host.querySelectorAll(".cv-cz-row[data-row]").forEach((rowEl) => {
    const rid = rowEl.dataset.row;
    const rd = ROWS.find((r) => r.id === rid);
    const row = row0[rid];
    const out = rowEl.querySelector(".cv-cz-out");
    if (!row || !out) return;
    const show = (k) => {
      rowEl.querySelectorAll("[data-k]").forEach((el) => el.classList.toggle("lit", el.dataset.k === k));
      rowEl.classList.toggle("focus", !!k);
      if (!k) {
        out.textContent = out.dataset.default;
        out.classList.remove("on");
        return;
      }
      const sh = row.shares?.[k], us = nat[rid]?.shares?.[k];
      out.innerHTML = `${esc(sentence(rid, k, sh, us, m.city.name, rd.noun))}<small>${pct(sh, 1)} qui${us != null ? ` · ${pct(us, 1)} ${AREA.in}` : ""}${row.counts?.[k] != null ? ` · ≈${compact(row.counts[k])} ${esc(rd.noun[1])}` : ""}</small>`;
      out.classList.add("on");
    };
    let pinned = null;
    rowEl.addEventListener("pointerover", (e) => {
      const el = e.target.closest("[data-k]");
      if (el && rowEl.contains(el)) show(el.dataset.k);
    });
    rowEl.addEventListener("pointerleave", () => show(pinned));
    rowEl.addEventListener("focusin", (e) => {
      const el = e.target.closest("[data-k]");
      if (el) show(el.dataset.k);
    });
    rowEl.addEventListener("focusout", () => show(pinned));
    // A tap pins the category (phones have no hover); another tap on it lets go.
    rowEl.addEventListener("click", (e) => {
      const el = e.target.closest("[data-k]");
      if (!el) return;
      pinned = pinned === el.dataset.k ? null : el.dataset.k;
      show(pinned);
    });
  });
}
