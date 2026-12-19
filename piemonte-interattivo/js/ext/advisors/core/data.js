// The advisors' data model: three "levels" (states = regioni, metros = SLL, counties = comuni) of rows with typed fields, plus the links
// between rows and the hex map (row → highlight, cell → row). Built once from app.data (counties.json optional).
//
//   level = {id, label, noun, rows: [row], fields: [field], field(key), value(row, key),
//            highlight(rows, opts) → app.state.highlight, rowAtCell(cell) → row | null, focus(row), byKey: Map}
//   row   = {key, name, sub, level, ref, v: {fieldKey: value}}
//   field = {key, label, format, unit, higher_is, source, description, lens?, group, derived?}
import { fin, ratio } from "./util.js";
import { num, dataNote } from "./fmt.js";
import { frameBox } from "./frame.js";
import { AREA, u } from "../../../area.js";

// counties.json column → lenses.json id (the lens button beside a field).
const COUNTY_LENS = {
  density: "density", income: "income", poverty: "poverty", median_age: "age", foreign_born: "foreign_born",
  bachelors: "bachelors", commute: "commute", homeownership: "homeownership", unemployment: "unemployment", empty_homes: "empty_homes",
  amenities: "amenities", tourism: "tourism", disasters: "disasters", quake_density: "quake_density", seismic_zone: "seismic",
  landslide: "landslide", flood: "flood", growth: "growth", aging_index: "aging_index", forest: "forest", crop: "farmland", developed: "developed",
};
// Comune measures we can roll up to regions and SLL as population-weighted means. `unemployment` is not rolled up:
// regions and SLL carry the exact census rate (unemployed ÷ labour force summed over their comuni). `growth` neither:
// it needs its own base years (cities/states have it).
const ROLLUP = ["density", "poverty", "median_age", "foreign_born", "bachelors", "commute", "homeownership", "empty_homes", "amenities", "landslide", "flood", "aging_index"];
// Rolled-up means that only approximate the area's true value (a median, a mean of an index or of a ratio).
const APPROX = new Set(["median_age", "amenities", "aging_index"]);
// Comune counts summed to regions and SLL, with their share recomputed from the implied denominators
// (count ÷ share = the comune's base population). None in the Italian data (usaciv: veterans, armed forces).
const SUMS = [];
// WorldCover has no pasture class: states.land.pasture is always null, so it is not listed.
const LAND_KEYS = ["forest", "crop", "grass", "shrub", "wetland", "developed"];
export const LAND_LABEL = {
  forest: "Boschi", crop: "Coltivi", pasture: "Pascoli", grass: "Prati e pascoli", shrub: "Macchia e arbusteti", wetland: "Zone umide", developed: "Urbanizzato",
};
export const LAND_COLOR = {
  forest: "#3f7a3a", crop: "#d2c457", pasture: "#93b852", grass: "#b9b06a", shrub: "#c9a874", wetland: "#4f9a86", developed: "#9a8f9e",
};
export { LAND_KEYS };

export function buildData(app) {
  const { cities = [], states = [], nation = {}, counties, resources, sources = [] } = app.data;
  const w = app.w;
  const grid = w.grid;
  const owner = w.raw.owner;
  const countyOf = w.raw.county || [];
  const n = grid.size;

  // --- cell indexes ---------------------------------------------------------------------------------------------
  const stateCells = new Map();
  const countyCells = new Map();
  for (let i = 0; i < n; i++) {
    const o = owner[i];
    if (!(o >= 0)) continue;
    if (!stateCells.has(o)) stateCells.set(o, []);
    stateCells.get(o).push(i);
    const c = countyOf[i];
    if (c >= 0) {
      if (!countyCells.has(c)) countyCells.set(c, []);
      countyCells.get(c).push(i);
    }
  }
  // cell → metro: footprints, smaller metros first so a bigger metro's majority wins; then every city's own cell.
  const cellMetro = new Map();
  for (let k = cities.length - 1; k >= 0; k--) for (const cell of cities[k].footprint || []) cellMetro.set(cell, cities[k]);
  for (const c of cities) if (c.cell != null) cellMetro.set(c.cell, c);

  const srcTitle = new Map(sources.map((s) => [s.id, s]));
  const nat = nation.nation || {};
  const notes = nation.notes || {};
  const vintage = nation.vintage || "ISTAT";
  const countyVintage = counties?.vintage || "ISTAT";

  // --- fields ---------------------------------------------------------------------------------------------------
  // Group names are shown as-is (Explorer menus).
  const F = (key, label, format, o = {}) => ({ key, label, format, unit: o.unit || null, higher_is: o.higher_is || "neutral", source: o.source || "", description: o.description || "", lens: o.lens || null, group: o.group || "Economia", derived: !!o.derived });
  // Rent, home value and rent burden are always null in the Italian data (no comune source): not listed.
  const econFields = () => [
    F("population", "Popolazione", "int", { unit: "abitanti", source: "istat_posas", group: "Persone", description: notes.population || "Residenti (ISTAT POSAS).", lens: "density" }),
    F("growth", "Crescita", "signed", { unit: "variazione della popolazione", higher_is: "neutral", source: "istat_posas", group: "Persone", description: `${notes.growth || `Variazione dei residenti ${(nat.growth_years || []).join("-")}.`} Stessi confini comunali nei due anni.`, lens: "growth" }),
    F("gdp", "PIL", "money", { unit: "€ l'anno", source: "eurostat", description: `${nation.gdp_vintage || "Eurostat"}: ${notes.gdp || "PIL in euro correnti."} Contato dove si lavora.` }),
    F("gdp_pc", "PIL pro capite", "eur", { unit: "€ per residente", higher_is: "good", source: "eurostat", description: `PIL ÷ residenti (PIL ${nat.gdp_year || 2023} ÷ popolazione al 1° gennaio 2026): anni diversi, solo un ordine di grandezza.` }),
    F("median_income", "Reddito", "eur", { unit: "reddito mediano per dichiarante", higher_is: "good", source: "mef_irpef", group: "Prosperità", description: notes.median_income || "Reddito mediano per dichiarante (MEF IRPEF).", lens: "income" }),
    F("unemployment", "Disoccupazione", "pct", { unit: "disoccupati ÷ forze di lavoro", higher_is: "bad", source: "istat_census", group: "Prosperità", description: notes.unemployment || "Disoccupati ÷ forze di lavoro (Censimento 2011).", lens: "unemployment" }),
    F("employed", "Occupati", "int", { unit: "occupati residenti", source: "istat_census", description: notes.employed || "Occupati residenti (Censimento 2011)." }),
    ...(nation.yields || []).filter((y) => y.unit === "workers").map((y) => F(`y_${y.key}`, `${y.label} (lavoratori)`, "int", { unit: "lavoratori", source: "istat_asia", group: "Rese", description: y.description })),
  ];
  const rollupFields = () => counties ? [...ROLLUP.map((k) => {
    const f = counties.fields.find((x) => x.key === k);
    if (!f) return null;
    const approx = APPROX.has(k);
    return F(k, f.label + (approx ? " ≈" : ""), f.format, {
      unit: f.unit, higher_is: f.higher_is, source: f.source || "", group: groupOf(k), lens: COUNTY_LENS[k],
      description: k === "density" ? "Residenti ÷ superficie, sommati sui comuni che ne fanno parte (ISTAT)."
        : `${f.description} Media dei comuni ponderata per i residenti${approx ? " (un'approssimazione: non è il dato proprio dell'area)" : ""}.`,
      derived: true,
    });
  }), ...SUMS.flatMap(([n, p]) => {
    const fn = counties.fields.find((x) => x.key === n), fp = counties.fields.find((x) => x.key === p);
    if (!fn || !fp) return [];
    return [
      F(n, fn.label, fn.format, { unit: fn.unit, source: fn.source, group: groupOf(n), description: `${fn.description} Somma sui comuni.`, derived: true }),
      F(p, fp.label, fp.format, { unit: fp.unit, source: fp.source, group: groupOf(p), lens: COUNTY_LENS[p], description: `${fp.description} Somma dei comuni ÷ somma delle loro basi.`, derived: true }),
    ];
  })].filter(Boolean) : [];

  // --- roll-ups from counties -------------------------------------------------------------------------------------
  const roll = { states: new Map(), metros: new Map() };
  const cRows = [];
  if (counties) {
    const col = Object.fromEntries(counties.columns.map((k, j) => [k, j]));
    counties.rows.forEach((r, i) => cRows.push({ r, i }));
    const add = (map, key, r) => {
      if (key == null) return;
      let a = map.get(key);
      if (!a) map.set(key, (a = { pop: 0, land: 0, s: {}, wt: {}, n: {}, d: {}, dn: {}, dp: {}, zp: {} }));
      const pop = r[col.population];
      if (fin(pop)) a.pop += pop;
      if (fin(r[col.land_km2])) a.land += r[col.land_km2];
      for (const k of ROLLUP) {
        if (k === "density") continue;
        const v = r[col[k]];
        if (fin(v) && fin(pop) && pop > 0) {
          a.s[k] = (a.s[k] || 0) + v * pop;
          a.wt[k] = (a.wt[k] || 0) + pop;
        }
      }
      for (const [n, p] of SUMS) {
        if (col[n] == null) continue;
        const c = r[col[n]], s = col[p] != null ? r[col[p]] : null;
        if (!fin(c)) continue;
        a.n[n] = (a.n[n] || 0) + c;
        // A county with a zero count (share 0) has no implied base: it is estimated from its population at the
        // base-to-population ratio of the other counties (if every county is zero the share stays null, not 0).
        if (fin(s) && s > 0) {
          a.d[n] = (a.d[n] || 0) + c / s;
          a.dn[n] = (a.dn[n] || 0) + c;
          if (fin(pop)) a.dp[n] = (a.dp[n] || 0) + pop;
        } else if (c === 0 && fin(pop)) a.zp[n] = (a.zp[n] || 0) + pop;
      }
    };
    for (const { r } of cRows) {
      add(roll.states, r[col.state], r);
      add(roll.metros, r[col.cbsa], r);
    }
  }
  const rolled = (map, key) => {
    const a = map.get(key);
    const out = {};
    if (!a) return out;
    out.density = a.land > 0 ? a.pop / a.land : null;
    out.land_km2 = a.land || null;
    for (const k of ROLLUP) if (k !== "density") out[k] = a.wt[k] ? a.s[k] / a.wt[k] : null;
    for (const [n, p] of SUMS) {
      out[n] = a.n[n] ?? null;
      const zeroBase = a.zp[n] && a.dp[n] ? (a.zp[n] * a.d[n]) / a.dp[n] : 0;
      out[p] = a.d[n] > 0 ? a.dn[n] / (a.d[n] + zeroBase) : null;
    }
    return out;
  };

  const econValues = (o) => ({
    population: o.population ?? null,
    growth: o.growth ?? null,
    gdp: o.gdp ?? o.yields?.gold ?? null,
    gdp_pc: ratio(o.gdp ?? o.yields?.gold, o.population),
    median_income: o.median_income ?? null,
    unemployment: o.unemployment ?? null,
    employed: o.employed ?? null,
    ...Object.fromEntries((nation.yields || []).filter((y) => y.unit === "workers").map((y) => [`y_${y.key}`, o.yields?.[y.key] ?? null])),
  });

  // --- resources by place ---------------------------------------------------------------------------------------
  const items = resources?.items || [];
  const typeById = new Map((resources?.types || []).map((t) => [t.id, t]));
  const mwByMetro = new Map();
  items.forEach((it) => {
    if (typeById.get(it.type)?.unit !== "MW" || !fin(it.value) || !it.cbsa) return;
    mwByMetro.set(it.cbsa, (mwByMetro.get(it.cbsa) || 0) + it.value);
  });

  // --- states ---------------------------------------------------------------------------------------------------
  const stateRows = (Array.isArray(states) ? states : []).map((s, idx) => ({
    key: s.abbr, name: s.name, sub: s.abbr, level: "states", ref: idx,
    v: {
      name: s.name, abbr: s.abbr, ...econValues(s), ...rolled(roll.states, s.abbr), unemployment_lfs: s.unemployment_lfs ?? null,
      ...Object.fromEntries(LAND_KEYS.map((k) => [`land_${k}`, s.land?.[k] ?? null])),
      energy_mw: s.energy ? s.energy.total : null,
    },
  }));
  const landFields = LAND_KEYS.map((k) => F(`land_${k}`, LAND_LABEL[k], "pct", { unit: "quota della superficie", source: "landcover", group: "Territorio", description: `Quota della superficie coperta da ${LAND_LABEL[k].toLowerCase()} (ESA WorldCover 2021 + MODIS IGBP, media sugli esagoni dell'area).`, lens: k === "forest" ? "forest" : k === "crop" ? "farmland" : k === "developed" ? "developed" : null }));
  const energyField = F("energy_mw", "Potenza mappata", "mw", { unit: "MW dei siti mappati", source: "power_plants", group: "Energia", description: "Potenza delle centrali mappate come risorse (ogni tipo sopra la sua soglia): non è tutta la potenza installata." });
  const lfsField = F("unemployment_lfs", "Disoccupazione (Eurostat)", "pct", { unit: "disoccupati 15-74 anni ÷ forze di lavoro", higher_is: "bad", source: "eurostat", group: "Prosperità", description: notes.unemployment_lfs || "Tasso di disoccupazione Eurostat (indagine sulle forze di lavoro): non confrontabile con il dato del censimento." });
  const states_ = makeLevel({
    id: "states", label: "Regioni", noun: "regione",
    rows: stateRows,
    fields: [F("name", "Regione", "text", { group: "Nome" }), ...econFields(), lfsField, ...rollupFields(), F("land_km2", "Superficie", "km2", { unit: "km²", source: "istat_boundaries", group: "Territorio", derived: true }), ...landFields, energyField],
    highlight: (rows) => ({ states: new Set(rows.map((r) => r.ref)) }),
    rowAtCell: (cell, byKey) => (owner[cell] >= 0 ? stateRows[owner[cell]] || null : null),
    focus: (row) => app.selectState(row.ref, { fly: true }),
    cellsOf: (row) => stateCells.get(row.ref) || [],
  });

  // --- metros ---------------------------------------------------------------------------------------------------
  const metroRows = cities.map((c) => ({
    key: c.id, name: c.name, sub: (c.states || []).join("–"), level: "metros", ref: c,
    v: {
      name: c.name, states: (c.states || []).join("–"), kind: c.metro === false ? "Minore" : "Maggiore",
      ...econValues(c), ...rolled(roll.metros, c.id), energy_mw: mwByMetro.get(c.id) ?? 0,
    },
  }));
  const metroByCity = new Map(metroRows.map((r) => [r.ref, r]));
  const metros = makeLevel({
    id: "metros", label: `${u("Sistemi locali")}`, noun: `${u("sistema locale")}`,
    rows: metroRows,
    fields: [F("name", `${u("Sistema locale")}`, "text", { group: "Nome" }), F("states", "Regioni", "text", { group: "Nome" }), F("kind", "Tipo", "text", { group: "Nome", description: `${u("Sistema locale del lavoro (ISTAT, SLL 2021).")} ${notes.metro || "Maggiore: almeno 50.000 residenti."} Minore: meno di 50.000.` }), ...econFields(), ...rollupFields(), F("land_km2", "Superficie", "km2", { unit: "km²", source: "istat_boundaries", group: "Territorio", derived: true }), energyField],
    highlight: (rows, o = {}) => {
      const cells = new Set();
      for (const r of rows) for (const c of r.ref.footprint || [r.ref.cell]) cells.add(c);
      return { cells, cities: rows.length <= (o.ringMax ?? 30) ? new Set(rows.map((r) => r.key)) : undefined };
    },
    rowAtCell: (cell) => { const c = cellMetro.get(cell); return c ? metroByCity.get(c) : null; },
    focus: (row) => app.selectCity(row.ref, { fly: true }),
    cellsOf: (row) => row.ref.footprint || [row.ref.cell],
  });

  // --- counties ---------------------------------------------------------------------------------------------------
  let counties_ = null;
  if (counties) {
    const cols = counties.columns;
    const cityName = new Map(cities.map((c) => [c.id, c.name]));
    // counties.json carries the seismic zone id (z1..z4); tables and filters read better with its name.
    const zoneName = new Map((app.lensById?.get("seismic")?.categories || []).map((c) => [c.id, c.name]));
    const countyRows = cRows.map(({ r, i }) => {
      const v = {};
      cols.forEach((k, j) => (v[k] = r[j]));
      v.metro = v.cbsa ? cityName.get(v.cbsa) || null : null;
      if (v.seismic_zone != null) v.seismic_zone = zoneName.get(v.seismic_zone) || v.seismic_zone;
      // "Pinerolo (TO)": the province plate is the usual Italian way to tell comuni apart.
      return { key: v.geoid, name: v.name, full: v.prov ? `${v.name} (${v.prov})` : v.name, sub: v.state, level: "counties", ref: i, v };
    });
    // counties.json rows follow world.json counties; map by geoid anyway in case they ever diverge.
    const worldIdx = new Map((w.raw.counties || []).map((c, k) => [c.geoid, k]));
    for (const row of countyRows) row.ref = worldIdx.get(row.key) ?? row.ref;
    const rowByWorld = new Map(countyRows.map((r) => [r.ref, r]));
    // Comuni smaller than a hex own no cell: counties.json `cell` (the hex under or nearest the comune) stands in.
    const cellsOfRow = (r) => countyCells.get(r.ref) || (Number.isInteger(r.v.cell) ? [r.v.cell] : []);
    const fields = counties.fields.filter((f) => f.key !== "cbsa" && f.key !== "geoid" && f.key !== "cell").map((f) => ({
      ...F(f.key, f.label, f.format, { unit: f.unit, higher_is: f.higher_is, source: f.source, description: f.description, lens: COUNTY_LENS[f.key], group: groupOf(f.key) }),
    }));
    fields.splice(2, 0, F("metro", `${u("Sistema locale")}`, "text", { group: "Nome", description: `${u("Il sistema locale del lavoro (ISTAT, SLL 2021) a cui appartiene il comune.")}` }));
    counties_ = makeLevel({
      id: "counties", label: "Comuni", noun: "comune",
      rows: countyRows, fields,
      highlight: (rows) => {
        const cells = new Set();
        for (const r of rows) for (const c of cellsOfRow(r)) cells.add(c);
        return { cells };
      },
      rowAtCell: (cell) => (countyOf[cell] >= 0 ? rowByWorld.get(countyOf[cell]) || null : null),
      focus: (row) => {
        let cells = cellsOfRow(row);
        // A comune smaller than a hex owns no cell: frame its SLL instead, or open its region.
        if (!cells.length && row.v.cbsa) cells = cities.find((c) => c.id === row.v.cbsa)?.footprint || [];
        if (!cells.length) return app.selectState(row.v.state, { fly: true });
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        for (const c of cells) {
          const x = grid.cx(c), y = grid.cy(c);
          x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        }
        const R = grid.R * 6;
        frameBox(app, { x0: x0 - R, y0: y0 - R, x1: x1 + R, y1: y1 + R }, { pad: 24, maxScale: 2.4 });
      },
      cellsOf: (row) => cellsOfRow(row),
    });
  }

  const countiesOffMap = counties_ ? counties_.rows.filter((r) => !counties_.cellsOf(r).length).length : 0; // no hex, not even a stand-in
  return {
    app, nation, nat, vintage, countyVintage, countiesOffMap,
    levels: { states: states_, metros, counties: counties_ },
    stateCells, countyCells, cellMetro, metroByCity,
    items, typeById,
    source: (id) => srcTitle.get(id) || null,
  };
}

/** Kept for old imports: Italian comune names need no shortening (CSS ellipsis handles the long ones). */
export const shortCounty = (name) => String(name || "");

function groupOf(k) {
  if (["population", "density", "median_age", "foreign_born", "growth", "aging_index"].includes(k)) return "Persone";
  if (["income", "poverty", "unemployment", "homeownership", "empty_homes"].includes(k)) return "Prosperità";
  if (["bachelors"].includes(k)) return "Conoscenza";
  if (["commute", "amenities", "tourism"].includes(k)) return "Vita quotidiana";
  if (["forest", "crop", "developed", "land_km2"].includes(k)) return "Territorio";
  if (["name", "state", "prov", "metro"].includes(k)) return "Nome";
  if (["disasters", "quake_density", "seismic_zone", "landslide", "flood"].includes(k)) return "Rischi";
  return "Altro";
}

function makeLevel(def) {
  const fieldByKey = new Map(def.fields.map((f) => [f.key, f]));
  const byKey = new Map(def.rows.map((r) => [r.key, r]));
  return {
    ...def,
    byKey,
    field: (k) => fieldByKey.get(k) || null,
    value: (row, k) => row.v[k] ?? null,
    numericFields: () => def.fields.filter((f) => f.format !== "text"),
    /** Add fields after the fact (optional files that load on demand); a key already present is skipped. */
    addFields(list) {
      for (const f of list) {
        if (fieldByKey.has(f.key)) continue;
        def.fields.push(f);
        fieldByKey.set(f.key, f);
      }
    },
  };
}

// --- fields from files that load on demand ------------------------------------------------------------------------
// extendData(data, names) loads the named files (military, districts, citizens) through app.loadData and adds their
// columns to the levels once per data model. Missing files (null) add nothing. Returns the loaded files by name.
const F4 = (key, label, format, o = {}) => ({ key, label, format, unit: o.unit || null, higher_is: o.higher_is || "neutral", source: o.source || "", description: o.description || "", lens: o.lens || null, group: o.group || "Altro", derived: !!o.derived });

export async function extendData(data, names) {
  const app = data.app;
  const files = Object.fromEntries(await Promise.all(names.map(async (n) => [n, await app.loadData(n).catch(() => null)])));
  data.extended ??= new Set();
  for (const n of names) {
    if (data.extended.has(n) || !files[n]) continue;
    data.extended.add(n);
    try {
      if (n === "military") extendMilitary(data, files[n]);
      if (n === "districts") extendDistricts(data, files[n]);
      if (n === "citizens") extendCitizens(data, files[n]);
    } catch (err) {
      console.error(`advisors: could not add the ${n} columns`, err);
    }
  }
  return files;
}

// military.json (OpenStreetMap): no personnel or spending exists for Italy, so only counts and military land.
function extendMilitary(data, mil) {
  const { states, metros } = data.levels;
  const v = mil.vintage || {};
  const osm = v.installations || "OpenStreetMap";
  const instBy = (k) => {
    const m = new Map();
    for (const it of mil.installations || []) if (it[k]) m.set(it[k], (m.get(it[k]) || 0) + 1);
    return m;
  };
  const byState = instBy("state"), byMetro = instBy("cbsa");
  states.addFields([
    F4("installations", "Installazioni", "int", { unit: "siti militari OSM", source: "military_osm", group: "Difesa", description: `Installazioni militari mappate in OpenStreetMap con il punto nella regione (${osm}). Le dimensioni non sono confrontabili: un sito può essere una caserma o un poligono.` }),
  ]);
  for (const r of states.rows) r.v.installations = byState.get(r.key) || 0;
  metros.addFields([
    F4("encampment", "Accampamento", "text", { source: "military_osm", group: "Difesa", description: `Fortezza o guarnigione quando ${u("il sistema locale")} passa la regola dell'Accampamento; vuoto altrimenti. ${dataNote(mil.rules?.encampment || mil.rule)}` }),
    F4("installations", "Installazioni", "int", { unit: "siti militari OSM", source: "military_osm", group: "Difesa", description: `Installazioni militari (OpenStreetMap) con il punto nei comuni ${u("del sistema locale")} (${osm}). Le dimensioni non sono confrontabili.` }),
    F4("mil_area_km2", "Suolo militare", "km2", { unit: "km² reali", source: "military_osm", group: "Difesa", description: `Superficie delle aree militari OSM nei comuni ${u("del sistema locale")} (poligoni uniti). Solo per ${u("i sistemi locali")} con un Accampamento.` }),
  ]);
  for (const r of metros.rows) {
    const c = mil.cities?.[r.key];
    r.v.encampment = c ? (c.tier === "fortress" ? "Fortezza" : "Guarnigione") + (c.naval ? " (navale)" : "") : null;
    r.v.installations = byMetro.get(r.key) || 0;
    r.v.mil_area_km2 = c?.military_km2 ?? null;
  }
}

// districts.json: ISTAT enterprise addetti (census 2011 mix scaled to 2023) by ATECO, as Civ districts.
function extendDistricts(data, d) {
  const { metros, counties } = data.levels;
  const cat = new Map((d.catalog || []).map((c) => [c.id, c]));
  const vint = d.vintage || "ISTAT";
  const lb = (x) => (x?.lower_bound ? " (almeno)" : "");
  metros.addFields([
    F4("city_type", "Tipo di città", "text", { source: "istat_asia", group: "Distretti", description: `Il titolo della città: il suo distretto più forte, o la sua specialità quando è almeno 3 volte la quota ${AREA.adj} di addetti (${vint}); Roma e i capoluoghi di regione hanno il loro. Vuoto: nessun distretto supera la soglia (economia diversificata).` }),
    F4("districts", "Distretti", "text", { source: "istat_asia", group: "Distretti", description: `Distretti produttivi ${u("del sistema locale")}, dal più forte. ${d.rule?.text || ""}` }),
    F4("n_districts", "Numero di distretti", "int", { source: "istat_asia", group: "Distretti", description: "Quanti distretti superano la regola (al massimo 5)." }),
    F4("qcew_jobs", "Addetti", "int", { unit: "addetti delle imprese, dove lavorano", source: "istat_asia", group: "Distretti", description: `Addetti delle unità locali delle imprese, sommati sui comuni (${vint}). Contati dove si lavora, a differenza degli occupati (dove si vive); esclusi pubblica amministrazione, scuole, ospedali e atenei pubblici.` }),
    F4("top_industry", "Settore più specializzato", "text", { source: "istat_asia", group: "Distretti", description: "Il settore ATECO (tra quelli che il progetto distingue) con il quoziente di localizzazione più alto." }),
    F4("top_lq", "Il suo quoziente", "lq", { unit: `× la quota ${AREA.adj} di addetti`, source: "istat_asia", group: "Distretti", description: `Quoziente di localizzazione del settore più specializzato: la sua quota degli addetti ${u("del sistema locale")} ÷ la sua quota ${AREA.in}.` }),
  ]);
  for (const r of metros.rows) {
    const c = d.cities?.[r.key];
    const top = c?.top?.[0];
    const code = top?.ateco ?? top?.naics;
    Object.assign(r.v, {
      city_type: c?.badge?.label ?? null,
      districts: c ? (c.districts || []).map((x) => cat.get(x.id)?.name || x.id).join(", ") || null : null,
      n_districts: c ? (c.districts || []).length : null,
      qcew_jobs: c?.emp ?? null,
      top_industry: top ? `${d.industries?.[code]?.title || `ATECO ${code}`}${lb(top)}` : null,
      top_lq: top?.lq ?? null,
    });
  }
  if (counties && d.counties) {
    counties.addFields([
      F4("districts", "Distretti", "text", { source: "istat_asia", group: "Distretti", description: `Distretti produttivi del comune, dal più forte (${vint}). ${d.rule?.county_note || ""}` }),
      F4("qcew_jobs", "Addetti", "int", { unit: "addetti delle imprese, dove lavorano", source: "istat_asia", group: "Distretti", description: `Addetti delle unità locali delle imprese (${vint}).` }),
    ]);
    for (const r of counties.rows) {
      const c = d.counties[r.key];
      r.v.districts = c ? (c.districts || []).map((x) => cat.get(x[0])?.name || x[0]).join(", ") || null : null;
      r.v.qcew_jobs = c?.emp ?? null;
    }
  }
}

// Citizens: a few telling shares of each row (the City View draws the whole mix as person icons). The workforce and
// nativity rows are null with the 2011 census: those columns stay empty ("n.d.") until a census with them arrives.
const CZ = [
  ["workforce", "farmer", "Agricoltura"], ["workforce", "builder", "Industria e costruzioni"], ["workforce", "executive", "Finanza e servizi alle imprese"],
  ["workforce", "scholar", "PA, istruzione e sanità"],
  ["age", "child", "Under 18"], ["age", "young", "18-34 anni"], ["age", "elder", "65 anni e più"],
  ["commute", "other_comune", "Lavora fuori comune"],
  ["education", "graduate", "Laureati (6+)"],
  ["nativity", "born_non_eu", "Nati fuori dall'UE"],
  ["housing", "rent", "In affitto"],
  ["income", "under_15k", "Redditi fino a 15.000 €"], ["income", "over_55k", "Redditi oltre 55.000 €"],
];
function extendCitizens(data, cz) {
  const { metros } = data.levels;
  const vint = cz.vintage || "ISTAT";
  const years = cz.years || {};
  const label = new Map(Object.entries(cz.groups || {}).flatMap(([row, list]) => list.map((g) => [`${row}.${g.key}`, g.label])));
  const rowDesc = cz.rows || {};
  const grp = { workforce: "Cittadini: lavoro", age: "Cittadini: età", commute: "Cittadini: spostamenti", education: "Cittadini: istruzione", nativity: "Cittadini: origine", housing: "Cittadini: casa", income: "Cittadini: reddito" };
  const yr = (row) => (years[row] ? ` (${years[row]})` : " (non disponibile nel censimento 2011)");
  metros.addFields([
    ...CZ.map(([row, key, lbl]) => F4(`cz_${key}`, lbl, "pct", {
      unit: `quota: ${(rowDesc[row] || row).toLowerCase()}`, source: row === "income" ? "mef_irpef" : row === "age" ? "istat_posas" : row === "commute" ? "istat_pendolarismo" : "istat_census", group: grp[row],
      description: `${label.get(`${row}.${key}`) || lbl}: quota di ${(rowDesc[row] || row).toLowerCase()}${yr(row)}.${row === "commute" ? " Quota degli occupati, non di tutti i residenti." : ""}`,
    })),
    F4("cz_median_age", "Età mediana", "years", { unit: "anni", source: "istat_posas", group: grp.age, description: `Età mediana dei residenti ${u("del sistema locale")}, dalle classi di età POSAS${yr("age")}: la mediana propria dell'area, non la media dei comuni.` }),
    F4("cz_degree", "Titolo terziario", "pct", { unit: "residenti di 6 anni e più", source: "istat_census", group: grp.education, description: `Residenti con un titolo terziario ÷ residenti di 6 anni e più${yr("education")}.` }),
    F4("cz_specialist", "Cittadino più sovrarappresentato", "text", { source: "istat_census", group: "Cittadini", description: `La categoria più sovrarappresentata rispetto alla quota ${AREA.adj} (almeno 1,5 volte). ${cz.rule?.text || ""}` }),
  ]);
  for (const r of metros.rows) {
    const c = cz.cities?.[r.key];
    for (const [row, key] of CZ) r.v[`cz_${key}`] = c?.[row]?.shares?.[key] ?? null;
    r.v.cz_median_age = c?.age?.median ?? null;
    r.v.cz_degree = c?.education?.bachelors_plus ?? null;
    const sp = (c?.specialists || []).find((s) => s.ratio >= 1);
    r.v.cz_specialist = sp ? `${label.get(`${sp.row}.${sp.key}`) || sp.key} ×${num(sp.ratio, 1)}` : null;
  }
}

/** The highlight for a set of rows of one level, with defaults (gold outline, other land dimmed when asked). */
export function rowsHighlight(level, rows, opts = {}) {
  if (!level || !rows || !rows.length) return null;
  const one = rows.length === 1 ? rows[0] : null;
  const label = opts.label ?? (one ? (one.level === "states" ? one.name : `${one.full || one.name}${one.sub ? `, ${one.sub}` : ""}`) : "");
  return { ...level.highlight(rows, opts), dimOthers: !!opts.dim, color: opts.color, label };
}
