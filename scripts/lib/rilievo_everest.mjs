// Rilievo di everest/: il progetto salva 1537x1857 quote, ma la mesh ne legge
// solo i nodi, fitti intorno alla vetta e radi ai bordi. Qui il file contiene
// solo quelli (xs, zs: colonne e righe usate), quindi ogni vertice resta
// identico; fra un nodo e l'altro la quota si interpola, come nel triangolo.
//
// comprimi() gira nel build, espandi() finisce nella pagina.
// Formato: residui della previsione sinistra + sopra - diagonale, in zigzag,
// prima tutti i byte bassi e poi tutti gli alti; in coda un byte di luce per nodo.
export function comprimi(alt, light, xs, zs, w) {
  const n = xs.length, tot = n * zs.length, d = new Uint8Array(tot * 3);
  const a = (j, i) => (j < 0 || i < 0 ? 0 : alt[zs[j] * w + xs[i]]);
  for (let j = 0, k = 0; j < zs.length; j++) for (let i = 0; i < n; i++, k++) {
    const r = a(j, i) - a(j, i - 1) - a(j - 1, i) + a(j - 1, i - 1), u = (r << 1) ^ (r >> 31);
    d[k] = u;
    d[k + tot] = u >> 8;
    d[k + 2 * tot] = light[zs[j] * w + xs[i]];
  }
  return d;
}

export function espandi(d, xs, zs, w, h) {
  const n = xs.length, tot = n * zs.length;
  if (d.length !== tot * 3) throw new Error('rilievo: ' + d.length + ' byte, attesi ' + tot * 3);
  const alt = new Int16Array(w * h), light = new Uint8Array(w * h);
  for (let j = 0, k = 0; j < zs.length; j++) {
    const riga = zs[j] * w, sopra = j ? zs[j - 1] * w : -1;
    for (let i = 0; i < n; i++, k++) {
      const u = d[k] | (d[k + tot] << 8), x = xs[i], x0 = i ? xs[i - 1] : 0;
      const v = ((u >>> 1) ^ -(u & 1)) + (i ? alt[riga + x0] : 0) + (j ? alt[sopra + x] - (i ? alt[sopra + x0] : 0) : 0);
      alt[riga + x] = v;
      light[riga + x] = d[k + 2 * tot];
      for (let c = x0 + 1; c < x; c++) alt[riga + c] = Math.round(alt[riga + x0] + (v - alt[riga + x0]) * (c - x0) / (x - x0));
    }
    if (!j) continue;
    for (let r = zs[j - 1] + 1; r < zs[j]; r++) {
      const t = (r - zs[j - 1]) / (zs[j] - zs[j - 1]);
      for (let c = 0; c < w; c++) alt[r * w + c] = Math.round(alt[sopra + c] * (1 - t) + alt[riga + c] * t);
    }
  }
  return { alt, light };
}
