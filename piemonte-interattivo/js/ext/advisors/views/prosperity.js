// Prosperity & Housing advisor: income vs low incomes (MEF IRPEF), empty and owned homes and unemployment (census
// 2011). Italy has no home value, rent or poverty line by comune: those usaciv sections are gone.
import { esc, fin, colorScale, RAMPS, METRO_MIN, BIG_METRO, byMacro } from "../core/util.js";
import { money, euros, pct, int, count3, fmtShort } from "../core/fmt.js";
import { barList, histogram, rampLegend } from "../core/charts.js";
import { createTable } from "../core/table.js";
import { createScatter } from "../core/scatter.js";
import { section, tiles, segmented, lensButton, sourcesHtml, topBy, frameBtn } from "../core/view.js";
import { rowsHighlight } from "../core/data.js";
import { AREA, u } from "../../../area.js";

export function mount(ctx) {
  const { app, data, el, link } = ctx;
  const n = data.nat;
  const notes = app.data.nation?.notes || {};
  const { states, metros, counties } = data.levels;
  // Italy's share of low incomes: comuni weighted by residents (MEF gives no national figure here).
  const itPov = (() => {
    let a = 0, w = 0;
    for (const r of counties?.rows || []) if (fin(r.v.poverty) && fin(r.v.population)) { a += r.v.poverty * r.v.population; w += r.v.population; }
    return w ? a / w : null;
  })();

  el.insertAdjacentHTML("beforeend", tiles([
    { label: "Reddito mediano", value: euros(n.median_income), sub: "per dichiarante, MEF 2024" },
    { label: "Redditi bassi", value: pct(itPov), sub: "dichiaranti sotto 10.000 €" },
    { label: "Disoccupazione", value: pct(n.unemployment), sub: `censimento 2011 · Eurostat LFS ${pct(n.unemployment_lfs)}` },
  ]));
  const inc = byMacro(app.data.states, (s) => s.median_income * s.population, (s) => s.population);
  const une = byMacro(app.data.states, (s) => s.unemployment_lfs * s.population, (s) => s.population);
  if (inc.every((m) => fin(m.v)) && une.every((m) => fin(m.v))) {
    el.insertAdjacentHTML("beforeend", `<p class="adv-note">Nord, Centro e Mezzogiorno (medie delle regioni ponderate per i residenti): reddito mediano ${inc.map((m) => `${esc(m.name)} <b>${money(m.v)}</b>`).join(" · ")}; disoccupazione Eurostat ${une.map((m) => `${esc(m.name)} <b>${pct(m.v)}</b>`).join(" · ")}.</p>`);
  }

  // --- income vs low incomes ------------------------------------------------------------------------------------
  const aBody = section(el, { title: "Reddito e redditi bassi", note: `Il reddito IRPEF per dichiarante contro la quota di dichiaranti sotto 10.000 € l'anno; il colore è la disoccupazione del censimento 2011. Per i comuni il reddito è la media, per ${u("i sistemi locali")} la mediana. Trascina un rettangolo per selezionare dei luoghi; passa sulla mappa per ritrovarne uno qui.` });
  const aCtl = document.createElement("div");
  aCtl.className = "adv-row";
  aBody.appendChild(aCtl);
  let level = counties ? "counties" : "metros";
  segmented(aCtl, { label: "Luoghi", value: level, options: [...(counties ? [{ value: "counties", label: "Comuni" }] : []), { value: "metros", label: `${u("Sistemi locali")}` }], onChange: (v) => { level = v; drawIncome(); } });
  for (const [id, label] of [["income", "Lente Reddito"], ["poverty", "Lente Redditi bassi"]]) {
    const b = lensButton(app, id, label);
    if (b) aCtl.appendChild(b);
  }
  const uDomain = [0.03, 0.25];
  const uColor = colorScale({ type: "seq", domain: uDomain, ramp: RAMPS.heat });
  const lv = () => data.levels[level];
  const incOf = (r) => (level === "counties" ? r.v.income : r.v.median_income);
  const scatter = createScatter(aBody, {
    height: 310, points: [],
    x: { label: "Reddito per dichiarante", fmt: money, log: true },
    y: { label: "Dichiaranti sotto 10.000 €", fmt: (v) => fmtShort("pct", v) },
    size: { label: "Popolazione", fmt: count3, max: 14, min: 1.4 },
    color: (c) => uColor(c), colorLabel: "Disoccupazione 2011", colorFmt: pct,
    onHover: (p) => { link.hover(p ? rowsHighlight(lv(), [p.row]) : null); incTable.setHot(p ? p.key : null, false); },
    onClick: (p) => lv().focus(p.row),
    onBrush: (set) => {
      const sel = set ? lv().rows.filter((r) => set.has(r.key)) : [];
      link.base(sel.length ? rowsHighlight(lv(), sel, { dim: true }) : null, { frame: sel.length > 1 });
      incTable.setSelected(set);
      selInfo.innerHTML = sel.length ? `<b>${int(sel.length)}</b> ${level === "counties" ? "comuni selezionati" : `${u("sistemi locali selezionati")}`} · ${count3(sel.reduce((a, r) => a + (r.v.population || 0), 0))} abitanti ${frameBtn()}<button type="button" class="adv-mini" data-clear>Azzera</button>` : "";
    },
  });
  aBody.insertAdjacentHTML("beforeend", rampLegend({ ramp: RAMPS.heat, domain: uDomain, fmt: (v) => fmtShort("pct", v), label: "Disoccupazione (censimento 2011)" }));
  const selInfo = document.createElement("div");
  selInfo.className = "adv-brushinfo";
  aBody.appendChild(selInfo);
  const clearSel = () => { scatter.setSelected(null); incTable.setSelected(null); link.base(null); selInfo.innerHTML = ""; };
  selInfo.addEventListener("click", (e) => { if (e.target.closest("[data-clear]")) clearSel(); });
  aBody.insertAdjacentHTML("beforeend", `<h4 class="adv-h4">Tabella dei redditi</h4>`);
  const incTable = createTable(aBody, {
    caption: "Reddito e redditi bassi", rank: true, maxHeight: 260, rows: [], search: "Cerca un luogo",
    columns: [
      { key: "name", label: "Luogo", align: "l", value: (r) => r.name, html: (r) => `${esc(r.name)} <span class="sub">${esc(r.sub)}</span>` },
      { key: "inc", label: "Reddito", value: incOf, text: (r) => money(incOf(r)) },
      { key: "pov", label: "Sotto 10 mila €", short: "&lt;10 mila €", value: (r) => r.v.poverty, text: (r) => pct(r.v.poverty) },
      { key: "une", label: "Disocc.", title: "Disoccupazione, censimento 2011", value: (r) => r.v.unemployment, html: (r) => (fin(r.v.unemployment) ? `<span class="dot" style="background:${uColor(r.v.unemployment)}"></span>${pct(r.v.unemployment)}` : "n.d.") },
    ],
    sort: { key: "inc", dir: "desc" },
    onHover: (r) => { link.hover(r ? rowsHighlight(lv(), [r]) : null); scatter.setHot(r ? r.key : null); },
    onClick: (r) => lv().focus(r),
  });
  function drawIncome() {
    clearSel();
    const rows = lv().rows.filter((r) => fin(incOf(r)) && fin(r.v.poverty));
    scatter.update({
      points: rows.map((r) => ({ key: r.key, x: incOf(r), y: r.v.poverty, s: r.v.population, c: r.v.unemployment, label: r.name, sub: r.sub, row: r })),
      labels: topBy(rows, (r) => r.v.population, { n: 6 }).map((x) => x.r.key),
    });
    incTable.setRows(rows);
  }
  drawIncome();

  // --- low incomes ----------------------------------------------------------------------------------------------
  let povHist = null;
  if (counties) {
    const pBody = section(el, { title: "Redditi bassi", note: "I comuni per quota di dichiaranti IRPEF con reddito complessivo fino a 10.000 € (zero o negativo incluso). Non è la povertà: conta le persone, non le famiglie, e lascia fuori chi non presenta la dichiarazione. Passa su una barra per contornare quei comuni." });
    const pCtl = document.createElement("div");
    pCtl.className = "adv-row";
    pBody.appendChild(pCtl);
    const lb = lensButton(app, "poverty", "Lente Redditi bassi");
    if (lb) pCtl.appendChild(lb);
    const pHost = document.createElement("div");
    pBody.appendChild(pHost);
    povHist = histogram(pHost, {
      values: counties.rows.map((r) => ({ key: r.key, v: r.v.poverty, w: r.v.population })), bins: 30, domain: [0.05, 0.6], height: 120,
      fmt: (v) => fmtShort("pct", v), unitLabel: "comuni", label: "Istogramma della quota di redditi bassi nei comuni",
      colorOf: (_, t) => colorScale({ type: "seq", domain: [0, 1], ramp: RAMPS.heat })(t),
      markers: fin(itPov) ? [{ v: itPov, label: `${AREA.name} ${pct(itPov)}` }] : [],
      onHover: (bin) => link.hover(bin ? rowsHighlight(counties, bin.keys.map((k) => counties.byKey.get(k)), { dim: true }) : null),
    });
    const povTable = createTable(pBody, {
      caption: "Redditi bassi nei comuni", rank: true, maxHeight: 240, rows: counties.rows.filter((r) => fin(r.v.poverty)), search: "Cerca un comune",
      columns: [
        { key: "name", label: "Comune", align: "l", value: (r) => r.name, html: (r) => `${esc(r.full)} <span class="sub">${esc(r.sub)}</span>` },
        { key: "population", label: "Abitanti", value: (r) => r.v.population, text: (r) => count3(r.v.population) },
        { key: "poverty", label: "Sotto 10 mila €", value: (r) => r.v.poverty, text: (r) => pct(r.v.poverty), bar: { max: 0.7, color: "rgba(232,119,74,.4)" } },
        { key: "income", label: "Reddito", value: (r) => r.v.income, text: (r) => money(r.v.income) },
      ],
      sort: { key: "poverty", dir: "desc" },
      onHover: (r) => link.hover(r ? rowsHighlight(counties, [r]) : null),
      onClick: (r) => counties.focus(r),
    });
    ctx.cleanup(() => povTable.destroy());
  }

  // --- homes ----------------------------------------------------------------------------------------------------
  if (metros.field("empty_homes")) {
    const hBody = section(el, { title: "Case vuote", note: `Abitazioni non occupate da residenti (seconde case, case sfitte o abbandonate) per ${u("sistema locale")} con almeno ${count3(METRO_MIN)} abitanti, con la quota di famiglie in casa di proprietà. Censimento 2011, media dei comuni ponderata per i residenti.` });
    const hCtl = document.createElement("div");
    hCtl.className = "adv-row";
    hBody.appendChild(hCtl);
    for (const [id, label] of [["empty_homes", "Lente Case vuote"], ["homeownership", "Lente Case di proprietà"]]) {
      const b = lensButton(app, id, label);
      if (b) hCtl.appendChild(b);
    }
    const homeRows = (list) => list.map((x) => ({ key: x.r.key, label: x.r.name, sub: `proprietà ${pct(x.r.v.homeownership, 0)}`, value: x.v, text: pct(x.v), row: x.r }));
    const hOpts = { onHover: (r) => link.hover(r ? rowsHighlight(metros, [r.row]) : null), onClick: (r) => metros.focus(r.row) };
    const hi = topBy(metros.rows, (r) => r.v.empty_homes, { n: 10, min: METRO_MIN });
    const lo = topBy(metros.rows, (r) => r.v.empty_homes, { n: 5, min: METRO_MIN, asc: true });
    const hmax = Math.max(0.01, ...hi.map((x) => x.v));
    hBody.insertAdjacentHTML("beforeend", `<h4 class="adv-h4">Più case vuote</h4>`);
    barList(hBody, { ...hOpts, rows: homeRows(hi), max: hmax, ariaLabel: "Più case vuote" });
    hBody.insertAdjacentHTML("beforeend", `<h4 class="adv-h4">Meno case vuote</h4>`);
    barList(hBody, { ...hOpts, rows: homeRows(lo), max: hmax, ariaLabel: "Meno case vuote" });
  }

  // --- unemployment ---------------------------------------------------------------------------------------------
  const uBody = section(el, { title: "Disoccupazione", note: `${esc(notes.unemployment || "Disoccupati ÷ forze di lavoro, Censimento 2011.")} Per le regioni c'è anche il tasso Eurostat più recente (${esc(notes.unemployment_lfs || "indagine sulle forze di lavoro")}). ${u("Sistemi locali")} con almeno ${count3(BIG_METRO)} abitanti.` });
  const uHost = document.createElement("div");
  let uLevel = "states";
  segmented(uBody, { label: "Aree", value: uLevel, options: [{ value: "states", label: "Regioni" }, { value: "metros", label: `${u("Sistemi locali grandi")}` }], onChange: (v) => { uLevel = v; drawU(); } });
  uBody.appendChild(uHost);
  function drawU() {
    uHost.innerHTML = "";
    const lvU = uLevel === "states" ? states : metros;
    const min = uLevel === "states" ? 0 : BIG_METRO;
    const high = topBy(lvU.rows, (r) => r.v.unemployment, { n: 8, min });
    const low = topBy(lvU.rows, (r) => r.v.unemployment, { n: 8, min, asc: true });
    const max = Math.max(...high.map((x) => x.v));
    // Census rates are compared with Italy's census rate only; the Eurostat rate is shown beside, never mixed.
    const mk = (list) => list.map((x) => ({ key: x.r.key, label: x.r.name, sub: uLevel === "metros" ? x.r.sub : fin(x.r.v.unemployment_lfs) ? `Eurostat ${pct(x.r.v.unemployment_lfs)}` : "", value: x.v, text: pct(x.v), tone: x.v > n.unemployment * 1.03 ? "bad" : x.v < n.unemployment * 0.97 ? "good" : null, row: x.r }));
    const o = { max, onHover: (r) => link.hover(r ? rowsHighlight(lvU, [r.row]) : null), onClick: (r) => lvU.focus(r.row) };
    uHost.insertAdjacentHTML("beforeend", `<h4 class="adv-h4">Più alta (censimento 2011)</h4>`);
    barList(uHost, { ...o, rows: mk(high) });
    uHost.insertAdjacentHTML("beforeend", `<h4 class="adv-h4">Più bassa (censimento 2011)</h4>`);
    barList(uHost, { ...o, rows: mk(low) });
  }
  drawU();

  el.insertAdjacentHTML("beforeend", sourcesHtml(data, ["mef_irpef", "istat_census", "eurostat", "istat_posas"], [
    `${esc(notes.median_income || "Il reddito è quello IRPEF per dichiarante, non il reddito familiare.")} Nei comuni la lente e la tabella usano la media per dichiarante.`,
    "Il reddito IRPEF lascia fuori i redditi esenti o a tassazione separata e chi non presenta la dichiarazione; l'evasione fiscale abbassa i redditi dichiarati, in misura diversa da luogo a luogo.",
    "Disoccupazione, case vuote e case di proprietà sono del censimento 2011: da allora possono essere cambiate molto. Il tasso Eurostat (solo regioni e Italia) è più recente ma è un'altra misura: non va confrontato con quello del censimento.",
    "Valori delle case, affitti e incidenza dell'affitto sul reddito non esistono per comune in una fonte aperta: non sono mostrati.",
    ...(data.countiesOffMap ? [`${int(data.countiesOffMap)} comuni sono più piccoli di un esagono e non ne hanno uno proprio: selezionarli contorna l'esagono più vicino o ${u("il loro sistema locale")}.`] : []),
  ]));

  return {
    onMapHover(h) {
      const l = lv();
      const r = h.cell >= 0 ? l.rowAtCell(h.cell) : null;
      scatter.setHot(r ? r.key : null);
      incTable.setHot(r ? r.key : null);
      if (povHist && counties) {
        const c = h.cell >= 0 ? counties.rowAtCell(h.cell) : null;
        povHist.setHot(c ? povHist.binOf(c.v.poverty)?.i ?? null : null);
      }
    },
    onEscape() {
      if (scatter.selected) { clearSel(); return true; }
      return false;
    },
  };
}
