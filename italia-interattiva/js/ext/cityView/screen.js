// The city screen: a docked dashboard (a bottom sheet on phones) with the header (and its city-type badge),
// Citizens (figure rows from citizens.json), Districts (districts.json + military.json), Economy, Workforce,
// Resources and Compare. Plain HTML strings + inline SVG charts; render(el, model, handlers) fills `el`. The
// citizens and districts files load on demand (h.loadData) and fill their sections when they arrive.
import { esc, euros, int, num, pct, signedPct, ND } from "../../format.js";
import { compact, money, popShort, yieldValue } from "./fmt.js";
import { icon, glyph } from "../../ui/icon.js";
import { css } from "../../color.js";
import { isCapital } from "../../world.js";
import { sparkline, meter, bar } from "./charts.js";
import { popSeries, rankCount, resourceValue, LAND } from "./model.js";
import { citizensHtml, mountCitizens } from "./citizens.js";
import { badgeHtml, cityDistricts, districtsHtml } from "./districts.js";

const TABS = [
  ["citizens", "Cittadini", "pop"],
  ["districts", "Distretti", "l-developed"],
  ["economy", "Economia", "y-gold"],
  ["workforce", "Lavoro", "y-production"],
  ["resources", "Risorse", "resources"],
  ["compare", "Confronta", "layers"],
];

const signed = signedPct;
// A share of Italy: 2 decimals, 3 for the smallest SLL (0,004% rather than 0,00%).
const sharePct = (x) => pct(x, x < 0.001 ? 3 : 2);
const rankCache = new WeakMap();
function countOf(cities, key) {
  let m = rankCache.get(cities);
  if (!m) rankCache.set(cities, (m = new Map()));
  if (!m.has(key)) m.set(key, rankCount(cities, key));
  return m.get(key);
}

function rankBadge(rank, of, label, tip) {
  if (rank == null) return "";
  const tier = rank <= 10 ? "gold" : rank <= 50 ? "silver" : "bronze";
  return `<div class="cv-rank ${tier}" title="${esc(tip || `${label}: n. ${rank} su ${of} sistemi locali (1 = il valore più alto)`)}">
    <span class="cv-medal">#${rank}</span><span class="cv-rank-l">${esc(label)}</span></div>`;
}

function lqBadge(lq) {
  if (lq == null) return "";
  const tip = `Quoziente di localizzazione: questa quota è ${num(lq, 2)} volte la quota italiana`;
  const cls = lq >= 1.25 ? "hi" : lq <= 0.75 ? "lo" : "mid";
  return `<span class="cv-lq ${cls}" title="${esc(tip)}">×${num(lq, 1)}</span>`;
}

function medallion(id, fallback, bg, size = 18) {
  return `<span class="cv-med" style="--bg:${esc(bg)}">${icon(id, fallback, { size })}</span>`;
}

// --- header --------------------------------------------------------------------------------------------------------
function header(m) {
  const c = m.city, n = m.nation.nation;
  const cities = m.cityList;
  const col = css(m.stateRGB);
  const chips = m.states.map((s) => (s.index >= 0
    ? `<button class="chip" data-state="${s.index}" title="Apri ${esc(s.name)}">${esc(s.abbr)}</button>`
    : `<span class="chip">${esc(s.abbr)}</span>`)).join("");
  const g = Number.isFinite(c.growth) ? c.growth : null;
  const yrs = Array.isArray(c.growth_years) ? c.growth_years : null;
  const growth = g == null ? "" : `<span class="cv-growth ${g >= 0 ? "good" : "bad"}" title="Variazione dei residenti ${yrs ? `${yrs[0]}–${yrs[1]}` : ""} (ISTAT POSAS). Italia: ${signed(n.growth)}">${g >= 0 ? "▲" : "▼"} ${pct(Math.abs(g))}${yrs ? ` <small>dal ${yrs[0]}</small>` : ""}</span>`;
  const perCap = c.gdp != null && c.population ? c.gdp / c.population : null;
  const r = c.ranks || {};
  const N = (k) => countOf(cities, k);
  return `
  <div class="sheet-grip cv-grip" aria-hidden="true"></div>
  <header class="cv-head" style="--sc:${col}">
    <div class="cv-ribbon" aria-hidden="true"></div>
    <button class="icon-btn cv-close" data-close aria-label="Chiudi la Vista Città (Esc)" title="Torna alla mappa (Esc)">${icon("close", "✕", { size: 13 })}</button>
    <div class="cv-kind" title="${esc(m.nation.notes?.metro || "")}">Vista Città · ${c.metro === false ? "Sistema locale minore" : "Sistema locale maggiore"}</div>
    <div class="cv-title">
      <div class="cv-crest" aria-hidden="true"><span>${esc(popShort(c.population))}</span></div>
      <div class="cv-tt">
        <h2 class="cv-name" tabindex="-1">${isCapital(c) ? `<span class="cv-cap" title="Capitale d'Italia">★</span> ` : ""}${esc(c.name)}</h2>
        <div class="cv-full"${c.istat?.label ? ` title="${esc(`ISTAT 2021: ${c.istat.label}`)}"` : ""}>${esc(c.full || "")}</div>
        <div class="cv-typeslot" data-ctype></div>
        ${chips ? `<div class="chips">${chips}</div>` : ""}
      </div>
    </div>
    <div class="cv-headline">
      <div class="cv-big"><span class="lbl">${icon("pop", "👥", { size: 13 })} Popolazione</span><b>${int(c.population)}</b>${growth}</div>
      <div class="cv-big"><span class="lbl">${icon("y-gold", "💰", { size: 13 })} PIL${c.gdp_year ? ` ${c.gdp_year}` : ""}</span><b>${money(c.gdp)}</b>${
        perCap != null ? `<span class="cv-sub">${money(perCap)} pro capite</span>` : ""}</div>
    </div>
    <div class="cv-ranks" aria-label="Posizione tra ${cities.length} sistemi locali">
      ${rankBadge(r.population, N("population"), "Popolazione")}
      ${rankBadge(r.gdp, N("gdp"), "PIL")}
      ${rankBadge(r.gdp_per_capita, N("gdp_per_capita"), "PIL pro capite")}
      ${rankBadge(r.growth, N("growth"), "Crescita", r.growth != null ? `Crescita: n. ${r.growth} su ${N("growth")} (1 = crescita più rapida)` : "")}
    </div>
  </header>
  <nav class="cv-tabs" aria-label="Sezioni della Vista Città">
    ${TABS.map(([id, label, ic]) => `<button type="button" data-tab="${id}">${icon(ic, "•", { size: 14 })}<span>${label}</span></button>`).join("")}
  </nav>`;
}

// --- citizens ------------------------------------------------------------------------------------------------------
function citizens(m) {
  const c = m.city, n = m.nation.nation;
  const series = popSeries(c);
  const ch = series.length >= 2 ? series.at(-1).value / series[0].value - 1 : null;
  // sub: the small line beside the value; by default the Italian value, left out when there is none. A row with
  // no value here and none for Italy (rent, home value: no comune source) is left out.
  const row = (ic, fb, label, v, us, fmt, better, max, sub = us != null ? `Italia ${fmt(us)}` : "", tick = us, tip = "") => (v == null && us == null ? "" : `
    <div class="cv-stat"${tip ? ` title="${esc(tip)}"` : ""}>
      <div class="cv-stat-top"><span class="sl">${icon(ic, fb, { size: 14 })}${esc(label)}</span>
        <span class="sv"><b>${v == null ? ND : fmt(v)}</b>${sub ? `<small>${sub}</small>` : ""}</span></div>
      ${meter(v, tick, max ?? Math.max(v || 0, us || 0) * 1.35, better)}
    </div>`);
  // Employed residents (census 2011): no Italian figure to set beside a count, so the share of residents (and
  // Italy's share).
  const empShare = c.employed != null && c.population > 0 ? c.employed / c.population : null;
  const usEmpShare = n.employed != null && n.population > 0 ? n.employed / n.population : null;
  const empSub = empShare == null ? ""
    : `${pct(empShare)} dei residenti${usEmpShare != null ? ` · Italia ${pct(usEmpShare)}` : ""}`;
  const notes = m.nation.notes || {};
  const multi = m.tiles.length > 1;
  const tilesNote = multi
    ? `Sulla mappa ogni esagono del sistema locale mostra <b>≈ residenti</b> (densità dei comuni × area dell'esagono, una
       stima) e l'<b>uso del suolo prevalente</b> (quota del suolo dell'esagono)${m.residentsSum > 0
        ? `. Insieme i ${m.tiles.length} esagoni contano circa ${compact(m.residentsSum)} abitanti secondo questa stima` : ""}.`
    : `Questo sistema locale sta in un solo esagono della mappa (circa ${num(m.hexArea)} km²), mostrato con la sua città.`;
  return `
  <section class="cv-sec" id="cv-citizens" data-sec="citizens" aria-labelledby="cv-h-citizens">
    <h3 id="cv-h-citizens">${icon("pop", "👥", { size: 15 })}Cittadini</h3>
    <div class="cv-citizens" data-citizens>${citizensHtml(m, undefined)}</div>
    <h4 class="cv-h4">Popolazione</h4>
    <div class="cv-card">
      <div class="cv-card-h"><span>Popolazione ${series.length ? `${series[0].year}–${series.at(-1).year}` : ""}</span>${
        ch != null ? `<span class="${ch >= 0 ? "good" : "bad"}">${signed(ch)}</span>` : ""}</div>
      ${sparkline(series, { fmt: (v) => popShort(v), title: `Popolazione di ${c.name} per anno` })}
      <p class="cv-note">Residenti al 31 dicembre di ogni anno (ISTAT POSAS), sui comuni del 2026. La popolazione in alto è quella al 1° gennaio 2026.</p>
    </div>
    <div class="cv-stats">
      ${row("pop", "👥", "Occupati residenti (2011)", c.employed, null, int, null, c.population, empSub, usEmpShare != null ? usEmpShare * c.population : null, notes.employed)}
      ${row("unemployment", "😐", "Disoccupazione (2011)", c.unemployment, n.unemployment, (x) => pct(x), "low", undefined, undefined, undefined, notes.unemployment)}
      ${row("l-income", "💶", "Reddito mediano per dichiarante", c.median_income, n.median_income, euros, "high", undefined, undefined, undefined, notes.median_income)}
    </div>
    <div class="cv-legend-tiles">${tileLegend(m)}<p>${tilesNote}</p></div>
    <h4 class="cv-h4">Comuni del sistema locale <span class="muted">(${(c.counties || []).length})</span></h4>
    <div class="cv-counties" data-counties><p class="muted cv-note">Caricamento dei comuni…</p></div>
  </section>`;
}

function tileLegend(m) {
  const counts = new Map();
  for (const t of m.tiles) if (t.land) counts.set(t.land.key, (counts.get(t.land.key) || 0) + 1);
  return `<div class="cv-tl">${LAND.filter((g) => counts.has(g.key)).map((g) =>
    `<span class="cv-tl-i"><i style="background:${esc(m.landColor(g.key))}"></i>${esc(g.label)} <small>${counts.get(g.key)}</small></span>`).join("")}</div>`;
}

export function countiesTable(m, data) {
  const c = m.city;
  if (!data || !Array.isArray(data.rows)) return `<p class="muted cv-note">Tabella dei comuni non disponibile.</p>`;
  const col = Object.fromEntries(data.columns.map((k, j) => [k, j]));
  const want = new Set(c.counties || []);
  const rows = data.rows.filter((r) => want.has(r[col.geoid])).sort((a, b) => (b[col.population] || 0) - (a[col.population] || 0));
  if (!rows.length) return `<p class="muted cv-note">Nessun comune per questo sistema locale.</p>`;
  const maxPop = rows[0][col.population] || 1;
  const show = rows.slice(0, 8);
  // The small tag is the province sigla (TO, RM); older files without `prov` fall back to the region.
  const tag = col.prov != null ? col.prov : col.state;
  return `<div class="cv-ctable" role="table" aria-label="Comuni del sistema locale">
    <div class="cv-cr cv-cr-h" role="row"><span role="columnheader">Comune</span><span role="columnheader">Abitanti</span><span role="columnheader">ab./km²</span><span role="columnheader">Reddito</span></div>
    ${show.map((r) => `<div class="cv-cr" role="row">
      <span role="cell" class="cv-cn">${esc(r[col.name])} <small>${esc(r[tag] ?? "")}</small>${bar(r[col.population] / maxPop, "var(--sc, #c9a45c)")}</span>
      <span role="cell">${compact(r[col.population])}</span><span role="cell">${int(r[col.density])}</span>
      <span role="cell">${euros(r[col.income])}</span></div>`).join("")}
    ${rows.length > show.length ? `<p class="muted cv-note">e altri ${int(rows.length - show.length)}.</p>` : ""}
    <p class="cv-note">Fonti: ${data.vintage ? esc(data.vintage) : "ISTAT"}; reddito mediano per dichiarante (MEF IRPEF).</p>
  </div>`;
}

// --- districts -----------------------------------------------------------------------------------------------------
function districts(m) {
  return `
  <section class="cv-sec" id="cv-districts" data-sec="districts" aria-labelledby="cv-h-districts">
    <h3 id="cv-h-districts">${icon("l-developed", "🏙", { size: 15 })}Distretti</h3>
    <div data-districts>${districtsHtml(m, undefined, null)}</div>
  </section>`;
}

// --- economy -------------------------------------------------------------------------------------------------------
function economy(m) {
  const c = m.city, nat = m.nation, n = nat.nation;
  const r = c.ranks || {};
  const cities = m.cityList;
  const perCap = c.gdp != null && c.population ? c.gdp / c.population : null;
  const usPerCap = n.gdp && n.population ? n.gdp / n.population : null;
  const yields = nat.yields.map((y) => {
    const v = c.yields?.[y.key];
    const rk = r[y.key];
    return `<div class="cv-yield" style="--yc:${esc(y.color)}" title="${esc(y.label)}: ${esc(y.description || "")}">
      <div class="ico">${glyph(y, 20)}</div><div class="val">${yieldValue(y, v)}</div>
      <div class="lbl">${esc(y.key === "gold" ? "PIL" : y.label)}</div>
      ${rk != null ? `<div class="rk">n. ${rk} <small>su ${countOf(cities, y.key)}</small></div>` : ""}</div>`;
  }).join("");
  const gi = m.gdpInds;
  // gdp_estimated lists every apportioned branch (all 11 for most SLL): one "stima" mark for the city, not per row.
  const est = gi.some((d) => d.estimated);
  const maxShare = gi.length ? Math.max(...gi.map((d) => Math.max(d.share, d.natShare))) : 1;
  const gdpRow = (d) => d.undisclosed
    ? `<div class="cv-ind und" title="PIL del sistema locale non attribuito a un settore (${esc(d.missing.map((k) => nat.gdp_industries?.[k] || k).join(", ") || "settori senza dato")}): il PIL totale meno i settori con un valore.">
      <span class="cv-ind-ic" style="--bg:${esc(d.color)}">${icon(d.icon, "?", { size: 13 })}</span>
      <span class="cv-ind-n">${esc(d.short)}</span>
      <span class="cv-ind-v">${money(d.value)} <small>${pct(d.share, 0)}</small></span>
      ${bar(d.share / maxShare, "#7c8494", 0)}
    </div>`
    : `<div class="cv-ind" title="${esc(d.label)}: ${money(d.value)} (${pct(d.share)} del PIL del sistema locale; Italia ${pct(d.natShare)})">
      <span class="cv-ind-ic" style="--bg:${esc(d.color)}">${icon(d.icon, "•", { size: 13 })}</span>
      <span class="cv-ind-n">${esc(d.short)}${lqBadge(d.lq)}</span>
      <span class="cv-ind-v">${money(d.value)} <small>${pct(d.share, 0)}</small></span>
      ${bar(d.share / maxShare, d.lq != null && d.lq >= 1.25 ? "#9fd76a" : "#c9a45c", d.natShare / maxShare)}
    </div>`;
  return `
  <section class="cv-sec" id="cv-economy" data-sec="economy" aria-labelledby="cv-h-economy">
    <h3 id="cv-h-economy">${icon("y-gold", "💰", { size: 15 })}Economia</h3>
    <div class="cv-gdp">
      <div><span class="lbl">PIL${c.gdp_year ? ` (${c.gdp_year})` : ""}${est ? " · stima" : ""}</span><b>${money(c.gdp)}</b>${r.gdp != null ? `<small>n. ${r.gdp} su ${countOf(cities, "gdp")}</small>` : ""}</div>
      <div><span class="lbl">PIL pro capite</span><b>${money(perCap)}</b>${
        usPerCap && perCap != null ? `<small class="${perCap >= usPerCap ? "good" : "bad"}">Italia ${money(usPerCap)}</small>` : ""}</div>
      <div><span class="lbl">Quota del PIL italiano</span><b>${c.gdp != null && n.gdp ? sharePct(c.gdp / n.gdp) : ND}</b><small>${sharePct(c.population / n.population)} degli abitanti</small></div>
    </div>
    <h4 class="cv-h4">Rese <span class="muted">posizione tra i sistemi locali</span></h4>
    <div class="cv-yields">${yields}</div>
    <h4 class="cv-h4">PIL per settore${est ? " · stima" : ""} <span class="muted">tacca = quota Italia</span></h4>
    ${gi.length ? `<div class="cv-inds">${gi.slice(0, 8).map(gdpRow).join("")}</div>
      ${gi.length > 8 ? `<details class="cv-more"><summary>Tutti i settori (${gi.length})</summary><div class="cv-inds">${gi.slice(8).map(gdpRow).join("")}</div></details>` : ""}`
      : `<p class="muted cv-note">Nessuna ripartizione per settore per questo sistema locale.</p>`}
    <p class="cv-note">${esc(nat.gdp_vintage || "Eurostat")}, euro correnti, contato dove si produce; le quote sono del PIL totale del sistema locale. ${
      est ? `Il PIL del sistema locale è una stima (${esc((nat.notes?.gdp_method || "ripartizione del PIL provinciale tra i comuni").replace(/^./, (x) => x.toLowerCase()).replace(/\.$/, ""))}). ` : ""}×N = quota del settore nel PIL rispetto alla quota italiana.${
      gi.some((d) => d.undisclosed) ? " Non ripartito = PIL senza settore." : ""}</p>
  </section>`;
}

// --- workforce -----------------------------------------------------------------------------------------------------
function workforce(m) {
  const total = m.inds.reduce((a, d) => a + d.jobs, 0);
  const cards = m.inds.map((d) => {
    const spec = d.lq != null && d.lq >= 1.25;
    return `<div class="cv-bld${spec ? " spec" : ""}" title="${esc(d.label)}: ${int(d.jobs)} addetti (${pct(d.share)}; Italia ${pct(d.natShare)})">
      ${medallion(d.icon, "•", d.color, 17)}
      <div class="cv-bld-t"><span class="cv-bld-n">${esc(d.short)}</span>
        <span class="cv-bld-v">${compact(d.jobs)} <small>${pct(d.share, 1)}</small></span></div>
      ${lqBadge(d.lq)}
    </div>`;
  }).join("");
  return `
  <section class="cv-sec" id="cv-workforce" data-sec="workforce" aria-labelledby="cv-h-workforce">
    <h3 id="cv-h-workforce">${icon("y-production", "⚙️", { size: 15 })}Lavoro</h3>
    <p class="cv-lead">I ${int(total)} addetti del sistema locale per settore, contati dove si lavora. <span class="cv-lq hi">×N</span> confronta la quota di addetti di un settore con la quota italiana.</p>
    <div class="cv-blds">${cards || `<p class="muted cv-note">Nessun dato per settore.</p>`}</div>
    <p class="cv-note">${esc(m.nation.notes?.jobs || "ISTAT, censimento dell'industria 2011 riportato al 2023, luogo di lavoro.")} I distretti della mappa vengono dagli stessi addetti: vedi Distretti.</p>
  </section>`;
}

// --- resources -----------------------------------------------------------------------------------------------------
function resources(m) {
  const list = m.sites.map((s, k) => {
    const t = s.type;
    const val = resourceValue(s.item, t, compact);
    return `<button type="button" class="cv-site" data-site="${k}" title="Vola a ${esc(s.item.name)}">
      <span class="cv-med" style="--bg:${esc(t?.color || "#3a4a5e")}">${glyph(t, 16)}</span>
      <span class="cv-site-t"><b>${esc(s.item.name)}</b><small>${esc(t?.name || s.item.type)}${s.item.state ? ` · ${esc(s.item.state)}` : ""}</small>
        ${s.item.detail ? `<small class="cv-site-d">${esc(s.item.detail)}</small>` : ""}</span>
      <span class="cv-site-v">${esc(val)}<i aria-hidden="true">›</i></span>
    </button>`;
  }).join("");
  const cats = {};
  for (const s of m.sites) cats[s.type?.category || "other"] = (cats[s.type?.category || "other"] || 0) + 1;
  const mw = m.sites.filter((s) => s.type?.unit === "MW").reduce((a, s) => a + (s.item.value || 0), 0);
  const summary = m.sites.length
    ? `<p class="cv-lead">${m.sites.length} sit${m.sites.length === 1 ? "o mappato" : "i mappati"}${
      mw ? ` · ${mw >= 1000 ? `${num(mw / 1000, 1)} GW` : `${num(mw)} MW`} di potenza installata censita` : ""}. Clic su un sito per volarci.</p>`
    : `<p class="muted cv-note">Nessun sito di risorse mappato in questo sistema locale. Sono mappati solo i siti grandi (ogni tipo ha una soglia).</p>`;
  return `
  <section class="cv-sec" id="cv-resources" data-sec="resources" aria-labelledby="cv-h-resources">
    <h3 id="cv-h-resources">${icon("resources", "⛏️", { size: 15 })}Risorse</h3>
    ${summary}
    <div class="cv-sites">${list}</div>
    ${m.sites.length ? `<p class="cv-note">Siti che si trovano in uno dei comuni del sistema locale. Solo i siti mappati (PyPSA, MASE-UNMIG, elenchi curati), non tutta la capacità del sistema locale.</p>` : ""}
  </section>`;
}

// --- compare -------------------------------------------------------------------------------------------------------
const jobsOf = (c) => {
  const v = Object.values(c.jobs || {}).filter(Number.isFinite);
  return v.length ? v.reduce((a, x) => a + x, 0) : null;
};
const COMPARE = {
  size: [
    ["Popolazione", (c) => c.population, (v) => popShort(v)],
    ["PIL pro capite", (c) => (c.gdp != null && c.population ? c.gdp / c.population : null), money],
    ["Reddito", (c) => c.median_income, euros],
    ["Crescita", (c) => (Number.isFinite(c.growth) ? c.growth : null), (v) => signed(v)],
  ],
  work: [
    ["PIL", (c) => c.gdp, money],
    ["Addetti", jobsOf, compact],
    ["Addetti / ab.", (c) => (jobsOf(c) != null && c.population ? jobsOf(c) / c.population : null), (v) => pct(v, 0)],
    ["Disocc. 2011", (c) => c.unemployment, (v) => pct(v)],
  ],
};

export function compareTable(m, set = "size") {
  const rows = [m.city, ...m.peers];
  const cols = COMPARE[set] || COMPARE.size;
  const max = cols.map(([, f]) => Math.max(...rows.map((c) => Math.abs(f(c) ?? 0))) || 1);
  return `<div class="cv-cmp" role="table" aria-label="${esc(m.city.name)} e i sistemi locali simili">
    <div class="cv-cmp-r cv-cmp-h" role="row"><span role="columnheader">Sistema locale</span>${cols.map(([l]) => `<span role="columnheader">${esc(l)}</span>`).join("")}</div>
    ${rows.map((c, k) => `<div class="cv-cmp-r${k === 0 ? " me" : ""}" role="row">
      <span role="cell">${k === 0 ? `<b class="cv-cmp-n">${esc(c.name)}</b>` : `<button type="button" class="cv-cmp-n" data-peer="${esc(c.id)}" title="Apri ${esc(c.full || c.name)} nella Vista Città">${esc(c.name)}</button>`}<small>${esc((c.states || []).join("–"))}</small></span>
      ${cols.map(([, f, fmt], j) => {
        const v = f(c);
        const col = v != null && v < 0 ? "#f08a6a" : k === 0 ? "#ecd08e" : "#8fa6bd";
        return `<span role="cell"><em>${v == null ? ND : esc(fmt(v))}</em>${bar(v == null ? 0 : Math.abs(v) / max[j], col)}</span>`;
      }).join("")}
    </div>`).join("")}
  </div>`;
}

function compare(m) {
  return `
  <section class="cv-sec" id="cv-compare" data-sec="compare" aria-labelledby="cv-h-compare">
    <h3 id="cv-h-compare">${icon("layers", "⚖️", { size: 15 })}Confronta</h3>
    <p class="cv-lead">I ${m.peers.length} sistemi locali più vicini per popolazione. Clic su uno per aprirlo.</p>
    <div class="cv-seg" role="group" aria-label="Indicatori">
      <button type="button" data-set="size" aria-pressed="true">Dimensione e ricchezza</button>
      <button type="button" data-set="work" aria-pressed="false">Lavoro e produzione</button>
    </div>
    <div data-compare>${compareTable(m, "size")}</div>
  </section>`;
}

function footer(m) {
  const nat = m.nation;
  return `<div class="cv-foot">Fonti: ${esc(nat.vintage)}${nat.gdp_vintage ? `; PIL: ${esc(nat.gdp_vintage)}` : ""}; addetti: ISTAT,
    censimento dell'industria 2011 riportato al 2023; impianti: PyPSA powerplantmatching; idrocarburi: MASE-UNMIG. Le posizioni
    sono tra tutti i ${m.cityList.length} sistemi locali del lavoro della mappa.
    <a href="#" data-pedia>Almanacco ›</a></div>`;
}

/**
 * Fill the dock. handlers: {onClose, onState(idx), onPeer(id), onSite(site), onSiteHover(site|null), onPedia,
 * loadCounties() → Promise<counties.json|null>, loadData(name) → Promise<data|null>, onDistricts(list)} (the
 * SLL's districts once districts.json is in, for the map plaques).
 */
/**
 * Scrolls the dock to a section (its tab id, e.g. "districts"). Citizens and districts arrive later and change the
 * heights above, so the section is re-aligned as they do, for up to 4 s or until the user scrolls themselves.
 */
export function goToSection(el, id) {
  const sec = el?.querySelector(`[data-sec="${id}"]`);
  if (!sec) return false;
  const align = () => {
    const nav = el.querySelector(".cv-tabs");
    el.scrollTop = Math.max(0, sec.offsetTop - (nav?.offsetHeight || 0) - 4);
    el.onscroll?.(); // the tab spy (a scroll event is not always sent for a programmatic jump)
  };
  align();
  let ro = null;
  const stop = () => {
    ro?.disconnect();
    ro = null;
    for (const t of ["wheel", "touchstart", "keydown", "pointerdown"]) el.removeEventListener(t, stop);
  };
  for (const t of ["wheel", "touchstart", "keydown", "pointerdown"]) el.addEventListener(t, stop, { passive: true });
  if (typeof ResizeObserver === "function") {
    ro = new ResizeObserver(() => { if (sec.isConnected) align(); else stop(); });
    for (const c of el.children) ro.observe(c);
  }
  setTimeout(stop, 4000);
  return true;
}

export function render(el, m, h) {
  el.classList.add("cv-dock");
  el.style.setProperty("--sc", css(m.stateRGB));
  el.innerHTML = header(m) + citizens(m) + districts(m) + economy(m) + workforce(m) + resources(m) + compare(m) + footer(m);
  el.scrollTop = 0;

  el.querySelector("[data-close]").onclick = () => h.onClose();
  el.querySelectorAll("[data-state]").forEach((b) => (b.onclick = () => h.onState(+b.dataset.state)));
  el.querySelector("[data-pedia]").onclick = (e) => { e.preventDefault(); h.onPedia(); };

  // Sites: hover lights the hex on the map, click flies there.
  el.querySelectorAll("[data-site]").forEach((b) => {
    const s = m.sites[+b.dataset.site];
    b.onclick = () => h.onSite(s);
    b.onmouseenter = b.onfocus = () => h.onSiteHover(s);
    b.onmouseleave = b.onblur = () => h.onSiteHover(null);
  });

  // Compare: metric sets and peer links (delegated, the table is re-rendered).
  const cmp = el.querySelector("[data-compare]");
  el.querySelectorAll("[data-set]").forEach((b) => (b.onclick = () => {
    el.querySelectorAll("[data-set]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    cmp.innerHTML = compareTable(m, b.dataset.set);
  }));
  cmp.addEventListener("click", (e) => {
    const b = e.target.closest("[data-peer]");
    if (b) h.onPeer(b.dataset.peer);
  });

  // Tabs scroll to their section; the active tab follows the scroll position.
  const nav = el.querySelector(".cv-tabs");
  const tabs = [...el.querySelectorAll("[data-tab]")];
  const secs = tabs.map((t) => el.querySelector(`[data-sec="${t.dataset.tab}"]`));
  tabs.forEach((t, k) => (t.onclick = () => {
    const top = secs[k].offsetTop - nav.offsetHeight - 4;
    el.scrollTo({ top, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }));
  const spy = () => {
    const y = el.scrollTop + nav.offsetHeight + 24;
    let k = 0;
    secs.forEach((s, j) => { if (s.offsetTop <= y) k = j; });
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 4) k = secs.length - 1;
    tabs.forEach((t, j) => t.classList.toggle("on", j === k));
  };
  el.onscroll = spy;
  spy();

  // Citizens and districts arrive with their files (each loaded once, on demand).
  const czHost = el.querySelector("[data-citizens]");
  Promise.resolve(h.loadData?.("citizens")).then((data) => {
    if (!czHost.isConnected) return;
    czHost.innerHTML = citizensHtml(m, data ?? null);
    mountCitizens(czHost, m, data);
  }, () => { if (czHost.isConnected) czHost.innerHTML = citizensHtml(m, null); });
  const dHost = el.querySelector("[data-districts]");
  const typeSlot = el.querySelector("[data-ctype]");
  Promise.all([h.loadData?.("districts"), Promise.resolve(h.loadData?.("military")).catch(() => null)]).then(([dd, mil]) => {
    if (!dHost.isConnected) return;
    dHost.innerHTML = districtsHtml(m, dd ?? null, mil ?? null);
    typeSlot.innerHTML = badgeHtml(m, dd ?? null);
    h.onDistricts?.(dd ? cityDistricts(dd, mil, m.city.id) : []);
  }, () => { if (dHost.isConnected) dHost.innerHTML = districtsHtml(m, null, null); });

  // Member counties arrive with counties.json (loaded once, on demand).
  const host = el.querySelector("[data-counties]");
  Promise.resolve(h.loadCounties()).then((data) => {
    if (host.isConnected) host.innerHTML = countiesTable(m, data);
  }, () => { if (host.isConnected) host.innerHTML = `<p class="muted cv-note">Tabella dei comuni non disponibile.</p>`; });
}
