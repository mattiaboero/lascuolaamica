// City View "Districts": the SLL's real industry specialisation (districts.json, ISTAT ASIA addetti) as
// strategy-game districts, plus the Encampment tier from military.json (OpenStreetMap installations and ranges).
//
//   cityDistricts(ddata, mil, id) → [district]   the SLL's districts, strongest first, each with what the dock and
//                                                the map plaques need ({id, name, short, color, icon, lq, emp, …})
//   badgeOf(ddata, id) → {label, text, color, icon, district} | null | undefined   the city-type badge
//   districtsHtml(m, ddata, mil) → HTML          the section body
//   badgeHtml(m, ddata) → HTML                   the header badge
import { esc, int, num, pct, signedPct, ND, dataNote } from "../../format.js";
import { compact } from "./fmt.js";
import { icon } from "../../ui/icon.js";
import { hasIcon } from "../../icons.js";
import { AREA, UNIT } from "../../area.js";

// Icons the district catalog names (d-*) are not drawn yet; until they are, a near icon from the set stands in,
// and canvas plaques without any icon get the letter in `mark`.
const FALLBACK = {
  campus: ["y-science", "🎓"], commercial_hub: ["i-finance", "💰"], industrial_zone: ["i-manufacturing", "🏭"],
  harbor: ["i-transportation", "⚓"], theater_square: ["i-arts", "🎭"], entertainment_complex: ["i-accommodation", "🎡"],
  aerodrome: ["i-transportation", "✈️"], government_plaza: ["i-public_admin", "🏛"], encampment: [null, "⛺"],
  aqueduct: ["i-utilities", "💧"],
};
// Map plaque labels (the catalog names are longer).
const SHORT = {
  campus: "Campus", commercial_hub: "Finanza", industrial_zone: "Industria", harbor: "Porto", theater_square: "Teatri",
  entertainment_complex: "Svago", aerodrome: "Aerodromo", government_plaza: "Governo", encampment: "Accampamento",
  aqueduct: "Acquedotto",
};
const TIER = { garrison: "Guarnigione", fortress: "Fortezza" };

const catCache = new WeakMap();
function catalog(ddata) {
  let m = catCache.get(ddata);
  if (!m) catCache.set(ddata, (m = new Map((ddata?.catalog || []).map((c) => [c.id, c]))));
  return m;
}

export function iconFor(id, cat) {
  if (cat?.icon && hasIcon(cat.icon)) return cat.icon;
  const f = FALLBACK[id]?.[0];
  return f && hasIcon(f) ? f : null;
}

const instCache = new WeakMap();
function installationsById(mil) {
  let m = instCache.get(mil);
  if (!m) instCache.set(mil, (m = new Map((mil?.installations || []).map((i) => [i.id, i]))));
  return m;
}

/**
 * The SLL's districts: districts.json entries (strongest first), with military.json's Encampment merged in (its
 * tier label; added at the end when only military.json has one).
 */
export function cityDistricts(ddata, mil, id) {
  const cat = catalog(ddata);
  const row = ddata?.cities?.[id] || null;
  const mc = mil?.cities?.[id] || null;
  const out = [];
  for (const d of row?.districts || []) {
    const c = cat.get(d.id) || {};
    const spec = d.via === "specialty" && d.sub;
    out.push({
      ...d, name: c.name || d.id, color: c.color || "#5a6a7a", icon: iconFor(d.id, c), emoji: FALLBACK[d.id]?.[1] || "◆",
      cat: c, subName: d.sub ? c.sub?.[d.sub] || ddata.industries?.[d.sub]?.title || d.sub : null,
      // The map plaque: a speciality-qualified district is labelled by that speciality (its own LQ is the reason).
      short: spec ? c.sub?.[d.sub] || SHORT[d.id] : SHORT[d.id] || c.name || d.id,
      mapLq: spec ? d.sub_lq : d.lq,
      military: d.id === "encampment" ? mc : null,
    });
  }
  if (mc && !out.some((d) => d.id === "encampment")) {
    const c = cat.get("encampment") || {};
    out.push({
      id: "encampment", name: c.name || "Accampamento", color: c.color || "#8a4a3a", icon: iconFor("encampment", c), emoji: "⛺",
      cat: c, lq: null, emp: null, short: TIER[mc.tier] || "Accampamento", mapLq: null, military: mc, militaryOnly: true,
    });
  }
  for (const d of out) {
    if (d.military) d.tierLabel = TIER[d.military.tier] || d.military.tier;
  }
  return out;
}

/** The city-type badge; undefined while districts.json is loading, null when there is none. */
export function badgeOf(ddata, id) {
  if (!ddata) return ddata; // undefined (loading) or null (missing)
  const row = ddata.cities?.[id];
  if (!row) return null;
  if (!row.badge) return { label: "Diversificata", text: "Nessun distretto supera la regola: nessun gruppo di settori spicca.", color: "#6a7484", icon: null, district: null };
  const c = catalog(ddata).get(row.badge.district) || {};
  return { ...row.badge, color: c.color || "#6a7484", icon: iconFor(row.badge.district, c), emoji: FALLBACK[row.badge.district]?.[1] };
}

export function badgeHtml(m, ddata) {
  const b = badgeOf(ddata, m.city.id);
  if (!b) return "";
  return `<span class="cv-type${b.district ? "" : " plain"}" style="--tc:${esc(b.color)}" title="Tipo di città: ${esc(b.text || b.label)} (ISTAT ASIA${ddata.year ? ` ${esc(String(ddata.year))}` : ""})">
    <span class="cv-type-ic">${icon(b.icon, b.emoji || "◆", { size: 13 })}</span>${esc(b.label)}</span>`;
}

const ge = (lb) => (lb ? "≥" : "");
function lqTag(lq, lb, tip) {
  if (lq == null) return "";
  const cls = lq >= 1.25 ? "hi" : lq <= 0.75 ? "lo" : "mid";
  return `<span class="cv-lq ${cls}" title="${esc(tip || `Quoziente di localizzazione: ${num(lq, 2)} volte la quota ${AREA.adj} di addetti`)}">×${ge(lb)}${num(lq, 1)}</span>`;
}

function districtCard(d, row, ddata, mil) {
  const c = d.cat || {};
  const lb = !!d.lower_bound;
  const supTip = lb ? " Il dato è un minimo (parte degli addetti non è pubblicata)." : "";
  const facts = [];
  if (d.emp != null) {
    facts.push(`<div><span>Addetti</span><b>${ge(lb)}${compact(d.emp)}</b><small>${d.share != null ? `${pct(d.share, 1)} ${UNIT.of}` : ""}</small></div>`);
  }
  if (d.strength != null) {
    facts.push(`<div title="Addetti sopra la norma ${AREA.national}: addetti − addetti ÷ quoziente (così si ordinano i distretti)"><span>Sopra la norma</span><b>${ge(lb)}${compact(Math.max(0, d.strength))}</b><small>addetti</small></div>`);
  }
  let spec = "";
  if (d.sub && d.subName) {
    // the speciality's own lower-bound flag (always false with ISTAT ASIA, a register); needs a finite sub_lq
    const slb = !!(d.sub_lower_bound ?? (row?.top || []).find((t) => (t.ateco ?? t.naics) === d.sub)?.lower_bound) && Number.isFinite(d.sub_lq);
    spec = `<p class="cv-dc-sub">${d.via === "specialty" ? "Si qualifica per" : "Specializzazione principale"}: <b>${esc(d.subName)}</b> ${lqTag(d.sub_lq, slb, slb ? `Quoziente di localizzazione: almeno ${num(d.sub_lq, 2)} volte la quota ${AREA.adj} (un minimo)` : undefined)}${
      d.sub_emp != null ? ` <small>${ge(slb)}${compact(d.sub_emp)} addetti</small>` : ""}${
      d.via === "specialty" && d.lq != null ? `<br><small>I settori del distretto nel loro insieme sono ${num(d.lq, 2)} volte la quota ${AREA.adj}; questa specializzazione da sola supera la regola.</small>` : ""}</p>`;
  }
  let milHtml = "";
  if (d.military) {
    const mc = d.military;
    const inst = installationsById(mil);
    const names = (mc.installations || []).map((i) => inst.get(i)?.name).filter(Boolean);
    // No personnel figures exist for Italy (armed_forces / share are null): the tier rests on military land.
    const land = mc.military_km2 != null
      ? `${num(mc.military_km2, 1)} km² di suolo militare${mc.military_share != null ? `, ${pct(mc.military_share, mc.military_share < 0.01 ? 2 : 1)} della superficie ${UNIT.of}` : ""}`
      : mc.armed_forces != null ? `${int(mc.armed_forces)} residenti nelle forze armate` : "";
    milHtml = `<div class="cv-dc-mil">
      <p><b>${esc(d.tierLabel)}</b>${mc.naval ? " (navale)" : ""}${land ? `: ${land}.` : ""}</p>
      ${names.length ? `<p class="cv-dc-inst">${names.slice(0, 5).map((n) => `<span>${esc(n)}</span>`).join("")}${
        mc.installation_count > Math.min(5, names.length) ? `<small>+${mc.installation_count - Math.min(5, names.length)} altre</small>` : ""}</p>` : ""}
    </div>`;
  }
  const caveat = c.caveat ? `<p class="cv-dc-cav">${esc(c.caveat)}</p>` : "";
  const title = d.military ? `${esc(d.name)} · ${esc(d.tierLabel)}` : esc(d.name);
  return `<div class="cv-dc" style="--dc:${esc(d.color)}" title="${esc(c.description || "")}${esc(supTip)}">
    <div class="cv-dc-h"><span class="cv-dc-hex">${icon(d.icon, d.emoji, { size: 18 })}</span>
      <div class="cv-dc-t"><b>${title}</b><small>${esc(c.description || "")}</small></div>
      ${d.lq != null ? lqTag(d.lq, lb, `Quoziente di localizzazione: la quota di addetti ${UNIT.of} in questi settori è ${num(d.lq, 2)} volte la quota ${AREA.adj}.${supTip}`) : ""}</div>
    ${facts.length ? `<div class="cv-dc-f">${facts.join("")}</div>` : ""}
    ${spec}${milHtml}${caveat}
  </div>`;
}

// ISTAT ASIA has no wages and no yearly change (avg_pay / oty_pct null): those columns show only when a file has them.
function topTable(row, ddata) {
  const top = row?.top || [];
  if (!top.length) return "";
  const max = Math.max(...top.map((t) => t.lq || 0), 1);
  const pay = top.some((t) => t.avg_pay != null || t.oty_pct != null);
  const code = (t) => t.ateco ?? t.naics;
  return `<h4 class="cv-h4">Settori più specializzati <span class="muted">per quoziente di localizzazione</span></h4>
  <div class="cv-top${pay ? "" : " nopay"}" role="table" aria-label="Settori più specializzati">
    <div class="cv-top-r cv-top-hd" role="row"><span role="columnheader">Settore</span><span role="columnheader">Addetti</span><span role="columnheader">×${AREA.name}</span>${
      pay ? `<span role="columnheader">Retrib.</span><span role="columnheader">1 anno</span>` : ""}</div>
    ${top.map((t) => {
      const title = ddata.industries?.[code(t)]?.title || `ATECO ${code(t)}`;
      const lb = !!t.lower_bound;
      return `<div class="cv-top-r" role="row" title="${esc(title)} (ATECO ${esc(code(t))})${lb ? ". Un minimo: parte degli addetti non è pubblicata." : ""}">
        <span role="cell" class="cv-top-n">${esc(title)}<i style="width:${((Math.log(1 + (t.lq || 0)) / Math.log(1 + max)) * 100).toFixed(1)}%"></i></span>
        <span role="cell">${ge(lb)}${compact(t.emp)}</span>
        <span role="cell"><b>${t.lq != null ? `${ge(lb)}${num(t.lq, 1)}` : ND}</b></span>${pay ? `
        <span role="cell">${t.avg_pay != null ? `${compact(t.avg_pay)} €` : ND}</span>
        <span role="cell" class="${t.oty_pct == null ? "" : t.oty_pct >= 0 ? "good" : "bad"}">${signedPct(t.oty_pct)}</span>` : ""}</div>`;
    }).join("")}
  </div>`;
}

/** The Districts section body. ddata: districts.json (undefined while loading, null when missing). */
export function districtsHtml(m, ddata, mil) {
  if (ddata === undefined) return `<p class="muted cv-note">Caricamento dei distretti…</p>`;
  if (!ddata) return `<p class="muted cv-note">I dati sui distretti non sono disponibili.</p>`;
  const id = m.city.id;
  const row = ddata.cities?.[id] || null;
  const list = cityDistricts(ddata, mil, id);
  const b = badgeOf(ddata, id);
  // A badge from the capital / university / ISTAT group may name no district of the city (or none at all).
  const badge = b && (b.district || b.basis) ? `<b class="cv-type-l" style="--tc:${esc(b.color)}">${esc(b.label)}</b>${b.text ? ` · ${esc(b.text.replace(/\.$/, ""))}` : ""}. ` : "";
  let lead;
  if (!row || row.emp == null) {
    lead = `<p class="cv-lead">${badge}Addetti non disponibili per ${esc(m.city.name)}, quindi niente distretti industriali.</p>`;
  } else {
    lead = `<p class="cv-lead">${badge}${int(row.emp)} addetti nei comuni ${UNIT.of}.</p>`;
  }
  const cards = list.length
    ? `<div class="cv-dcs">${list.map((d) => districtCard(d, row, ddata, mil)).join("")}</div>`
    : row?.emp != null ? `<p class="muted cv-note">Nessun distretto supera la regola: gli addetti sono distribuiti come ${AREA.in}.</p>` : "";
  const milRule = list.some((d) => d.military) && (mil?.rules?.encampment || typeof mil?.rule === "string")
    ? `<p><b>Accampamento</b> (military.json): ${esc(dataNote(mil.rules?.encampment || mil.rule))}</p>` : "";
  const milVint = mil && list.some((d) => d.military)
    ? (typeof mil.vintage === "object" ? mil.vintage?.installations : mil.vintage) : null;
  return `${lead}
    ${cards}
    ${topTable(row, ddata)}
    <div class="cv-schematic">
      <p><b>◆ Sulla mappa</b> ogni distretto è una targa su un esagono ${UNIT.of} vicino alla città. Le posizioni sono schematiche: mostrano in cosa è specializzato ${UNIT.the}, non dove sono gli addetti.</p>
    </div>
    <details class="cv-more cv-rule"><summary>Come si scelgono i distretti</summary>
      <p>${esc(ddata.rule?.text || "")}</p>${milRule}
      <p>ASIA conta gli addetti delle unità locali delle imprese dove lavorano, non dove abitano; esclude l'agricoltura, la pubblica amministrazione e le scuole, gli ospedali e le università pubbliche.</p>
    </details>
    <p class="cv-note">${esc(ddata.vintage || "ISTAT ASIA")}. ×N = quoziente di localizzazione rispetto ${AREA.to}.${
      milVint ? ` Accampamento: ${esc(milVint)} (ODbL).` : ""}</p>`;
}
