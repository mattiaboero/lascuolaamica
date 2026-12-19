// Economy advisor: GDP by industry, SLL GDP on the map, leaders, specialisation and growth vs output.
import { esc, fin, ratio, sum, colorScale, robustDomain, RAMPS, METRO_MIN, byMacro } from "../core/util.js";
import { money, euros, pct, int, signedPct, count3, fmtShort, dec } from "../core/fmt.js";
import { barList, rampLegend, sizeLegend } from "../core/charts.js";
import { createTable } from "../core/table.js";
import { createScatter } from "../core/scatter.js";
import { section, tiles, segmented, selectBox, sourcesHtml, frameBtn } from "../core/view.js";
import { rowsHighlight } from "../core/data.js";
import { icon } from "../../../ui/icon.js";
import { hasIcon } from "../../../icons.js";
import { AREA, u } from "../../../area.js";

export { METRO_MIN };
const short = (s) => String(s || "").replace(/\s*\(.*\)\s*$/, "");
// GDP branches (nation.gdp_industries, 11 keys) → the jobs industry (nation.industries, 20 keys) a click ranks.
const GDP2JOB = { industry_other: "utilities", trade_transport_hospitality: "retail", professional_admin: "professional", public_services: "health", arts_other: "arts" };
const jobKey = (k) => GDP2JOB[k] || k;
const indIcon = (k) => (hasIcon(`i-${k}`) ? icon(`i-${k}`, "•", { size: 14 }) : hasIcon(`i-${jobKey(k)}`) ? icon(`i-${jobKey(k)}`, "•", { size: 14 }) : "");

export function mount(ctx) {
  const { app, data, el, link, params } = ctx;
  const nation = app.data.nation;
  const n = nation.nation || {};
  const metros = data.levels.metros;
  const rows = metros.rows;
  const gdpInd = n.gdp_by_industry || {};
  // Industries with a figure (public administration has no source: always null).
  const jobInd = Object.keys(nation.industries || {}).filter((k) => fin(n.jobs?.[k]));
  // Jobs are addetti where people work: specialisation divides by the area's summed addetti, not by `employed`
  // (residents, 2011), or commuter hubs would exceed 100%.
  const jobsTot = (o) => sum(jobInd, (k) => o.jobs?.[k]) || null;
  const nJobs = jobsTot(n);

  // --- headline -------------------------------------------------------------------------------------------------
  const topInd = Object.entries(gdpInd).filter(([, v]) => fin(v)).sort((a, b) => b[1] - a[1])[0];
  el.insertAdjacentHTML("beforeend", tiles([
    { label: `PIL ${n.gdp_year || ""}`, value: money(n.gdp), sub: "euro correnti" },
    { label: "Pro capite", value: money(ratio(n.gdp, n.population)), sub: "PIL ÷ residenti" },
    { label: "Primo settore", value: topInd ? short(nation.gdp_industries?.[topInd[0]] || topInd[0]) : "n.d.", sub: topInd ? `${pct(topInd[1] / n.gdp)} del PIL` : "" },
  ]));
  // The North-South divide in output per person (regions, Eurostat: published figures, not estimates).
  const macro = byMacro(app.data.states, (s) => s.gdp, (s) => s.population);
  if (macro.every((m) => fin(m.v))) {
    const [nord, , sud] = macro;
    el.insertAdjacentHTML("beforeend", `<p class="adv-note">PIL pro capite: ${macro.map((m) => `${esc(m.name)} <b>${money(m.v)}</b>`).join(" · ")}: quello del Mezzogiorno è il ${pct(sud.v / nord.v, 0)} di quello del Nord.</p>`);
  }

  // --- GDP by industry ------------------------------------------------------------------------------------------
  const stRows = data.levels.states.rows;
  const indBody = section(el, { title: "PIL per settore", kicker: AREA.name, note: `Il valore aggiunto di ogni settore, dove si lavora. Passa su un settore per illuminare le regioni dove pesa di più; clicca per classificare ${u("i sistemi locali")} che vi si specializzano.` });
  const indRows = Object.entries(gdpInd).filter(([, v]) => fin(v)).sort((a, b) => b[1] - a[1]).map(([k, v]) => ({
    key: k, label: short(nation.gdp_industries?.[k] || k), full: nation.gdp_industries?.[k], value: v, text: money(v), sub: pct(v / n.gdp), icon: indIcon(k),
  }));
  const states = app.data.states || [];
  const indBars = barList(indBody, {
    rows: indRows, ariaLabel: "PIL per settore",
    onHover: (r) => {
      if (!r) return link.hover(null);
      const top = states.map((s, i) => ({ i, v: ratio(s.gdp_by_industry?.[r.key], s.gdp) })).filter((x) => fin(x.v)).sort((a, b) => b.v - a.v).slice(0, 8);
      link.hover({ states: new Set(top.map((x) => x.i)), dimOthers: true });
    },
    onClick: (r) => { if (jobInd.includes(jobKey(r.key))) setIndustry(jobKey(r.key)); specBody.scrollIntoView({ behavior: "smooth", block: "start" }); },
  });

  // --- map: metro GDP circles -----------------------------------------------------------------------------------
  const mapBody = section(el, { title: "Le economie locali sulla mappa", note: `Ogni cerchio è ${u("un sistema locale del lavoro")}: l'area è il suo PIL (stimato), il colore il PIL pro capite. Passa su un cerchio per i numeri; clicca per aprire la città.` });
  const ppDomain = robustDomain(rows.filter((r) => r.v.population >= 50000).map((r) => r.v.gdp_pc), 0.03, true) || [15000, 80000];
  const ppColor = colorScale({ type: "seq", domain: ppDomain, ramp: RAMPS.gold });
  const gMax = Math.max(...rows.map((r) => r.v.gdp || 0));
  const bubbles = ctx.bubbles("gdp", {
    rMax: 30, minR: 1.5, alpha: 0.6,
    tip: (b) => `<b>${esc(b.row.name)}</b> <span class="sub">${esc(b.row.sub)}</span><br>PIL <b>${money(b.row.v.gdp)}</b> (stima) · pro capite <b>${money(b.row.v.gdp_pc)}</b><br>${count3(b.row.v.population)} abitanti`,
    onHover: (b) => { table.setHot(b ? b.key : null); scatter.setHot(b ? b.key : null); link.hover(b ? rowsHighlight(metros, [b.row]) : null); },
    onClick: (b) => app.selectCity(b.row.ref),
  });
  const bubbleItems = rows.filter((r) => fin(r.v.gdp)).map((r) => ({ key: r.key, x: app.w.grid.cx(r.ref.cell), y: app.w.grid.cy(r.ref.cell), value: r.v.gdp, color: ppColor(r.v.gdp_pc), row: r }));
  bubbles.set(bubbleItems, { vMax: gMax });
  const showBubbles = document.createElement("label");
  showBubbles.className = "adv-check";
  showBubbles.innerHTML = `<input type="checkbox" checked> Mostra i cerchi del PIL`;
  showBubbles.querySelector("input").addEventListener("change", (e) => bubbles.set(e.target.checked ? bubbleItems : [], { vMax: gMax }));
  mapBody.appendChild(showBubbles);
  mapBody.insertAdjacentHTML("beforeend", rampLegend({ ramp: RAMPS.gold, domain: ppDomain, fmt: money, label: "PIL pro capite" })
    + sizeLegend([1e9, 1e10, 1e11].filter((v) => v <= gMax), (v) => 30 * Math.sqrt(v / gMax) , money, "Area del cerchio = PIL (alla vista d'insieme)"));

  // --- leaders --------------------------------------------------------------------------------------------------
  const lBody = section(el, { title: `${u("I sistemi locali")} in testa`, note: `Il PIL ${u("dei sistemi locali")} è una stima: il PIL di ogni provincia (Eurostat) ripartito tra i comuni per addetti di ogni branca. Il pro capite classifica solo ${u("i sistemi locali")} con almeno ${count3(METRO_MIN)} abitanti (le aree piccole con un grande stabilimento oscillano troppo).` });
  const big = rows.filter((r) => (r.v.population || 0) >= METRO_MIN);
  segmented(lBody, {
    label: "Classifica per", value: "gdp",
    options: [{ value: "gdp", label: "PIL maggiore" }, { value: "gdp_pc", label: "Pro capite" }, { value: "growth", label: "Crescita più rapida" }],
    onChange: (v) => { table.setRows(v === "gdp" ? rows : big); table.setColumns(cols, { key: v, dir: "desc" }); },
  });
  const cols = [
    { key: "name", label: `${u("Sistema locale")}`, align: "l", value: (r) => r.name, html: (r) => `${esc(r.name)} <span class="sub">${esc(r.sub)}</span>` },
    { key: "gdp", label: "PIL", value: (r) => r.v.gdp, text: (r) => money(r.v.gdp), bar: { max: gMax, color: "rgba(224,181,76,.35)" } },
    { key: "gdp_pc", label: "Pro capite", value: (r) => r.v.gdp_pc, text: (r) => money(r.v.gdp_pc) },
    { key: "growth", label: "Crescita", value: (r) => r.v.growth, text: (r) => signedPct(r.v.growth) },
  ];
  const table = createTable(lBody, {
    caption: `${u("Sistemi locali")} per PIL`, columns: cols, rows, sort: { key: "gdp", dir: "desc" }, rank: true, maxHeight: 280,
    search: `${u("Cerca un sistema locale")}`,
    onHover: (r) => { link.hover(r ? rowsHighlight(metros, [r]) : null); bubbles.setHot(r ? r.key : null); scatter.setHot(r ? r.key : null); },
    onClick: (r) => app.selectCity(r.ref),
  });

  // --- specialisation -------------------------------------------------------------------------------------------
  const specBody = section(el, { title: "Chi si specializza in che cosa", note: `Quoziente di localizzazione: la quota degli addetti ${u("del sistema locale")} nel settore ÷ la quota ${AREA.adj}. ×2 vuol dire due volte più concentrato che ${AREA.inCountry}. ${u("Sistemi locali")} con almeno ${count3(METRO_MIN)} abitanti; ${u("i 15 più specializzati sono contornati")} sulla mappa.` });
  let industry = params.industry && jobInd.includes(params.industry) ? params.industry : "manufacturing";
  const indSel = selectBox(specBody, {
    label: "Settore", value: industry,
    options: jobInd.map((k) => ({ value: k, label: short(nation.industries[k]) })),
    onChange: (v) => setIndustry(v),
  });
  const specInfo = document.createElement("p");
  specInfo.className = "adv-note";
  specBody.appendChild(specInfo);
  const share = (o, k = industry) => ratio(o.jobs?.[k], jobsTot(o));
  const lq = (r, k = industry) => {
    const it = ratio(n.jobs?.[k], nJobs);
    return it ? ratio(share(r.ref, k), it) : null;
  };
  const specCols = (maxLq) => [
    { key: "name", label: `${u("Sistema locale")}`, align: "l", value: (r) => r.name, html: (r) => `${esc(r.name)} <span class="sub">${esc(r.sub)}</span>` },
    { key: "share", label: "Quota addetti", value: (r) => share(r.ref), text: (r) => pct(share(r.ref)) },
    { key: "lq", label: "QL", title: "Quoziente di localizzazione", value: (r) => lq(r), text: (r) => (fin(lq(r)) ? `×${dec(lq(r), 2)}` : "n.d."), bar: { max: maxLq, color: "rgba(74,134,214,.45)" } },
    { key: "workers", label: "Addetti", value: (r) => r.ref.jobs?.[industry], text: (r) => count3(r.ref.jobs?.[industry]) },
  ];
  const specTable = createTable(specBody, {
    caption: `${u("Sistemi locali più specializzati")}`, rank: true, maxHeight: 260, rows: [],
    columns: specCols(1),
    sort: { key: "lq", dir: "desc" },
    onHover: (r) => { link.hover(r ? rowsHighlight(metros, [r]) : null); scatter.setHot(r ? r.key : null); bubbles.setHot(r ? r.key : null); },
    onClick: (r) => app.selectCity(r.ref),
  });

  // --- scatter --------------------------------------------------------------------------------------------------
  const scBody = section(el, { title: "Crescita e produzione", note: `Ogni punto è ${u("un sistema locale")}: PIL pro capite in orizzontale, variazione della popolazione in verticale, dimensione = abitanti. Trascina un rettangolo per selezionare ${u("dei sistemi locali")} e contornarli sulla mappa.` });
  const scCtl = document.createElement("div");
  scCtl.className = "adv-row";
  scBody.appendChild(scCtl);
  let colorBy = "lq", allMetros = false;
  selectBox(scCtl, {
    label: "Colore", value: colorBy,
    options: [{ value: "lq", label: "Specializzazione (settore scelto)" }, { value: "unemployment", label: "Disoccupazione (2011)" }, { value: "median_income", label: "Reddito" }, { value: "none", label: "Nessuno" }],
    onChange: (v) => { colorBy = v; drawScatter(); },
  });
  segmented(scCtl, { label: `${u("Sistemi locali")}`, value: "big", options: [{ value: "big", label: `${count3(METRO_MIN)}+` }, { value: "all", label: "Tutti" }], onChange: (v) => { allMetros = v === "all"; drawScatter(); } });
  const legendEl = document.createElement("div");
  const scatter = createScatter(scBody, {
    points: [], height: 300,
    x: { label: "PIL pro capite", fmt: (v) => money(v), log: true },
    y: { label: "Variazione della popolazione", fmt: (v) => fmtShort("signed", v) },
    size: { label: "Popolazione", fmt: count3, max: 15, min: 2 },
    refY: [{ v: n.growth ?? 0, label: `${AREA.name} ${signedPct(n.growth)}` }],
    onHover: (p) => { link.hover(p ? rowsHighlight(metros, [p.row]) : null); bubbles.setHot(p ? p.key : null); table.setHot(p ? p.key : null, false); },
    onClick: (p) => app.selectCity(p.row.ref),
    onBrush: (set) => {
      const sel = set ? rows.filter((r) => set.has(r.key)) : [];
      link.base(sel.length ? rowsHighlight(metros, sel, { dim: true }) : specHighlight(), { frame: sel.length > 1 });
      bubbles.setSelected(set);
      brushInfo.innerHTML = sel.length ? brushSummary(sel) : "";
    },
  });
  scBody.appendChild(legendEl);
  const brushInfo = document.createElement("div");
  brushInfo.className = "adv-brushinfo";
  scBody.appendChild(brushInfo);
  function brushSummary(sel) {
    const pop = sel.reduce((a, r) => a + (r.v.population || 0), 0);
    const gdp = sel.reduce((a, r) => a + (r.v.gdp || 0), 0);
    return `<b>${int(sel.length)}</b> ${u("sistemi locali selezionati")} · ${count3(pop)} abitanti · PIL ${money(gdp)} (${pct(gdp / n.gdp)} ${AREA.of}) ${frameBtn()}<button type="button" class="adv-mini" data-clear>Azzera</button>`;
  }
  brushInfo.addEventListener("click", (e) => { if (e.target.closest("[data-clear]")) { scatter.setSelected(null); link.base(specHighlight()); bubbles.setSelected(null); brushInfo.innerHTML = ""; } });

  function drawScatter() {
    const list = rows.filter((r) => allMetros || (r.v.population || 0) >= METRO_MIN);
    const cv = (r) => (colorBy === "lq" ? lq(r) : colorBy === "none" ? null : r.v[colorBy]);
    let color = null, legend = "";
    if (colorBy !== "none") {
      const dom = robustDomain(list.map(cv), 0.03, colorBy === "lq") || [0, 1];
      const spec = colorBy === "lq" ? { type: "seq", domain: [Math.max(0.2, dom[0]), Math.max(1.5, dom[1])], log: true, ramp: RAMPS.seq } : { type: "seq", domain: dom, ramp: colorBy === "unemployment" ? RAMPS.heat : RAMPS.gold };
      const cs = colorScale(spec);
      color = (c) => cs(c);
      const f = colorBy === "lq" ? (v) => `×${dec(v, 1)}` : colorBy === "unemployment" ? (v) => pct(v) : money;
      legend = rampLegend({ ramp: spec.ramp, domain: spec.domain, fmt: f, log: spec.log, label: colorBy === "lq" ? `Specializzazione: ${short(nation.industries[industry]).toLowerCase()}` : colorBy === "unemployment" ? "Disoccupazione (censimento 2011)" : "Reddito mediano per dichiarante" });
    }
    const labels = [...list].sort((a, b) => (b.v.population || 0) - (a.v.population || 0)).slice(0, 8).map((r) => r.key);
    scatter.update({
      points: list.filter((r) => fin(r.v.gdp_pc) && fin(r.v.growth)).map((r) => ({ key: r.key, x: r.v.gdp_pc, y: r.v.growth, s: r.v.population, c: cv(r), label: r.name, sub: r.sub, row: r })),
      color, labels, colorLabel: colorBy === "none" ? null : colorBy === "lq" ? "QL" : colorBy === "unemployment" ? "Disoccupazione" : "Reddito",
      colorFmt: colorBy === "lq" ? (v) => `×${dec(+v, 2)}` : colorBy === "unemployment" ? pct : euros,
    });
    legendEl.innerHTML = legend;
  }

  let specTop = [];
  const specHighlight = () => (specTop.length ? rowsHighlight(metros, specTop, { ringMax: 15 }) : null);
  function setIndustry(k) {
    industry = k;
    indSel.set(k);
    const list = big.filter((r) => fin(lq(r))).sort((a, b) => lq(b) - lq(a));
    specTop = list.slice(0, 15);
    const maxLq = Math.max(1, ...list.slice(0, 40).map((r) => lq(r)));
    specTable.setColumns(specCols(maxLq), { key: "lq", dir: "desc" });
    specTable.setRows(list);
    specInfo.innerHTML = `${AREA.name}: <b>${pct(ratio(n.jobs?.[k], nJobs))}</b> degli addetti delle imprese (${count3(n.jobs?.[k])}) lavora in ${esc(short(nation.industries[k]).toLowerCase())}.`;
    if (!scatter.selected) link.base(specHighlight());
    indBars.setSelected(Object.keys(gdpInd).find((g) => jobKey(g) === k) || k);
    drawScatter();
  }
  setIndustry(industry);

  el.insertAdjacentHTML("beforeend", sourcesHtml(data, ["eurostat", "istat_asia", "istat_fst", "istat_posas", "istat_situas"], [
    `Il PIL è ${esc(nation.gdp_vintage || "Eurostat")}, contato dove si lavora. Per regioni e Italia è il dato pubblicato; per ${u("i sistemi locali")} è una stima: ${esc(nation.notes?.gdp_method || "il PIL provinciale ripartito per addetti")}`,
    `Gli addetti per settore sono ${esc(nation.notes?.jobs || "addetti delle imprese, dove lavorano")}`,
    `Il pro capite divide il PIL ${esc(String(n.gdp_year || 2023))} per i residenti al 1° gennaio 2026: anni diversi.`,
    `${u("Sistemi locali del lavoro ISTAT 2021: aree di comuni legati dagli spostamenti casa-lavoro, non confini amministrativi.")}`,
  ]));

  return {
    onMapHover(h) {
      const r = h.cell >= 0 ? metros.rowAtCell(h.cell) : null;
      scatter.setHot(r ? r.key : null);
      specTable.setHot(r ? r.key : null);
    },
    onEscape() {
      if (scatter.selected) { scatter.setSelected(null); link.base(specHighlight()); bubbles.setSelected(null); brushInfo.innerHTML = ""; return true; }
      return false;
    },
  };
}
