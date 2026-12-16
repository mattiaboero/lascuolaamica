// Hover tooltips for the map-art layers (HTML strings; every data value is escaped). Each says where the number comes
// from and the caveat that matters for it (OpenStreetMap bases have no headcount; the commuting arc is a drawing aid;
// UNESCO landmarks are an editorial pick; park hexes are approximate).
import { esc, int, count3, num, ND } from "../../format.js";
import { FORT_KINDS, fortKind } from "../../render/art/sites.js";

const muted = (s) => `<span class="muted">${s}</span>`;
const fin = Number.isFinite;
const sign = (x) => (x > 0 ? "+" : x < 0 ? "−" : "±");
const km2 = (v) => `${v < 10 ? num(v, 1) : int(v)} km²`;

const HUB_NAME = { L: "Grande aeroporto", M: "Aeroporto medio", S: "Aeroporto piccolo", N: "Aeroporto minore" };
const PORT_TYPE = { coastal: "Porto marittimo", oil_terminal: "Terminale petrolifero" };
const WONDER_KIND = { natural: "Parco nazionale", coastal: "Parco costiero", monument: "Museo o sito statale", university: "Grande università", landmark: "Patrimonio UNESCO" };
const FOREIGN = { US: "forze USA", NATO: "NATO" };

export const tips = {
  port(p) {
    const lines = [`<b>${esc(p.name)}</b> ${muted(`${esc(PORT_TYPE[p.type] || "Porto")}${p.state ? `, ${esc(p.state)}` : ""}`)}`];
    if (fin(p.tons)) lines.push(`${fin(p.rank) ? `n. ${esc(p.rank)} per tonnellaggio · ` : ""}<b>${count3(p.tons)}</b> t di merci (${esc(p.year ?? ND)})`);
    if (p.imports != null || p.exports != null) lines.push(`Sbarchi ${count3(p.imports)} t · imbarchi ${count3(p.exports)} t`);
    if (fin(p.passengers)) lines.push(`${count3(p.passengers)} passeggeri`);
    lines.push(muted("Eurostat, statistiche del trasporto marittimo; posizione UN/LOCODE."));
    return lines.join("<br>");
  },
  airport(a, m) {
    const lines = [`<b>${esc(a.id)} · ${esc(a.name)}</b> ${muted(esc([a.city, a.state].filter(Boolean).join(", ")))}`];
    lines.push(esc(m?.data?.infrastructure?.hubs?.[a.hub] || HUB_NAME[a.hub] || "Aeroporto"));
    if (fin(a.passengers)) {
      let ch = "";
      if (a.passengers_prev > 0 && fin(a.year)) {
        const r = a.passengers / a.passengers_prev - 1;
        ch = ` (${sign(r)}${num(Math.abs(r * 100), 1)}% sul ${a.year - 1})`;
      }
      lines.push(`<b>${count3(a.passengers)}</b> passeggeri nel ${esc(a.year ?? ND)}${ch}`);
    }
    if (fin(a.cargo_t)) lines.push(`Merci e posta ${count3(a.cargo_t)} t`);
    lines.push(muted("Eurostat: passeggeri trasportati (arrivi più partenze) e merci."));
    return lines.join("<br>");
  },
  fort(f, m) {
    const comp = m.data.military?.components?.find((c) => c.id === f.component);
    const name = comp?.name || FORT_KINDS[fortKind(f.component)]?.name || "Sito militare";
    const tier = { major: "Installazione principale", base: "Base", site: "Sito" }[f.tier] || "";
    const who = [f.branch, FOREIGN[f.foreign]].filter(Boolean).join(" · ");
    const lines = [
      `<b>${esc(f.name)}</b> ${muted(esc(f.state || ""))}`,
      `${esc(name)} · ${esc(tier)}`,
    ];
    if (who) lines.push(esc(who));
    if (fin(f.area_km2)) lines.push(`Area ${km2(f.area_km2)}`);
    lines.push(muted("OpenStreetMap (© contributori, ODbL): area del poligono, nessun dato sul personale."));
    return lines.join("<br>");
  },
  range(r, m) {
    const comp = m.data.military?.components?.find((c) => c.id === r.component);
    return [
      `<b>${esc(r.name)}</b> ${muted(esc(r.state || ""))}`,
      `Zona interdetta${comp?.name ? ` · ${esc(comp.name)}` : ""}${fin(r.area_km2) ? ` · ${int(r.area_km2)} km²` : ""}`,
      muted("Uno dei poligoni militari più estesi (OpenStreetMap, ODbL), disegnato sugli esagoni che copre."),
    ].join("<br>");
  },
  wonder(x, m) {
    const k = WONDER_KIND[x.kind] || "Meraviglia";
    const rule = m.data.wonders?.rules?.find((r) => r.id === x.rule);
    const mt = x.metrics || {};
    const rk = (what) => (fin(x.rank) ? ` · n. ${esc(x.rank)} per ${what}` : "");
    const lines = [`<b>${esc(x.name)}</b> ${muted(esc(x.state || ""))}`];
    if (x.rule === "research_university") {
      lines.push(`${esc(k)}${rk("iscritti")}`);
      if (fin(mt.enrollment)) lines.push(`<b>${int(mt.enrollment)}</b> iscritti (a.a. ${esc(mt.enrollment_year ?? ND)})`);
      if (fin(mt.faculty)) lines.push(`${int(mt.faculty)} docenti (${esc(mt.faculty_year ?? ND)})`);
    } else if (x.rule === "park_unit") {
      lines.push(`${esc(k)}${rk("visitatori")}`);
      if (fin(mt.visits)) lines.push(`<b>${count3(mt.visits)}</b> visitatori (${esc(mt.year ?? ND)})`);
      if (mt.group) lines.push(muted(esc(mt.group)));
    } else if (x.rule === "national_park") {
      lines.push(`${esc(k)}${rk("superficie")}`);
      if (fin(mt.area_km2)) lines.push(`${int(mt.area_km2)} km² a terra${fin(mt.sea_km2) ? ` e ${int(mt.sea_km2)} km² di mare` : ""}${fin(mt.established) ? ` · istituito nel ${esc(mt.established)}` : ""}`);
      if (mt.cells_approx) lines.push(muted("Esagoni del parco approssimati: i confini ufficiali non sono scaricabili."));
    } else {
      lines.push(`${esc(k)}${fin(mt.designated) ? ` dal ${esc(mt.designated)}` : ""}`);
      if (x.curated) lines.push(muted("Scelto dal progetto, non ordinato da un dato."));
    }
    if (rule?.text) lines.push(muted(esc(rule.text)));
    return lines.join("<br>");
  },
  route(rt, m) {
    const r = rt.route;
    const t = m.data.trade || {};
    const a = rt.a?.short || rt.a?.name || r.a, b = rt.b?.short || rt.b?.name || r.b;
    const v = r.value ?? r.value_musd;
    const lines = [
      `<b>${esc(a)} ⇄ ${esc(b)}</b> ${muted(`flusso n. ${esc(r.rank ?? ND)}`)}`,
      `<b>${int(v)}</b> ${esc(t.metric?.label || "pendolari per lavoro al giorno")} (censimento ${esc(t.year ?? ND)})`,
    ];
    if (fin(r.dist_km)) lines.push(`${int(r.dist_km)} km tra i due centri`);
    lines.push(muted(`Somma dei due sensi. ${esc(t.path_note || "")}`));
    return lines.join("<br>");
  },
};
