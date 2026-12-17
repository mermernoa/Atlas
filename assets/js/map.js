/* ==========================================================================
   ATLAS — carte de France interactive des écoles
   ========================================================================== */
(function () {
  "use strict";
  const A = window.ATLAS;
  const G = window.ATLAS_GEO;
  const { D, $, $$, esc, icon, plural, TYPE_META } = A;
  const NS = "http://www.w3.org/2000/svg";

  function project(cityId) {
    const v = D.villes[cityId];
    const inset = G.insets.find((i) => i.id === cityId);
    if (inset) {
      const p = inset.proj;
      return [p.ox + (v.lon - p.lonMin) * p.c * p.s, p.oy + (p.latMax - v.lat) * p.s];
    }
    const p = G.proj;
    return [(v.lon - p.lonMin) * p.cos0 * p.k + p.padX, (p.latMax - v.lat) * p.k + p.padY];
  }

  // Régions : nom normalisé -> code (pour retrouver la région d'une ville)
  const REGION_ALIASES = { "provence-alpes-cote d'azur": "93" };

  function createMap(root, opts = {}) {
    const state = { type: opts.type || "tous", city: null, region: null, prevCity: null };
    const typeKeys = Object.keys(TYPE_META);

    root.innerHTML = `
      <div class="atlas-map__stage">
        <div class="atlas-map__toolbar" role="group" aria-label="Filtrer la carte par type d'établissement">
          <button type="button" class="filter-chip" data-type="tous" aria-pressed="true"><span class="dot" style="--c:var(--terracotta)">${icon("compass")}</span>Tous <span class="n"></span></button>
          ${typeKeys.map((k) => `<button type="button" class="filter-chip" data-type="${k}" aria-pressed="false" title="${TYPE_META[k].pluriel}"><span class="dot" style="--c:${TYPE_META[k].color}">${icon(TYPE_META[k].icon)}</span>${{ commerce: "Commerce", communication: "Communication", iae: "IAE", universite: "Universités", specialisee: "Spécialisées", autre: "Autres" }[k] || TYPE_META[k].pluriel} <span class="n"></span></button>`).join("")}
        </div>
        <div style="position:relative;flex:1;display:flex">
          <svg class="map" viewBox="${G.viewBox.join(" ")}" role="img" aria-label="Carte de France des écoles et formations"></svg>
          <div class="map-tooltip" aria-hidden="true"></div>
        </div>
        <div class="map-legend"><span style="font-style:italic">Couleur du repère : type d'établissement majoritaire</span>${typeKeys.map((k) => `<span><i style="--c:${TYPE_META[k].color}"></i>${TYPE_META[k].pluriel}</span>`).join("")}<span><i style="--c:transparent;border:1.5px dashed var(--terracotta)"></i>Votre itinéraire</span></div>
      </div>
      <aside class="atlas-map__panel" aria-live="polite"></aside>`;

    const svg = $("svg.map", root);
    const tip = $(".map-tooltip", root);
    const panel = $(".atlas-map__panel", root);

    /* --- Fond de carte --- */
    const regionsD = G.regions.map((r) => r.d).join("");
    let html = `
      <defs>
        <pattern id="hatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0v10" stroke="#7197A5" stroke-opacity=".22" stroke-width="1.2"/></pattern>
        <filter id="rough"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="3"/></filter>
      </defs>
      <g class="sea-lines">${seaLines()}</g>
      <path class="land-shadow" d="${regionsD}"/>
      <path class="coast" d="${regionsD}" filter="url(#rough)"/>
      <g class="regions">${G.regions.map((r) => `<path class="region" data-code="${r.code}" data-nom="${esc(r.nom)}" d="${r.d}"><title>${esc(r.nom)}</title></path>`).join("")}</g>
      <g class="region-labels"></g>
      <g class="insets">${G.insets.map((i) => `<g><rect class="inset-frame" x="${i.x}" y="${i.y}" width="${i.w}" height="${i.h}" rx="4"/><text class="inset-label" x="${i.x + i.w - 7}" y="${i.y + i.h - 7}" text-anchor="end">${esc(i.label)}</text><path class="inset-land" d="${i.d}"/></g>`).join("")}</g>
      <g class="routes"></g>
      <g class="rose" transform="translate(120 118)">${roseSVG()}</g>
      <g class="pins"></g>`;
    svg.innerHTML = html;

    // Étiquettes de régions (centre de la boîte englobante)
    const labelsG = $(".region-labels", svg);
    requestAnimationFrame(() => {
      $$(".region", svg).forEach((p) => {
        const code = p.dataset.code;
        if (code === "11" || code === "94") return; // trop petites
        const b = p.getBBox();
        const nom = p.dataset.nom.replace("Provence-Alpes-Côte d'Azur", "PACA").replace("Bourgogne-Franche-Comté", "Bourgogne-F.-Comté").replace("Auvergne-Rhône-Alpes", "Auvergne-Rhône-Alpes");
        const t = document.createElementNS(NS, "text");
        t.setAttribute("class", "region-label");
        const dy = { "28": 18, "32": 40, "44": 30, "53": 10, "75": 30, "76": 40, "84": 50, "24": 20, "52": 20, "27": 30, "93": -10 }[code] || 0;
        t.setAttribute("x", b.x + b.width / 2);
        t.setAttribute("y", b.y + b.height / 2 + dy);
        t.setAttribute("text-anchor", "middle");
        t.textContent = nom;
        labelsG.appendChild(t);
      });
    });

    /* --- Données filtrées --- */
    function schoolsFor(type) {
      return D.ecoles.filter((e) => type === "tous" || e.type === type);
    }
    function citiesFor(type) {
      const map = new Map();
      schoolsFor(type).forEach((e) => e.villes.forEach((v) => {
        if (!map.has(v)) map.set(v, []);
        map.get(v).push(e);
      }));
      return map;
    }
    function countsByType() {
      const c = { tous: D.ecoles.length };
      typeKeys.forEach((k) => (c[k] = D.ecoles.filter((e) => e.type === k).length));
      return c;
    }
    const counts = countsByType();
    $$(".filter-chip", root).forEach((b) => ($(".n", b).textContent = counts[b.dataset.type]));

    /* --- Marqueurs --- */
    function renderPins(animate = true) {
      const g = $(".pins", svg);
      const cities = citiesFor(state.type);
      const items = [...cities.entries()].map(([id, list]) => ({ id, list, xy: project(id) })).sort((a, b) => a.xy[1] - b.xy[1]);
      const majority = (list) => {
        const c = {};
        list.forEach((e) => (c[e.type] = (c[e.type] || 0) + 1));
        return typeKeys.reduce((best, k) => ((c[k] || 0) > (c[best] || 0) ? k : best), typeKeys[0]);
      };
      g.innerHTML = items.map(({ id, list, xy }, i) => {
        const n = list.length;
        const color = TYPE_META[state.type === "tous" ? majority(list) : state.type].color;
        const s = Math.min(1.75, 0.82 + Math.sqrt(n) * 0.17);
        const [x, y] = xy;
        const v = D.villes[id];
        const showLabel = n >= 5 || id === state.city;
        const label = v.nom.replace(" & Île-de-France", "");
        const lx = { paris: 26, lille: 18, lyon: 20 }[id] || 16;
        return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><g class="pin ${animate ? "pin-drop" : ""} ${id === state.city ? "is-active" : ""}" data-city="${id}" tabindex="0" role="button" aria-label="${esc(v.nom)} : ${plural(n, "établissement", "établissements")}" style="animation-delay:${animate ? i * 18 : 0}ms">
          <circle class="pin__pulse" r="16" cy="-2"/>
          <g class="pin__body">
            <g transform="scale(${s.toFixed(2)})">
              <ellipse cx="0" cy="0" rx="6" ry="2" fill="rgba(60,40,15,.28)"/>
              <path class="pin__head" d="M0 0C0 0-12-10.5-12-19.5a12 12 0 0 1 24 0C12-10.5 0 0 0 0z" fill="${id === state.city ? "#D47745" : color}" stroke="#F5F0E6" stroke-width="1.6"/>
            </g>
            <text class="pin__count" x="0" y="${(-19.5 * s + 4).toFixed(1)}" text-anchor="middle">${n}</text>
          </g>
          ${showLabel ? `<text class="pin__label" x="${(lx * s / 1.2).toFixed(1)}" y="${(-12 * s).toFixed(1)}">${esc(label)}</text>` : ""}
        </g></g>`;
      }).join("");
    }

    /* --- Itinéraires (pointillés) --- */
    function drawRoute(fromId, toId) {
      if (!fromId || !toId || fromId === toId) return;
      const a = project(fromId), b = project(toId);
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const len = Math.hypot(dx, dy);
      const bend = Math.min(80, len * 0.25);
      const cx = mx - (dy / len) * bend, cy = my + (dx / len) * bend;
      const g = $(".routes", svg);
      const path = document.createElementNS(NS, "path");
      path.setAttribute("class", "route is-drawn");
      path.setAttribute("d", `M${a[0]},${a[1] - 10}Q${cx},${cy} ${b[0]},${b[1] - 10}`);
      g.appendChild(path);
      // on ne garde que les 4 derniers tronçons
      while (g.children.length > 4) g.removeChild(g.firstChild);
      [...g.children].forEach((p, i, arr) => p.style.opacity = String(0.25 + 0.5 * (i + 1) / arr.length));
    }

    /* --- Panneau latéral --- */
    function panelDefault() {
      const cities = [...citiesFor(state.type).entries()].sort((a, b) => b[1].length - a[1].length);
      const nSchools = schoolsFor(state.type).length;
      const label = state.type === "tous" ? "établissements" : TYPE_META[state.type].pluriel.toLowerCase();
      panel.innerHTML = `<div class="panel-enter" style="display:contents">
        <div class="panel__head">
          <p class="eyebrow">Choisissez une destination</p>
          <div class="panel__title">${nSchools} ${label}<br><span class="script" style="font-size:1.15em">dans ${cities.length} villes</span></div>
          <p class="panel__sub">Cliquez sur un repère de la carte, sur une région ou sur une ville ci-dessous pour déplier les écoles.</p>
        </div>
        <div class="panel__list">
          <div class="panel__cities">${cities.map(([id, list]) => `<button type="button" class="city-btn" data-city="${id}">${esc(D.villes[id].nom.replace(" & Île-de-France", " & IDF"))} <b>${list.length}</b></button>`).join("")}</div>
        </div></div>`;
    }
    function panelCity(id) {
      const v = D.villes[id];
      const list = citiesFor(state.type).get(id) || [];
      const order = { commerce: 0, communication: 1, iae: 2, universite: 3, specialisee: 4, autre: 5 };
      list.sort((a, b) => (a.rang || 99) - (b.rang || 99) || order[a.type] - order[b.type] || a.nom.localeCompare(b.nom, "fr"));
      panel.innerHTML = `<div class="panel-enter" style="display:contents">
        <div class="panel__head">
          <button type="button" class="panel__back">${icon("back")}Toutes les villes</button>
          <p class="eyebrow">${esc(v.region)}</p>
          <div class="panel__title">${esc(v.nom)}</div>
          <p class="panel__sub">${plural(list.length, "établissement", "établissements")} · cliquez sur une carte pour la déplier</p>
        </div>
        <div class="panel__list" data-accordion>${list.map((e) => A.schoolCard(e, { ville: id })).join("")}</div></div>`;
      A.refreshFavs();
    }
    function panelRegion(code, nom) {
      const cityIds = Object.keys(D.villes).filter((c) => regionCode(D.villes[c].region) === code);
      const seen = new Set();
      const list = [];
      cityIds.forEach((c) => (citiesFor(state.type).get(c) || []).forEach((e) => { if (!seen.has(e.id)) { seen.add(e.id); list.push(e); } }));
      list.sort((a, b) => (a.rang || 99) - (b.rang || 99) || a.nom.localeCompare(b.nom, "fr"));
      panel.innerHTML = `<div class="panel-enter" style="display:contents">
        <div class="panel__head">
          <button type="button" class="panel__back">${icon("back")}Toutes les villes</button>
          <p class="eyebrow">Région</p>
          <div class="panel__title">${esc(nom)}</div>
          <p class="panel__sub">${plural(list.length, "établissement", "établissements")}${cityIds.length ? " · " + cityIds.map((c) => `<button type="button" class="panel__back" style="display:inline;margin:0 0 0 4px" data-city="${c}">${esc(D.villes[c].nom.replace(" & Île-de-France", ""))}</button>`).join(", ") : ""}</p>
        </div>
        <div class="panel__list" data-accordion>${list.length ? list.map((e) => A.schoolCard(e)).join("") : `<p class="muted">Aucun établissement référencé pour l'instant dans cette région.</p>`}</div></div>`;
      A.refreshFavs();
    }
    function regionCode(regionName) {
      const r = G.regions.find((x) => A.fold(x.nom) === A.fold(regionName));
      return r ? r.code : REGION_ALIASES[A.fold(regionName)] || null;
    }

    /* --- Sélection --- */
    function selectCity(id, { scroll = true } = {}) {
      if (!D.villes[id]) return;
      if (state.city && state.city !== id) drawRoute(state.city, id);
      state.prevCity = state.city;
      state.city = id;
      state.region = null;
      $$(".region.is-hover", svg).forEach((r) => r.classList.remove("is-hover"));
      renderPins(false);
      panelCity(id);
      if (scroll && window.innerWidth < 980) panel.scrollIntoView({ behavior: "smooth", block: "start" });
      if (opts.onSelect) opts.onSelect(id);
    }
    function reset() {
      state.city = null;
      state.region = null;
      $$(".region.is-hover", svg).forEach((r) => r.classList.remove("is-hover"));
      renderPins(false);
      panelDefault();
    }
    function setType(t) {
      state.type = t;
      $$(".filter-chip", root).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.type === t)));
      const cities = citiesFor(t);
      if (state.city && !cities.has(state.city)) state.city = null;
      renderPins(true);
      if (state.city) panelCity(state.city); else panelDefault();
    }

    /* --- Événements --- */
    root.addEventListener("click", (e) => {
      const chip = e.target.closest(".filter-chip[data-type]");
      if (chip) return setType(chip.dataset.type);
      const pin = e.target.closest(".pin");
      if (pin) return selectCity(pin.dataset.city);
      const cb = e.target.closest("[data-city]");
      if (cb && panel.contains(cb)) return selectCity(cb.dataset.city);
      if (e.target.closest(".panel__back")) return reset();
      const reg = e.target.closest(".region");
      if (reg) {
        $$(".region.is-hover", svg).forEach((r) => r.classList.remove("is-hover"));
        reg.classList.add("is-hover");
        state.city = null;
        renderPins(false);
        panelRegion(reg.dataset.code, reg.dataset.nom);
        if (window.innerWidth < 980) panel.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
    svg.addEventListener("keydown", (e) => {
      const pin = e.target.closest(".pin");
      if (pin && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); selectCity(pin.dataset.city); }
    });
    svg.addEventListener("pointermove", (e) => {
      const pin = e.target.closest(".pin");
      if (!pin) { tip.classList.remove("is-visible"); return; }
      const id = pin.dataset.city;
      const list = citiesFor(state.type).get(id) || [];
      const byType = {};
      list.forEach((s) => (byType[s.type] = (byType[s.type] || 0) + 1));
      tip.innerHTML = `<strong>${esc(D.villes[id].nom)}</strong>${Object.entries(byType).map(([k, n]) => `${n} ${n > 1 ? TYPE_META[k].pluriel.toLowerCase() : TYPE_META[k].label.toLowerCase()}`).join(" · ")}`;
      const r = svg.getBoundingClientRect();
      const host = tip.parentElement.getBoundingClientRect();
      const [x, y] = project(id);
      const vb = G.viewBox;
      tip.style.left = `${r.left - host.left + (x / vb[2]) * r.width}px`;
      tip.style.top = `${r.top - host.top + (y / vb[3]) * r.height - 18}px`;
      tip.classList.add("is-visible");
    });
    svg.addEventListener("pointerleave", () => tip.classList.remove("is-visible"));

    // Animation d'entrée : quand la carte devient visible
    let shown = false;
    const show = () => {
      if (shown) return;
      shown = true;
      renderPins(true);
      decorativeRoutes();
    };
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((en) => { if (en[0].isIntersecting) { show(); io.disconnect(); } }, { threshold: 0.2 });
      io.observe(root);
    } else show();
    panelDefault();

    function decorativeRoutes() {
      // un itinéraire « type » au départ d'Amiens, là où ATLAS est né
      const path = ["amiens", "paris", "lyon", "marseille"].filter((c) => D.villes[c]);
      path.forEach((c, i) => { if (i) setTimeout(() => drawRoute(path[i - 1], c), 400 + i * 500); });
    }

    return { selectCity, setType, reset, state };
  }

  function seaLines() {
    // Quelques lignes de houle dans l'Atlantique et la Méditerranée
    const lines = [];
    for (let i = 0; i < 7; i++) {
      const y = 330 + i * 34;
      lines.push(`<path d="M${20 + (i % 2) * 18} ${y}q22 -8 44 0t44 0t44 0" fill="none" stroke="#7197A5" stroke-opacity=".35" stroke-width="1.2"/>`);
    }
    for (let i = 0; i < 4; i++) {
      const y = 838 + i * 18;
      lines.push(`<path d="M${520 + (i % 2) * 20} ${y}q20 -7 40 0t40 0t40 0t40 0" fill="none" stroke="#7197A5" stroke-opacity=".35" stroke-width="1.2"/>`);
    }
    return lines.join("");
  }

  function roseSVG() {
    let s = `<circle r="62" fill="none" stroke="#6b5a3a" stroke-opacity=".55"/><circle r="56" fill="none" stroke="#6b5a3a" stroke-opacity=".35" stroke-dasharray="1.5 3"/>`;
    for (let i = 0; i < 16; i++) {
      const a = (i * 22.5 * Math.PI) / 180;
      const L = i % 4 === 0 ? 58 : i % 2 === 0 ? 40 : 26;
      const w = i % 4 === 0 ? 8 : 5;
      const tip = [Math.sin(a) * L, -Math.cos(a) * L];
      const l = [Math.sin(a - Math.PI / 2) * w, -Math.cos(a - Math.PI / 2) * w];
      const r = [Math.sin(a + Math.PI / 2) * w, -Math.cos(a + Math.PI / 2) * w];
      const col = i === 0 ? "#D47745" : "#3d3426";
      s += `<path d="M0 0L${l}L${tip}z" fill="${col}" fill-opacity="${i % 4 === 0 ? .85 : .5}"/><path d="M0 0L${r}L${tip}z" fill="${col}" fill-opacity="${i % 4 === 0 ? .35 : .2}"/>`;
    }
    s += `<circle r="4" fill="#3d3426"/>`;
    [["N", 0, -70], ["E", 72, 4], ["S", 0, 78], ["O", -72, 4]].forEach(([t, x, y]) => (s += `<text x="${x}" y="${y}" text-anchor="middle" font-family="DM Sans,sans-serif" font-size="13" fill="${t === "N" ? "#D47745" : "#3d3426"}">${t}</text>`));
    return s;
  }

  A.createMap = createMap;
  A.projectCity = project;
})();
