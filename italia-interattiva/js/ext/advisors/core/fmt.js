// Number formatting for the advisor kit, built on web/js/format.js (it-IT: 1.234,5 · 2,1 mld € · 12,3%).
// Formats follow lenses.json / counties.json: int | eur (usd = legacy alias) | pct (0..1 fraction) | float | minutes |
// years | km2 | text, plus a few of our own: money (compact €), signed (signed %), lq (×1,23), mw, count, ratio (×4,2).
// Missing values (null / NaN) print "n.d." everywhere.
import { compact, count3, euros, int, isMoney, money, num, pct, signedPct, ND, NBSP, parseNum as parseIt } from "../../../format.js";
import { fin } from "./util.js";

export { compact, count3, euros, int, money, num, pct, signedPct, ND };
export { dataNote } from "../../../format.js";
/** @deprecated usaciv name; prints euros. */
export const dollars = euros;

/** x with d decimals and a decimal comma (user-visible replacement for toFixed). */
export const dec = (x, d = 1) => (fin(x) ? num(x, d) : ND);

export const mw = (v) => (fin(v) ? (Math.abs(v) >= 10000 ? `${num(v / 1000, v >= 1e5 ? 0 : 1)}${NBSP}GW` : `${int(v)}${NBSP}MW`) : ND);

/** Full-ish text for a value in a given format (tables, tooltips). */
// Text fields print "–" when blank (a blank there usually means "none", e.g. no Encampment), numbers "n.d.".
export function fmtValue(format, v, unit) {
  if (format === "text") return v == null || v === "" ? "–" : String(v);
  if (!fin(v)) return ND;
  if (isMoney(format)) return Math.abs(v) >= 1e6 ? money(v) : euros(v);
  switch (format) {
    case "int": case "count": return Math.abs(v) >= 1e6 ? count3(v) : int(v);
    case "money": return money(v);
    case "pct": return pct(v);
    case "signed": return signedPct(v);
    case "lq": return `×${num(v, 2)}`;
    case "ratio": return `×${num(v, 1)}`;
    case "minutes": return `${num(v, 1)} min`;
    case "years": return `${num(v, 1)} anni`;
    case "km2": return `${int(v)} km²`;
    case "mw": return mw(v);
    case "float": return Math.abs(v) >= 100 ? int(v) : Math.abs(v) >= 10 ? num(v, 1) : num(v, 2);
    default:
      if (unit === "MW") return mw(v);
      return Math.abs(v) >= 1e4 ? count3(v) : Math.abs(v) >= 100 ? int(v) : num(v, 2);
  }
}

/** Compact text for a table cell, so numbers fit narrow columns: 121 mila €, 9,4 mln, +2,1%, 12,3%, 4.210 km². */
export function fmtCell(format, v, unit) {
  if (format === "text") return v == null || v === "" ? "–" : String(v);
  if (!fin(v)) return ND;
  const a = Math.abs(v);
  if (isMoney(format)) return a >= 1e4 ? `${count3(v)}${NBSP}€` : euros(v);
  switch (format) {
    case "int": case "count": return a >= 1e4 ? count3(v) : int(v);
    case "money": return money(v);
    case "km2": return a >= 1e5 ? `${count3(v)} km²` : `${int(v)} km²`;
    case "float": return a >= 1e4 ? count3(v) : fmtValue(format, v, unit);
    default: return fmtValue(format, v, unit);
  }
}

/** Short text for axis ticks and chips. */
export function fmtShort(format, v) {
  if (!fin(v)) return ND;
  if (isMoney(format)) return money(v);
  switch (format) {
    case "money": return money(v);
    case "pct": return `${trim0(num(v * 100, Math.abs(v) < 0.1 && v !== 0 ? 1 : 0))}%`;
    case "signed": return `${v > 0 ? "+" : v < 0 ? "−" : ""}${trim0(num(Math.abs(v * 100), 1))}%`;
    case "lq": case "ratio": return `×${trim0(num(v, 1))}`;
    case "mw": return mw(v);
    case "minutes": case "years": return num(v, 0);
    default: return Math.abs(v) >= 1000 ? compact(v) : trim0(num(+v.toPrecision(3), Math.abs(v) >= 100 ? 0 : Math.abs(v) >= 10 ? 1 : 2));
  }
}
const trim0 = (s) => s.replace(/,0+$/, "").replace(/(,\d*?)0+$/, "$1");

const MULT = { "": 1, k: 1e3, mila: 1e3, m: 1e6, mln: 1e6, b: 1e9, mld: 1e9, t: 1e12 };
/**
 * Parse what a user types into a number in the field's units (pct → fraction): Italian or plain, with an optional
 * suffix: "1,5 mln", "250 mila", "250k", "1.234,5", "12%", "-3%", "80 mila €".
 */
export function parseNum(text, format) {
  if (text == null) return null;
  let s = String(text).trim().toLowerCase().replace(/[\s€$]/g, "").replace(/^−/, "-");
  if (!s) return null;
  let isPct = false;
  if (s.endsWith("%")) { isPct = true; s = s.slice(0, -1); }
  const m = /^(-?[\d.,]*\d)(mila|mln|mld|k|m|b|t)?$/.exec(s);
  if (!m) return null;
  const base = parseIt(m[1]);
  if (!fin(base)) return null;
  let v = base * MULT[m[2] || ""];
  if ((format === "pct" || format === "signed") && (isPct || Math.abs(v) > 1)) v /= 100;
  return v;
}
