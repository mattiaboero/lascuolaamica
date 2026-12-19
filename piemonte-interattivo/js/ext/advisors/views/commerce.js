// Commerce advisor ("Maestro dei Commerci"): commuting flows between SLL (trade.json v2, ISTAT matrice del pendolarismo),
// the busiest ports and airports (Eurostat) and the road and rail network (infrastructure.json).
import { esc, fin, el as mk, withAlpha } from "../core/util.js";
import { int, money, count3, signedPct } from "../core/fmt.js";
import { barList, stackedBars, swatchLegend, sizeLegend } from "../core/charts.js";
import { createTable } from "../core/table.js";
import { section, tiles, segmented, sourcesHtml } from "../core/view.js";
import { frameBox, focusPoint } from "../core/frame.js";
import { u } from "../../../area.js";

// trade.json v2 has no transport mode per route (modes/top_mode are null): one route colour.
const ROUTE_COLOR = "#d9a457";
const PORT_COLOR = "#4f9ad6", AIR_COLOR = "#e6cf86";

export async function mount(ctx) {
  const { app, el, link, data } = ctx;
  const [trade, infra] = await Promise.all([app.loadData("trade"), app.loadData("infrastructure")]);
  if (!trade && !infra) {
    el.innerHTML = `<p class="adv-empty pad">trade.json e infrastructure.json non sono stati generati: il Maestro dei Commerci non ha nulla da riferire.</p>`;
    return {};
  }
  const grid = app.w.grid;
  const metros = data.levels.metros;
  const api = { hotRoute: null };
  let zoneOfCity = null;
  // Route values follow trade.metric (persons = commuters; a money metric would print in €).
  const metric = trade?.metric || { label: "pendolari per lavoro al giorno", unit: "persons" };
  const fv = (v) => (metric.unit === "eur" ? money(v) : int(v));
  const yr = trade?.year ?? "";

  // --- headline -------------------------------------------------------------------------------------------------
  const nt = trade?.national || {};
  const topPort = infra?.ports?.find((p) => fin(p.tons)), topAir = infra?.airports?.[0];
  el.insertAdjacentHTML("beforeend", tiles([
    { label: `Pendolari tra ${u("sistemi locali")}`, value: count3(nt.between_sll), sub: `per lavoro, censimento ${esc(yr)}` },
    { label: "Porto più trafficato", value: topPort ? `${count3(topPort.tons)} t` : "n.d.", sub: topPort ? esc(topPort.name) : "" },
    { label: "Aeroporto più trafficato", value: topAir ? count3(topAir.passengers) : "n.d.", sub: topAir ? `${esc(topAir.id)} · passeggeri nel ${esc(topAir.year)}` : "" },
  ]) + (trade ? `<p class="adv-callout">Le rotte sono pendolari per lavoro del censimento ${esc(yr)} (ISTAT): chi vive in ${u("un sistema locale del lavoro e lavora in un altro")}. Non sono merci né valori in euro. Dentro ${u("i sistemi locali")} si spostano ${count3(nt.within_sll)} persone, tra ${u("sistemi locali diversi")} ${count3(nt.between_sll)}.</p>` : ""));

  // --- commuting routes -----------------------------------------------------------------------------------------
  let routes = [], zoneById = new Map(), routeCells = new Map(), overlayOff = null;
  const st = { zone: null, route: null };
  let routeBars = null, zTable = null;
  const rDetail = mk("div", "adv-detail");
  if (trade) {
    zoneById = new Map((trade.zones || []).map((z) => [z.id, z]));
    const zName = (id) => zoneById.get(id)?.short || zoneById.get(id)?.name || id;
    routes = (trade.routes || []).filter((r) => fin(r.value)).map((r) => {
      const pts = (r.path || []).filter((c) => c >= 0 && c < grid.size).map((c) => [grid.cx(c), grid.cy(c)]);
      return { ...r, key: `${r.a}-${r.b}`, label: `${zName(r.a)} ⇄ ${zName(r.b)}`, pts, path2d: smoothPath(pts) };
    });
    routes.forEach((r) => { for (const c of r.path || []) { if (!routeCells.has(c)) routeCells.set(c, []); routeCells.get(c).push(r); } });
    for (const list of routeCells.values()) list.sort((a, b) => b.value - a.value);
    const vMax = Math.max(1, ...routes.map((r) => r.value));

    const rBody = section(el, { title: "Rotte dei pendolari", kicker: esc(trade.vintage || ""), note: esc(trade.rule || "") });
    const fRow = mk("div", "adv-row adv-filterbar");
    rBody.appendChild(fRow);
    fRow.addEventListener("click", (e) => { if (e.target.closest("[data-clear-zone]")) setZone(null); });
    const rHost = mk("div");
    rBody.appendChild(rHost);
    rBody.appendChild(rDetail);
    rBody.insertAdjacentHTML("beforeend", `<p class="adv-note">${esc(trade.path_note || "")} Lo spessore della linea segue il numero di pendolari.</p>`);

    const routeHighlight = (r) => {
      const za = zoneById.get(r.a), zb = zoneById.get(r.b);
      const cells = new Set();
      const cities = new Set();
      for (const z of [za, zb]) {
        if (z?.anchor?.city) cities.add(z.anchor.city);
        for (const id of z?.cities || []) for (const c of metros.byKey.get(id)?.ref.footprint || []) cells.add(c);
      }
      return { cells, cities, label: r.label };
    };
    const visibleRoutes = () => routes.filter((r) => !st.zone || r.a === st.zone || r.b === st.zone);
    const drawRoutes = () => {
      const vis = visibleRoutes();
      rHost.innerHTML = "";
      routeBars = barList(rHost, {
        rank: !st.zone, ariaLabel: "Maggiori flussi di pendolari", max: vMax,
        rows: vis.map((r) => ({
          key: r.key, label: r.label, value: r.value, text: fv(r.value), color: ROUTE_COLOR,
          sub: fin(r.dist_km) ? `${int(r.dist_km)} km` : "", full: `n. ${r.rank} ${zoneById.get(r.a)?.name || r.a} ⇄ ${zoneById.get(r.b)?.name || r.b}`,
        })),
        selected: st.route?.key,
        onHover: (row) => {
          const r = row ? routes.find((x) => x.key === row.key) : null;
          setHotRoute(r);
          link.hover(r ? routeHighlight(r) : null);
        },
        onClick: (row) => selectRoute(routes.find((x) => x.key === row.key)),
      });
      fRow.innerHTML = st.zone ? `<span class="adv-fchip">${u("Sistema locale")}: <b>${esc(zName(st.zone))}</b> · ${vis.length} rotte<button type="button" data-clear-zone aria-label="Togli il filtro ${u("sul sistema locale")}">✕</button></span>` : "";
      if (!vis.length) rHost.innerHTML = `<p class="adv-empty">Nessuna delle ${routes.length} rotte maggiori tocca ${u("questo sistema locale")}.</p>`;
      redraw();
    };
    function setZone(id) {
      st.zone = id;
      drawRoutes();
      zTable?.setSelected(id ? new Set([id]) : null);
      const z = id ? zoneById.get(id) : null;
      if (z) {
        const h = zoneHighlight(z);
        link.base({ ...h, dimOthers: true }, { frame: true });
      } else link.base(null);
      drawZoneDetail();
    }
    function selectRoute(r) {
      st.route = st.route === r ? null : r;
      routeBars?.setSelected(st.route?.key ?? null);
      drawRouteDetail();
      redraw();
      if (st.route) frameRoute(st.route);
    }
    function frameRoute(r) {
      if (!r.pts.length) return;
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const [x, y] of r.pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      const R = grid.R * 3;
      frameBox(app, { x0: x0 - R, y0: y0 - R, x1: x1 + R, y1: y1 + R }, { pad: 40, maxScale: 2.6 });
    }
    function drawRouteDetail() {
      const r = st.route;
      if (!r) { rDetail.innerHTML = ""; return; }
      const za = zoneById.get(r.a), zb = zoneById.get(r.b);
      const outSum = (z) => (z?.totals ? (z.totals.out || 0) + (z.totals.in || 0) : null);
      const share = (z) => { const t = outSum(z); return fin(t) && t > 0 ? ` (${int((r.value / t) * 100)}% dei pendolari da e per ${esc(z.short || z.name)})` : ""; };
      rDetail.innerHTML = `<div class="adv-card-detail">
        <h4 class="adv-h4">n. ${r.rank} ${esc(za?.name || r.a)} ⇄ ${esc(zb?.name || r.b)}</h4>
        ${tiles([
          { label: "Pendolari", value: fv(r.value), sub: "somma dei due sensi" },
          { label: "Distanza", value: fin(r.dist_km) ? `${int(r.dist_km)} km` : "n.d.", sub: "tra i due centri" },
        ])}
        <p class="adv-note">${esc(metric.label)}, censimento ${esc(yr)}${share(za)}${share(zb)}.</p>
        <button type="button" class="adv-mini" data-unpin>Chiudi</button></div>`;
      rDetail.querySelector("[data-unpin]").addEventListener("click", () => selectRoute(st.route));
    }

    // Zones table: every SLL with its commuters inside, out and in.
    const zBody = section(el, {
      title: `${u("Sistemi locali")}`,
      note: `Pendolari per lavoro di ogni ${u("sistema locale")} (censimento ${esc(yr)}): interni, in uscita verso ${u("altri sistemi locali")} e in entrata. Contano solo le coppie di comuni con almeno ${int(trade.min_flow)} pendolari, quindi sono valori minimi. Passa sopra una riga per evidenziarlo; clic per vederne rotte e partner.`,
    });
    const zoneHighlight = (z) => {
      const cells = new Set();
      for (const id of z.cities || []) for (const c of metros.byKey.get(id)?.ref.footprint || []) cells.add(c);
      if (!cells.size && z.anchor?.cell != null) cells.add(z.anchor.cell);
      return { cells, cities: z.anchor?.city ? new Set([z.anchor.city]) : undefined, label: z.name };
    };
    const zones = (trade.zones || []).map((z) => ({ ...z, key: z.id }));
    const tot = (z, k) => (fin(z.totals?.[k]) ? z.totals[k] : null);
    zTable = createTable(zBody, {
      caption: `Pendolari per ${u("sistema locale")}`, rank: true, maxHeight: 260, search: `${u("Cerca sistemi locali")}`,
      searchText: (z) => `${z.name} ${(z.states || []).join(" ")}`,
      columns: [
        { key: "name", label: `${u("Sistema locale")}`, align: "l", width: "minmax(0,1.9fr)", value: (z) => z.short || z.name, html: (z) => `${esc(z.short || z.name)} <span class="sub">${esc((z.states || []).join("–"))}</span>`, tip: (z) => z.name },
        { key: "within", label: "Interni", value: (z) => tot(z, "within"), text: (z) => fv(tot(z, "within")), title: `Pendolari che vivono e lavorano ${u("nel sistema locale")} (anche nello stesso comune)` },
        { key: "out", label: "In uscita", value: (z) => tot(z, "out"), text: (z) => fv(tot(z, "out")), bar: { max: Math.max(...zones.map((z) => tot(z, "out") || 0), 1), color: "rgba(47,164,184,.3)" }, title: `Residenti che lavorano in ${u("un altro sistema locale")}` },
        { key: "in", label: "In entrata", value: (z) => tot(z, "in"), text: (z) => fv(tot(z, "in")), hideBelow: 380, title: `Lavoratori che arrivano da ${u("un altro sistema locale")}` },
      ],
      rows: zones, sort: { key: "out", dir: "desc" },
      onHover: (z) => link.hover(z ? zoneHighlight(z) : null),
      onClick: (z) => setZone(st.zone === z.id ? null : z.id),
    });
    const zDetail = mk("div", "adv-detail");
    zBody.appendChild(zDetail);
    function drawZoneDetail() {
      const z = st.zone ? zoneById.get(st.zone) : null;
      if (!z) { zDetail.innerHTML = ""; return; }
      zDetail.innerHTML = `<div class="adv-card-detail"><h4 class="adv-h4">${esc(z.name)}</h4>
        <p class="adv-note">${int(z.counties)} comuni · regioni: ${esc((z.states || []).join(", ") || "n.d.")}</p>
        <h4 class="adv-h4">Principali partner</h4><div class="adv-zp"></div></div>`;
      barList(zDetail.querySelector(".adv-zp"), {
        compact: true, ariaLabel: `${u("Principali sistemi locali partner")}`,
        rows: (z.partners || []).map(([id, v]) => ({ key: id, label: zoneById.get(id)?.name || `${u("Sistema locale")} ${id}`, value: v, text: fv(v), sub: "pendolari, due sensi", color: ROUTE_COLOR })),
        onHover: (row) => { const pz = row ? zoneById.get(row.key) : null; link.hover(pz ? zoneHighlight(pz) : null); },
        onClick: (row) => { if (zoneById.has(row.key)) setZone(row.key); },
      });
    }

    // The routes overlay: all visible routes (unless the map-art layer already draws them), the hovered one on top.
    const tradeLayerOn = () => {
      try { return (app.staticLayers?.() || []).some((l) => /trade/i.test(l.id) && (typeof l.visible !== "function" || l.visible())); } catch { return false; }
    };
    const overlay = {
      id: "adv-commerce-routes", z: 18, space: "world",
      draw(ctx2, cam) {
        const s = cam.scale;
        ctx2.save();
        ctx2.lineCap = "round";
        ctx2.lineJoin = "round";
        const vis = visibleRoutes();
        const hot = api.hotRoute || st.route;
        if (!tradeLayerOn()) {
          for (const r of vis) {
            if (r === hot) continue;
            const wpx = 1.2 + 4.5 * Math.sqrt(r.value / vMax);
            ctx2.strokeStyle = "rgba(10,8,4,.55)";
            ctx2.lineWidth = (wpx + 2) / s;
            ctx2.stroke(r.path2d);
            ctx2.strokeStyle = withAlpha(ROUTE_COLOR, 0.85);
            ctx2.lineWidth = wpx / s;
            ctx2.stroke(r.path2d);
          }
        }
        if (hot) {
          const wpx = 2.5 + 5 * Math.sqrt(hot.value / vMax);
          ctx2.strokeStyle = "rgba(10,8,4,.9)";
          ctx2.lineWidth = (wpx + 4) / s;
          ctx2.stroke(hot.path2d);
          ctx2.strokeStyle = "#ffd36a";
          ctx2.lineWidth = wpx / s;
          ctx2.stroke(hot.path2d);
          for (const p of [hot.pts[0], hot.pts[hot.pts.length - 1]]) {
            if (!p) continue;
            ctx2.beginPath();
            ctx2.arc(p[0], p[1], 5 / s, 0, Math.PI * 2);
            ctx2.fillStyle = "#fff3c4";
            ctx2.fill();
            ctx2.strokeStyle = "rgba(10,8,4,.9)";
            ctx2.lineWidth = 1.5 / s;
            ctx2.stroke();
          }
        }
        ctx2.restore();
      },
    };
    overlayOff = app.registerOverlay(overlay);
    ctx.cleanup(() => overlayOff?.());
    function setHotRoute(r) {
      if (api.hotRoute === r) return;
      api.hotRoute = r || null;
      redraw();
    }
    api.setHotRoute = setHotRoute;
    api.selectRoute = selectRoute;
    api.drawRoutes = drawRoutes;
    drawRoutes();
  }
  function redraw() { app.requestDraw(); }

  // --- ports and airports -----------------------------------------------------------------------------------------
  let portBars = null, airBars = null, portBubbles = null, airBubbles = null;
  if (infra) {
    const v = infra.vintage || {};
    const pBody = section(el, { title: "Porti", kicker: esc(v.ports || ""), note: `${esc(infra.rules?.ports || "")} Le barre dividono le tonnellate di ogni porto in sbarchi e imbarchi.` });
    const ports = (infra.ports || []).map((p) => ({ ...p, key: `p${p.id}` }));
    const cargoPorts = ports.filter((p) => fin(p.tons));
    const PK = [{ key: "imports", label: "Sbarchi", color: "#4f9ad6" }, { key: "exports", label: "Imbarchi", color: "#d9a457" }];
    const portHover = (p) => {
      link.hover(p ? { cells: new Set(p.cell != null ? [p.cell] : []), label: p.name } : null);
      portBubbles?.setHot(p ? p.key : null);
    };
    portBars = stackedBars(pBody, {
      rows: cargoPorts.slice(0, 15).map((p) => ({ key: p.key, label: p.name, sub: p.state, parts: { imports: p.imports, exports: p.exports }, total: p.tons, text: `${count3(p.tons)} t` })),
      keys: PK, fmt: (x) => `${count3(x)} t`, ariaLabel: "Porti con più merci",
      onHover: (x) => portHover(x ? ports.find((p) => p.key === x.row.key) : null),
      onClick: (x) => flyTo(ports.find((p) => p.key === x.row.key)),
    });
    pBody.insertAdjacentHTML("beforeend", swatchLegend(PK) + `<p class="adv-note">I primi 15 dei ${int(cargoPorts.length)} porti merci, in tonnellate metriche (${esc(cargoPorts[0]?.year ?? "")}).</p>`);
    const paxPorts = ports.filter((p) => fin(p.passengers)).sort((a, b) => b.passengers - a.passengers).slice(0, 10);
    if (paxPorts.length) {
      pBody.insertAdjacentHTML("beforeend", `<h4 class="adv-h4">Porti con più passeggeri</h4>`);
      barList(pBody, {
        rank: true, compact: true, ariaLabel: "Porti con più passeggeri",
        rows: paxPorts.map((p) => ({ key: p.key, label: p.name, value: p.passengers, text: count3(p.passengers), sub: p.state, color: PORT_COLOR })),
        onHover: (r) => portHover(r ? ports.find((p) => p.key === r.key) : null),
        onClick: (r) => flyTo(ports.find((p) => p.key === r.key)),
      });
      pBody.insertAdjacentHTML("beforeend", `<p class="adv-note">Passeggeri imbarcati più sbarcati: traghetti e crociere. I porti solo passeggeri non hanno tonnellaggio né rango.</p>`);
    }

    const aBody = section(el, { title: "Aeroporti", kicker: esc(v.airports || ""), note: esc(infra.rules?.airports || "") });
    const airports = (infra.airports || []).map((a) => ({ ...a, key: `a${a.id}` }));
    let aMode = "pax";
    const aHost = mk("div");
    segmented(aBody, { label: "Ordina per", value: aMode, options: [{ value: "pax", label: "Passeggeri" }, { value: "cargo", label: "Merci" }], onChange: (x) => { aMode = x; drawAir(); } });
    aBody.appendChild(aHost);
    const airHover = (a) => {
      link.hover(a ? { cells: new Set(a.cell != null ? [a.cell] : []), label: `${a.id} · ${a.name}` } : null);
      airBubbles?.setHot(a ? a.key : null);
    };
    function drawAir() {
      aHost.innerHTML = "";
      const k = aMode === "pax" ? "passengers" : "cargo_t";
      const list = airports.filter((a) => fin(a[k])).sort((a, b) => b[k] - a[k]).slice(0, 15);
      airBars = barList(aHost, {
        rank: true, ariaLabel: aMode === "pax" ? "Aeroporti con più passeggeri" : "Aeroporti con più merci",
        rows: list.map((a) => {
          const ch = aMode === "pax" && fin(a.passengers_prev) && a.passengers_prev > 0 ? a.passengers / a.passengers_prev - 1 : null;
          return {
            key: a.key, label: `${a.id} ${a.city || a.name}`, full: a.name, value: a[k],
            text: aMode === "pax" ? count3(a[k]) : `${count3(a[k])} t`,
            sub: aMode === "pax" ? (fin(ch) && fin(a.year) ? `${signedPct(ch)} sul ${a.year - 1}` : "") : `${a.state || ""}`,
            tone: fin(ch) ? (ch >= 0 ? "good" : "bad") : undefined, color: AIR_COLOR,
          };
        }),
        onHover: (r) => airHover(r ? airports.find((a) => a.key === r.key) : null),
        onClick: (r) => flyTo(airports.find((a) => a.key === r.key)),
      });
      aHost.insertAdjacentHTML("beforeend", `<p class="adv-note">${aMode === "pax" ? "Passeggeri trasportati nell'anno (arrivi più partenze, non i soli imbarchi); variazione sull'anno prima." : "Merci e posta in tonnellate, come le pubblica Eurostat."}</p>`);
    }
    drawAir();

    // On the map: circles for ports (tonnes) and airports (passengers).
    const mBody = section(el, { title: "Sulla mappa" });
    let show = "both";
    segmented(mBody, {
      label: "Mostra", value: show,
      options: [{ value: "both", label: "Porti e aeroporti" }, { value: "ports", label: "Porti" }, { value: "air", label: "Aeroporti" }, { value: "none", label: "Solo rotte" }],
      onChange: (x) => { show = x; drawSites(); },
    });
    const sizeBox = mk("div");
    mBody.appendChild(sizeBox);
    portBubbles = ctx.bubbles("ports", {
      rMax: 20, alpha: 0.5,
      tip: (b) => `<b>${esc(b.it.name)}</b><br>Porto · <b>${count3(b.it.tons)} t</b> (${esc(b.it.year ?? "")})${fin(b.it.rank) ? ` · n. ${b.it.rank}` : ""}<br><span class="sub">sbarchi ${count3(b.it.imports)} · imbarchi ${count3(b.it.exports)}${fin(b.it.passengers) ? ` · ${count3(b.it.passengers)} passeggeri` : ""}</span>`,
      onHover: (b) => portBars?.setHot(b ? b.key : null),
      onClick: (b) => { portBars?.setHot(b.key); flyTo(b.it); },
    });
    airBubbles = ctx.bubbles("airports", {
      rMax: 16, alpha: 0.5,
      tip: (b) => `<b>${esc(b.it.id)} · ${esc(b.it.name)}</b><br>${esc(infra.hubs?.[b.it.hub] || "Aeroporto")} · <b>${count3(b.it.passengers)}</b> passeggeri${fin(b.it.cargo_t) ? `<br><span class="sub">merci ${count3(b.it.cargo_t)} t</span>` : ""}`,
      onHover: (b) => airBars?.setHot(b ? b.key : null),
      onClick: (b) => { airBars?.setHot(b.key); flyTo(b.it); },
    });
    function drawSites() {
      const pMax = Math.max(1, ...cargoPorts.map((p) => p.tons)), aMax = Math.max(1, ...airports.map((a) => a.passengers || 0));
      portBubbles.set(show === "both" || show === "ports" ? cargoPorts.map((p) => ({ key: p.key, x: p.x, y: p.y, value: p.tons, color: PORT_COLOR, it: p })) : [], { vMax: pMax });
      airBubbles.set(show === "both" || show === "air" ? airports.filter((a) => fin(a.passengers)).map((a) => ({ key: a.key, x: a.x, y: a.y, value: a.passengers, color: AIR_COLOR, it: a })) : [], { vMax: aMax });
      sizeBox.innerHTML = (show === "both" || show === "ports" ? sizeLegend([5e6, 40e6], (x) => 20 * Math.sqrt(x / pMax), (x) => `${count3(x)} t`, "Porti (blu): tonnellate") : "")
        + (show === "both" || show === "air" ? sizeLegend([2e6, 20e6], (x) => 16 * Math.sqrt(x / aMax), (x) => count3(x), "Aeroporti (oro): passeggeri") : "");
    }
    drawSites();

    // Roads and rail: the counts and rules (the map-art layers draw them; switches live in the Map menu).
    const nBody = section(el, { title: "Strade e ferrovie", open: false });
    const nRoad = [0, 0], nRail = [0, 0];
    for (const r of infra.roads || []) nRoad[r[2]] = (nRoad[r[2]] || 0) + 1;
    for (const r of infra.rail || []) nRail[r[2]] = (nRail[r[2]] || 0) + 1;
    const toggles = (() => { try { return app.ui.mapToggles?.() || []; } catch { return []; } })();
    nBody.innerHTML = `<p class="adv-note">${(infra.road_classes || []).map((c, i) => `<b>${esc(c.name)}</b>: ${int(nRoad[i] || 0)} collegamenti tra esagoni`).join(" · ")}<br>${(infra.rail_tiers || []).map((c, i) => `<b>${esc(c.name)}</b>: ${int(nRail[i] || 0)} collegamenti tra esagoni`).join(" · ")}</p>
      <p class="adv-note">${esc(infra.rules?.roads || "")}</p><p class="adv-note">${esc(infra.rules?.rail || "")}</p>
      ${toggles.length ? `<p class="adv-note">Attiva o disattiva strade, ferrovie e siti dal menu <b>Livelli della mappa</b> accanto a Risorse.</p>` : ""}`;
  }
  function flyTo(p) {
    if (!p) return;
    focusPoint(app, p.x, p.y, Math.min(app.cam.maxScale, Math.max(app.cam.scale, (app.cam.fitScale || 1) * 3)));
  }

  el.insertAdjacentHTML("beforeend", sourcesHtml(data, [...(trade?.sources || []), ...(infra?.sources || [])], [
    `Le rotte sono pendolari per lavoro del censimento ${esc(yr)} (ISTAT, matrice del pendolarismo): l'ultima matrice con comune di residenza e comune di lavoro. Non misurano merci né denaro.`,
    `Contano solo i flussi tra ${u("sistemi locali diversi")}, sommando i due sensi; la linea segue le strade principali come aiuto visivo, perché la matrice non registra il percorso.`,
    "Porti e aeroporti: Eurostat 2025. I porti stanno nella posizione UN/LOCODE; i porti solo passeggeri non hanno tonnellaggio né rango.",
    "Strade e ferrovie di Natural Earth sono un'illustrazione, non una statistica: un tracciato semplificato con circa due terzi della rete ferroviaria reale. Nomi e tratti mancanti vengono da OpenStreetMap (© contributori OpenStreetMap, ODbL).",
  ]));

  return {
    onMapHover(h) {
      if (h.item?.kind === "port") portBars?.setHot(`p${h.item.data?.id}`);
      if (h.item?.kind === "airport") airBars?.setHot(`a${h.item.data?.id}`);
      if (!routes.length) return;
      const list = h.cell >= 0 ? (routeCells.get(h.cell) || []).filter((r) => !st.zone || r.a === st.zone || r.b === st.zone) : [];
      const fromLayer = h.item?.kind === "route" ? routes.find((x) => x.a === h.item.data?.route?.a && x.b === h.item.data?.route?.b) : null;
      const r = fromLayer || list[0] || null;
      routeBars?.setHot(r ? r.key : null);
      api.setHotRoute?.(r);
      const z = h.cell >= 0 ? zoneOfCell(h.cell) : null;
      zTable?.setHot(z, false);
    },
    onMapClick(ev) {
      if (ev.item?.kind === "port" || ev.item?.kind === "airport") { flyTo(ev.item.data); return true; }
      const list = ev.item?.kind === "route" ? routes.filter((x) => x.a === ev.item.data?.route?.a && x.b === ev.item.data?.route?.b) : ev.cell >= 0 ? routeCells.get(ev.cell) || [] : [];
      const r = list.find((x) => !st.zone || x.a === st.zone || x.b === st.zone);
      if (r && !ev.city) { api.selectRoute(r); return true; }
      return false;
    },
    onEscape() {
      if (st.route) { api.selectRoute(st.route); return true; }
      if (st.zone) { st.zone = null; link.base(null); api.drawRoutes?.(); zTable?.setSelected(null); return true; }
      return false;
    },
  };

  function zoneOfCell(cell) {
    if (!zoneOfCity) { zoneOfCity = new Map(); for (const z of zoneById.values()) for (const id of z.cities || []) zoneOfCity.set(id, z.id); }
    const m = metros.rowAtCell(cell);
    return m ? zoneOfCity.get(m.key) ?? null : null;
  }
}

/** A smooth Path2D through hex-centre points (quadratic curves through the midpoints), in map units. */
function smoothPath(pts) {
  const p = new Path2D();
  if (!pts.length) return p;
  p.moveTo(pts[0][0], pts[0][1]);
  if (pts.length === 2) { p.lineTo(pts[1][0], pts[1][1]); return p; }
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
    p.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
  }
  const l = pts[pts.length - 1];
  p.lineTo(l[0], l[1]);
  return p;
}
