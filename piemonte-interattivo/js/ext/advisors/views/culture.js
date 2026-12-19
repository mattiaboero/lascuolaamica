// Culture advisor ("Custode delle Meraviglie"): wonders by published rule (wonders.json: parchi nazionali, musei statali,
// atenei, Patrimonio UNESCO) and natural hazards (disasters.json v2: INGV earthquakes, CPTI15 historic earthquakes, DPC
// seismic zones, ISPRA landslide and flood exposure, GVP volcanoes).
import { esc, fin, el as mk } from "../core/util.js";
import { int, pct, count3, dec, dataNote } from "../core/fmt.js";
import { barList, shareBar } from "../core/charts.js";
import { createTable } from "../core/table.js";
import { section, tiles, segmented, mapPicker, sourcesHtml } from "../core/view.js";
import { rowsHighlight } from "../core/data.js";
import { frameBox, focusPoint } from "../core/frame.js";
import { AREA } from "../../../area.js";

// wonders.json kinds (the map sprites in render/art/sites.js fall back to landmark for kinds they do not know).
const KIND = {
  natural: { label: "Parchi nazionali", color: "#6aa84f" },
  coastal: { label: "Parchi costieri", color: "#4fb0a8" },
  monument: { label: "Musei e siti statali", color: "#c98fd0" },
  university: { label: "Atenei", color: "#4a86d6" },
  landmark: { label: "Patrimonio UNESCO", color: "#e0b54c" },
};
const RULE_TITLE = { national_park: "Parchi nazionali", park_unit: "Musei e siti statali", research_university: "Atenei", landmark: "Patrimonio UNESCO" };
const QUAKE_COLOR = { m4: "#e8b04a", m5: "#e8774a", m6: "#c2463d" };
const ZONE_COLOR = { z1: "#c2463d", z2: "#e8774a", z3: "#e8c27a", z4: "#cfd8c0" };
const HIST_COLOR = "#9a7bc9", VOLC_COLOR = "#e05a3a";

export async function mount(ctx) {
  const { app, data, el, link } = ctx;
  const disastersP = app.loadData("disasters").catch(() => null); // lazy: only this advisor needs it
  const won = await app.loadData("wonders");
  const { states: stLevel, counties } = data.levels;

  // --- headline -------------------------------------------------------------------------------------------------
  const wonders = (won?.wonders || []).map((w) => ({ ...w, key: w.id }));
  const byKind = (k) => wonders.filter((w) => w.kind === k).length;
  const byRule = (id) => wonders.filter((w) => w.rule === id).length;
  const nat = won?.national || {};
  const tileEl = mk("div");
  el.appendChild(tileEl);
  const drawTiles = (dis) => {
    const eq = dis?.earthquakes;
    tileEl.innerHTML = tiles([
      { label: "Meraviglie", value: int(wonders.length), sub: `${byRule("national_park")} parchi · ${byRule("park_unit")} musei e siti · ${byRule("research_university")} atenei · ${byRule("landmark")} UNESCO` },
      { label: "Visitatori dei musei statali", value: count3(nat.museum_visitors), sub: `tutti i musei statali, ${esc(nat.museum_year ?? "")}` },
      eq?.map
        ? { label: "Terremoti M ≥ 4", value: int(eq.map.rows?.length), sub: `dal ${esc((eq.window || [])[0]?.slice(0, 4) || "1985")}, entro ${int(eq.radius_km)} km da un comune` }
        : { label: `Siti UNESCO ${AREA.in}`, value: int(nat.unesco_sites), sub: "Patrimonio mondiale" },
    ]);
  };
  drawTiles(null);

  // --- map colour -----------------------------------------------------------------------------------------------
  const mapRow = mk("div", "adv-sec adv-mapsec");
  el.appendChild(mapRow);
  const have = new Set(); // picker options whose lens exists
  const lensOpt = (value, id, label) => (app.lensById?.get(id) ? (have.add(value), [{ value, label, lens: () => id }]) : []);
  const picker = mapPicker(ctx, mapRow, {
    value: "terrain",
    options: [
      { value: "terrain", label: "Terreno", lens: () => null },
      ...lensOpt("tour", "tourism", "Turismo"),
      ...lensOpt("dis", "disasters", "Terremoti"),
      ...lensOpt("qd", "quake_density", "Sismicità"),
      ...lensOpt("seis", "seismic", "Zona sismica"),
      ...lensOpt("slide", "landslide", "Frane"),
      ...lensOpt("flood", "flood", "Alluvioni"),
    ],
  });
  const pick = (v) => { if (have.has(v)) picker.set(v); };

  // --- wonders --------------------------------------------------------------------------------------------------
  let wonderBars = [];
  const bubbles = ctx.bubbles("wonders", {
    rMax: 9, minR: 9, alpha: 0.28,
    tip: (b) => `<b>${esc(b.it.name)}</b><br>${esc(RULE_TITLE[b.it.rule] || KIND[b.it.kind]?.label || b.it.kind)}${b.it.curated || !fin(b.it.rank) ? "" : ` n. ${b.it.rank}`} · ${esc(metricText(b.it))}${b.it.curated ? `<br><span class="sub">scelto dal progetto, non ordinato da un dato</span>` : ""}`,
    onHover: (b) => { for (const w of wonderBars) w.setHot(b ? b.key : null); },
    onClick: (b) => flyTo(b.it),
  });
  if (won && wonders.length) {
    const wBody = section(el, { title: "Meraviglie", kicker: "Ognuna scelta da una regola pubblicata", note: "Passa sopra una meraviglia per trovarla sulla mappa; clic per volarci. I parchi sono ordinati per superficie, i musei per visitatori, gli atenei per iscritti; i siti UNESCO sono una scelta del progetto." });
    let kind = "all";
    segmented(wBody, {
      label: "Tipo", value: kind,
      options: [{ value: "all", label: "Tutte" }, ...Object.entries(KIND).filter(([k]) => byKind(k)).map(([k, v]) => ({ value: k, label: v.label }))],
      onChange: (v) => { kind = v; drawWonders(); },
    });
    const wHost = mk("div");
    wBody.appendChild(wHost);
    function drawWonders() {
      wHost.innerHTML = "";
      wonderBars = [];
      const vis = wonders.filter((w) => kind === "all" || w.kind === kind);
      for (const rule of won.rules || []) {
        const list = vis.filter((w) => w.rule === rule.id);
        if (!list.length) continue;
        const title = RULE_TITLE[rule.id] || rule.id;
        wHost.insertAdjacentHTML("beforeend", `<h4 class="adv-h4">${esc(title)}</h4><p class="adv-note adv-rule">${esc(rule.text)}</p>`);
        const host = mk("div");
        wHost.appendChild(host);
        wonderBars.push(barList(host, {
          rank: !rule.curated, compact: true, ariaLabel: title,
          rows: list.map((w) => ({ key: w.key, label: w.short || w.name, full: w.name, sub: w.state, value: val(w), text: metricText(w), color: KIND[w.kind]?.color })),
          onHover: (r) => {
            const w = r ? wonders.find((x) => x.key === r.key) : null;
            link.hover(w ? { cells: new Set(w.cells && w.cells.length ? w.cells : w.cell != null ? [w.cell] : []), label: w.short || w.name } : null);
            bubbles.setHot(w ? w.key : null);
          },
          onClick: (r) => flyTo(wonders.find((x) => x.key === r.key)),
        }));
      }
      bubbles.set(vis.filter((w) => fin(w.x) && fin(w.y)).map((w) => ({ key: w.key, x: w.x, y: w.y, value: 1, color: KIND[w.kind]?.color || "#ccc", it: w })), { vMax: 1 });
    }
    drawWonders();
    wBody.insertAdjacentHTML("beforeend", `<p class="adv-note">Sulla mappa: ${Object.entries(KIND).filter(([k]) => byKind(k)).map(([, v]) => `<i class="dot" style="background:${v.color}"></i>${esc(v.label.toLowerCase())}`).join(" · ")}. Gli esagoni dei parchi sono approssimati.</p>`);
  } else el.insertAdjacentHTML("beforeend", `<p class="adv-empty pad">wonders.json non è stato generato.</p>`);
  function flyTo(w) {
    if (!w) return;
    if (w.cells && w.cells.length > 2) {
      const b = app.highlightBounds({ cells: new Set(w.cells) });
      if (b) return frameBox(app, b, { pad: 60, maxScale: 3 });
    }
    flyToPoint(w);
  }
  function flyToPoint(p) {
    if (!p || !fin(p.x) || !fin(p.y)) return;
    focusPoint(app, p.x, p.y, Math.min(app.cam.maxScale, Math.max(app.cam.scale, (app.cam.fitScale || 1) * 3.2)));
  }

  // --- natural hazards (lazy) -----------------------------------------------------------------------------------
  const dSec = section(el, { title: "Rischi naturali", kicker: "INGV · DPC · ISPRA · GVP" });
  dSec.innerHTML = `<p class="adv-loading">Lettura dei dati su terremoti, frane e alluvioni…</p>`;
  const srcEl = mk("div");
  el.appendChild(srcEl);
  const drawSources = (dis) => {
    const eq = dis?.earthquakes;
    srcEl.innerHTML = sourcesHtml(data, [...(won?.sources || []), ...(dis?.sources || ["ingv_quakes", "cpti15", "dpc_seismic", "ispra_idrogeo", "volcanoes"])], [
      "I parchi nazionali sono ordinati per superficie a terra: in Italia non esiste una statistica nazionale dei visitatori. I loro esagoni sono approssimati, perché i confini ufficiali non sono scaricabili.",
      "I visitatori contano solo i musei e i siti statali (MiC): mancano i Musei Vaticani, i musei civici ed ecclesiastici e i siti gestiti da Sicilia, Valle d'Aosta e Trentino-Alto Adige.",
      "I siti UNESCO sono una scelta del progetto, non una classifica. Dati UNESCO e Wikipedia: CC BY-SA 4.0.",
      `I terremoti contano le scosse vicine, non i danni${fin(eq?.deep_excluded) ? `; ${int(eq.deep_excluded)} terremoti più profondi di ${int(eq.max_depth_km)} km (la placca sotto il Tirreno) sono esclusi` : ""}.`,
      "La zona sismica è una classe amministrativa per le norme edilizie, non una previsione.",
      "Frane e alluvioni: esposizione modellata da ISPRA (residenti del censimento 2021), non danni avvenuti.",
      "I vulcani sono quelli dell'Olocene del catalogo GVP; le zone rosse della Protezione Civile non sono incluse.",
    ]);
  };
  drawSources(null);
  let dState = null, dCounty = null, haz = null;
  // The hazard records arrive after the rest of the dashboard is up (the view may be gone by then).
  disastersP.then((dis) => {
    if (!active()) return;
    if (!dis) dSec.innerHTML = `<p class="adv-empty">disasters.json non è stato generato.</p>`;
    else drawDisasters(dis);
    drawTiles(dis);
    drawSources(dis);
  });

  function drawDisasters(D) {
    dSec.innerHTML = "";
    const eq = D.earthquakes || {}, hist = D.historic || {}, seis = D.seismic || {}, hyd = D.hydro || {}, volc = D.volcanoes || {};
    const colIdx = (block) => Object.fromEntries((block?.columns || []).map((k, j) => [k, j]));
    const qi = colIdx(eq.counties), hi = colIdx(hyd.counties), mi = colIdx(eq.map), si = colIdx(hist.map);
    const qRows = new Map((eq.counties?.rows || []).map((r) => [r[qi.geoid], r]));
    const hRows = new Map((hyd.counties?.rows || []).map((r) => [r[hi.geoid], r]));
    const countyRows = (pred) => (counties ? counties.rows.filter(pred) : []);

    // Map circles: recent epicentres, historic earthquakes or volcanoes.
    haz = ctx.bubbles("hazards", {
      rMax: 12, minR: 3, alpha: 0.55,
      tip: (b) => b.it.tip,
      onClick: (b) => flyToPoint(b.it),
    });
    const mapRowsOf = (block, ix) => (block?.rows || []).map((r) => Object.fromEntries(Object.entries(ix).map(([k, j]) => [k, r[j]])));
    const quakes = mapRowsOf(eq.map, mi), histQ = mapRowsOf(hist.map, si);
    const qType = (m) => (m >= 6 ? "m6" : m >= 5 ? "m5" : "m4");
    const LAYERS = {
      none: () => [],
      quakes: () => quakes.filter((q) => fin(q.x) && fin(q.y) && fin(q.mag)).map((q, i) => ({
        key: `q${i}`, x: q.x, y: q.y, value: 10 ** (0.5 * (q.mag - 4)), color: QUAKE_COLOR[qType(q.mag)],
        it: { x: q.x, y: q.y, tip: `<b>M ${dec(q.mag, 1)}</b> · ${esc(itDate(q.date))}<br>${esc(q.place || "")}${fin(q.depth_km) ? ` · ${int(q.depth_km)} km di profondità` : ""}` },
      })),
      historic: () => histQ.filter((q) => fin(q.x) && fin(q.y)).map((q, i) => ({
        key: `h${i}`, x: q.x, y: q.y, value: 10 ** (0.5 * ((fin(q.mw) ? q.mw : 5.5) - 5.5)), color: HIST_COLOR,
        it: { x: q.x, y: q.y, tip: `<b>${esc(q.area || "")}</b> · ${esc(itDate(q.date))}<br>Mw ${dec(q.mw, 1)}${fin(q.io) ? ` · intensità ${dec(q.io, 1)} MCS` : ""}` },
      })),
      volcanoes: () => (volc.items || []).filter((v) => fin(v.x) && fin(v.y)).map((v) => ({
        key: v.id, x: v.x, y: v.y, value: 1, color: VOLC_COLOR,
        it: { x: v.x, y: v.y, tip: `<b>${esc(v.name)}</b> · ${esc(v.type || "")}<br>${fin(v.elevation_m) ? `${int(v.elevation_m)} m · ` : ""}ultima eruzione: ${esc(eruption(v.last_eruption_year))}${v.submarine ? " · sottomarino" : ""}` },
      })),
    };
    const onMapOpts = [{ value: "none", label: "Nessuno" }, { value: "quakes", label: "Epicentri M ≥ 4" }, { value: "historic", label: "Storici" }];
    if (volc.items?.length) onMapOpts.push({ value: "volcanoes", label: "Vulcani" });
    segmented(dSec, {
      label: "Sulla mappa", value: "none", options: onMapOpts,
      onChange: (v) => haz.set(LAYERS[v](), { vMax: v === "quakes" ? 10 ** (0.5 * 3) : v === "historic" ? 10 ** (0.5 * 2) : 1 }),
    });

    // Recent earthquakes (INGV).
    const types = eq.types || [];
    const natType = {};
    for (const s of Object.values(eq.states || {})) for (const [k, v] of Object.entries(s.by_type || {})) natType[k] = (natType[k] || 0) + (v || 0);
    dSec.insertAdjacentHTML("beforeend", `<h4 class="adv-h4">Terremoti dal ${esc(itDate((eq.window || [])[0]))} (INGV)</h4><p class="adv-note">${esc(eq.rule || "")}</p>`);
    const typeCounties = (id) => countyRows((r) => (qRows.get(r.key)?.[qi[id]] || 0) > 0);
    shareBar(dSec, {
      parts: types.map((t) => ({ key: t.id, label: t.name, value: natType[t.id] || 0, color: QUAKE_COLOR[t.id] || "#999", text: int(natType[t.id] || 0) })),
      onHover: (p) => link.hover(p && counties ? rowsHighlight(counties, typeCounties(p.key), { dim: true, label: `Comuni con un terremoto ${p.label} entro ${int(eq.radius_km)} km` }) : null),
      onClick: () => pick("dis"),
    });
    const strongest = (eq.strongest || []).map((q, i) => ({ ...q, key: `s${i}` }));
    if (strongest.length) {
      dSec.insertAdjacentHTML("beforeend", `<h4 class="adv-h4">I più forti</h4>`);
      barList(dSec, {
        rank: true, compact: true, ariaLabel: "Terremoti più forti",
        rows: strongest.map((q) => ({ key: q.key, label: q.place || "", value: q.mag, text: `M ${dec(q.mag, 1)}`, sub: `${itDate(q.date)} · ${q.state || ""}`, color: QUAKE_COLOR[qType(q.mag)] })),
        onClick: (r) => flyToPoint(strongest.find((q) => q.key === r.key)),
      });
    }

    // By region: recent and historic earthquakes, seismic zones, hydro exposure.
    const zonePop = (z) => (z ? ["pop_z1", "pop_z2", "pop_z3", "pop_z4"].reduce((a, k) => a + (z[k] || 0), 0) : 0);
    const share12 = (z) => { const t = zonePop(z); return t ? ((z.pop_z1 || 0) + (z.pop_z2 || 0)) / t : null; };
    const hShare = (h, k) => (h && fin(h[k]) && h.pop > 0 ? h[k] / h.pop : null);
    const sRows = stLevel.rows.map((row) => {
      const a = row.key, q = eq.states?.[a], hs = hist.states?.[a], z = seis.states?.[a], h = hyd.states?.[a];
      return { key: a, name: row.name, row, total: q?.total ?? null, max: q?.max || null, hist: hs?.count ?? null, histMax: hs?.max_mw ?? null, z12: share12(z), slide: hShare(h, "pop_landslide_p3p4"), flood: hShare(h, "pop_flood_p2") };
    });
    dSec.insertAdjacentHTML("beforeend", `<h4 class="adv-h4">Per regione</h4>`);
    dState = createTable(dSec, {
      caption: "Rischi per regione", rank: true, maxHeight: 260, search: "Cerca regioni",
      rows: sRows,
      columns: [
        { key: "name", label: "Regione", align: "l", width: "minmax(0,1.4fr)", value: (r) => r.name, text: (r) => r.name },
        { key: "total", label: "M ≥ 4", value: (r) => r.total, text: (r) => int(r.total), title: `Terremoti M ≥ 4 con epicentro nella regione, dal ${(eq.window || [])[0]?.slice(0, 4) || ""}`, tip: (r) => (r.max ? `Il più forte: M ${dec(r.max.mag, 1)}, ${itDate(r.max.date)}, ${r.max.place}` : "Nessun terremoto M ≥ 4"), bar: { max: Math.max(...sRows.map((r) => r.total || 0), 1), color: "rgba(232,119,74,.3)" } },
        { key: "hist", label: "Storici", value: (r) => r.hist, text: (r) => int(r.hist), title: `Terremoti storici CPTI15 (${(hist.years || []).join("–")})`, tip: (r) => (fin(r.histMax) ? `Mw massima ${dec(r.histMax, 1)}` : "Nessun terremoto storico"), hideBelow: 380 },
        { key: "z12", label: "Zona 1-2", value: (r) => r.z12, text: (r) => pct(r.z12, 0), title: "Residenti in comuni di zona sismica 1 o 2" },
        { key: "slide", label: "Frane", value: (r) => r.slide, text: (r) => pct(r.slide), title: "Residenti in aree a pericolosità da frana P3-P4", hideBelow: 420 },
        { key: "flood", label: "Alluvioni", value: (r) => r.flood, text: (r) => pct(r.flood), title: "Residenti nello scenario di alluvione P2", hideBelow: 420 },
      ],
      sort: { key: "total", dir: "desc" },
      onHover: (r) => link.hover(r?.row ? rowsHighlight(stLevel, [r.row], { dim: true }) : null),
      onClick: (r) => { if (r.row) stLevel.focus(r.row); },
    });

    // Comuni with the most nearby earthquakes.
    if (counties && qRows.size) {
      dSec.insertAdjacentHTML("beforeend", `<h4 class="adv-h4">Comuni con più terremoti vicini</h4>`);
      const rows = counties.rows.filter((r) => (qRows.get(r.key)?.[qi.total] || 0) > 0).map((r) => ({ ...r, qx: qRows.get(r.key) }));
      dCounty = createTable(dSec, {
        caption: "Comuni per terremoti vicini", rank: true, maxHeight: 240, search: "Cerca comuni", rows,
        columns: [
          { key: "name", label: "Comune", align: "l", width: "minmax(0,1.6fr)", value: (r) => r.name, html: (r) => `${esc(r.name)} <span class="sub">${esc(r.sub)}</span>` },
          { key: "total", label: "M ≥ 4", value: (r) => r.qx[qi.total], text: (r) => int(r.qx[qi.total]), bar: { max: Math.max(...rows.map((r) => r.qx[qi.total] || 0), 1), color: "rgba(207,106,74,.3)" } },
          { key: "max", label: "Max", value: (r) => r.qx[qi.max_mag], text: (r) => (fin(r.qx[qi.max_mag]) ? `M ${dec(r.qx[qi.max_mag], 1)}` : "n.d."), hideBelow: 380 },
          { key: "last", label: "Ultimo", align: "l", width: "84px", value: (r) => r.qx[qi.last_date], text: (r) => itDate(r.qx[qi.last_date]) },
        ],
        sort: { key: "total", dir: "desc" },
        onHover: (r) => link.hover(r ? rowsHighlight(counties, [counties.byKey.get(r.key)]) : null),
        onClick: (r) => counties.focus(counties.byKey.get(r.key)),
      });
    }

    // The last 12 months.
    const recent = eq.recent || [];
    if (recent.length) {
      dSec.insertAdjacentHTML("beforeend", `<h4 class="adv-h4">Negli ultimi ${Math.round((eq.recent_days || 365) / 30)} mesi (al ${esc(itDate(eq.as_of))})</h4>`);
      createTable(dSec, {
        caption: "Terremoti recenti", maxHeight: 220, rowKey: (r) => r.id,
        rows: recent,
        columns: [
          { key: "date", label: "Data", align: "l", width: "84px", value: (r) => r.date, text: (r) => itDate(r.date) },
          { key: "state", label: "Reg.", align: "l", width: "40px", value: (r) => r.state, text: (r) => r.state || "n.d." },
          { key: "place", label: "Dove", align: "l", width: "minmax(0,1.6fr)", value: (r) => r.place, html: (r) => `<i class="dot" style="background:${QUAKE_COLOR[r.type] || "#999"}"></i>${esc(r.place || "")}`, tip: (r) => `${r.place}${fin(r.depth_km) ? `, ${int(r.depth_km)} km di profondità` : ""}` },
          { key: "mag", label: "M", value: (r) => r.mag, text: (r) => dec(r.mag, 1) },
        ],
        sort: { key: "date", dir: "desc" },
        onHover: (r) => {
          if (!r) return link.hover(null);
          const rows = counties ? (r.counties || []).map((g) => counties.byKey.get(g)).filter(Boolean) : [];
          const i = stLevel.byKey.get(r.state)?.ref;
          link.hover(rows.length ? rowsHighlight(counties, rows, { dim: true, label: `${r.place}, M ${dec(r.mag, 1)}` }) : i != null ? { states: new Set([i]), dimOthers: true, label: r.state } : null);
        },
        onClick: (r) => {
          const rows = counties ? (r.counties || []).map((g) => counties.byKey.get(g)).filter(Boolean) : [];
          const b = rows.length ? app.highlightBounds(counties.highlight(rows)) : null;
          if (b) frameBox(app, b, { pad: 50, maxScale: 2.6 });
        },
      });
    }

    // Historic earthquakes (CPTI15).
    const cent = hist.national?.by_century || [];
    if (cent.length) {
      dSec.insertAdjacentHTML("beforeend", `<h4 class="adv-h4">Terremoti storici, ${(hist.years || []).join("–")} (CPTI15)</h4><p class="adv-note">${esc(hist.rule || "")}</p>`);
      dSec.appendChild(columnChart(cent, (c) => c.events, (c) => `secolo ${roman(c.century)}: ${int(c.events)} terremoti`, (c) => `sec. ${roman(c.century)}`));
      const hs = (hist.national?.strongest || []).map((q, i) => ({ ...q, key: `hs${i}` }));
      if (hs.length) {
        barList(dSec, {
          rank: true, compact: true, ariaLabel: "Terremoti storici più forti",
          rows: hs.slice(0, 10).map((q) => ({ key: q.key, label: q.name, value: q.mw, text: `Mw ${dec(q.mw, 1)}`, sub: `${itDate(q.date)} · ${q.state || "n.d."}`, color: HIST_COLOR })),
          onClick: (r) => flyToPoint(hs.find((q) => q.key === r.key)),
        });
      }
    }

    // Seismic zones (DPC).
    const zn = seis.national;
    if (zn) {
      const zones = seis.zones || [];
      const tot = zonePop(zn);
      dSec.insertAdjacentHTML("beforeend", `<h4 class="adv-h4">Zone sismiche: residenti al ${esc(seis.pop_year ?? "")}</h4><p class="adv-note">${esc(seis.rule || "")}</p>`);
      const zoneCounties = (id) => countyRows((r) => hRows.get(r.key)?.[hi.seismic_zone] === id);
      shareBar(dSec, {
        parts: zones.map((z) => ({ key: z.id, label: z.name, value: zn[`pop_${z.id}`] || 0, color: ZONE_COLOR[z.id] || "#999", text: `${count3(zn[`pop_${z.id}`])} (${pct(tot ? (zn[`pop_${z.id}`] || 0) / tot : null, 0)})` })),
        onHover: (p) => link.hover(p && counties ? rowsHighlight(counties, zoneCounties(p.key), { dim: true, label: `Comuni in ${p.label}` }) : null),
        onClick: () => pick("seis"),
      });
      dSec.insertAdjacentHTML("beforeend", `<p class="adv-note">${zones.map((z) => `<b>${esc(z.name)}</b>: ${int(zn[z.id])} comuni, ${esc(z.description || "")}`).join(" · ")}.</p>`);
    }

    // Landslides and floods (ISPRA).
    const hn = hyd.national;
    if (hn) {
      dSec.insertAdjacentHTML("beforeend", `<h4 class="adv-h4">Frane e alluvioni (ISPRA)</h4>`);
      dSec.insertAdjacentHTML("beforeend", tiles([
        { label: "Residenti in aree a frana", value: count3(hn.pop_landslide_p3p4), sub: `${pct(hShare(hn, "pop_landslide_p3p4"))} · pericolosità P3-P4` },
        { label: "Alluvione media (P2)", value: count3(hn.pop_flood_p2), sub: `${pct(hShare(hn, "pop_flood_p2"))} dei residenti` },
        { label: "Alluvione elevata (P3)", value: count3(hn.pop_flood_p3), sub: `${pct(hShare(hn, "pop_flood_p3"))} dei residenti` },
      ]) + `<p class="adv-note">${esc(hyd.rule || "")}</p>`);
      const lensBtns = mk("div", "adv-row");
      lensBtns.innerHTML = `<button type="button" class="adv-mini" data-l="slide">Mappa delle frane</button><button type="button" class="adv-mini" data-l="flood">Mappa delle alluvioni</button>`;
      lensBtns.addEventListener("click", (e) => { const l = e.target.closest("[data-l]")?.dataset.l; if (l) pick(l); });
      dSec.appendChild(lensBtns);
    }

    // Volcanoes (GVP).
    const vol = (volc.items || []).map((v) => ({ ...v, key: v.id }));
    if (vol.length) {
      dSec.insertAdjacentHTML("beforeend", `<h4 class="adv-h4">Vulcani</h4><p class="adv-note">${esc(dataNote(volc.rule))}</p>`);
      createTable(dSec, {
        caption: "Vulcani attivi nell'Olocene", maxHeight: 240, rows: vol,
        columns: [
          { key: "name", label: "Vulcano", align: "l", width: "minmax(0,1.4fr)", value: (v) => v.name, html: (v) => `<i class="dot" style="background:${VOLC_COLOR}"></i>${esc(v.name)} <span class="sub">${esc(v.type || "")}</span>` },
          { key: "state", label: "Reg.", align: "l", width: "40px", value: (v) => v.state, text: (v) => v.state || "mare" },
          { key: "elev", label: "Quota", value: (v) => v.elevation_m, text: (v) => (fin(v.elevation_m) ? `${int(v.elevation_m)} m` : "n.d."), title: "Elevazione della vetta (negativa: sotto il livello del mare)", hideBelow: 380 },
          { key: "last", label: "Ultima eruzione", value: (v) => v.last_eruption_year ?? -1e9, text: (v) => eruption(v.last_eruption_year) },
        ],
        sort: { key: "last", dir: "desc" },
        onHover: (v) => link.hover(v && v.cell >= 0 ? { cells: new Set([v.cell]), label: v.name } : null),
        onClick: (v) => flyToPoint(v),
      });
    }
  }

  const api = {
    onMapHover(h) {
      const owner = h.cell >= 0 ? app.w.raw.owner[h.cell] : -1;
      const sr = owner >= 0 ? stLevel.rows[owner] : null;
      dState?.setHot(sr ? sr.key : null, false);
      const c = h.cell >= 0 && counties ? counties.rowAtCell(h.cell) : null;
      dCounty?.setHot(c ? c.key : null, false);
      if (h.item?.kind === "wonder") for (const w of wonderBars) w.setHot(h.item.data?.id ?? null);
    },
    onMapClick(ev) {
      if (ev.item?.kind !== "wonder") return false;
      flyTo(wonders.find((w) => w.id === ev.item.data?.id));
      return true;
    },
  };
  return api;

  function active() { return el.isConnected; }
}

const val = (w) => {
  const m = w.metrics || {};
  if (w.kind === "university") return m.enrollment;
  if (w.kind === "natural" || w.kind === "coastal") return m.area_km2;
  if (w.kind === "monument") return m.visits;
  return null;
};

function metricText(w) {
  const m = w.metrics || {};
  if (w.kind === "university") return fin(m.enrollment) ? `${count3(m.enrollment)} iscritti` : "n.d.";
  if (w.kind === "natural" || w.kind === "coastal") return fin(m.area_km2) ? `${int(m.area_km2)} km²` : "n.d.";
  if (fin(m.visits)) return `${count3(m.visits)} visitatori`;
  return fin(m.designated) ? `UNESCO dal ${m.designated}` : "Patrimonio UNESCO";
}

/** ISO date "2016-10-30" → "30/10/2016" (partial dates keep what they have). */
const itDate = (s) => (s ? String(s).split("-").reverse().join("/") : "n.d.");
/** GVP last eruption year: negative = BC, null = undated. */
const eruption = (y) => (y == null ? "non datata" : y < 0 ? `${int(-y)} a.C.` : String(y));
const roman = (n) => {
  let s = "";
  for (const [v, r] of [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]]) while (n >= v) { s += r; n -= v; }
  return s;
};

/** A small SVG column chart (one column per item). */
function columnChart(items, val, label, tick) {
  const W = 400, H = 110, m = { l: 4, r: 4, t: 6, b: 18 };
  const max = Math.max(1, ...items.map(val));
  const bw = (W - m.l - m.r) / items.length;
  const div = document.createElement("div");
  div.className = "adv-hist adv-cols-chart";
  div.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="100%" preserveAspectRatio="none" role="img" aria-label="Eventi per periodo">
    ${items.map((it, i) => { const h = (val(it) / max) * (H - m.t - m.b); return `<g class="bin"><rect class="hit" x="${(m.l + i * bw).toFixed(2)}" y="${m.t}" width="${bw.toFixed(2)}" height="${H - m.t - m.b}"/><rect class="bar" x="${(m.l + i * bw + 0.4).toFixed(2)}" y="${(H - m.b - h).toFixed(2)}" width="${Math.max(0.5, bw - 0.8).toFixed(2)}" height="${h.toFixed(2)}" fill="${HIST_COLOR}"/><title>${esc(label(it))}</title></g>`; }).join("")}
    <line x1="${m.l}" x2="${W - m.r}" y1="${H - m.b + 0.5}" y2="${H - m.b + 0.5}" class="axis"/>
    <text x="${m.l}" y="${H - 5}" class="tick">${esc(tick(items[0]))}</text><text x="${W - m.r}" y="${H - 5}" text-anchor="end" class="tick">${esc(tick(items[items.length - 1]))}</text>
    <text x="${m.l + 2}" y="${m.t + 9}" class="tick">max ${max}</text>
  </svg>`;
  return div;
}
