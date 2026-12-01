/* ==========================================================================
   ATLAS — scripts communs (en-tête, recherche, carnet, cartes dépliables…)
   ========================================================================== */
(function () {
  "use strict";

  const D = window.ATLAS_DATA;
  const A = (window.ATLAS = window.ATLAS || {});

  /* ---------------------------------------------------------------------
     Utilitaires
     --------------------------------------------------------------------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fold = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const plural = (n, one, many) => `${n} ${n > 1 ? many : one}`;
  const params = new URLSearchParams(location.search);
  Object.assign(A, { $, $$, esc, fold, plural, params, D });

  /* ---------------------------------------------------------------------
     Index des données
     --------------------------------------------------------------------- */
  const ecoles = new Map(D.ecoles.map((e) => [e.id, e]));
  const formations = new Map(D.formations.map((f) => [f.id, f]));
  const formationsParEcole = new Map();
  D.formations.forEach((f) => {
    if (!formationsParEcole.has(f.ecole)) formationsParEcole.set(f.ecole, []);
    formationsParEcole.get(f.ecole).push(f);
  });
  Object.assign(A, { ecoles, formations, formationsParEcole });

  const TYPE_META = {
    commerce: { label: "École de commerce", pluriel: "Écoles de commerce", color: "#244536", icon: "cap" },
    communication: { label: "École de communication", pluriel: "Écoles de communication", color: "#D47745", icon: "megaphone" },
    iae: { label: "IAE", pluriel: "IAE", color: "#7197A5", icon: "columns" },
    universite: { label: "Université", pluriel: "Universités", color: "#8A5A33", icon: "book" },
  };
  A.TYPE_META = TYPE_META;

  /* ---------------------------------------------------------------------
     Icônes
     --------------------------------------------------------------------- */
  const P = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4.2-4.2"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    star: '<path d="m12 3.2 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17.2 6.6 20.1l1-6.1-4.4-4.3 6.1-.9z"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    notebook: '<path d="M6 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6z"/><path d="M6 3v18M3.5 7H6M3.5 12H6M3.5 17H6M10 8h5M10 11.5h5"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    cap: '<path d="M2.5 9.5 12 5l9.5 4.5L12 14z"/><path d="M6.5 11.6V16c0 1.4 2.5 2.8 5.5 2.8s5.5-1.4 5.5-2.8v-4.4M21.5 9.5V15"/>',
    megaphone: '<path d="M3.5 10.5v3a1 1 0 0 0 1 1H7l7 4.5v-14L7 9.5H4.5a1 1 0 0 0-1 1z"/><path d="M17.5 9a4 4 0 0 1 0 6M8 14.5l1.2 5"/>',
    columns: '<path d="M3 20.5h18M4.5 9.5h15M12 3.5 3.5 8h17zM6.5 10v8M10 10v8M14 10v8M17.5 10v8"/>',
    book: '<path d="M12 6.5C10 5 6.5 4.5 3.5 5v13c3-.5 6.5 0 8.5 1.5 2-1.5 5.5-2 8.5-1.5V5c-3-.5-6.5 0-8.5 1.5zM12 6.5v13"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/>',
    briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 12.5h18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    x: '<path d="M7 7l10 10M17 7 7 17"/>',
    tilde: '<path d="M5 13c2-3 4-3 7 0s5 3 7 0"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.5v.5"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/>',
    handshake: '<path d="m11 7-2.5-2L3 9.5l5 5.5M13 7l2.5-2L21 9.5 16 15"/><path d="m8 15 2 2c.6.6 1.4.6 2 0l4-4M9.5 12.5 12 15M11.5 10.5l2.8 2.8M13 7l-3.5 3.5c-.6.6-.6 1.4 0 2"/>',
    message: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>',
    coins: '<ellipse cx="9" cy="7" rx="5.5" ry="2.5"/><path d="M3.5 7v4c0 1.4 2.5 2.5 5.5 2.5s5.5-1.1 5.5-2.5V7"/><path d="M9.5 15.6c.9.3 2 .4 3 .4 3 0 5.5-1.1 5.5-2.5V9.5c-1-.6-2.2-.9-3.5-1M3.5 11v4c0 1.4 2.5 2.5 5.5 2.5"/>',
    gem: '<path d="M6.5 4h11l3.5 5-9 11L3 9z"/><path d="M3 9h18M9.5 4 8 9l4 11 4-11-1.5-5"/>',
    box: '<path d="m12 3 8.5 4.5v9L12 21l-8.5-4.5v-9z"/><path d="m3.5 7.5 8.5 4.5 8.5-4.5M12 12v9"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.5-3.5 3.2-6 6.5-6s6 2.5 6.5 6"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.5c2 .8 3.3 2.8 3.5 5.5"/>',
    chip: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9.5 9.5h5v5h-5zM9 2.5V6M15 2.5V6M9 18v3.5M15 18v3.5M2.5 9H6M2.5 15H6M18 9h3.5M18 15h3.5"/>',
    flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    language: '<path d="M4 5h8M8 3v2M10.5 5c-.8 4-3.4 7-6.5 8.5M6 8.5c1 2 2.8 3.6 5 4.5"/><path d="m13 21 4-10 4 10M14.5 17.5h5"/>',
    puzzle: '<path d="M9 4.5a2 2 0 0 1 4 0V6h4v4h1.5a2 2 0 0 1 0 4H17v4h-4v-1.5a2 2 0 0 0-4 0V18H5v-4h1.5a2 2 0 0 0 0-4H5V6h4z"/>',
    award: '<circle cx="12" cy="9" r="5.5"/><path d="m8.5 13.3-1.5 7.2 5-2.5 5 2.5-1.5-7.2"/>',
    file: '<path d="M14 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V8z"/><path d="M14 3v5h5M8.5 13h7M8.5 16.5h7"/>',
    link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    map: '<path d="m9 4-6 2.5v13.5l6-2.5 6 2.5 6-2.5V4l-6 2.5z"/><path d="M9 4v13.5M15 6.5V20"/>',
    route: '<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5" stroke-dasharray="2 2.5"/>',
    sparkle: '<path d="M12 3c.7 4.2 2.6 6.4 7 7-4.4.6-6.3 2.8-7 7-.7-4.2-2.6-6.4-7-7 4.4-.6 6.3-2.8 7-7z"/>',
    graduation: '<path d="M2.5 9.5 12 5l9.5 4.5L12 14z"/><path d="M6.5 11.6V16c0 1.4 2.5 2.8 5.5 2.8s5.5-1.4 5.5-2.8v-4.4"/>',
    trash: '<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>',
    hand: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 10.5V4a1.5 1.5 0 0 1 3 0v6.5M14 10.5V5.5a1.5 1.5 0 0 1 3 0V14c0 4-2.5 7-6.5 7-2.8 0-4.3-1.3-5.7-3.5L3 13.8a1.5 1.5 0 0 1 2.5-1.6L8 15"/>',
  };
  const icon = (name, cls = "") => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || ""}</svg>`;
  A.icon = icon;

  const DOM_ICON = { marketing: "target", commerce: "handshake", international: "globe", communication: "message", finance: "coins", luxe: "gem", supply: "box", rh: "users", data: "chip", management: "compass" };
  A.DOM_ICON = DOM_ICON;

  /* ---------------------------------------------------------------------
     Logo ATLAS (A-aiguille + cercle de boussole discontinu)
     --------------------------------------------------------------------- */
  function arc(cx, cy, r, a0, a1) {
    const rad = (a) => (a * Math.PI) / 180;
    const x0 = cx + r * Math.cos(rad(a0)), y0 = cy + r * Math.sin(rad(a0));
    const x1 = cx + r * Math.cos(rad(a1)), y1 = cy + r * Math.sin(rad(a1));
    const large = (a1 - a0 + 360) % 360 > 180 ? 1 : 0;
    return `M${x0.toFixed(1)},${y0.toFixed(1)}A${r},${r} 0 ${large} 1 ${x1.toFixed(1)},${y1.toFixed(1)}`;
  }
  function logoMark({ a = "#244536", ring = "#D47745", cls = "", title = "" } = {}) {
    const arcs = [[-76, 31], [55, 125], [149, 256]].map(([s, e]) => arc(100, 106, 74, s, e)).join("");
    return `<svg class="${cls}" viewBox="0 0 200 200" ${title ? `role="img" aria-label="${esc(title)}"` : 'aria-hidden="true"'}>
      <path d="${arcs}" fill="none" stroke="${ring}" stroke-width="9"/>
      <path d="M40 162 100 20 160 162" fill="none" stroke="${a}" stroke-width="14" stroke-linejoin="miter" stroke-miterlimit="10"/>
      <path d="M72 162h17M80.5 162 100 92 119 155h43" fill="none" stroke="${a}" stroke-width="12" stroke-linejoin="miter" stroke-miterlimit="10"/>
    </svg>`;
  }
  A.logoMark = logoMark;

  /* Marqueur cartographique (pin) */
  function pinSVG(color, ico, { size = 34, cls = "" } = {}) {
    return `<svg class="${cls}" viewBox="0 0 34 42" width="${size}" height="${size * 42 / 34}" aria-hidden="true">
      <ellipse cx="17" cy="40" rx="7" ry="1.8" fill="rgba(0,0,0,.18)"/>
      <path d="M17 1C8.4 1 1.5 7.6 1.5 16c0 10.6 15.5 23.5 15.5 23.5S32.5 26.6 32.5 16C32.5 7.6 25.6 1 17 1z" fill="${color}" stroke="rgba(0,0,0,.18)"/>
      <circle cx="17" cy="16" r="10" fill="rgba(255,255,255,.14)"/>
      <g transform="translate(9 8) scale(.667)" fill="none" stroke="#F5F0E6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${P[ico] || ""}</g>
    </svg>`;
  }
  A.pinSVG = pinSVG;

  /* ---------------------------------------------------------------------
     Carnet (favoris, notes, statuts) — stockage local du navigateur
     --------------------------------------------------------------------- */
  const KEY = "atlas.carnet.v1";
  const Carnet = {
    state: { ecoles: {}, formations: {}, profil: { prenom: "" }, checklist: {}, scores: {}, notes: "" },
    listeners: [],
    load() {
      try {
        const raw = JSON.parse(localStorage.getItem(KEY) || "null");
        if (raw) this.state = Object.assign(this.state, raw);
      } catch (e) { /* stockage indisponible */ }
      // Nettoyage : éléments qui n'existent plus
      Object.keys(this.state.ecoles).forEach((id) => { if (!ecoles.has(id)) delete this.state.ecoles[id]; });
      Object.keys(this.state.formations).forEach((id) => { if (!formations.has(id)) delete this.state.formations[id]; });
    },
    save() {
      try { localStorage.setItem(KEY, JSON.stringify(this.state)); } catch (e) { /* ignore */ }
      this.listeners.forEach((fn) => fn(this.state));
    },
    on(fn) { this.listeners.push(fn); },
    bucket(kind) { return kind === "ecole" ? this.state.ecoles : this.state.formations; },
    has(kind, id) { return !!this.bucket(kind)[id]; },
    toggle(kind, id) {
      const b = this.bucket(kind);
      if (b[id]) { delete b[id]; this.save(); return false; }
      b[id] = { ajoute: Date.now(), statut: "explorer", note: "" };
      this.save();
      return true;
    },
    update(kind, id, patch) {
      const b = this.bucket(kind);
      if (!b[id]) b[id] = { ajoute: Date.now(), statut: "explorer", note: "" };
      Object.assign(b[id], patch);
      this.save();
    },
    count() { return Object.keys(this.state.ecoles).length + Object.keys(this.state.formations).length; },
  };
  Carnet.load();
  A.Carnet = Carnet;
  A.STATUTS = {
    explorer: "À explorer",
    preparer: "Candidature en préparation",
    envoyee: "Candidature envoyée",
    admis: "Admis·e !",
  };

  /* ---------------------------------------------------------------------
     Composants HTML réutilisables
     --------------------------------------------------------------------- */
  function initials(name) {
    const words = name.replace(/[–—(].*$/, "").split(/[\s’'-]+/).filter((w) => w && /[A-Za-zÀ-ÿ]/.test(w[0]));
    const caps = words.filter((w) => w[0] === w[0].toUpperCase() && !/^(de|du|des|la|le|et|en)$/i.test(w));
    return (caps.length ? caps : words).slice(0, 3).map((w) => w[0]).join("").toUpperCase();
  }
  function logoBox(e, cls = "") {
    if (e.logo) return `<span class="logo-box ${cls}"><img src="${e.logo}" alt="Logo ${esc(e.court)}" loading="lazy" decoding="async"></span>`;
    const c = TYPE_META[e.type].color;
    const label = e.court.length <= 12 ? e.court : initials(e.nom);
    return `<span class="logo-box logo-box--mono ${cls}" style="--c:${c}" aria-hidden="true">${esc(label)}</span>`;
  }
  A.logoBox = logoBox;

  function villesLabel(e, max = 3) {
    const names = e.villes.map((v) => (D.villes[v] ? D.villes[v].nom.replace(" & Île-de-France", "") : v));
    return names.length > max ? `${names.slice(0, max).join(", ")} +${names.length - max}` : names.join(", ");
  }
  A.villesLabel = villesLabel;

  const ALT_CLASS = { oui: "chip--ok", parcours: "chip--partiel", non: "chip--non" };
  function altChip(statut, label) {
    if (!statut) return "";
    const lbl = label || { oui: "Alternance possible", parcours: "Alternance selon le parcours", non: "Temps plein" }[statut];
    return `<span class="chip ${ALT_CLASS[statut]}">${esc(lbl)}</span>`;
  }
  A.altChip = altChip;

  function favBtn(kind, id, label) {
    const on = Carnet.has(kind, id);
    return `<button type="button" class="fav-btn ${on ? "is-on" : ""}" data-fav="${kind}" data-id="${id}" aria-pressed="${on}" aria-label="${on ? "Retirer" : "Ajouter"} ${esc(label)} ${on ? "de" : "à"} mon carnet" title="${on ? "Dans mon carnet" : "Ajouter à mon carnet"}">${icon("star")}</button>`;
  }
  A.favBtn = favBtn;

  function domChip(d) {
    const dm = D.domaines[d];
    return `<span class="chip dom dom--${d}">${icon(DOM_ICON[d])}${esc(dm.label)}</span>`;
  }
  A.domChip = domChip;

  function typeChip(type) {
    const m = TYPE_META[type];
    const cls = { commerce: "chip--vert-clair", communication: "chip--terra", iae: "chip--ardoise", universite: "chip--cuir" }[type];
    return `<span class="chip ${cls}">${icon(m.icon)}${m.label}</span>`;
  }
  A.typeChip = typeChip;

  /** Carte d'école dépliable */
  function schoolCard(e, { ville = null } = {}) {
    const m = TYPE_META[e.type];
    let fs = formationsParEcole.get(e.id) || [];
    if (ville) {
      const local = fs.filter((f) => f.villes.includes(ville));
      if (local.length) fs = local;
    }
    const photo = e.photos && e.photos.length
      ? (ville && e.photos.find((p) => p.ville && D.villes[ville] && fold(D.villes[ville].nom).includes(fold(p.ville)))) || e.photos[0]
      : null;
    const resume = (e.resume || "").split(/\n\n/)[0];
    const altLbl = { oui: "Possible", parcours: "Selon le parcours", non: "Temps plein" }[e.alternance] || "—";
    const diplomes = e.diplomes.map((d) => D.diplomes[d].label).join(", ");
    const fav = favBtn("ecole", e.id, e.court);
    const nbLabel = ville && fs.length !== e.nbFormations ? `${plural(fs.length, "formation", "formations")} ici` : plural(e.nbFormations, "formation", "formations");
    const caption = photo ? (photo.ville || (ville && D.villes[ville] ? D.villes[ville].nom.replace(" & Île-de-France", "") : "")) : "";
    return `<article class="fold school-card" style="--accent:${m.color}" data-ecole="${e.id}">
      <div class="fold__head" role="button" tabindex="0" aria-expanded="false">
        ${logoBox(e)}
        <div class="fold__main">
          <div class="fold__title">${esc(e.nom)}</div>
          <div class="fold__meta">${typeChip(e.type)}<span>${nbLabel}</span>${e.rang ? `<span class="chip chip--terra">${icon("award")}Top ${e.rang}</span>` : ""}</div>
        </div>
        <div class="fold__side">${fav}<span class="fold__chev">${icon("chevron")}</span></div>
      </div>
      <div class="fold__body"><div class="fold__clip"><div class="fold__sheet">
        <div class="fold__divider"></div>
        <div class="school-open">
          <figure class="school-open__photo">
            ${photo ? `<img src="${photo.thumb}" alt="Campus ${esc(e.court)}" loading="lazy">` : `<div class="polaroid__mono" style="height:100%;aspect-ratio:auto">${esc(e.court.length < 10 ? e.court : initials(e.nom))}</div>`}
            ${pinSVG("#D47745", "pin", { size: 24, cls: "pin-deco" })}
            ${caption ? `<figcaption>${esc(caption)}</figcaption>` : ""}
          </figure>
          <div class="school-open__text">
            ${resume ? `<p>${esc(resume)}</p>` : ""}
          </div>
        </div>
        <div class="facts">
          <div class="fact"><small>Diplômes</small><strong>${esc(diplomes || "—")}</strong></div>
          <div class="fact"><small>Alternance</small><strong>${altLbl}</strong></div>
          <div class="fact"><small>Campus</small><strong>${esc(villesLabel(e))}</strong></div>
        </div>
        <ul class="mini-list">
          ${fs.slice(0, 4).map((f) => `<li class="dom dom--${f.domaines[0]}"><span class="dom-ico">${icon(DOM_ICON[f.domaines[0]])}</span><a href="formations.html?ecole=${e.id}&amp;open=${f.id}">${esc(f.titre)}</a>${altChip(f.alternance.statut, { oui: "Alternance", parcours: "Selon parcours", non: "Temps plein" }[f.alternance.statut])}</li>`).join("")}
          ${fs.length > 4 ? `<li style="grid-template-columns:1fr;background:transparent;border-style:dashed"><a href="formations.html?ecole=${e.id}">+ ${plural(fs.length - 4, "autre formation", "autres formations")} →</a></li>` : ""}
        </ul>
        <div class="actions">
          <a class="btn btn--small" href="ecole.html?id=${e.id}">Voir la fiche complète ${icon("arrow")}</a>
          ${e.site ? `<a class="btn btn--small btn--ghost" href="${esc(e.site)}" target="_blank" rel="noopener">Site officiel ${icon("external")}</a>` : ""}
        </div>
      </div></div></div>
    </article>`;
  }
  A.schoolCard = schoolCard;

  /** Carte de formation dépliable */
  function formationCard(f, { showSchool = true } = {}) {
    const e = ecoles.get(f.ecole);
    const d0 = f.domaines[0];
    const dm = D.domaines[d0];
    const others = f.domaines.slice(1).map((d) => D.domaines[d].label);
    const acc = f.acces.code ? `<span class="chip ${f.acces.code === "bac3" ? "chip--vert-clair" : "chip--terra"}">${icon(f.acces.code === "bac3" ? "check" : "info")}${esc(f.acces.label)}</span>` : "";
    const links = f.liens.map((l) => `<a class="btn btn--small btn--ghost" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ${icon("external")}</a>`).join("");
    const altText = f.alternance.detail || ({ oui: "L'alternance est possible pour cette formation.", parcours: "L'alternance est proposée sur certains parcours ou spécialités : renseignez-vous sur le rythme auprès de l'établissement.", non: "Formation suivie à temps plein." }[f.alternance.statut]);
    return `<article class="fold fcard dom dom--${d0}" data-formation="${f.id}" id="formation-${f.id}">
      <div class="fcard__band">${icon(DOM_ICON[d0])}${esc(dm.label)}${others.length ? `<span class="more">+ ${esc(others.join(", "))}</span>` : ""}</div>
      <div class="fold__head" role="button" tabindex="0" aria-expanded="false">
        ${showSchool ? logoBox(e) : ""}
        <div class="fold__main">
          <div class="fold__title">${esc(f.titre)}</div>
          ${showSchool ? `<div class="fcard__school">${esc(e.nom)} · ${icon("pin", "inline-ico")}${esc(f.lieu)}</div>` : `<div class="fcard__school">${icon("pin", "inline-ico")}${esc(f.lieu)}</div>`}
        </div>
        <div class="fold__side">${favBtn("formation", f.id, f.titre)}<span class="fold__chev">${icon("chevron")}</span></div>
        <div class="fcard__chips">
          <span class="chip chip--vert">${esc(f.diplomeLabel)}</span>
          ${altChip(f.alternance.statut, f.alternance.label)}
          ${acc}
        </div>
      </div>
      <div class="fold__body"><div class="fold__clip"><div class="fold__sheet">
        <div class="fold__divider"></div>
        <p style="margin:0 0 16px">${esc(f.description)}</p>
        <div class="detail-grid">
          <div class="detail"><h4>${icon("award")}Reconnaissance</h4><p>${esc(f.reconnaissance)} · <a href="diplomes.html">comprendre</a></p></div>
          <div class="detail"><h4>${icon("briefcase")}Alternance</h4><p>${esc(altText)}</p></div>
          ${f.acces.detail ? `<div class="detail"><h4>${icon("flag")}Accès après le BUT TC</h4><p>${esc(f.acces.detail)}</p></div>` : ""}
          ${f.candidature ? `<div class="detail"><h4>${icon("file")}Comment candidater</h4><p>${esc(f.candidature)}</p></div>` : ""}
          ${f.mobilite ? `<div class="detail detail--wide"><h4>${icon("globe")}International</h4><p>${esc(f.mobilite)}</p></div>` : ""}
          <div class="detail detail--wide"><h4>${icon("compass")}Domaines</h4><p style="display:flex;flex-wrap:wrap;gap:6px">${f.domaines.map(domChip).join("")}</p></div>
        </div>
        <div class="actions">
          ${showSchool ? `<a class="btn btn--small" href="ecole.html?id=${e.id}">Fiche ${esc(e.court)} ${icon("arrow")}</a>` : ""}
          ${links}
        </div>
      </div></div></div>
    </article>`;
  }
  A.formationCard = formationCard;

  /* Ouverture / fermeture des cartes (délégation) */
  function toggleFold(card, force) {
    const open = force !== undefined ? force : !card.classList.contains("is-open");
    const container = card.closest("[data-accordion]");
    if (open && container) {
      $$(".fold.is-open", container).forEach((c) => { if (c !== card) toggleFold(c, false); });
    }
    card.classList.toggle("is-open", open);
    const head = $(".fold__head", card);
    if (head) head.setAttribute("aria-expanded", String(open));
    if (open) {
      setTimeout(() => {
        const r = card.getBoundingClientRect();
        const scroller = card.closest(".panel__list");
        if (scroller) {
          const sr = scroller.getBoundingClientRect();
          if (r.top < sr.top || r.top > sr.top + sr.height * 0.5) scroller.scrollTo({ top: scroller.scrollTop + r.top - sr.top - 8, behavior: "smooth" });
        } else if (r.top < 80 || r.top > window.innerHeight * 0.75) {
          window.scrollTo({ top: window.scrollY + r.top - 100, behavior: "smooth" });
        }
      }, 120);
    }
  }
  A.toggleFold = toggleFold;

  document.addEventListener("click", (ev) => {
    const favEl = ev.target.closest("[data-fav]");
    if (favEl) {
      ev.preventDefault();
      ev.stopPropagation();
      const kind = favEl.dataset.fav, id = favEl.dataset.id;
      const on = Carnet.toggle(kind, id);
      const name = kind === "ecole" ? ecoles.get(id).court : formations.get(id).titre;
      toast(on ? `<b>${esc(name)}</b> ajouté à votre carnet` : `${esc(name)} retiré du carnet`, on);
      favEl.classList.remove("pop");
      void favEl.offsetWidth;
      if (on) favEl.classList.add("pop");
      return;
    }
    const head = ev.target.closest(".fold__head");
    if (head && !ev.target.closest("a, button, input, select, textarea, label")) {
      toggleFold(head.closest(".fold"));
    }
  });
  document.addEventListener("keydown", (ev) => {
    const head = ev.target.closest && ev.target.closest(".fold__head");
    if (head && ev.target === head && (ev.key === "Enter" || ev.key === " ")) {
      ev.preventDefault();
      toggleFold(head.closest(".fold"));
    }
  });

  /* Mise à jour des étoiles + compteur */
  function refreshFavs() {
    $$("[data-fav]").forEach((b) => {
      const on = Carnet.has(b.dataset.fav, b.dataset.id);
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", String(on));
      b.title = on ? "Dans mon carnet" : "Ajouter à mon carnet";
    });
    const n = Carnet.count();
    $$(".carnet-btn__count").forEach((c) => {
      const prev = c.textContent;
      c.textContent = n;
      c.classList.toggle("is-visible", n > 0);
      if (prev !== String(n) && n > 0) { c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump"); }
    });
  }
  Carnet.on(refreshFavs);
  A.refreshFavs = refreshFavs;

  /* Notification */
  let toastTimer;
  function toast(html, withLink) {
    let t = $(".toast");
    if (!t) {
      t = document.createElement("div");
      t.className = "toast";
      t.setAttribute("role", "status");
      document.body.appendChild(t);
    }
    t.innerHTML = `${icon("star")}<span>${html}</span>${withLink ? '<button type="button" data-open-carnet>Ouvrir le carnet</button>' : ""}`;
    requestAnimationFrame(() => t.classList.add("is-visible"));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("is-visible"), 3200);
  }
  A.toast = toast;

  /* ---------------------------------------------------------------------
     En-tête et pied de page
     --------------------------------------------------------------------- */
  function renderHeader() {
    const page = document.body.dataset.page || "";
    const cur = (p) => (p === page ? ' aria-current="page"' : "");
    const typeLinks = Object.entries(TYPE_META).map(([k, m]) => {
      const n = D.ecoles.filter((e) => e.type === k).length;
      const nf = D.formations.filter((f) => ecoles.get(f.ecole).type === k).length;
      return `<a href="formations.html?type=${k}"><span class="ico" style="background:${m.color}">${icon(m.icon)}</span><strong>${m.pluriel}</strong><small>${plural(n, "établissement", "établissements")} · ${plural(nf, "formation", "formations")}</small></a>`;
    }).join("");
    const html = `
    <a class="skip-link" href="#contenu">Aller au contenu</a>
    <header class="site-header">
      <div class="wrap">
        <a class="brand" href="index.html" aria-label="ATLAS — accueil">
          ${logoMark({ cls: "brand__mark" })}
          <span class="brand__text"><span class="brand__name">ATLAS</span><span class="brand__tag">Orientation · Exploration · Avenir</span></span>
        </a>
        <nav class="nav" id="nav" aria-label="Navigation principale">
          <div class="nav__item"><a class="nav__link" href="index.html#carte"${cur("accueil")}>Explorer</a></div>
          <div class="nav__item" data-dropdown>
            <button class="nav__link" type="button" aria-expanded="false"${cur("formations")}>Formations ${icon("chevron")}</button>
            <div class="nav__menu">${typeLinks}<hr><a href="formations.html"><span class="ico" style="background:var(--terracotta)">${icon("compass")}</span><strong>Toutes les formations</strong><small>Recherche par domaine, ville, alternance…</small></a></div>
          </div>
          <div class="nav__item" data-dropdown>
            <button class="nav__link" type="button" aria-expanded="false"${cur("comprendre")}>Comprendre ${icon("chevron")}</button>
            <div class="nav__menu">
              <a href="diplomes.html"><span class="ico">${icon("award")}</span><strong>Master, Mastère &amp; RNCP 7</strong><small>Ce qui change vraiment entre les diplômes</small></a>
              <a href="tests.html"><span class="ico" style="background:var(--ardoise)">${icon("language")}</span><strong>TOEIC &amp; Tage Mage</strong><small>Les tests demandés par les écoles</small></a>
              <a href="#" data-open-dates><span class="ico" style="background:var(--terracotta)">${icon("calendar")}</span><strong>Dates des concours</strong><small>ECRICOME, Passerelle, AST, Mon Master</small></a>
              <a href="index.html#sites"><span class="ico" style="background:var(--cuir)">${icon("link")}</span><strong>Sites officiels</strong><small>Mon Master, Tage Mage, TOEIC…</small></a>
            </div>
          </div>
          <div class="nav__item"><a class="nav__link" href="index.html#top20">Top 20</a></div>
        </nav>
        <div class="header-actions">
          <button class="icon-btn" type="button" data-open-search aria-label="Rechercher">${icon("search")}</button>
          <button class="carnet-btn" type="button" data-open-carnet aria-label="Ouvrir mon carnet d'exploration">
            <span class="carnet-btn__ico">${icon("notebook")}</span><span class="carnet-btn__label">Mon carnet</span>
            <span class="carnet-btn__count" aria-hidden="true">0</span>
          </button>
          <button class="icon-btn menu-toggle" type="button" aria-controls="nav" aria-expanded="false" aria-label="Menu">${icon("menu")}</button>
        </div>
      </div>
    </header>`;
    const slot = $("#site-header");
    if (slot) slot.outerHTML = html;

    const header = $(".site-header");
    const onScroll = () => header && header.classList.toggle("is-scrolled", window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // Menus déroulants
    $$("[data-dropdown]").forEach((item) => {
      const btn = $("button", item);
      const set = (open) => { item.classList.toggle("is-open", open); btn.setAttribute("aria-expanded", String(open)); };
      btn.addEventListener("click", (e) => { e.stopPropagation(); const open = !item.classList.contains("is-open"); $$("[data-dropdown]").forEach((o) => o !== item && o.classList.remove("is-open")); set(open); });
      if (matchMedia("(hover: hover) and (min-width: 1081px)").matches) {
        let t;
        item.addEventListener("mouseenter", () => { clearTimeout(t); set(true); });
        item.addEventListener("mouseleave", () => { t = setTimeout(() => set(false), 180); });
      }
    });
    document.addEventListener("click", () => $$("[data-dropdown]").forEach((o) => { o.classList.remove("is-open"); $("button", o).setAttribute("aria-expanded", "false"); }));
    const toggle = $(".menu-toggle");
    if (toggle) toggle.addEventListener("click", () => {
      const open = !document.body.classList.contains("nav-open");
      document.body.classList.toggle("nav-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.innerHTML = icon(open ? "close" : "menu");
    });
    $$(".nav a").forEach((a) => a.addEventListener("click", () => document.body.classList.remove("nav-open")));
  }

  function renderFooter() {
    const slot = $("#site-footer");
    if (!slot) return;
    slot.outerHTML = `
    <footer class="site-footer">
      <img class="site-footer__mountains" src="assets/img/decor/montagnes-hero.svg" alt="" aria-hidden="true">
      <div class="wrap site-footer__grid">
        <div>
          <a class="brand" href="index.html">${logoMark({ cls: "brand__mark", a: "#F5F0E6" })}<span class="brand__text"><span class="brand__name">ATLAS</span><span class="brand__tag">Orientation · Exploration · Avenir</span></span></a>
          <p class="site-footer__about">Le carnet de route des étudiants de BUT Techniques de commercialisation : masters, Programmes Grande École, MSc et mastères réunis au même endroit.</p>
          <p class="site-footer__copy">© ${new Date().getFullYear()} ATLAS</p>
        </div>
        <div><h3>Explorer</h3><ul>
          <li><a href="index.html#carte">La carte des écoles</a></li>
          <li><a href="formations.html">Toutes les formations</a></li>
          <li><a href="index.html#top20">Top 20 des écoles de commerce</a></li>
          <li><a href="#" data-open-carnet>Mon carnet</a></li>
        </ul></div>
        <div><h3>Formations</h3><ul>
          ${Object.entries(TYPE_META).map(([k, m]) => `<li><a href="formations.html?type=${k}">${m.pluriel}</a></li>`).join("")}
        </ul></div>
        <div><h3>Comprendre</h3><ul>
          <li><a href="diplomes.html">Master, Mastère &amp; RNCP 7</a></li>
          <li><a href="tests.html">TOEIC &amp; Tage Mage</a></li>
          <li><a href="#" data-open-dates>Dates des concours</a></li>
          <li><a href="index.html#sites">Sites officiels</a></li>
          <li><a href="mentions-legales.html">Mentions légales</a></li>
        </ul></div>
      </div>
    </footer>`;
  }

  /* ---------------------------------------------------------------------
     Recherche
     --------------------------------------------------------------------- */
  const PAGES = [
    { t: "Master, Mastère et titre RNCP 7 : les différences", k: "master mastere rncp grade diplome vise msc mba difference reconnaissance", url: "diplomes.html", ico: "award" },
    { t: "TOEIC : le test d'anglais demandé par les écoles", k: "toeic anglais score test langue", url: "tests.html#toeic", ico: "language" },
    { t: "Tage Mage : le test de management", k: "tage mage test management score fnege gmat", url: "tests.html#tage-mage", ico: "puzzle" },
    { t: "Dates des concours (ECRICOME, Passerelle, AST)", k: "dates concours ecricome tremplin passerelle ast calendrier mon master", url: "#dates", ico: "calendar" },
    { t: "Top 20 des écoles de commerce", k: "top 20 classement ecoles commerce meilleures", url: "index.html#top20", ico: "award" },
    { t: "Sites officiels à connaître", k: "sites officiels mon master tage mage toeic onisep rncp", url: "index.html#sites", ico: "link" },
    { t: "Mon carnet de bord", k: "carnet favoris profil selection", url: "carnet.html", ico: "notebook" },
  ];
  const INDEX = [];
  D.ecoles.forEach((e) => INDEX.push({ kind: "ecole", e, text: fold(`${e.nom} ${e.court} ${villesLabel(e, 20)} ${TYPE_META[e.type].label}`) }));
  D.formations.forEach((f) => {
    const e = ecoles.get(f.ecole);
    INDEX.push({ kind: "formation", f, e, text: fold(`${f.titre} ${e.court} ${e.nom} ${f.lieu} ${f.diplomeLabel} ${f.domaines.map((d) => D.domaines[d].label).join(" ")} ${f.alternance.statut === "oui" ? "alternance" : ""}`) });
  });
  Object.entries(D.villes).forEach(([id, v]) => INDEX.push({ kind: "ville", id, v, text: fold(`${v.nom} ${v.region}`) }));
  PAGES.forEach((p) => INDEX.push({ kind: "page", p, text: fold(`${p.t} ${p.k}`) }));

  function search(q) {
    const tokens = fold(q).split(/[\s,;'’-]+/).filter((t) => t.length > 1 || /\d/.test(t));
    if (!tokens.length) return null;
    const res = { ecole: [], formation: [], ville: [], page: [] };
    INDEX.forEach((it) => {
      if (!tokens.every((t) => it.text.includes(t))) return;
      let score = 0;
      const name = fold(it.kind === "ecole" ? `${it.e.court} ${it.e.nom}` : it.kind === "formation" ? it.f.titre : it.kind === "ville" ? it.v.nom : it.p.t);
      tokens.forEach((t) => { if (name.startsWith(t)) score += 3; else if (name.includes(" " + t)) score += 2; else if (name.includes(t)) score += 1; });
      res[it.kind].push({ it, score });
    });
    Object.values(res).forEach((arr) => arr.sort((a, b) => b.score - a.score));
    return { tokens, res };
  }
  A.search = search;

  function hl(text, tokens) {
    let out = esc(text);
    const f = fold(text);
    const ranges = [];
    tokens.forEach((t) => { let i = f.indexOf(t); if (i >= 0) ranges.push([i, i + t.length]); });
    if (!ranges.length) return out;
    ranges.sort((a, b) => b[0] - a[0]);
    let s = text;
    ranges.forEach(([a, b]) => { s = s.slice(0, a) + "\u0001" + s.slice(a, b) + "\u0002" + s.slice(b); });
    return esc(s).replace(/\u0001/g, "<mark>").replace(/\u0002/g, "</mark>");
  }

  function suggestionsHTML(q) {
    const r = search(q);
    if (!r) return "";
    const { tokens, res } = r;
    let html = "";
    const group = (title, arr, n, fn) => { if (arr.length) html += `<div class="suggest__group">${title}</div>` + arr.slice(0, n).map((x) => fn(x.it)).join(""); };
    group("Écoles", res.ecole, 5, (it) => `<a class="suggest__item" href="ecole.html?id=${it.e.id}">${logoBox(it.e)}<span>${hl(it.e.nom, tokens)}<small>${TYPE_META[it.e.type].label} · ${esc(villesLabel(it.e))}</small></span></a>`);
    group("Formations", res.formation, 6, (it) => `<a class="suggest__item" href="formations.html?q=${encodeURIComponent(q)}&amp;open=${it.f.id}">${logoBox(it.e)}<span>${hl(it.f.titre, tokens)}<small>${esc(it.e.court)} · ${esc(it.f.lieu)}</small></span></a>`);
    group("Villes", res.ville, 3, (it) => `<a class="suggest__item" href="index.html?ville=${it.id}#carte"><span class="logo-box logo-box--mono" style="--c:var(--terracotta)">${icon("pin")}</span><span>${hl(it.v.nom, tokens)}<small>${esc(it.v.region)}</small></span></a>`);
    group("Guides", res.page, 3, (it) => `<a class="suggest__item" href="${it.p.url}" ${it.p.url === "#dates" ? "data-open-dates" : ""}><span class="logo-box logo-box--mono" style="--c:var(--ardoise)">${icon(it.p.ico)}</span><span>${hl(it.p.t, tokens)}</span></a>`);
    const total = res.ecole.length + res.formation.length;
    html += `<a class="suggest__item" href="formations.html?q=${encodeURIComponent(q)}" style="justify-content:center;color:var(--terracotta-fonce)">${total ? `Voir les ${plural(res.formation.length, "formation", "formations")} correspondantes →` : "Aucun résultat exact — parcourir le catalogue →"}</a>`;
    return html;
  }

  function attachSearch(form, { overlay = false } = {}) {
    const input = $("input", form);
    const box = $(".search__suggest", form) || $(".search__suggest", form.parentElement);
    let active = -1;
    const update = () => {
      const q = input.value.trim();
      const html = q.length >= 2 ? suggestionsHTML(q) : "";
      box.innerHTML = html;
      box.classList.toggle("is-open", !!html || overlay);
      active = -1;
    };
    input.addEventListener("input", update);
    input.addEventListener("focus", () => { if (input.value.trim().length >= 2) update(); });
    input.addEventListener("keydown", (e) => {
      const items = $$(".suggest__item", box);
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        active = (active + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
        items.forEach((it, i) => it.classList.toggle("is-active", i === active));
        if (items[active]) items[active].scrollIntoView({ block: "nearest" });
      } else if (e.key === "Enter" && active >= 0 && items[active]) {
        e.preventDefault();
        items[active].click();
      } else if (e.key === "Escape" && !overlay) {
        box.classList.remove("is-open");
      }
    });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const q = input.value.trim();
      location.href = q ? `formations.html?q=${encodeURIComponent(q)}` : "formations.html";
    });
    if (!overlay) document.addEventListener("click", (e) => { if (!form.contains(e.target)) box.classList.remove("is-open"); });
    return { input, update };
  }
  A.attachSearch = attachSearch;

  function openSearch() {
    let ov = $(".search-overlay");
    if (!ov) {
      ov = document.createElement("div");
      ov.className = "search-overlay";
      ov.setAttribute("role", "dialog");
      ov.setAttribute("aria-modal", "true");
      ov.setAttribute("aria-label", "Recherche");
      ov.innerHTML = `<div class="modal__backdrop" data-close></div>
        <div class="search-overlay__box">
          <form class="search" role="search">
            <label class="sr-only" for="search-overlay-input">Rechercher</label>
            <input id="search-overlay-input" type="search" autocomplete="off" placeholder="Une école, une ville, « marketing digital », « alternance Lille »…">
            <button class="search__btn" type="submit" aria-label="Lancer la recherche">${icon("search")}</button>
          </form>
          <div class="search__suggest is-open"><div class="suggest__group">Suggestions</div>
            ${["Marketing digital", "Alternance Lille", "IAE", "Commerce international", "Communication Paris", "Luxe"].map((s) => `<a class="suggest__item" href="formations.html?q=${encodeURIComponent(s)}"><span class="logo-box logo-box--mono" style="--c:var(--vert)">${icon("search")}</span><span>${s}</span></a>`).join("")}
          </div>
        </div>`;
      document.body.appendChild(ov);
      const form = $("form", ov);
      const box = $(".search__suggest", ov);
      const defaultHTML = box.innerHTML;
      const { input } = attachSearch(form, { overlay: true });
      input.addEventListener("input", () => { if (input.value.trim().length < 2) box.innerHTML = defaultHTML; });
      ov.addEventListener("click", (e) => { if (e.target.matches("[data-close]")) closeSearch(); });
    }
    ov.classList.add("is-open");
    document.documentElement.style.overflow = "hidden";
    setTimeout(() => $("input", ov).focus(), 60);
  }
  function closeSearch() {
    const ov = $(".search-overlay");
    if (ov) ov.classList.remove("is-open");
    document.documentElement.style.overflow = "";
  }

  /* ---------------------------------------------------------------------
     Dates des concours
     --------------------------------------------------------------------- */
  const ECRICOME = "https://www.ecricome.org/concours-ecole-de-commerce-tremplin-bac-3/";
  const DATES = [
    { d: "2026-11-18", fin: "2027-06-25", cat: "Passerelle", t: "Concours Passerelle : inscriptions ouvertes", info: "Voie M1 pour les titulaires d'un Bac+3 · BSB, EM Normandie, IMT-BS…", url: "https://grande-ecole.passerelle-esc.com/" },
    { d: "2026-12-07", cat: "ECRICOME", t: "ECRICOME Tremplin Bac+3 : ouverture des inscriptions", info: "EM Strasbourg, KEDGE et NEOMA · sessions 1 et 2", url: ECRICOME },
    { d: "2027-01-14", cat: "AST", t: "ESCP : clôture des candidatures du round 2", info: "Direct Admissions · Master in Management", url: "https://escp.eu/" },
    { d: "2027-02-01", cat: "ECRICOME", t: "ECRICOME Tremplin Bac+3 : clôture des inscriptions (session 1)", info: "Frais d'inscription réduits pour les boursiers", url: ECRICOME },
    { d: "2027-02-15", fin: "2027-03-15", label: ["Mi-févr.", "→ mi-mars"], cat: "Mon Master", t: "Mon Master : phase de candidature", info: "Masters universitaires et IAE · période habituelle de mi-février à mi-mars, dates exactes publiées par le ministère début 2027", url: "https://www.monmaster.gouv.fr/", approx: true },
    { d: "2027-02-23", cat: "ECRICOME", t: "ECRICOME Tremplin Bac+3 : résultats d'admissibilité (session 1)", url: ECRICOME },
    { d: "2027-02-26", fin: "2027-03-06", cat: "ECRICOME", t: "ECRICOME Tremplin Bac+3 : épreuves orales (session 1)", info: "Anglais et entretien de motivation", url: ECRICOME },
    { d: "2027-03-11", cat: "AST", t: "ESCP : clôture des candidatures du round 3", url: "https://escp.eu/" },
    { d: "2027-04-19", cat: "ECRICOME", t: "ECRICOME Tremplin Bac+3 : clôture des inscriptions (session 2)", url: ECRICOME },
    { d: "2027-04-26", cat: "AST", t: "HEC Paris : clôture du dernier tour d'admission sur titre", info: "Programme Grande École (Master in Management)", url: "https://www.hec.edu/" },
    { d: "2027-05-04", cat: "AST", t: "ESCP : clôture du dernier round", url: "https://escp.eu/" },
    { d: "2027-05-12", cat: "ECRICOME", t: "ECRICOME Tremplin Bac+3 : admissibilité (session 2)", url: ECRICOME },
    { d: "2027-05-19", fin: "2027-06-02", cat: "ECRICOME", t: "ECRICOME Tremplin Bac+3 : épreuves orales (session 2)", url: ECRICOME },
    { d: "2027-06-09", cat: "ECRICOME", t: "ECRICOME Tremplin Bac+3 : résultats d'admission (session 2)", url: ECRICOME },
    { d: "2027-06-25", cat: "Passerelle", t: "Concours Passerelle : clôture des inscriptions", info: "Choix du créneau d'entretien jusqu'au 30 juin", url: "https://grande-ecole.passerelle-esc.com/" },
  ];
  const CONTINU = [
    { cat: "Tests", t: "Tage Mage : sessions toute l'année", info: "Passez-le tôt : la plupart des admissions sur titre le demandent", url: "https://www.tagemage.fr/" },
    { cat: "Tests", t: "TOEIC Listening & Reading : sessions toute l'année", info: "Score valable 2 ans", url: "https://www.etsglobal.org/fr/fr" },
  ];
  A.DATES = DATES;
  const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
  const day = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const today = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
  function relTag(it) {
    const t = today();
    const start = day(it.d), end = it.fin ? day(it.fin) : start;
    const diff = Math.round((start - t) / 864e5);
    if (end < t) return { cls: "tl-tag--past", txt: "Passé", past: true };
    if (start <= t && t <= end) return { cls: "tl-tag--soon", txt: "En cours" };
    if (diff === 0) return { cls: "tl-tag--soon", txt: "Aujourd'hui" };
    if (diff <= 30) return { cls: "tl-tag--soon", txt: `Dans ${diff} j` };
    if (diff < 75) return { cls: "", txt: `Dans ${Math.round(diff / 7)} sem.` };
    return { cls: "", txt: `Dans ${Math.round(diff / 30.4)} mois` };
  }
  A.relTag = relTag;
  function dateLabel(it) {
    const a = day(it.d);
    if (it.label) return `<strong class="sm">${it.label[0]}</strong><span>${it.label[1]}</span>`;
    if (!it.fin) return `<strong>${a.getDate()}</strong><span>${MOIS[a.getMonth()]} ${String(a.getFullYear()).slice(2)}</span>`;
    const b = day(it.fin);
    if (a.getMonth() === b.getMonth()) return `<strong>${a.getDate()}–${b.getDate()}</strong><span>${MOIS[a.getMonth()]}</span>`;
    return `<strong class="sm">${a.getDate()} ${MOIS[a.getMonth()]}</strong><span>→ ${b.getDate()} ${MOIS[b.getMonth()]}</span>`;
  }
  A.dateLabel = dateLabel;

  function openDates() {
    let m = $("#dates-modal");
    if (!m) {
      m = document.createElement("div");
      m.className = "modal";
      m.id = "dates-modal";
      m.setAttribute("role", "dialog");
      m.setAttribute("aria-modal", "true");
      m.setAttribute("aria-labelledby", "dates-title");
      document.body.appendChild(m);
      m.addEventListener("click", (e) => {
        if (e.target.matches("[data-close]") || e.target.closest(".letter__close")) closeDates();
        const f = e.target.closest("[data-cat]");
        if (f) { m.dataset.cat = f.dataset.cat; renderDates(m); }
      });
      m.addEventListener("change", (e) => {
        if (e.target.id === "dates-hide") { try { localStorage.setItem("atlas.dates.hide", e.target.checked ? "1" : ""); } catch (_) { /* */ } }
      });
    }
    renderDates(m);
    requestAnimationFrame(() => m.classList.add("is-open"));
    document.documentElement.style.overflow = "hidden";
    try { sessionStorage.setItem("atlas.dates.seen", "1"); } catch (_) { /* */ }
    setTimeout(() => {
      const next = $(".timeline li:not(.is-past)", m);
      const scroller = $(".letter", m);
      if (next && scroller) scroller.scrollTo({ top: Math.max(0, next.offsetTop - 200), behavior: "smooth" });
      const c = $(".letter__close", m); if (c) c.focus({ preventScroll: true });
    }, 650);
  }
  function renderDates(m) {
    const cat = m.dataset.cat || "Tous";
    const cats = ["Tous", "ECRICOME", "Passerelle", "AST", "Mon Master", "Tests"];
    const list = cat === "Tests" ? [] : DATES.filter((d) => cat === "Tous" || d.cat === cat);
    const cont = CONTINU.filter((d) => cat === "Tous" || d.cat === cat);
    let hide = false;
    try { hide = !!localStorage.getItem("atlas.dates.hide"); } catch (_) { /* */ }
    m.innerHTML = `<div class="modal__backdrop" data-close></div>
      <div class="letter">
        <button class="icon-btn letter__close" type="button" aria-label="Fermer">${icon("close")}</button>
        <div class="letter__seal">${logoMark({ a: "#f8e1cf", ring: "#f8e1cf" })}</div>
        <p class="eyebrow">Session 2027</p>
        <h2 id="dates-title">Les dates <span class="script">à ne pas manquer</span></h2>
        <p class="letter__intro">Concours d'admission parallèle, admissions sur titre et plateforme Mon Master : les échéances clés pour une rentrée en septembre 2027 après votre BUT TC.</p>
        <div class="letter__filters">${cats.map((c) => `<button type="button" class="filter-chip" data-cat="${c}" aria-pressed="${c === cat}">${c}</button>`).join("")}</div>
        <ol class="timeline">
          ${list.map((it, i) => { const r = relTag(it); return `<li class="${r.past ? "is-past" : ""}" style="--i:${i}">
            <div class="tl-date">${dateLabel(it)}</div>
            <div class="tl-body"><strong>${esc(it.t)}</strong>${it.info ? `<small>${esc(it.info)}</small>` : ""}${it.url ? ` <small><a href="${it.url}" target="_blank" rel="noopener">Site officiel ↗</a></small>` : ""}</div>
            <span class="tl-tag ${r.cls}">${it.approx ? "≈ " : ""}${r.txt}</span></li>`; }).join("")}
          ${cont.map((it, i) => `<li style="--i:${list.length + i}">
            <div class="tl-date"><strong style="font-size:1.1rem">${icon("clock", "")}</strong><span>En continu</span></div>
            <div class="tl-body"><strong>${esc(it.t)}</strong><small>${esc(it.info)} · <a href="${it.url}" target="_blank" rel="noopener">s'inscrire ↗</a></small></div>
            <span class="tl-tag">Toute l'année</span></li>`).join("")}
        </ol>
        <div class="letter__foot">
          <span>Calendriers publiés par les organisateurs pour la session 2027 : confirmez toujours sur le site officiel avant de vous inscrire.</span>
          <label style="display:inline-flex;gap:8px;align-items:center;cursor:pointer"><input type="checkbox" id="dates-hide" ${hide ? "checked" : ""}> Ne plus ouvrir automatiquement</label>
        </div>
      </div>`;
    if (m.classList.contains("is-open")) $$(".timeline li", m).forEach((li) => { li.style.animation = "none"; li.style.opacity = 1; li.style.transform = "none"; });
  }
  function closeDates() {
    const m = $("#dates-modal");
    if (m) m.classList.remove("is-open");
    document.documentElement.style.overflow = "";
  }
  A.openDates = openDates;

  function datesTab() {
    const b = document.createElement("button");
    b.className = "dates-tab";
    b.type = "button";
    b.setAttribute("data-open-dates", "");
    b.innerHTML = `${icon("calendar")}Dates clés<span class="dot"></span>`;
    document.body.appendChild(b);
  }

  /* ---------------------------------------------------------------------
     Carnet d'exploration (livre en cuir qui s'ouvre)
     --------------------------------------------------------------------- */
  let bookActive = null;
  function bookItems() {
    const out = [];
    Object.entries(Carnet.state.ecoles).sort((a, b) => a[1].ajoute - b[1].ajoute).forEach(([id, v]) => { const e = ecoles.get(id); if (e) out.push({ kind: "ecole", id, v, e, name: e.court, sub: villesLabel(e, 2) }); });
    Object.entries(Carnet.state.formations).sort((a, b) => a[1].ajoute - b[1].ajoute).forEach(([id, v]) => { const f = formations.get(id); if (f) { const e = ecoles.get(f.ecole); out.push({ kind: "formation", id, v, f, e, name: f.titre, sub: e.court }); } });
    return out;
  }
  function openCarnet() {
    let m = $("#book-modal");
    if (!m) {
      m = document.createElement("div");
      m.className = "book-modal";
      m.id = "book-modal";
      m.setAttribute("role", "dialog");
      m.setAttribute("aria-modal", "true");
      m.setAttribute("aria-label", "Mon carnet d'exploration");
      m.innerHTML = `<div class="modal__backdrop" data-close></div>
        <div class="book">
          <button class="icon-btn book__close" type="button" aria-label="Fermer le carnet" data-close>${icon("close")}</button>
          <div class="book__ribbon"></div>
          <div class="book__spread">
            <div class="book__page book__page--left"></div>
            <div class="book__page book__page--right"></div>
          </div>
          <div class="book__strap"></div>
          <div class="book__cover">
            <div class="book__cover-face book__cover-front">${logoMark({ a: "#e8cda4", ring: "#d9a77c" })}<span>Carnet d'exploration</span></div>
            <div class="book__cover-face book__cover-back"></div>
          </div>
        </div>`;
      document.body.appendChild(m);
      m.addEventListener("click", (e) => {
        if (e.target.closest("[data-close]")) return closeCarnet();
        const chk = e.target.closest(".book__check");
        if (chk) {
          e.stopPropagation();
          const { kind, id } = chk.dataset;
          const cur = Carnet.bucket(kind)[id];
          Carnet.update(kind, id, { statut: cur && cur.statut === "envoyee" ? "explorer" : "envoyee" });
          renderBook();
          return;
        }
        const li = e.target.closest(".book__list li");
        if (li) { bookActive = { kind: li.dataset.kind, id: li.dataset.id }; renderBook(); return; }
        const rm = e.target.closest("[data-remove]");
        if (rm) { Carnet.toggle(rm.dataset.kind, rm.dataset.id); bookActive = null; renderBook(); return; }
        const st = e.target.closest("[data-statut]");
        if (st) { Carnet.update(st.dataset.kind, st.dataset.id, { statut: st.dataset.statut }); renderBook(); }
      });
      m.addEventListener("input", (e) => {
        if (e.target.classList.contains("book__note")) {
          const { kind, id } = e.target.dataset;
          const b = Carnet.bucket(kind);
          if (b[id]) { b[id].note = e.target.value; try { localStorage.setItem(KEY, JSON.stringify(Carnet.state)); } catch (_) { /* */ } }
        }
      });
    }
    renderBook();
    m.classList.remove("is-open");
    void m.offsetWidth;
    requestAnimationFrame(() => m.classList.add("is-open"));
    document.documentElement.style.overflow = "hidden";
    document.body.classList.remove("nav-open");
  }
  function renderBook() {
    const m = $("#book-modal");
    if (!m) return;
    const items = bookItems();
    if (!bookActive || !items.find((x) => x.kind === bookActive.kind && x.id === bookActive.id)) bookActive = items[0] ? { kind: items[0].kind, id: items[0].id } : null;
    const left = $(".book__page--left", m);
    const right = $(".book__page--right", m);
    const ec = items.filter((x) => x.kind === "ecole"), fo = items.filter((x) => x.kind === "formation");
    const li = (x) => `<li data-kind="${x.kind}" data-id="${x.id}" class="${bookActive && bookActive.kind === x.kind && bookActive.id === x.id ? "is-active" : ""}">
        <button type="button" class="book__check" role="checkbox" aria-checked="${x.v.statut === "envoyee" || x.v.statut === "admis"}" data-kind="${x.kind}" data-id="${x.id}" aria-label="Candidature envoyée pour ${esc(x.name)}">${icon("check")}</button>
        <span>${esc(x.name)}</span><small>${esc(x.sub)}</small></li>`;
    left.innerHTML = `<h2 class="book__title">Mon carnet d'exploration</h2>
      ${items.length ? `
        ${ec.length ? `<div class="book__sub">Écoles favorites · ${ec.length}</div>` : ""}
        <ul class="book__list" style="flex:none;max-height:${fo.length ? "46%" : "none"}">${ec.map(li).join("")}</ul>
        ${fo.length ? `<div class="book__sub" style="margin-top:14px">Formations repérées · ${fo.length}</div><ul class="book__list">${fo.map(li).join("")}</ul>` : ""}
        <p style="font-size:.78rem;color:var(--encre-douce);margin:10px 0 0">☑ cochez une ligne quand la candidature est envoyée.</p>`
        : `<p class="book__empty">Votre carnet attend sa première étape…<span>Cliquez sur l'étoile ☆ d'une école ou d'une formation pour l'enregistrer ici. Vos favoris restent sur cet appareil.</span></p>
           <div class="book__actions"><a class="btn btn--small" href="index.html#carte">${icon("map")}Explorer la carte</a><a class="btn btn--small btn--ghost" href="formations.html">Parcourir les formations</a></div>`}
      <a class="btn btn--small btn--ghost" style="margin-top:auto;align-self:flex-start" href="carnet.html">${icon("notebook")}Mon carnet de bord complet</a>`;
    const x = bookActive && items.find((i) => i.kind === bookActive.kind && i.id === bookActive.id);
    if (!x) {
      right.innerHTML = `<div style="margin:auto;text-align:center;max-width:30ch">
        ${compassRoseSVG(160)}
        <p class="book__empty" style="margin-top:14px">« Le voyage de mille lieues commence par un pas. »</p></div>`;
      return;
    }
    const e = x.e;
    const photo = e.photos && e.photos[0];
    const statutBtns = Object.entries(A.STATUTS).map(([k, l]) => `<button type="button" class="filter-chip" style="padding:5px 12px" data-statut="${k}" data-kind="${x.kind}" data-id="${x.id}" aria-pressed="${x.v.statut === k}">${l}</button>`).join("");
    right.innerHTML = `
      <figure class="polaroid">
        ${pinSVG("#D47745", "pin", { size: 30, cls: "polaroid__pin" })}
        ${photo ? `<img src="${photo.thumb}" alt="Campus ${esc(e.court)}">` : `<div class="polaroid__mono">${esc(e.court)}</div>`}
        <figcaption>${esc(photo && photo.ville ? photo.ville : villesLabel(e, 1))}</figcaption>
      </figure>
      <div class="book__detail">
        <div class="book__sub">${x.kind === "ecole" ? TYPE_META[e.type].label : esc(x.f.diplomeLabel) + " · " + esc(e.court)}</div>
        <h3>${esc(x.name)}</h3>
        <p class="meta">${x.kind === "ecole" ? `${plural(e.nbFormations, "formation", "formations")} · ${esc(villesLabel(e))}` : `${esc(x.f.lieu)} · ${esc(x.f.alternance.label)}`}</p>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px">${statutBtns}</div>
        <label class="sr-only" for="book-note">Mes notes</label>
        <textarea id="book-note" class="book__note" data-kind="${x.kind}" data-id="${x.id}" placeholder="Mes notes : journées portes ouvertes, contacts, impressions…">${esc(x.v.note || "")}</textarea>
      </div>
      <div class="book__actions">
        <a class="btn btn--small" href="${x.kind === "ecole" ? `ecole.html?id=${e.id}` : `formations.html?ecole=${e.id}&open=${x.id}`}">Voir la fiche ${icon("arrow")}</a>
        <button class="btn btn--small btn--ghost" type="button" data-remove data-kind="${x.kind}" data-id="${x.id}">${icon("trash")}Retirer</button>
      </div>`;
  }
  function closeCarnet() {
    const m = $("#book-modal");
    if (m) m.classList.remove("is-open");
    document.documentElement.style.overflow = "";
  }
  A.openCarnet = openCarnet;
  Carnet.on(() => { if ($("#book-modal.is-open")) renderBook(); });

  /* Rose des vents décorative */
  function compassRoseSVG(size = 140, color = "#244536", accent = "#D47745") {
    const pts = [];
    for (let i = 0; i < 8; i++) {
      const a = (i * 45 * Math.PI) / 180;
      const long = i % 2 === 0 ? 46 : 30;
      const w = i % 2 === 0 ? 7 : 5;
      const tip = [50 + Math.sin(a) * long, 50 - Math.cos(a) * long];
      const l = [50 + Math.sin(a - Math.PI / 2) * w, 50 - Math.cos(a - Math.PI / 2) * w];
      const r = [50 + Math.sin(a + Math.PI / 2) * w, 50 - Math.cos(a + Math.PI / 2) * w];
      pts.push(`<path d="M50 50L${l}L${tip}z" fill="${i === 0 ? accent : color}"/><path d="M50 50L${r}L${tip}z" fill="${i === 0 ? accent : color}" fill-opacity=".45"/>`);
    }
    return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" style="margin:0 auto" aria-hidden="true">
      <circle cx="50" cy="50" r="40" fill="none" stroke="${color}" stroke-opacity=".5"/><circle cx="50" cy="50" r="36" fill="none" stroke="${color}" stroke-opacity=".3" stroke-dasharray="1 2"/>
      ${pts.join("")}<circle cx="50" cy="50" r="3" fill="${color}"/>
      <text x="50" y="7" text-anchor="middle" font-size="7" fill="${accent}" font-family="Sanchez,serif">N</text></svg>`;
  }
  A.compassRoseSVG = compassRoseSVG;

  /* ---------------------------------------------------------------------
     Divers : révélation au défilement, touches globales
     --------------------------------------------------------------------- */
  function reveal() {
    const els = $$(".reveal");
    if (!("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("is-in")); return; }
    const io = new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } }), { rootMargin: "0px 0px -8% 0px" });
    els.forEach((e) => io.observe(e));
  }
  A.reveal = reveal;

  document.addEventListener("click", (e) => {
    const d = e.target.closest("[data-open-dates]");
    if (d) { e.preventDefault(); closeSearch(); openDates(); return; }
    const c = e.target.closest("[data-open-carnet]");
    if (c) { e.preventDefault(); closeSearch(); openCarnet(); return; }
    const s = e.target.closest("[data-open-search]");
    if (s) { e.preventDefault(); openSearch(); }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { closeSearch(); closeDates(); closeCarnet(); document.body.classList.remove("nav-open", "filters-open"); }
    if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !/input|textarea|select/i.test(document.activeElement.tagName))) { e.preventDefault(); openSearch(); }
  });

  /* Démarrage */
  renderHeader();
  renderFooter();
  datesTab();
  refreshFavs();
  document.addEventListener("DOMContentLoaded", () => { reveal(); refreshFavs(); });
  if (document.readyState !== "loading") setTimeout(reveal, 0);
})();
