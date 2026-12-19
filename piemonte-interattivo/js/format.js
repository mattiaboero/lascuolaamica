// Italian number formatting: 1.234,5 · 1,2 mln · 2,1 mld € · 12,3%. Missing values (null / NaN) print "n.d.".
// Number and suffix are joined with a no-break space, so "1,2 mln" never wraps.
export const NBSP = " ";
/** Shown for a missing value (null, undefined, NaN). */
export const ND = "n.d.";
// useGrouping "always": it-IT would print 1234 (CLDR minimumGroupingDigits 2); Italian style is 1.234.
const NF = [0, 1, 2, 3].map((d) => new Intl.NumberFormat("it-IT", { useGrouping: "always", minimumFractionDigits: d, maximumFractionDigits: d }));
const ok = (n) => n != null && Number.isFinite(+n);
const trim = (s) => s.replace(/,0+$/, "");

/** n with d decimals (0..3), Italian separators: 1.234,5. */
export const num = (n, d = 0) => (ok(n) ? NF[d].format(n) : ND);

/** Compact: 950 · 12,5 mila · 3,7 mln · 2,1 mld · 2.128 mld (never "bilioni"). Rolls over: 999.600 → 1 mln. */
export function compact(n) {
  if (!ok(n)) return ND;
  const a = Math.abs(n);
  if (a >= 1e12 * 0.9995) return num(Math.round(n / 1e9)) + NBSP + "mld";
  for (const [div, suf] of [[1e9, "mld"], [1e6, "mln"], [1e3, "mila"]]) {
    if (a < div * 0.9995) continue;
    const v = n / div;
    return trim(num(v, Math.abs(v) >= 99.95 ? 0 : 1)) + NBSP + suf;
  }
  return num(Math.round(n));
}

/** Three significant figures, for leaderboards: 1,12 mln · 15,3 mila · 2.128 mld. */
export function count3(n) {
  if (!ok(n)) return ND;
  const a = Math.abs(n);
  if (a >= 1e12) return num(Math.round(n / 1e9)) + NBSP + "mld";
  for (const [div, suf] of [[1e9, "mld"], [1e6, "mln"], [1e4, "mila"]]) {
    if (a < div) continue;
    const u = div === 1e4 ? 1e3 : div, v = n / u;
    return num(v, Math.abs(v) >= 100 ? 0 : Math.abs(v) >= 10 ? 1 : 2) + NBSP + suf;
  }
  return num(Math.round(n));
}

/** Money units: "eur" (current data); "usd" accepted as a legacy alias. */
export const isMoney = (unit) => unit === "eur" || unit === "usd";
/** Compact euros: 2,1 mld € · 21,3 mila €. */
export const money = (n) => (ok(n) ? compact(n) + NBSP + "€" : ND);
/** Exact euros: 21.289 €. */
export const euros = (n) => (ok(n) ? num(Math.round(n)) + NBSP + "€" : ND);
/** @deprecated usaciv name; prints euros. Use `euros`. */
export const dollars = euros;
export const int = (n) => (ok(n) ? num(Math.round(n)) : ND);
/** Fraction → percent: 0.123 → 12,3%. */
export const pct = (x, d = 1) => (ok(x) ? num(x * 100, d) + "%" : ND);
/** Signed fraction → percent: +1,2% / −0,4% (true minus sign). */
export const signedPct = (g, d = 1) => (ok(g) ? `${g >= 0 ? "+" : "−"}${num(Math.abs(g * 100), d)}%` : ND);

export function yieldValue(y, v) {
  return isMoney(y?.unit) ? money(v) : compact(v);
}

/** Population, short: 12 mln · 3,7 mln · 850 mila · 3 mila. */
export function popShort(n) {
  if (!ok(n)) return ND;
  if (n >= 999500) return trim(num(n / 1e6, n >= 9.95e6 ? 0 : 1)) + NBSP + "mln";
  if (n < 1000) return num(Math.round(n));
  if (n < 9950) return trim(num(n / 1e3, 1)) + NBSP + "mila"; // 3,6 mila: many SLL are this small
  return num(Math.round(n / 1e3)) + NBSP + "mila";
}

/** Map units → real km / km² (world.json `scale` = map units per km; absent = 1). Accepts raw or prepared world. */
export const kmOf = (units, world) => units / ((world?.raw || world)?.scale || 1);
export const km2Of = (units2, world) => units2 / ((world?.raw || world)?.scale || 1) ** 2;

/** Parse a typed number, Italian or plain: "1.234,5" → 1234.5, "1,5" → 1.5, "12%" → 12, "2.500 €" → 2500. NaN if none. */
export function parseNum(s) {
  if (typeof s === "number") return s;
  let t = String(s ?? "").replace(/[\s €$%]/g, "").replace(/−/g, "-");
  if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
  else if (/^-?\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, ""); // 1.234 / 1.234.567: thousands dots
  return t === "" ? NaN : Number(t);
}

export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// ponytail: pipeline note texts (military.json rules, disasters.json volcanoes.rule) still quote English tier keys and
// the word "null". Translated here at display time; drop once the pipeline writes Italian (handoff-frontend-qa).
const NOTE_WORDS = [
  [/'major'/g, "'principale'"], [/'base'/g, "'base'"], [/'fortress'/g, "'Fortezza'"], [/'garrison'/g, "'Guarnigione'"],
  [/'naval'/g, "'navale'"], [/'curated'/g, "'scelte dal progetto'"], [/valori null/g, "valori non disponibili"],
  [/null = /g, "n.d. = "], [/: armed_forces e share sono null\./g, "."], [/\bsono null\b/g, "non sono disponibili"], [/sempre null/g, "mai disponibili"], [/\bnull\b/g, "n.d."], [/(\d)\.(\d)(?= ?km)/g, "$1,$2"],
];
/** A data note made fit for display (English tier keys and "null" in Italian prose). */
export const dataNote = (s) => NOTE_WORDS.reduce((t, [re, to]) => t.replace(re, to), String(s ?? ""));
