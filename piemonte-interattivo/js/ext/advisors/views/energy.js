// Energy & Resources advisor ("Ministro dell'Energia"): the mapped power plants, oil and gas concessions (MASE-UNMIG),
// marble, salt and historic mines.
import { esc, fin } from "../core/util.js";
import { mw, int, count3, ND } from "../core/fmt.js";
import { barList, shareBar, stackedBars, sizeLegend } from "../core/charts.js";
import { createTable } from "../core/table.js";
import { section, tiles, chips, sourcesHtml } from "../core/view.js";
import { frameBox, focusPoint } from "../core/frame.js";
import { glyph } from "../../../ui/icon.js";
import { AREA } from "../../../area.js";

const GROUPS = [
  { id: "thermal", label: "Centrali termoelettriche", types: ["coal_plant", "gas_plant", "oil_plant", "geothermal"] },
  { id: "water", label: "Idroelettrico", types: ["hydro", "pumped_storage"] },
  { id: "renew", label: "Eolico, solare e batterie", types: ["wind", "solar", "battery"] },
  { id: "fields", label: "Petrolio e gas", types: ["oil", "gas"] },
  { id: "stones", label: "Pietre e miniere", types: ["marble", "salt", "mining_heritage"] },
];
// states.json energy.by_type also counts bioenergy, which has no mapped site type.
const EXTRA_KEYS = { bioenergy: { label: "Bioenergia", color: "#8fae5a" } };

export function mount(ctx) {
  const { app, data, el, link } = ctx;
  const res = app.data.resources;
  if (!res) {
    el.innerHTML = `<p class="adv-empty pad">resources.json non è stato generato: non c'è nulla da mostrare.</p>`;
    return {};
  }
  const types = res.types;
  const typeById = new Map(types.map((t) => [t.id, t]));
  const items = res.items.map((it, i) => ({ ...it, idx: i, key: String(i) }));
  const nat = res.summary?.national || {};
  const isMW = (t) => typeById.get(t)?.unit === "MW";
  const mwTypes = types.filter((t) => t.unit === "MW");
  const states = app.data.states || [];
  const stateIdx = new Map(states.map((s, i) => [s.abbr, i]));
  // Draw groups in GROUPS order, plus any type the groups do not list.
  const listed = new Set(GROUPS.flatMap((g) => g.types));
  const groups = GROUPS.map((g) => ({ ...g, types: g.types.filter((t) => typeById.has(t)) })).filter((g) => g.types.length);
  const extra = types.filter((t) => !listed.has(t.id)).map((t) => t.id);
  if (extra.length) groups.push({ id: "other", label: "Altro", types: extra });

  const st = { on: new Set(types.map((t) => t.id)), min: 0, state: null };
  ctx.setShowResources(true);

  // --- headline -------------------------------------------------------------------------------------------------
  const totalMW = mwTypes.reduce((a, t) => a + (nat[t.id]?.value || 0), 0);
  const sites = mwTypes.reduce((a, t) => a + (nat[t.id]?.count || 0), 0);
  const groupCount = (id) => groups.find((g) => g.id === id)?.types.reduce((a, t) => a + (nat[t]?.count || 0), 0) || 0;
  const top = el.appendChild(document.createElement("div"));
  top.innerHTML = tiles([
    { label: "Potenza mappata", value: mw(totalMW), sub: `${int(sites)} siti` },
    { label: "Petrolio e gas", value: int(groupCount("fields")), sub: `concessioni: ${count3(nat.oil?.value)} t di greggio, ${count3(nat.gas?.value)} Sm³ di gas l'anno` },
    { label: "Pietre e miniere", value: int(groupCount("stones")), sub: "marmo, sale e miniere storiche" },
  ]) + `<p class="adv-callout">${esc(res.summary?.note || "Totali dei soli siti mappati.")}</p>`;

  // --- national mix ---------------------------------------------------------------------------------------------
  const mixBody = section(el, { title: `Il mix elettrico ${AREA.national}`, kicker: "Siti mappati sopra le soglie", note: "Potenza dei siti elettrici sulla mappa, per tipo. I piccoli impianti non sono mappati, quindi questa <b>non</b> è la potenza installata dell'Italia: mostra dove sono i grandi siti e con che cosa funzionano." });
  const mixParts = mwTypes.map((t) => ({ key: t.id, label: t.name, value: nat[t.id]?.value || 0, color: t.color, text: mw(nat[t.id]?.value), icon: glyph(t, 14) })).sort((a, b) => b.value - a.value);
  const mixHover = (p) => {
    if (!p) { link.hover(null); bubbles.setSelected(null); return; }
    const set = new Set(visible().filter((it) => it.type === p.key).map((it) => it.idx));
    link.hover({ resources: set, dimOthers: true });
    bubbles.setSelected(new Set(visible().filter((it) => it.type === p.key).map((it) => it.key)));
  };
  const solo = (typeId) => {
    const only = st.on.size === 1 && st.on.has(typeId);
    st.on = only ? new Set(types.map((t) => t.id)) : new Set([typeId]);
    typeChips.set(st.on);
    apply();
  };
  shareBar(mixBody, { parts: mixParts, legend: false, onHover: mixHover, onClick: (p) => solo(p.key) });
  const mixBars = barList(mixBody, {
    rows: mixParts.map((p) => ({ ...p, sub: `${int(nat[p.key]?.count || 0)} siti` })),
    onHover: mixHover, onClick: (p) => solo(p.key), ariaLabel: "Potenza mappata per tipo",
  });

  // --- filters --------------------------------------------------------------------------------------------------
  const fBody = section(el, { title: "Filtra la mappa", note: "Attiva o disattiva i tipi (Alt-clic per mostrarne uno solo). La mappa attenua il terreno e disegna ogni sito elettrico come un cerchio grande quanto la sua potenza." });
  const typeChips = chips(fBody, {
    label: "Tipi di risorsa",
    items: groups.flatMap((g) => g.types.map((t) => {
      const ty = typeById.get(t);
      return { key: t, label: ty.name, color: ty.color, icon: glyph(ty, 13), count: nat[t]?.count ?? null };
    })),
    onChange: (on) => { st.on = on; apply(); },
  });
  const quick = document.createElement("div");
  quick.className = "adv-row";
  quick.innerHTML = groups.map((g) => `<button type="button" class="adv-mini" data-g="${g.id}">${esc(g.label)}</button>`).join("") +
    `<button type="button" class="adv-mini" data-g="all">Tutti</button><button type="button" class="adv-mini" data-g="none">Nessuno</button>`;
  fBody.appendChild(quick);
  quick.addEventListener("click", (e) => {
    const g = e.target.closest("[data-g]")?.dataset.g;
    if (!g) return;
    st.on = g === "all" ? new Set(types.map((t) => t.id)) : g === "none" ? new Set() : new Set(groups.find((x) => x.id === g).types);
    typeChips.set(st.on);
    apply();
  });
  const slider = document.createElement("div");
  slider.className = "adv-slider";
  slider.innerHTML = `<label><span>Potenza minima</span><input type="range" min="0" max="2000" step="50" value="0" aria-label="Potenza minima dei siti elettrici in MW"><b>Qualsiasi</b></label>
    <p class="adv-note adv-min-note" hidden>Giacimenti, pietre e miniere sono nascosti mentre è impostata una soglia: non si misurano in MW.</p>`;
  fBody.appendChild(slider);
  const range = slider.querySelector("input");
  range.addEventListener("input", () => {
    st.min = +range.value;
    slider.querySelector("b").textContent = st.min ? `≥ ${int(st.min)} MW` : "Qualsiasi";
    slider.querySelector(".adv-min-note").hidden = !st.min;
    apply();
  });
  const stateChip = document.createElement("div");
  stateChip.className = "adv-row adv-filterbar";
  fBody.appendChild(stateChip);
  stateChip.addEventListener("click", (e) => { if (e.target.closest("[data-clear-state]")) setState(null); });
  const legendBox = document.createElement("div");
  fBody.appendChild(legendBox);

  // --- top sites ------------------------------------------------------------------------------------------------
  const tBody = section(el, { title: "Siti", note: "Ogni sito mappato che passa i filtri. Passa sopra per trovarlo sulla mappa; clic per volarci." });
  const sizeSort = (r) => (isMW(r.type) && fin(r.value) ? r.value : null);
  const table = createTable(tBody, {
    caption: "Siti di risorse mappati",
    search: "Cerca siti, regioni, dettagli",
    searchText: (r) => `${r.name} ${r.state || ""} ${r.detail || ""} ${typeById.get(r.type)?.name || ""}`,
    rank: true,
    columns: [
      { key: "name", label: "Sito", align: "l", width: "minmax(0,1.7fr)", value: (r) => r.name, html: (r) => `<span class="ic">${glyph(typeById.get(r.type), 13)}</span>${esc(r.name)}` },
      { key: "type", label: "Tipo", align: "l", width: "minmax(0,1fr)", value: (r) => typeById.get(r.type)?.name, text: (r) => typeById.get(r.type)?.name || r.type },
      { key: "state", label: "Reg.", align: "l", width: "46px", value: (r) => r.state, text: (r) => r.state || ND },
      { key: "value", label: "Dimensione", width: "minmax(0,.95fr)", value: sizeSort, text: (r) => sizeText(r), title: "Ordina per potenza (MW; le altre unità vanno in fondo)" },
    ],
    rows: [],
    sort: { key: "value", dir: "desc" },
    maxHeight: 300,
    onHover: (r) => {
      link.hover(r ? { resources: new Set([r.idx]), dimOthers: true, label: r.name } : null);
      bubbles.setHot(r ? r.key : null);
    },
    onClick: (r) => flyTo(r),
  });
  function sizeText(r) {
    const t = typeById.get(r.type);
    if (!fin(r.value)) return ND;
    if (t?.unit === "MW") return mw(r.value);
    return `${count3(r.value)} ${t?.unit || ""}`.trim();
  }
  function flyTo(r) {
    focusPoint(app, r.x, r.y, Math.min(app.cam.maxScale, Math.max(app.cam.scale, (app.cam.fitScale || 1) * 3.2)));
  }

  // --- per state ------------------------------------------------------------------------------------------------
  const sBody = section(el, { title: "Potenza per regione", note: `${esc(states.find((s) => s.energy?.note)?.energy.note || "")} Clic su una regione per filtrare tutto su di essa; un altro clic per togliere il filtro.` });
  const stateRows = states
    .map((s, i) => ({ key: s.abbr, label: s.name, idx: i, parts: s.energy?.by_type || {}, total: s.energy?.total || 0, text: mw(s.energy?.total) }))
    .filter((r) => r.total > 0)
    .sort((a, b) => b.total - a.total);
  const extraKeys = Object.entries(EXTRA_KEYS).filter(([k]) => stateRows.some((r) => r.parts[k] > 0)).map(([key, v]) => ({ key, ...v }));
  const stacks = stackedBars(sBody, {
    rows: stateRows, keys: [...mwTypes.map((t) => ({ key: t.id, label: t.name, color: t.color })), ...extraKeys], fmt: (v) => mw(v),
    ariaLabel: "Potenza installata per regione",
    onHover: (x) => {
      if (!x) return link.hover(null);
      const sIdx = x.row.idx;
      const set = x.part ? new Set(items.filter((it) => it.state === x.row.key && it.type === x.part).map((it) => it.idx)) : undefined;
      link.hover({ states: new Set([sIdx]), resources: set, dimOthers: true, label: x.part ? `${x.row.label}: ${typeById.get(x.part)?.name || EXTRA_KEYS[x.part]?.label || x.part}` : x.row.label });
    },
    onClick: (x) => setState(st.state === x.row.key ? null : x.row.key, true),
  });
  const noPower = states.filter((s) => !(s.energy?.total > 0)).map((s) => s.abbr);
  if (noPower.length) sBody.insertAdjacentHTML("beforeend", `<p class="adv-note">Nessun sito elettrico: ${esc(noPower.join(", "))}.</p>`);

  // --- explainer ------------------------------------------------------------------------------------------------
  const eBody = section(el, { title: "Cosa significano i simboli", note: "Ogni tipo di risorsa, la soglia che un sito deve superare per essere mappato e la provenienza dei dati." });
  eBody.innerHTML = groups.map((g) => `<h4 class="adv-h4">${esc(g.label)}</h4>${g.types.map((t) => {
    const ty = typeById.get(t);
    const s = nat[t] || {};
    const src = data.source(ty.source);
    const total = fin(s.value) ? (ty.unit === "MW" ? mw(s.value) : `${count3(s.value)} ${ty.unit}`) : "valore non quantificato";
    return `<div class="adv-explain" style="--cc:${esc(ty.color)}"><span class="ic">${glyph(ty, 22)}</span><div>
      <b>${esc(ty.name)}</b> <span class="sub">${int(s.count || 0)} mappati${total ? ` · ${esc(total)}` : ""} · unità: ${esc(ty.unit)}</span>
      <p>${esc(ty.description)}</p><span class="src">Fonte: ${esc(src ? `${src.title} (${src.vintage || src.publisher})` : ty.source)}</span></div></div>`;
  }).join("")}`).join("");

  el.insertAdjacentHTML("beforeend", sourcesHtml(data, types.map((t) => t.source), [
    "Sono mappati solo i siti sopra la soglia di ogni tipo (es. centrali a gas di almeno 700 MW, eolico e solare sommati per esagono da 50 MW), quindi i totali <b>non</b> sono la potenza di una regione o dell'Italia.",
    "La potenza è nominale (MW), non l'energia prodotta: 1.000 MW di solare producono in un anno molto meno di 1.000 MW a gas.",
    "Petrolio e gas sono la produzione 2025 delle concessioni (MASE-UNMIG), in tonnellate e Sm³: non si sommano ai MW. Le concessioni in mare stanno sull'esagono di costa più vicino.",
    "Marmo, sale e miniere storiche sono scelti a mano e non hanno un valore.",
    "Un sito conta nella regione del comune che lo contiene; qualche sito vicino al confine cade in un esagono di un'altra regione.",
    "Le centrali vengono da PyPSA powerplantmatching, che contiene dati dei contributori di OpenStreetMap (ODbL).",
  ]));

  // --- map ------------------------------------------------------------------------------------------------------
  const bubbles = ctx.bubbles("sites", {
    rMax: 24,
    tip: (b) => {
      const it = b.it, t = typeById.get(it.type);
      return `<b>${esc(it.name)}</b><br>${esc(t.name)} · <b>${esc(mw(it.value))}</b>${it.state ? ` · ${esc(it.state)}` : ""}${it.detail ? `<br><span class="sub">${esc(it.detail)}</span>` : ""}`;
    },
    onHover: (b) => table.setHot(b ? b.key : null),
    onClick: (b) => { table.setHot(b.key); flyTo(b.it); },
  });

  function visible() {
    return items.filter((it) => st.on.has(it.type) && (!st.min || (isMW(it.type) && fin(it.value) && it.value >= st.min)) && (!st.state || it.state === st.state));
  }

  function setState(abbr, fly = false) {
    st.state = abbr;
    stacks.setSelected(abbr);
    apply();
    if (abbr && fly) {
      const b = app.highlightBounds({ states: new Set([stateIdx.get(abbr)]) });
      if (b) frameBox(app, b, { pad: 30, maxScale: 2.6 });
    }
  }

  function apply() {
    const typesOn = st.min ? new Set([...st.on].filter(isMW)) : st.on;
    const all = typesOn.size === types.length && !st.min;
    ctx.setResourceFilter(all ? null : { types: new Set(typesOn), minValue: st.min || undefined });
    const vis = visible();
    table.setRows(vis);
    const mwVis = vis.filter((it) => isMW(it.type) && fin(it.value));
    const vMax = Math.max(1, ...items.filter((it) => isMW(it.type) && fin(it.value)).map((it) => it.value));
    bubbles.set(mwVis.map((it) => ({ key: it.key, x: it.x, y: it.y, value: it.value, color: typeById.get(it.type).color, it })), { vMax });
    const sIdx = st.state ? stateIdx.get(st.state) : null;
    link.base({ dimOthers: true, states: sIdx != null ? new Set([sIdx]) : undefined });
    stateChip.innerHTML = st.state
      ? `<span class="adv-fchip">Regione: <b>${esc(states[sIdx]?.name || st.state)}</b> · ${int(vis.length)} siti<button type="button" data-clear-state aria-label="Togli il filtro sulla regione">✕</button></span>`
      : "";
    const r = (v) => 24 * Math.sqrt(v / vMax);
    legendBox.innerHTML = sizeLegend([50, 300, 1500].filter((v) => v <= vMax * 1.2), r, (v) => `${int(v)} MW`, "Area del cerchio = potenza");
    mixBars.setSelected(st.on.size === 1 ? [...st.on][0] : null);
  }
  apply();

  return {
    onMapHover(h) {
      if (h.resource) {
        const it = items[res.items.indexOf(h.resource)];
        if (it) table.setHot(it.key);
      }
    },
    onEscape() {
      if (st.state) { setState(null); return true; }
      return false;
    },
    destroy() {},
  };
}
