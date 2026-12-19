// The area every figure is compared against: Italy, or one region in a regional build (nation.json `area`).
// main.js calls setArea() before anything is drawn, so read AREA at render time, never at import.
export const AREA = {
  name: "Italia", of: "dell'Italia", in: "in Italia", to: "all'Italia", adj: "italiana", adjM: "italiano",
  national: "nazionale", code: "IT", country: "il Paese", ofCountry: "del Paese", people: "gli italiani", ofPeople: "degli italiani", inCountry: "nel Paese",
};

export function setArea(area) {
  if (area) Object.assign(AREA, area);
}

// What a city is: a sistema locale del lavoro (national map) or a comune (regional builds; nation.json `unit`).
// `{n}` in a phrase is replaced by a number (unitPhrase).
export const UNIT = {
  one: "sistema locale", of: "del sistema locale", the: "il sistema locale", this: "questo sistema locale",
  This: "Questo sistema locale", many: "sistemi locali", theMany: "i sistemi locali", One: "Sistema locale",
  Many: "Sistemi locali", major: "Sistema locale maggiore", minor: "Sistema locale minore",
  none: "Nessun sistema locale del lavoro in questa regione.", nearest: "I {n} sistemi locali più vicini",
  amongAll: "tra tutti i {n} sistemi locali del lavoro della mappa", estimate: "stima per i sistemi locali",
  popScale: 1, // population thresholds for drawing cities and banners are multiplied by this (comuni are smaller)
};

// Population floors of the city rankings (scaled by UNIT.popScale; live bindings, re-exported by yieldReport and util).
export let METRO_MIN = 100000; // growth / specialisation / per-person rankings (139 SLL)
export let BIG_METRO_MIN = 250000; // unemployment rankings (37 SLL)

export function setUnit(unit) {
  if (unit) Object.assign(UNIT, unit);
  METRO_MIN = Math.round(100000 * UNIT.popScale);
  BIG_METRO_MIN = Math.round(250000 * UNIT.popScale);
}

/** A phrase about sistemi locali, or its regional replacement from nation.json `unit.words`. */
export const u = (s) => UNIT.words?.[s] ?? s;

export const unitPhrase = (key, n) => UNIT[key].replace("{n}", n);
