// Military advisor ("Generale"): installations and ranges from OpenStreetMap (military.json, ODbL), counted per region,
// and the SLL that qualify as an Accampamento. No personnel or spending is published per base or region, so the view
// sizes everything by land area and never shows headcounts or euros.
import { esc, fin, el as mk } from "../core/util.js";
import { int, pct, count3, dec, ND, dataNote } from "../core/fmt.js";
import { stackedBars, sizeLegend, swatchLegend } from "../core/charts.js";
import { createTable } from "../core/table.js";
import { section, tiles, chips, segmented, mapPicker, sourcesHtml } from "../core/view.js";
import { rowsHighlight, extendData } from "../core/data.js";
import { stateLens } from "../core/lenses.js";
import { frameBox, focusPoint } from "../core/frame.js";
import { u } from "../../../area.js";

// Colours per military.json component (names come from the file).
const COMP_COLOR = { army: "#7d9a46", navy: "#3f6fc2", air_force: "#6fb3e0", other: "#d6b04a", unknown: "#9a9aa8" };
const COMP_SHORT = { army: "Esercito", navy: "Marina", air_force: "Aeronautica", other: "Altro", unknown: "Non indicata" };
const COMP_GROUPS = [
  { id: "it", label: "Forze armate italiane", ids: ["army", "navy", "air_force"] },
  { id: "other", label: "Altro e non indicata", ids: ["other", "unknown"] },
];
const TIER_LABEL = { major: "Principale", base: "Base", site: "Sito" };
const FOREIGN = { US: "forze USA", NATO: "NATO" };
const AREA_CAP = 100; // km²: circles stop growing here (the largest ranges are ~120 km²)
const STEEL_RAMP = ["#141b26", "#2a3a52", "#46627f", "#6f91ad", "#a9c3d6", "#eef4f8"];

export async function mount(ctx) {
  const { app, data, el, link } = ctx;
  await extendData(data, ["military"]);
  const mil = app.data.military;
  if (!mil) {
    el.innerHTML = `<p class="adv-empty pad">military.json non è stato generato: il Generale non ha nulla da riferire.</p>`;
    return {};
  }
  const { states: stLevel, metros } = data.levels;
  const comps = (mil.components || []).map((c) => ({ ...c, color: COMP_COLOR[c.id] || "#9a9aa8", short: COMP_SHORT[c.id] || c.name }));
  const compById = new Map(comps.map((c) => [c.id, c]));
  const insts = (mil.installations || []).map((it, i) => ({ ...it, key: it.id || String(i) }));
  const instByKey = new Map(insts.map((it) => [it.key, it]));
  const ranges = (mil.ranges || []).map((r) => ({ ...r, key: r.id }));
  const nat = mil.national || {};
  const vint = mil.vintage || {};
  const stateIdx = (abbr) => stLevel.byKey.get(abbr)?.ref ?? null;
  const stateName = (abbr) => stLevel.byKey.get(abbr)?.name || abbr;
  const instCells = (it) => (it.cells && it.cells.length ? it.cells : it.cell != null ? [it.cell] : []);
  const whoText = (it) => [it.branch, FOREIGN[it.foreign]].filter(Boolean).join(" · ");
  // cell → the installation boundaries covering it (largest first), for map → dashboard.
  const cellInst = new Map();
  for (const it of insts) for (const c of it.cells || []) if (!cellInst.has(c)) cellInst.set(c, it);
  const cellRange = new Map();
  for (const r of ranges) for (const c of r.cells || []) if (!cellRange.has(c)) cellRange.set(c, r);

  const st = { comps: new Set(comps.map((c) => c.id)), tier: "big", state: null };

  // --- headline -------------------------------------------------------------------------------------------------
  const nMajor = insts.filter((it) => it.tier === "major").length;
  const nForeign = insts.filter((it) => it.foreign).length;
  const bigRange = [...ranges].sort((a, b) => (b.area_km2 || 0) - (a.area_km2 || 0))[0];
  el.insertAdjacentHTML("beforeend", tiles([
    { label: "Installazioni", value: int(insts.length), sub: `${int(nMajor)} principali · ${int(nForeign)} NATO o USA` },
    { label: "Suolo militare", value: fin(nat.military_km2) ? `${int(nat.military_km2)} km²` : ND, sub: esc(nat.military_km2_scope || "") },
    { label: "Poligoni", value: int(ranges.length), sub: bigRange ? `il più esteso: ${esc(bigRange.name)}, ${int(bigRange.area_km2)} km²` : "" },
  ]) + `<p class="adv-callout">${esc(dataNote(nat.note) || "Nessun dato pubblico sul personale o sulla spesa per base o per regione.")} La mappa dimensiona le basi per l'area del loro poligono.</p>`);

  // --- map colour -----------------------------------------------------------------------------------------------
  const mapRow = mk("div", "adv-sec adv-mapsec");
  el.appendChild(mapRow);
  const countBy = new Map();
  for (const it of insts) if (it.state) countBy.set(it.state, (countBy.get(it.state) || 0) + 1);
  const instLens = () => stateLens(data, "mil-installations", (abbr) => countBy.get(abbr) ?? 0, {
    name: "Installazioni militari", emoji: "🎖️", format: "int", unit: "installazioni OpenStreetMap", ramp: STEEL_RAMP, source: "military_osm",
    description: "Installazioni militari mappate in OpenStreetMap, per regione (© contributori OpenStreetMap, ODbL). Elenco incompleto: conta ciò che è mappato, non il personale.",
  });
  mapPicker(ctx, mapRow, {
    value: "terrain",
    options: [
      { value: "terrain", label: "Terreno", lens: () => null },
      { value: "count", label: "Installazioni per regione", lens: instLens },
    ],
  });

  // --- installations --------------------------------------------------------------------------------------------
  const iBody = section(el, {
    title: "Installazioni", kicker: esc(vint.installations || "OpenStreetMap"),
    note: `Ogni installazione militare mappata: l'area del cerchio segue l'area del suo poligono (fino a ${int(AREA_CAP)} km²). ${esc(dataNote(mil.rules?.tier))}`,
  });
  const counts = new Map();
  for (const it of insts) counts.set(it.component, (counts.get(it.component) || 0) + 1);
  const compChips = chips(iBody, {
    label: "Forze armate",
    items: comps.filter((c) => counts.get(c.id)).map((c) => ({ key: c.id, label: c.short, color: c.color, count: counts.get(c.id) })),
    onChange: (on) => { st.comps = on; apply(); },
  });
  const qRow = mk("div", "adv-row");
  qRow.innerHTML = COMP_GROUPS.map((g) => `<button type="button" class="adv-mini" data-g="${g.id}">${esc(g.label)}</button>`).join("") + `<button type="button" class="adv-mini" data-g="all">Tutte</button>`;
  iBody.appendChild(qRow);
  qRow.addEventListener("click", (e) => {
    const g = e.target.closest("[data-g]")?.dataset.g;
    if (!g) return;
    st.comps = g === "all" ? new Set(comps.map((c) => c.id)) : new Set(COMP_GROUPS.find((x) => x.id === g).ids);
    compChips.set(st.comps);
    apply();
  });
  const tRow = mk("div", "adv-row");
  iBody.appendChild(tRow);
  segmented(tRow, {
    label: "Dimensione", value: st.tier,
    options: [{ value: "major", label: "Principali" }, { value: "big", label: "Principali e basi" }, { value: "all", label: "Tutti i siti" }],
    onChange: (v) => { st.tier = v; apply(); },
  });
  const stateChip = mk("div", "adv-row adv-filterbar");
  iBody.appendChild(stateChip);
  stateChip.addEventListener("click", (e) => { if (e.target.closest("[data-clear-state]")) setState(null); });
  const legend = mk("div");
  legend.innerHTML = sizeLegend([1, 10, AREA_CAP], (v) => 14 * Math.sqrt(v / AREA_CAP), (v) => `${int(v)} km²`, "Area del cerchio = area del poligono");
  iBody.appendChild(legend);
  const instTable = createTable(iBody, {
    caption: "Installazioni militari", search: "Cerca installazioni, regioni, forze", rank: true, maxHeight: 280,
    searchText: (r) => `${r.name} ${r.state} ${compById.get(r.component)?.name || ""} ${whoText(r)}`,
    columns: [
      { key: "name", label: "Installazione", align: "l", width: "minmax(0,1.9fr)", value: (r) => r.name, html: (r) => `<i class="dot" style="background:${esc(compById.get(r.component)?.color || "#999")}"></i>${esc(r.name)}${r.foreign ? ` <span class="sub">${esc(FOREIGN[r.foreign] || r.foreign)}</span>` : ""}`, tip: (r) => `${r.name} · ${whoText(r) || compById.get(r.component)?.name || r.component}` },
      { key: "component", label: "Forza", align: "l", width: "minmax(0,.9fr)", hideBelow: 400, value: (r) => compById.get(r.component)?.short, text: (r) => compById.get(r.component)?.short || r.component },
      { key: "tier", label: "Classe", align: "l", width: "60px", value: (r) => ({ major: 0, base: 1, site: 2 })[r.tier], text: (r) => TIER_LABEL[r.tier] || r.tier },
      { key: "state", label: "Reg.", align: "l", width: "40px", value: (r) => r.state, text: (r) => r.state || ND },
      { key: "area", label: "Area", width: "minmax(0,.8fr)", value: (r) => r.area_km2, text: (r) => (fin(r.area_km2) ? `${r.area_km2 < 10 ? dec(r.area_km2, 1) : int(r.area_km2)} km²` : ND), title: "Area del poligono OpenStreetMap, km² reali" },
    ],
    rows: [], sort: { key: "area", dir: "desc" },
    onHover: (r) => {
      link.hover(r ? { cells: new Set(instCells(r)), label: r.name } : null);
      bubbles.setHot(r ? r.key : null);
    },
    onClick: (r) => flyTo(r),
  });
  function flyTo(r) {
    if (r.cells && r.cells.length > 2) {
      const b = app.highlightBounds({ cells: new Set(r.cells) });
      if (b) return frameBox(app, b, { pad: 60, maxScale: 3 });
    }
    focusPoint(app, r.x, r.y, Math.min(app.cam.maxScale, Math.max(app.cam.scale, (app.cam.fitScale || 1) * 3)));
  }

  // --- by region ------------------------------------------------------------------------------------------------
  const sBody = section(el, {
    title: "Installazioni per regione",
    note: "Installazioni mappate in ogni regione, per forza armata. Clic su una regione per vederne il dettaglio e filtrare le basi; un altro clic per togliere il filtro.",
  });
  const sHost = mk("div");
  sBody.appendChild(sHost);
  const compKeys = comps.filter((c) => counts.get(c.id)).map((c) => ({ key: c.id, label: c.short, color: c.color }));
  sBody.insertAdjacentHTML("beforeend", swatchLegend(compKeys));
  const detail = mk("div", "adv-detail");
  sBody.appendChild(detail);
  const stRows = stLevel.rows.map((row) => {
    const parts = {};
    for (const it of insts) if (it.state === row.key) parts[it.component] = (parts[it.component] || 0) + 1;
    const total = Object.values(parts).reduce((a, v) => a + v, 0);
    return { key: row.key, label: row.name, parts, total, text: int(total) };
  }).filter((r) => r.total > 0).sort((a, b) => b.total - a.total);
  const stacks = stackedBars(sHost, {
    rows: stRows, keys: compKeys, fmt: (v) => int(v), ariaLabel: "Installazioni per regione",
    onHover: (x) => {
      if (!x) return link.hover(null);
      const i = stateIdx(x.row.key);
      link.hover(i != null ? { states: new Set([i]), dimOthers: true, label: x.row.label } : null);
    },
    onClick: (x) => setState(st.state === x.row.key ? null : x.row.key, true),
  });

  function drawDetail() {
    const abbr = st.state;
    if (!abbr) { detail.innerHTML = ""; return; }
    const here = insts.filter((it) => it.state === abbr);
    const rHere = ranges.filter((r) => r.state === abbr);
    const camps = Object.entries(mil.cities || {}).filter(([id]) => (metros.byKey.get(id)?.ref?.states || []).includes(abbr));
    const top = [...here].sort((a, b) => (b.area_km2 || 0) - (a.area_km2 || 0)).slice(0, 5);
    detail.innerHTML = `<div class="adv-card-detail">
      <h4 class="adv-h4">${esc(stateName(abbr))}</h4>
      ${tiles([
        { label: "Installazioni", value: int(here.length), sub: `${int(here.filter((it) => it.tier === "major").length)} principali · ${int(here.filter((it) => it.foreign).length)} NATO o USA` },
        { label: "Poligoni", value: int(rHere.length), sub: rHere.length ? esc(rHere.map((r) => r.name).join(", ")) : "nessuno tra i maggiori" },
        { label: "Accampamenti", value: int(camps.length), sub: `${u("sistemi locali")}` },
      ])}
      ${top.length ? `<p class="adv-note"><b>Le più estese:</b> ${top.map((it) => `${esc(it.name)}${fin(it.area_km2) ? ` ${it.area_km2 < 10 ? dec(it.area_km2, 1) : int(it.area_km2)} km²` : ""}`).join(" · ")}.</p>` : ""}
    </div>`;
  }

  // --- encampments (SLL) ----------------------------------------------------------------------------------------
  const gBody = section(el, { title: "Accampamenti", note: esc(dataNote(mil.rules?.encampment || mil.rule)) });
  const garrisons = Object.entries(mil.cities || {}).map(([id, c]) => ({ ...c, key: id, row: metros.byKey.get(id) })).filter((g) => g.row);
  const gTable = createTable(gBody, {
    caption: `${u("Sistemi locali")} con un Accampamento`, rank: true, maxHeight: 250, search: `${u("Cerca sistemi locali")}`,
    searchText: (g) => g.row.name,
    columns: [
      { key: "name", label: `${u("Sistema locale")}`, align: "l", width: "minmax(0,1.8fr)", value: (g) => g.row.name, html: (g) => `${esc(g.row.name)} <span class="sub">${esc(g.row.sub)}</span>`, tip: (g) => `${g.row.name}: ${[...(g.installations || []).map((id) => instByKey.get(id)?.name || id), ...(g.ranges || []).map((id) => ranges.find((r) => r.id === id)?.name || id)].join(", ")}` },
      { key: "tier", label: "Classe", align: "l", width: "minmax(0,.8fr)", value: (g) => (g.tier === "fortress" ? 0 : 1), text: (g) => `${g.tier === "fortress" ? "Fortezza" : "Guarnigione"}${g.naval ? " ⚓" : ""}` },
      { key: "km2", label: "Suolo", value: (g) => g.military_km2, text: (g) => (fin(g.military_km2) ? `${dec(g.military_km2, 1)} km²` : ND), title: `Suolo militare (poligoni OSM uniti, a terra) nei comuni ${u("del sistema locale")}`, hideBelow: 380 },
      { key: "share", label: "Quota", value: (g) => g.military_share, text: (g) => pct(g.military_share), title: `Quota della superficie ${u("del sistema locale")}`, bar: { max: Math.max(...garrisons.map((g) => g.military_share || 0), 0.01), color: "rgba(135,150,171,.35)" } },
    ],
    rows: garrisons, sort: { key: "share", dir: "desc" },
    onHover: (g) => link.hover(g ? rowsHighlight(metros, [g.row]) : null),
    onClick: (g) => metros.focus(g.row),
  });
  gBody.insertAdjacentHTML("beforeend", `<p class="adv-note">Fortezza: suolo militare almeno il 2% della superficie ${u("del sistema locale")}; altrimenti guarnigione. ⚓ navale: le installazioni della Marina pesano più di quelle di Esercito e Aeronautica (una principale conta 4, una base 1).</p>`);

  // --- ranges ---------------------------------------------------------------------------------------------------
  const rBody = section(el, { title: "Poligoni e zone interdette", note: esc(dataNote(mil.rules?.ranges)) });
  const rTable = createTable(rBody, {
    caption: "Poligoni militari più estesi", rank: true, maxHeight: 240,
    columns: [
      { key: "name", label: "Poligono", align: "l", width: "minmax(0,2fr)", value: (r) => r.name, html: (r) => `<i class="dot" style="background:${esc(compById.get(r.component)?.color || "#999")}"></i>${esc(r.name)}` },
      { key: "state", label: "Reg.", align: "l", width: "40px", value: (r) => r.state, text: (r) => r.state || ND },
      { key: "area", label: "Area", width: "minmax(0,.9fr)", value: (r) => r.area_km2, text: (r) => (fin(r.area_km2) ? `${int(r.area_km2)} km²` : ND), title: "Superficie a terra, km² reali", bar: { max: Math.max(...ranges.map((r) => r.area_km2 || 0), 1), color: "rgba(194,74,62,.3)" } },
    ],
    rows: ranges, sort: { key: "area", dir: "desc" },
    onHover: (r) => link.hover(r ? { cells: new Set(r.cells || []), dimOthers: true, color: "#f09a7f", label: r.name } : null),
    onClick: (r) => { const b = app.highlightBounds({ cells: new Set(r.cells || []) }); if (b) frameBox(app, b, { pad: 60, maxScale: 2.6 }); },
  });

  el.insertAdjacentHTML("beforeend", sourcesHtml(data, mil.sources || ["military_osm"], [
    esc(dataNote(mil.caveats)),
    "Dati OpenStreetMap: © contributori OpenStreetMap, licenza ODbL. I dati derivati restano ODbL.",
    "La classe di un'installazione viene dall'area del poligono, mai dal personale: un grande poligono di tiro può avere poche persone, un piccolo comando molte.",
    "Le aree non si sommano tra installazioni: in OpenStreetMap i poligoni si sovrappongono.",
    "Un esagono misura circa 93 km², quindi le installazioni piccole sono disegnate più grandi di quanto sono.",
  ].filter(Boolean)));

  // --- map ------------------------------------------------------------------------------------------------------
  const bubbles = ctx.bubbles("bases", {
    rMax: 14, minR: 2.6, alpha: 0.6,
    tip: (b) => {
      const it = b.it, c = compById.get(it.component);
      return `<b>${esc(it.name)}</b><br>${esc(c?.name || it.component)} · ${esc(TIER_LABEL[it.tier] || it.tier)}${fin(it.area_km2) ? ` · ${it.area_km2 < 10 ? dec(it.area_km2, 1) : int(it.area_km2)} km²` : ""}${it.state ? ` · ${esc(it.state)}` : ""}${whoText(it) ? `<br><span class="sub">${esc(whoText(it))}</span>` : ""}`;
    },
    onHover: (b) => {
      instTable.setHot(b ? b.key : null);
      link.hover(b && b.it.cells?.length ? { cells: new Set(b.it.cells), noBeacon: true } : null);
    },
    onClick: (b) => { instTable.setHot(b.key); flyTo(b.it); },
  });

  function visible() {
    return insts.filter((it) => st.comps.has(it.component) && (st.tier === "all" || it.tier === "major" || (st.tier === "big" && it.tier === "base")) && (!st.state || it.state === st.state));
  }
  function setState(abbr, fly = false) {
    st.state = abbr;
    stacks.setSelected(abbr);
    apply();
    drawDetail();
    const i = abbr ? stateIdx(abbr) : null;
    if (i != null && fly) {
      const b = app.highlightBounds({ states: new Set([i]) });
      if (b) frameBox(app, b, { pad: 30, maxScale: 2.6 });
    }
  }
  function apply() {
    const vis = visible();
    instTable.setRows(vis);
    bubbles.set(vis.map((it) => ({ key: it.key, x: it.x, y: it.y, value: fin(it.area_km2) ? Math.min(AREA_CAP, it.area_km2) : 0, color: compById.get(it.component)?.color || "#999", it })), { vMax: AREA_CAP });
    const i = st.state ? stateIdx(st.state) : null;
    link.base(i != null ? { states: new Set([i]), dimOthers: true } : null);
    stateChip.innerHTML = st.state
      ? `<span class="adv-fchip">Regione: <b>${esc(stateName(st.state))}</b> · ${int(vis.length)} siti<button type="button" data-clear-state aria-label="Togli il filtro sulla regione">✕</button></span>`
      : "";
  }
  apply();

  return {
    onMapHover(h) {
      const owner = h.cell >= 0 ? app.w.raw.owner[h.cell] : -1;
      const abbr = owner >= 0 ? stLevel.rows[owner]?.key : null;
      stacks.setHot(abbr || null);
      const r = h.cell >= 0 ? cellRange.get(h.cell) : null;
      rTable.setHot(r ? r.id : null, !!r);
      // A fort or range drawn by the map-art layer names its record; otherwise the boundary under the pointer.
      const inst = h.item?.kind === "fort" ? instByKey.get(h.item.data?.id) : h.cell >= 0 ? cellInst.get(h.cell) : null;
      if (inst) instTable.setHot(inst.key);
      if (h.item?.kind === "range") rTable.setHot(h.item.data?.id ?? null);
      const m = h.cell >= 0 ? metros.rowAtCell(h.cell) : null;
      gTable.setHot(m && mil.cities?.[m.key] ? m.key : null, false);
    },
    onMapClick(ev) {
      const fort = ev.item?.kind === "fort" ? instByKey.get(ev.item.data?.id) : null;
      if (fort) { instTable.setHot(fort.key); flyTo(fort); return true; }
      // A click on a region (not a city) filters the General's view to it; a second click clears it.
      if (ev.city || ev.state == null) return false;
      const abbr = stLevel.rows[ev.state]?.key;
      if (!abbr) return false;
      setState(st.state === abbr ? null : abbr);
      return true;
    },
    onEscape() {
      if (st.state) { setState(null); return true; }
      return false;
    },
  };
}
