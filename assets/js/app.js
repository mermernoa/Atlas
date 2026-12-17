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
  // Paramètres de campagne (utm_*) : jamais retirés de l'adresse quand une page réécrit
  // ses filtres, pour que Google Analytics puisse lire la source de la visite.
  A.keepCampaignParams = (target) => {
    params.forEach((v, k) => { if (/^utm_[a-z_]{1,20}$/.test(k) && v.length <= 100 && !target.has(k)) target.set(k, v); });
    return target;
  };
  Object.assign(A, { $, $$, esc, fold, plural, params, D });

  /* ---------------------------------------------------------------------
     Glossaire anglais -> français (recherche bilingue, sens des intitulés)
     [expression anglaise, équivalent français] — du plus long au plus court
     --------------------------------------------------------------------- */
  const GLOSSARY = [
    ["sustainable business strategy", "stratégie d'entreprise durable"], ["sustainable luxury management", "management du luxe durable"],
    ["luxury fashion management", "management du luxe et de la mode"], ["management for sustainability", "management du développement durable"],
    ["international marketing", "marketing international"], ["supply chain management", "gestion de la chaîne logistique"], ["luxury brand management", "management des marques de luxe"],
    ["real estate management", "management immobilier"], ["international business development", "développement commercial international"],
    ["corporate finance", "finance d'entreprise"], ["investment banking", "banque d'investissement"], ["wealth management", "gestion de patrimoine"],
    ["private banking", "banque privée"], ["sustainable business", "entreprise durable"], ["luxury marketing", "marketing du luxe"],
    ["data management", "gestion des données"], ["digital business", "commerce numérique"], ["digital strategy", "stratégie numérique"],
    ["digital communication", "communication digitale"], ["digital supply chain", "chaîne logistique numérique"], ["data marketing", "marketing des données"],
    ["marketing strategy", "stratégie marketing"], ["business strategy", "stratégie d'entreprise"], ["international strategy", "stratégie internationale"],
    ["fashion management", "management de la mode"], ["innovation management", "management de l'innovation"], ["asset management", "gestion d'actifs"], ["financial markets", "marchés financiers"],
    ["risk management", "gestion des risques"], ["events management", "management événementiel"], ["event management", "management événementiel"],
    ["international business", "commerce international"], ["international trade", "commerce international"], ["international management", "management international"],
    ["international finance", "finance internationale"], ["luxury management", "management du luxe"], ["hospitality management", "management hôtelier"],
    ["business development", "développement commercial"], ["human resources", "ressources humaines"], ["digital marketing", "marketing digital"],
    ["brand management", "gestion de marque"], ["sport management", "management du sport"], ["sports management", "management du sport"],
    ["business analytics", "analyse de données"], ["data analytics", "analyse de données"], ["data science", "science des données"],
    ["project management", "gestion de projet"], ["digital transformation", "transformation numérique"], ["social media", "réseaux sociaux"],
    ["public relations", "relations publiques"], ["key account management", "gestion des grands comptes"], ["purchasing", "achats"],
    ["procurement", "achats"], ["supply chain", "chaîne logistique"], ["real estate", "immobilier"], ["banking", "banque"], ["insurance", "assurance"],
    ["hospitality", "hôtellerie"], ["tourism", "tourisme"], ["luxury", "luxe"], ["fashion", "mode"], ["entrepreneurship", "entrepreneuriat"],
    ["strategy", "stratégie"], ["accounting", "comptabilité"], ["auditing", "audit"], ["sustainability", "développement durable"],
    ["sustainable", "durable"], ["events", "événementiel"], ["wine", "vins"], ["food", "alimentation"], ["sales", "vente"], ["consulting", "conseil"],
    ["innovation", "innovation"], ["communication", "communication"], ["leadership", "leadership"],
  ].map(([en, fr]) => { const fe = fold(en), ff = fold(fr), w = (x) => new RegExp(`(^|[^a-z])${x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![a-z])`); return [en, fr, fe, ff, w(fe), w(ff)]; });
  // Ajoute à un texte (déjà replié) les équivalents de l'autre langue
  function bilingual(t) {
    const extra = [];
    GLOSSARY.forEach(([, , en, fr, ren, rfr]) => {
      if (en === fr) return;
      if (ren.test(t)) extra.push(fr);
      else if (rfr.test(t)) extra.push(en);
    });
    return extra.length ? `${t} ${extra.join(" ")}` : t;
  }
  // Sens en français d'un intitulé entièrement en anglais (null sinon)
  const EN_KEEP = { marketing: "marketing", finance: "finance", communication: "communication", innovation: "innovation", leadership: "leadership", digital: "numérique", data: "données", ai: "intelligence artificielle", negotiation: "négociation", entrepreneurship: "entrepreneuriat" };
  function enFr(title) {
    let t = ` ${fold(title).replace(/\(.*?\)/g, " ").replace(/[–—&|,/:+]/g, " ")} `;
    t = t.replace(/\s+/g, " ");
    if (GLOSSARY.some(([en, fr, fen, ffr]) => fen !== ffr && t.includes(` ${ffr} `))) return null; // déjà en français
    t = t.replace(/ (programme grande ecole|master specialise|master of science|master in|msc in|msc|mba|ms|master|mastere|in) /g, "  ").replace(/ (programme grande ecole|master specialise|master of science|master in|msc in|msc|mba|ms|master|mastere|in) /g, "  ");
    if (/ (de|des|du|et|la|le|les|en|au|aux|parcours|mention|grande|ecole|selon|catalogue|commercial|strategie|gestion|ingenierie) /.test(t)) return null;
    const parts = [];
    GLOSSARY.forEach(([, fr, fen]) => {
      const i = t.indexOf(` ${fen} `);
      if (i >= 0) { parts.push([i, fr, fen !== fold(fr)]); t = t.slice(0, i) + " ".repeat(fen.length + 1) + t.slice(i + fen.length + 1); }
    });
    let intl = false;
    for (const w of t.split(/\s+/).filter(Boolean)) {
      const i = t.indexOf(` ${w} `);
      if (/^(and|of|for|the|management|business|\d.*)$/.test(w)) continue;
      if (w === "international" || w === "global") { intl = true; continue; }
      if (EN_KEEP[w]) { parts.push([i, EN_KEEP[w], EN_KEEP[w] !== w]); continue; }
      return null; // mot non couvert : on ne traduit pas à moitié
    }
    if (!parts.some((p) => p[2]) && !(intl && parts.length)) return null;
    const items = [...new Set(parts.sort((x, y) => x[0] - y[0]).map((p) => p[1]))];
    let out = items.length > 1 ? `${items.slice(0, -1).join(", ")} et ${items[items.length - 1]}` : items[0];
    if (intl && !/international/.test(out)) out += " à l'international";
    return out.charAt(0).toUpperCase() + out.slice(1);
  }
  Object.assign(A, { GLOSSARY, bilingual, enFr });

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
    specialisee: { label: "École spécialisée", pluriel: "Écoles spécialisées", color: "#B08236", icon: "quill" },
    autre: { label: "Autre établissement", pluriel: "Autres établissements", color: "#5E6B63", icon: "flag" },
  };
  A.TYPE_META = TYPE_META;

  /* Zones géographiques (exploration par localisation) */
  const ZONES = [
    { id: "amiens", label: "Amiens", test: (v) => v === "amiens" },
    { id: "hdf", label: "Hauts-de-France", test: (v) => D.villes[v] && D.villes[v].region === "Hauts-de-France" },
    { id: "idf", label: "Île-de-France", test: (v) => D.villes[v] && D.villes[v].region === "Île-de-France" },
    { id: "autres", label: "Autres régions", test: (v) => D.villes[v] && !["Hauts-de-France", "Île-de-France"].includes(D.villes[v].region) },
    { id: "france", label: "Toute la France", test: () => true },
  ];
  A.ZONES = ZONES;
  A.inZone = (item, zoneId) => { const z = ZONES.find((x) => x.id === zoneId); return !z || (item.villes || []).some(z.test); };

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
    compass: '<circle cx="12" cy="12" r="8.6"/><path d="M12 2.4v1.8M12 19.8v1.8M2.4 12h1.8M19.8 12h1.8"/><path d="m15.2 8.8-1.9 4.5-4.5 1.9 1.9-4.5z"/><circle cx="12" cy="12" r=".5"/>',
    cap: '<path d="M2.8 9.6 12 5.2l9.2 4.4L12 14z"/><path d="M6.6 11.5v4.2c0 1.3 2.4 2.7 5.4 2.7s5.4-1.4 5.4-2.7v-4.2M21.2 9.6v4.8"/><path d="M21.2 14.4c-.5.8-.5 1.6 0 2.2.5-.6.5-1.4 0-2.2z"/>',
    megaphone: '<path d="M3.5 10.5v3a1 1 0 0 0 1 1H7l7 4.5v-14L7 9.5H4.5a1 1 0 0 0-1 1z"/><path d="M17.5 9a4 4 0 0 1 0 6M8 14.5l1.2 5"/>',
    columns: '<path d="M3 20.5h18M4.5 9.5h15M12 3.5 3.5 8h17zM6.5 10v8M10 10v8M14 10v8M17.5 10v8"/>',
    book: '<path d="M12 6.5C10 5 6.5 4.5 3.5 5v13c3-.5 6.5 0 8.5 1.5 2-1.5 5.5-2 8.5-1.5V5c-3-.5-6.5 0-8.5 1.5zM12 6.5v13"/>',
    globe: '<circle cx="12" cy="12" r="8.6"/><path d="M3.8 9.3h16.4M3.8 14.7h16.4"/><path d="M12 3.4c-2.3 2.4-3.5 5.3-3.5 8.6s1.2 6.2 3.5 8.6c2.3-2.4 3.5-5.3 3.5-8.6S14.3 5.8 12 3.4z"/>',
    briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 12.5h18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    x: '<path d="M7 7l10 10M17 7 7 17"/>',
    tilde: '<path d="M5 13c2-3 4-3 7 0s5 3 7 0"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.5v.5"/>',
    target: '<circle cx="10.8" cy="13.2" r="7.4"/><circle cx="10.8" cy="13.2" r="3.4"/><path d="M10.8 13.2 19 5"/><path d="M15.9 4.6 19.2 4.8 19.4 8.1"/>',
    handshake: '<path d="M3.9 12.4 11.4 4.9c.3-.3.7-.4 1-.4h6.4c.6 0 1 .4 1 1v6.4c0 .4-.1.7-.4 1l-7.5 7.5c-.6.6-1.5.6-2 0l-6-6c-.6-.6-.6-1.4 0-2z"/><circle cx="15.8" cy="8.2" r="1.4"/><path d="M15.8 6.8c-.2-1.6.4-3 1.8-3.6"/>',
    message: '<path d="M4.4 6.3c0-1 .8-1.9 1.9-1.9h11.4c1 0 1.9.9 1.9 1.9v7.4c0 1-.9 1.9-1.9 1.9H10.3l-4.4 3.8v-3.8c-.8 0-1.5-.9-1.5-1.9z"/><path d="M8.3 8.9h7.4M8.3 12h4.6"/>',
    coins: '<ellipse cx="9.5" cy="6.6" rx="5.3" ry="2.3"/><path d="M4.2 6.6v3.6c0 1.3 2.4 2.3 5.3 2.3s5.3-1 5.3-2.3V6.6"/><path d="M4.2 10.2v3.6c0 1.3 2.4 2.3 5.3 2.3"/><ellipse cx="15.2" cy="15.6" rx="4.6" ry="2"/><path d="M10.6 15.6v2.8c0 1.1 2.1 2 4.6 2s4.6-.9 4.6-2v-2.8"/>',
    gem: '<path d="M6.8 4.4h10.4l3.4 4.7-8.6 10.6L3.4 9.1z"/><path d="M3.4 9.1h17.2M9.6 4.4 8.3 9.1 12 19.7l3.7-10.6-1.3-4.7"/>',
    box: '<path d="M3.8 8.2 12 4l8.2 4.2v8.1L12 20.6l-8.2-4.3z"/><path d="M3.8 8.2 12 12.4l8.2-4.2M12 12.4v8.2M7.9 6.1l8.2 4.3"/>',
    users: '<circle cx="9" cy="8.2" r="3.2"/><path d="M3 19.6c.6-3.3 3-5.6 6-5.6s5.4 2.3 6 5.6"/><path d="M15.6 5.2a3.2 3.2 0 0 1 0 6.1M17.6 14.6c1.8.8 3 2.6 3.4 5"/>',
    chip: '<path d="M3.6 3.6v16.8h16.8"/><path d="m6.8 15.6 3.6-4.2 3 2.6 5.4-6.6"/><circle cx="18.8" cy="7.4" r=".9"/><path d="M6.8 18.2v.1M10.4 18.2v.1M13.4 18.2v.1M18.8 18.2v.1"/>',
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
    graduation: '<path d="M2.8 9.6 12 5.2l9.2 4.4L12 14z"/><path d="M6.6 11.5v4.2c0 1.3 2.4 2.7 5.4 2.7s5.4-1.4 5.4-2.7v-4.2"/>',
    trash: '<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>',
    house: '<path d="M3.6 11.2 12 4.4l8.4 6.8"/><path d="M5.8 9.6v10h12.4v-10"/><path d="M10 19.6v-5.2h4v5.2"/><path d="M15.6 6.6V4.4h2v3.8"/>',
    bank: '<path d="M3.4 9.2 12 4.4l8.6 4.8z"/><path d="M4.4 19.6h15.2M3.4 21h17.2M6.4 10.8v6.6M10 10.8v6.6M14 10.8v6.6M17.6 10.8v6.6"/>',
    umbrella: '<path d="M3.4 12.2a8.6 8.6 0 0 1 17.2 0c-1-.9-2.4-.9-3.4 0-1-.9-2.4-.9-3.4 0-.5-.5-1.1-.8-1.8-.8s-1.3.3-1.8.8c-1-.9-2.4-.9-3.4 0-1-.9-2.4-.9-3.4 0z"/><path d="M12 11.4v6.8a1.9 1.9 0 0 1-3.8 0M12 3.6V2.4"/>',
    tree: '<path d="M12 21.2v-7.6"/><path d="M12 13.6c-4.2 0-6.9-2.4-6.9-5.4S8 3 12 3s6.9 2.2 6.9 5.2-2.7 5.4-6.9 5.4z"/><path d="m12 17.2-2.8-2.4M12 15.6l2.4-1.9M8.2 21.2h7.6"/>',
    bunting: '<path d="M2.8 5.6c6.1 3.2 12.3 3.2 18.4 0"/><path d="m5.4 6.9 1.2 4.8 2.7-3.9M10 8.1l2 4.6 2-4.6M14.7 7.8l2.7 3.9 1.2-4.8"/><path d="M12 12.7v8.1M9.6 20.8h4.8"/>',
    camera: '<path d="M4.2 8.4h3l1.6-2.3h6.4l1.6 2.3h3c.6 0 1 .4 1 1v9.2c0 .6-.4 1-1 1H4.2c-.6 0-1-.4-1-1V9.4c0-.6.4-1 1-1z"/><circle cx="12" cy="13.8" r="3.3"/><path d="M17.8 10.6h.1"/>',
    quill: '<path d="M20 4c-6.4.4-11.4 4.6-13.4 12.4"/><path d="M20 4c.4 6.4-4.2 10.6-10.6 11.6M9.6 15.6 6.6 16.4M4.4 20.4l2.2-4"/>',
    mountain: '<path d="m2.8 19.2 6.4-11 3.6 6 2.4-3.8 6 8.8z"/><path d="m7.6 11 1.6 1.4 1.4-1.2"/>',
    hand: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 10.5V4a1.5 1.5 0 0 1 3 0v6.5M14 10.5V5.5a1.5 1.5 0 0 1 3 0V14c0 4-2.5 7-6.5 7-2.8 0-4.3-1.3-5.7-3.5L3 13.8a1.5 1.5 0 0 1 2.5-1.6L8 15"/>',
  };
  const icon = (name, cls = "") => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || ""}</svg>`;
  A.icon = icon;

  const DOM_ICON = { marketing: "target", commerce: "handshake", international: "globe", communication: "message", finance: "coins", luxe: "gem", supply: "box", rh: "users", data: "chip", management: "compass", immobilier: "house", banque: "bank", assurance: "umbrella", patrimoine: "tree", evenementiel: "bunting", medias: "camera" };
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
  /* ---------------------------------------------------------------------
     Mesure d'audience : envoi d'événements (voir assets/js/analytics.js).
     Rien n'est envoyé sans l'accord « Mesure d'audience ». Seuls des identifiants
     publics (écoles, formations) sont transmis, jamais de donnée personnelle.
     --------------------------------------------------------------------- */
  const pageArea = () => (location.pathname.split("/").pop().replace(/\.html$/, "") || "index").slice(0, 40);
  const track = (name, params, opts) => (typeof window.ATLAS_TRACK === "function" ? window.ATLAS_TRACK(name, Object.assign({ page_area: pageArea() }, params), opts) : false);
  A.track = track;
  // Clics vers les pages d'admission / de candidature des établissements
  const ADM_LINK_RE = /admission|candidat|apply|inscri|mon ?master/i;
  function onOutboundClick(e) {
    if (e.type === "auxclick" && e.button !== 1) return;
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    let u;
    try { u = new URL(a.href, location.href); } catch (_) { return; }
    if (!/^https?:$/.test(u.protocol) || u.host === location.host) return;
    const holder = a.closest("[data-ecole]");
    const ecoleId = a.dataset.ecole || (holder && holder.dataset.ecole) || (/\/ecole(\.html)?$/.test(location.pathname) ? params.get("id") : "") || "";
    let type = a.dataset.admKind || "";
    if (!type) {
      if (/(^|\.)monmaster\.gouv\.fr$/.test(u.hostname)) type = "monmaster";
      else if (ADM_LINK_RE.test(a.textContent) || ADM_LINK_RE.test(u.pathname + u.hostname)) type = "admissions";
    }
    if (!type) return; // les autres liens sortants sont mesurés par GA4 (« clics sortants »)
    const ec = ecoles.get(ecoleId);
    track("admission_link_click", { link_type: type, link_url: u.origin + u.pathname, link_domain: u.hostname.replace(/^www\./, ""), ecole_id: ec ? ec.id : undefined, ecole_name: ec ? ec.nom : undefined }, { key: u.href });
  }
  document.addEventListener("click", onOutboundClick, true);
  document.addEventListener("auxclick", onOutboundClick, true);

  // Vue détaillée d'une formation (fiche ou carte dépliée) / d'une école : une fois par page
  function formationViewEvent(id, source) {
    const f = formations.get(id); const e = f && ecoles.get(f.ecole);
    if (f) track("formation_detail_view", { formation_id: f.id, formation_name: f.titre, ecole_id: e && e.id, ecole_name: e && e.nom, view_source: source }, { once: true, key: f.id, pageView: source === "fiche" });
  }
  A.formationViewEvent = formationViewEvent;
  A.schoolViewEvent = (e) => track("school_detail_view", { ecole_id: e.id, ecole_name: e.nom, ecole_type: e.type }, { once: true, key: e.id, pageView: true });
  function favEvent(name, kind, id) {
    if (kind === "ecole") { const e = ecoles.get(id); track(name, { item_type: "ecole", item_id: id, item_name: e && e.nom, ecole_id: id, ecole_type: e && e.type }); }
    else { const f = formations.get(id); const e = f && ecoles.get(f.ecole); track(name, { item_type: "formation", item_id: id, item_name: f && f.titre, formation_id: id, formation_name: f && f.titre, ecole_id: e && e.id, ecole_name: e && e.nom }); }
  }

  const Carnet = {
    state: { ecoles: {}, formations: {}, profil: { prenom: "" }, checklist: {}, scores: {}, notes: "", compare: [], recherches: [] },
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
      const was = !!b[id];
      if (was) delete b[id];
      else b[id] = { ajoute: Date.now(), statut: "explorer", note: "" };
      this.save();
      favEvent(was ? "remove_from_favorites" : "add_to_favorites", kind, id);
      return !was;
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
    const words = name.replace(/[–—(].*$/, "").replace(/([a-zà-ÿ])([A-Z])/g, "$1 $2").split(/[\s’'-]+/).filter((w) => w && /[A-Za-zÀ-ÿ]/.test(w[0]));
    const caps = words.filter((w) => w[0] === w[0].toUpperCase() && !/^(de|du|des|la|le|et|en)$/i.test(w));
    return (caps.length ? caps : words).slice(0, 3).map((w) => w[0]).join("").toUpperCase();
  }
  function logoBox(e, cls = "") {
    if (e.logo) return `<span class="logo-box ${cls}"><img src="${e.logo}" alt="Logo ${esc(e.court)}" loading="lazy" decoding="async"></span>`;
    const c = TYPE_META[e.type].color;
    const label = e.court.length <= 12 ? e.court : initials(e.nom);
    // logo indisponible : ex-libris ATLAS (nom court + petite rose des vents), jamais un faux logo
    return `<span class="logo-box logo-box--exlibris ${cls}" style="--c:${c}" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"><path d="M12 2.5 14 10l7.5 2-7.5 2-2 7.5-2-7.5-7.5-2 7.5-2z"/></svg><span>${esc(label)}</span></span>`;
  }
  A.logoBox = logoBox;

  function villesLabel(e, max = 3) {
    const names = e.villes.map((v) => (D.villes[v] ? D.villes[v].nom.replace(" & Île-de-France", "") : v));
    return names.length > max ? `${names.slice(0, max).join(", ")} +${names.length - max}` : names.join(", ");
  }
  A.villesLabel = villesLabel;

  /* ---------------------------------------------------------------------
     Admission et candidature d'un établissement (ou d'une formation).
     Uniquement des informations et liens déjà vérifiés dans les données :
     - modalités : voie d'admission de l'école, sinon modalités de candidature
       de ses formations ;
     - liens : page « Admissions » officielle si elle est sur le domaine de
       l'école, plateforme nationale Mon Master pour les masters concernés,
       sinon le site officiel de l'école. Rien n'est inventé ni déduit.
     --------------------------------------------------------------------- */
  const hostOf = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch (_) { return ""; } };
  const brandOf = (h) => { const p = h.split("."); return p.length > 1 ? p[p.length - 2] : ""; };
  const ADM_RE = /admission|candidat|apply|inscri|concours/i;
  function admissionInfo(e, f) {
    const fs = f ? [f] : (formationsParEcole.get(e.id) || []);
    const site = e.site && /^https:\/\//.test(e.site) ? e.site : "";
    const brand = brandOf(hostOf(site));
    const links = [];
    const seen = new Set();
    const add = (kind, label, url) => { if (!url || seen.has(url)) return; seen.add(url); links.push({ kind, label, url }); };
    // page d'admission officielle : sur le domaine de l'école, et dont l'adresse parle bien d'admission
    // ou de candidature ; on garde la plus citée par les formations de l'école
    const cand = new Map();
    fs.forEach((x) => (x.liens || []).forEach((l) => {
      const h = hostOf(l.url);
      if (/^Admissions/.test(l.label) && /^https:\/\//.test(l.url) && h.includes(".") && brand && brandOf(h) === brand && ADM_RE.test(l.url)) cand.set(l.url, (cand.get(l.url) || 0) + 1);
    }));
    const best = [...cand.entries()].sort((a, b) => b[1] - a[1])[0];
    if (best) add("admissions", "Page admissions officielle", best[0]);
    if (f) (f.liens || []).forEach((l) => { if (l.label === "Page officielle de la formation" && /^https:\/\//.test(l.url) && !/iae-france\.fr\/les-formations/.test(l.url)) add("formation", "Page officielle de la formation", l.url); });
    const monMaster = fs.some((x) => x.monMaster);
    const scoreIae = fs.some((x) => x.scoreIae);
    if (monMaster) add("monmaster", "Candidater sur Mon Master", "https://monmaster.gouv.fr/");
    if (site && !links.some((l) => l.kind === "admissions")) add("site", "Site officiel de l'école", site);
    // modalités
    let texte = "";
    if (f) texte = f.candidature || "";
    else if (e.admission && e.admission.voie) texte = e.admission.voie;
    else {
      const c = new Map();
      fs.forEach((x) => { if (x.candidature) c.set(x.candidature, (c.get(x.candidature) || 0) + 1); });
      const top = [...c.entries()].sort((a, b) => b[1] - a[1]);
      if (top.length) texte = top[0][0] + (top.length > 1 ? " Les modalités peuvent varier selon la formation." : "");
    }
    const tests = [];
    ((!f && e.admission && e.admission.tests) || []).forEach((t) => tests.push(t));
    if (scoreIae) tests.push("Score IAE-Message");
    if (monMaster) tests.unshift("Mon Master");
    return { texte, tests: [...new Set(tests)], links, hasLink: links.length > 0 };
  }
  A.admissionInfo = admissionInfo;
  // Bloc HTML réutilisé dans le carnet (page et livre)
  A.admissionBlock = function (e, f, opts = {}) {
    const a = admissionInfo(e, f);
    const ico = { admissions: "external", formation: "external", monmaster: "external", site: "external" };
    const txt = a.texte
      ? `<p class="adm__txt">${esc(a.texte)}</p>`
      : `<p class="adm__txt adm__txt--none">${a.hasLink ? "Modalités non détaillées par ATLAS : consulte la page officielle ci-dessous." : "Aucune information d'admission fiable disponible pour le moment."}</p>`;
    return `<div class="adm${opts.compact ? " adm--compact" : ""}">
      <div class="adm__head"><span class="adm__ico" aria-hidden="true">${icon("compass")}</span><strong>Admission et candidature</strong></div>
      ${a.tests.length ? `<div class="adm__tags">${a.tests.map((t) => `<span>${esc(t)}</span>`).join("")}</div>` : ""}
      ${txt}
      ${a.links.length ? `<div class="adm__links">${a.links.map((l) => `<a class="adm__link adm__link--${l.kind}" href="${esc(l.url)}" target="_blank" rel="noopener" data-adm-link data-adm-kind="${l.kind}" data-ecole="${esc(e.id)}">${esc(l.label)}${icon(ico[l.kind])}</a>`).join("")}</div>` : ""}
    </div>`;
  };

  const ALT_CLASS = { oui: "chip--ok", parcours: "chip--partiel", non: "chip--non" };
  function altChip(statut, label) {
    if (!statut || statut === "nc") return "";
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
    const cls = { commerce: "chip--vert-clair", communication: "chip--terra", iae: "chip--ardoise", universite: "chip--cuir", specialisee: "chip--laiton", autre: "chip--gris" }[type];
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
          ${fs.slice(0, 4).map((f) => `<li class="dom dom--${f.domaines[0]}"><span class="dom-ico">${icon(DOM_ICON[f.domaines[0]])}</span><a href="formation.html?id=${f.id}">${esc(f.titre)}</a>${altChip(f.alternance.statut, { oui: "Alternance", parcours: "Selon parcours", non: "Temps plein" }[f.alternance.statut])}</li>`).join("")}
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
    const altText = f.alternance.detail || ({ oui: "L'alternance est possible pour cette formation.", parcours: "L'alternance est proposée sur certains parcours ou spécialités : renseignez-vous sur le rythme auprès de l'établissement.", non: "Formation suivie à temps plein.", nc: "Le rythme (initial ou alternance) est précisé sur la page officielle de la formation." }[f.alternance.statut]);
    return `<article class="fold fcard dom dom--${d0}" data-formation="${f.id}" data-ecole="${e.id}" id="formation-${f.id}">
      <div class="fcard__band">${icon(DOM_ICON[d0])}${esc(dm.label)}${others.length ? `<span class="more">+ ${esc(others.join(", "))}</span>` : ""}</div>
      <div class="fold__head" role="button" tabindex="0" aria-expanded="false">
        ${showSchool ? logoBox(e) : ""}
        <div class="fold__main">
          <div class="fold__title">${esc(f.titre)}</div>
          ${(() => { const tr = enFr(f.titre); return tr ? `<div class="ftrad">En français : ${esc(tr)}</div>` : ""; })()}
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
          <a class="btn btn--small" href="formation.html?id=${f.id}">Fiche complète de la formation</a>
          ${showSchool ? `<a class="btn btn--small btn--ghost" href="ecole.html?id=${e.id}">Fiche ${esc(e.court)}</a>` : ""}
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
    if (open && card.dataset.formation) formationViewEvent(card.dataset.formation, "catalogue");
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
  const MENUS = [
    { id: "comprendre", label: "Comprendre", items: [
      ["apres-but-tc.html", "route", "Après le BUT TC", "Toutes les voies possibles avec un Bac+3"],
      ["fonction-publique.html", "columns", "Concours & fonction publique", "Devenir professeur, attaché, inspecteur…"],
      ["diplomes.html", "award", "Comprendre les diplômes", "Master, PGE, MSc, mastère, titre RNCP"],
      ["admissions.html", "file", "Comprendre les admissions", "Dossier, entretiens, concours, tests"],
      ["alternance.html", "briefcase", "Initial ou alternance ?", "Rythme, rémunération, financement"],
    ] },
    { id: "explorer", label: "Explorer", items: [
      ["formations.html", "compass", "Catalogue des formations", "Recherche et filtres par secteur, ville, diplôme"],
      ["formations.html?type=commerce", "cap", "Écoles de commerce", ""],
      ["formations.html?type=communication", "megaphone", "Écoles de communication", ""],
      ["formations.html?type=iae", "columns", "IAE et universités", ""],
      ["index.html#carte", "map", "Carte interactive", "Les établissements ville par ville"],
      ["etablissements.html", "book", "Annuaire des établissements", "Par type et par localisation"],
      ["classements.html", "award", "Classements", "Palmarès, sources et méthodes"],
      ["liste.html", "file", "Liste complète des formations", "Toutes les formations sur une page"],
    ] },
    { id: "preparer", label: "Préparer sa candidature", items: [
      ["concours.html", "flag", "Concours", "Écoles et fonction publique"],
      ["tests.html", "language", "TAGE MAGE & TOEIC", "Format, scores, préparation"],
      ["calendrier.html", "calendar", "Calendrier et échéances", "Les dates de la session 2027"],
      ["ressources.html", "link", "Ressources utiles", "Plateformes et sites officiels"],
    ] },
  ];
  A.MENUS = MENUS;

  function renderHeader() {
    const page = document.body.dataset.page || "";
    const cur = (p) => (p === page ? ' aria-current="page"' : "");
    const menu = (m) => `
          <div class="nav__item" data-dropdown>
            <button class="nav__link" type="button" aria-expanded="false"${cur(m.id)}>${m.label} ${icon("chevron")}</button>
            <div class="nav__menu">${m.items.map(([href, ico, t, sub]) => `<a href="${href}"><span class="ico">${icon(ico)}</span><strong>${t}</strong>${sub ? `<small>${sub}</small>` : ""}</a>`).join("")}</div>
          </div>`;
    const html = `
    <a class="skip-link" href="#contenu">Aller au contenu</a>
    <header class="site-header">
      <div class="wrap">
        <a class="brand" href="index.html" aria-label="ATLAS, accueil">
          ${logoMark({ cls: "brand__mark", a: "#F5F0E6" })}
          <span class="brand__text"><span class="brand__name">ATLAS</span><span class="brand__tag">Orientation · Exploration · Avenir</span></span>
        </a>
        <nav class="nav" id="nav" aria-label="Navigation principale">
          ${MENUS.map(menu).join("")}
          <div class="nav__item"><a class="nav__link nav__link--quiz" href="questionnaire.html"${cur("questionnaire")}>Trouver ma voie</a></div>
        </nav>
        <div class="header-actions">
          <a class="header-quiz" href="questionnaire.html"${cur("questionnaire")}>
            <span class="header-quiz__ico" aria-hidden="true">${icon("compass")}</span>
            <span class="header-quiz__txt"><span class="header-quiz__t">Trouver ma voie</span><span class="header-quiz__s">Le questionnaire en 10 questions</span></span>
          </a>
          <button class="icon-btn" type="button" data-open-search aria-label="Rechercher">${icon("search")}</button>
          <button class="carnet-btn" type="button" data-open-carnet aria-label="Ouvrir mon carnet d'exploration">
            <span class="carnet-btn__ico">${icon("notebook")}</span><span class="carnet-btn__label">Mon carnet</span>
            <span class="carnet-btn__count" aria-hidden="true">0</span>
          </button>
          <button class="icon-btn menu-toggle" type="button" aria-controls="nav" aria-expanded="false" aria-label="Menu">${icon("menu")}</button>
        </div>
      </div>
    </header>${page === "questionnaire" ? "" : `
    <div class="quiz-strip">
      <a class="quiz-strip__btn" href="questionnaire.html">
        <span class="quiz-strip__ico" aria-hidden="true">${icon("compass")}</span>
        <span class="quiz-strip__txt"><strong>Trouver ma voie</strong><small>Le questionnaire en 10 questions</small></span>
        <span class="quiz-strip__go" aria-hidden="true">${icon("arrow")}</span>
      </a>
    </div>`}`;
    const slot = $("#site-header");
    if (slot) slot.outerHTML = html;

    const header = $(".site-header");
    const onScroll = () => header && header.classList.toggle("is-scrolled", window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    $$("[data-dropdown]").forEach((item) => {
      const btn = $("button", item);
      const set = (open) => { item.classList.toggle("is-open", open); btn.setAttribute("aria-expanded", String(open)); };
      btn.addEventListener("click", (e) => { e.stopPropagation(); const open = !item.classList.contains("is-open"); $$("[data-dropdown]").forEach((o) => o !== item && o.classList.remove("is-open")); set(open); });
      if (matchMedia("(hover: hover) and (min-width: 1181px)").matches) {
        let t;
        item.addEventListener("mouseenter", () => { clearTimeout(t); $$("[data-dropdown]").forEach((o) => o !== item && o.classList.remove("is-open")); set(true); });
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
    const col = (m) => `<div><h3>${m.label}</h3><ul>${m.items.filter((i) => !i[0].includes("?type=")).map(([href, , t]) => `<li><a href="${href}">${t}</a></li>`).join("")}</ul></div>`;
    slot.outerHTML = `
    <footer class="site-footer">
      <img class="site-footer__mountains" src="assets/img/decor/montagnes-hero.svg" alt="" aria-hidden="true">
      <div class="wrap site-footer__grid">
        <div>
          <a class="brand" href="index.html">${logoMark({ cls: "brand__mark", a: "#F5F0E6" })}<span class="brand__text"><span class="brand__name">ATLAS</span><span class="brand__tag">Orientation · Exploration · Avenir</span></span></a>
          <p class="site-footer__about">Le carnet de route des étudiants de BUT Techniques de commercialisation : masters, Programmes Grande École, MSc, mastères et concours, réunis au même endroit.</p>
          <ul class="site-footer__meta">
            <li><a href="questionnaire.html">Trouver ma voie</a></li>
            <li><a href="#" data-open-carnet>Mon carnet d'exploration</a></li>
            <li><a href="sources.html">Le projet et les sources</a></li>
            <li><a href="mentions-legales.html">Mentions légales</a></li>
            <li><button type="button" class="linkish" data-open-cookies>Gérer les cookies</button></li>
          </ul>
          <p class="site-footer__copy">© ${new Date().getFullYear()} ATLAS</p>
        </div>
        ${MENUS.map(col).join("")}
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
    INDEX.push({ kind: "formation", f, e, text: bilingual(fold(`${f.titre} ${e.court} ${e.nom} ${f.lieu} ${f.diplomeLabel} ${f.domaines.map((d) => D.domaines[d].label).join(" ")} ${f.alternance.statut === "oui" ? "alternance" : ""}`)) });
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
    group("Formations", res.formation, 6, (it) => `<a class="suggest__item" href="formation.html?id=${it.f.id}" data-search-q="${esc(q)}">${logoBox(it.e)}<span>${hl(it.f.titre, tokens)}<small>${esc(it.e.court)} · ${esc(it.f.lieu)}</small></span></a>`);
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
      if (q) Carnet.addSearch(q);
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
     Carnet d'exploration (livre en cuir qui s'ouvre, avec intercalaires)
     --------------------------------------------------------------------- */
  const CHECKLIST = [
    ["monmaster", "M’inscrire sur la plateforme Mon Master", "Pour les masters universitaires et les IAE"],
    ["toeic", "Passer le TOEIC", "Score sur 990", "toeic"],
    ["tage", "Passer le TAGE MAGE", "Score sur 600", "tage"],
    ["liste", "Choisir au moins 5 écoles ou formations cibles", "Avec l'étoile sur la carte ou le catalogue"],
    ["cv", "Mettre à jour mon CV", "Stages, alternance, projets du BUT"],
    ["lettre", "Rédiger une lettre de motivation type", "À adapter à chaque formation"],
    ["concours", "M'inscrire aux concours", "ECRICOME, Passerelle, admissions sur titre…"],
    ["jpo", "Aller à des journées portes ouvertes", "En présentiel ou en ligne"],
    ["oraux", "Préparer les entretiens de motivation", "Projet professionnel, motivations, anglais"],
    ["alternance", "Trouver une entreprise pour l'alternance", "Si vous visez un cursus en alternance"],
  ];
  A.CHECKLIST = CHECKLIST;

  const BOOK_TABS = [
    ["formations", "compass", "Mes formations"],
    ["ecoles", "cap", "Mes établissements"],
    ["comparaisons", "columns", "Mes comparaisons"],
    ["notes", "notebook", "Mes notes"],
    ["parcours", "route", "Mon parcours"],
  ];
  let bookTab = "formations";
  let bookActive = { formations: null, ecoles: null };

  Carnet.addSearch = function (q) {
    if (!consent.has("souvenirs")) return;
    q = String(q || "").trim();
    if (q.length < 2) return;
    const list = (this.state.recherches || []).filter((x) => x.toLowerCase() !== q.toLowerCase());
    list.unshift(q);
    this.state.recherches = list.slice(0, 8);
    this.save();
  };

  function bookItems(kind) {
    if (kind === "ecoles") {
      return Object.entries(Carnet.state.ecoles).sort((a, b) => a[1].ajoute - b[1].ajoute)
        .map(([id, v]) => ({ kind: "ecole", id, v, e: ecoles.get(id) })).filter((x) => x.e)
        .map((x) => Object.assign(x, { name: x.e.nom, sub: villesLabel(x.e, 2) }));
    }
    return Object.entries(Carnet.state.formations).sort((a, b) => a[1].ajoute - b[1].ajoute)
      .map(([id, v]) => ({ kind: "formation", id, v, f: formations.get(id) })).filter((x) => x.f)
      .map((x) => Object.assign(x, { e: ecoles.get(x.f.ecole), name: x.f.titre, sub: `${ecoles.get(x.f.ecole).court} · ${x.f.lieu}` }));
  }

  function saveQuiet() {
    try { localStorage.setItem(KEY, JSON.stringify(Carnet.state)); } catch (_) { /* stockage indisponible */ }
  }

  function openCarnet(tab) {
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
          <div class="book__tabs" role="tablist" aria-label="Rubriques du carnet">
            ${BOOK_TABS.map(([k, ico, l]) => `<button class="book__tab" type="button" role="tab" data-tab="${k}" aria-selected="false" title="${l}">${icon(ico)}<span>${l}</span></button>`).join("")}
          </div>
          <div class="book__ribbon"></div>
          <div class="book__spread">
            <div class="book__page book__page--left"></div>
            <div class="book__page book__page--right"></div>
          </div>
          <div class="book__cover" aria-hidden="true">
            <div class="book__cover-face book__cover-front">${logoMark({ a: "#e8cda4", ring: "#d9a77c" })}<span>Carnet d'exploration</span></div>
            <div class="book__cover-face book__cover-back"></div>
          </div>
        </div>`;
      document.body.appendChild(m);
      m.addEventListener("click", onBookClick);
      m.addEventListener("input", onBookInput);
      m.addEventListener("change", onBookChange);
    }
    if (tab) bookTab = tab;
    renderBook();
    // Le revers de la couverture porte une copie de la page gauche : en s'ouvrant,
    // la couverture dévoile directement le carnet rempli, sans page blanche.
    const back = $(".book__cover-back", m);
    back.innerHTML = `<div class="book__page book__page--left">${$(".book__page--left", m).innerHTML}</div>`;
    $$("button, a, input, textarea", back).forEach((el) => el.setAttribute("tabindex", "-1"));
    m.classList.remove("is-open");
    void m.offsetWidth;
    requestAnimationFrame(() => m.classList.add("is-open"));
    document.documentElement.style.overflow = "hidden";
    document.body.classList.remove("nav-open");
    setTimeout(() => { const t = $(`.book__tab[data-tab="${bookTab}"]`, m); if (t) t.focus({ preventScroll: true }); }, 1100);
  }

  function onBookClick(e) {
    if (e.target.closest("[data-close]")) return closeCarnet();
    const tab = e.target.closest("[data-tab]");
    if (tab) { bookTab = tab.dataset.tab; renderBook(); return; }
    const rm = e.target.closest("[data-remove]");
    if (rm) {
      e.stopPropagation();
      const { kind, id } = rm.dataset;
      const name = kind === "ecole" ? ecoles.get(id).court : formations.get(id).titre;
      Carnet.toggle(kind, id);
      Carnet.state.compare = (Carnet.state.compare || []).filter((x) => x !== id);
      saveQuiet();
      renderBook();
      toast(`${esc(name)} retiré du carnet`);
      return;
    }
    const chk = e.target.closest(".book__check");
    if (chk) {
      e.stopPropagation();
      const { kind, id } = chk.dataset;
      const cur = Carnet.bucket(kind)[id];
      Carnet.update(kind, id, { statut: cur && (cur.statut === "envoyee" || cur.statut === "admis") ? "explorer" : "envoyee" });
      return;
    }
    const li = e.target.closest(".book__list li[data-id]");
    if (li) { bookActive[bookTab] = li.dataset.id; renderBook(); return; }
    const st = e.target.closest("[data-statut]");
    if (st) { Carnet.update(st.dataset.kind, st.dataset.id, { statut: st.dataset.statut }); return; }
    const cmp = e.target.closest("[data-compare-add]");
    if (cmp) {
      const id = cmp.dataset.compareAdd;
      let list = (Carnet.state.compare || []).filter((x) => x !== id);
      list.push(id);
      Carnet.state.compare = list.slice(-3);
      Carnet.save();
      bookTab = "comparaisons";
      renderBook();
    }
  }
  function onBookInput(e) {
    const t = e.target;
    if (t.classList.contains("book__note") && t.dataset.id) {
      const b = Carnet.bucket(t.dataset.kind);
      if (b[t.dataset.id]) { b[t.dataset.id].note = t.value; saveQuiet(); }
    } else if (t.id === "book-notes-general") {
      Carnet.state.notes = t.value;
      saveQuiet();
    }
  }
  function onBookChange(e) {
    const t = e.target;
    if (t.matches("[data-compare-pick]")) {
      let list = (Carnet.state.compare || []).filter((x) => x !== t.value);
      if (t.checked) list.push(t.value);
      Carnet.state.compare = list.slice(-3);
      Carnet.save();
    } else if (t.matches("[data-book-check]")) {
      Carnet.state.checklist[t.dataset.bookCheck] = t.checked;
      Carnet.save();
    }
  }

  function listItem(x, active) {
    const sent = x.v.statut === "envoyee" || x.v.statut === "admis";
    return `<li data-kind="${x.kind}" data-id="${x.id}" class="${active ? "is-active" : ""}">
        <button type="button" class="book__check" role="checkbox" aria-checked="${sent}" data-kind="${x.kind}" data-id="${x.id}" aria-label="Candidature envoyée : ${esc(x.name)}">${icon("check")}</button>
        <span class="book__name">${esc(x.name)}<small>${esc(x.sub)}</small></span>
        <button type="button" class="book__remove" data-remove data-kind="${x.kind}" data-id="${x.id}" aria-label="Retirer ${esc(x.name)} du carnet" title="Retirer du carnet">${icon("trash")}</button>
      </li>`;
  }

  function detailPage(x) {
    const e = x.e;
    const photo = e.photos && e.photos[0];
    const statuts = Object.entries(A.STATUTS).map(([k, l]) => `<button type="button" class="filter-chip" data-statut="${k}" data-kind="${x.kind}" data-id="${x.id}" aria-pressed="${x.v.statut === k}">${l}</button>`).join("");
    const isF = x.kind === "formation";
    return `
      <figure class="polaroid">
        ${pinSVG("#D47745", "pin", { size: 30, cls: "polaroid__pin" })}
        ${photo ? `<img src="${photo.thumb}" alt="Campus ${esc(e.court)}">` : `<div class="polaroid__mono">${esc(e.court)}</div>`}
        <figcaption>${esc(photo && photo.ville ? photo.ville : villesLabel(e, 1))}</figcaption>
      </figure>
      <div class="book__detail">
        <div class="book__sub">${isF ? esc(x.f.diplomeLabel) + " · " + esc(e.court) : TYPE_META[e.type].label}</div>
        <h3>${esc(x.name)}</h3>
        <p class="meta">${isF ? [x.f.lieu, x.f.alternance.label, x.f.reconnaissance].filter(Boolean).map(esc).join(" · ") : `${plural(e.nbFormations, "formation", "formations")} · ${esc(villesLabel(e))}`}</p>
        ${A.admissionBlock(e, isF ? x.f : null, { compact: true })}
        <div class="book__statuts" role="group" aria-label="Suivi de la candidature">${statuts}</div>
        <label class="sr-only" for="book-note">Mes notes</label>
        <textarea id="book-note" class="book__note" data-kind="${x.kind}" data-id="${x.id}" placeholder="Mes notes : portes ouvertes, contacts, impressions…">${esc(x.v.note || "")}</textarea>
      </div>
      <div class="book__actions">
        <a class="btn btn--small" href="${isF ? `formation.html?id=${x.id}` : `ecole.html?id=${e.id}`}">Voir la fiche</a>
        ${isF ? `<button class="btn btn--small btn--ghost" type="button" data-compare-add="${x.id}">Comparer</button>` : ""}
        <button class="btn btn--small btn--ghost" type="button" data-remove data-kind="${x.kind}" data-id="${x.id}">${icon("trash")}Retirer</button>
      </div>`;
  }

  function emptyRight(text) {
    return `<div style="margin:auto;text-align:center;max-width:32ch">${compassRoseSVG(150)}<p class="book__empty" style="margin-top:14px">${text}</p></div>`;
  }

  function renderBook() {
    const m = $("#book-modal");
    if (!m) return;
    $$(".book__tab", m).forEach((t) => t.setAttribute("aria-selected", String(t.dataset.tab === bookTab)));
    const left = $(".book__page--left", m);
    const right = $(".book__page--right", m);
    const title = `<h2 class="book__title">Mon carnet d'exploration</h2>`;

    if (bookTab === "formations" || bookTab === "ecoles") {
      const isF = bookTab === "formations";
      const items = bookItems(bookTab);
      if (!items.find((x) => x.id === bookActive[bookTab])) bookActive[bookTab] = items[0] ? items[0].id : null;
      left.innerHTML = `${title}
        <p class="book__lead">${isF ? "Les formations que vous avez repérées." : "Les établissements que vous suivez."} Cochez la case quand la candidature est envoyée.</p>
        <div class="book__sub">${isF ? "Formations" : "Établissements"} · ${items.length}</div>
        ${items.length ? `<ul class="book__list">${items.map((x) => listItem(x, x.id === bookActive[bookTab])).join("")}</ul>`
          : `<div class="book__empty"><strong>Rien d'enregistré pour l'instant.</strong>Ajoutez ${isF ? "une formation" : "un établissement"} avec l'étoile depuis la carte, le catalogue ou une fiche.</div>
             <div class="book__actions"><a class="btn btn--small" href="${isF ? "formations.html" : "index.html#carte"}">${isF ? "Parcourir les formations" : "Explorer la carte"}</a></div>`}
        <a class="btn btn--small btn--ghost" style="margin-top:12px;align-self:flex-start" href="carnet.html">Ouvrir le carnet en grand</a>`;
      const x = items.find((i) => i.id === bookActive[bookTab]);
      right.innerHTML = x ? detailPage(x) : emptyRight("Sélectionnez une ligne à gauche pour afficher sa fiche, son suivi et vos notes.");
      return;
    }

    if (bookTab === "comparaisons") {
      const items = bookItems("formations");
      const pick = (Carnet.state.compare || []).filter((id) => formations.has(id) && Carnet.state.formations[id]);
      left.innerHTML = `${title}
        <p class="book__lead">Choisissez jusqu'à trois formations de votre carnet à comparer.</p>
        <div class="book__sub">Formations enregistrées · ${items.length}</div>
        ${items.length ? `<ul class="book__checklist">${items.map((x) => `<li><label><input type="checkbox" data-compare-pick value="${x.id}" ${pick.includes(x.id) ? "checked" : ""}><span>${esc(x.name)} <small style="color:var(--encre-douce)">· ${esc(x.e.court)}</small></span></label></li>`).join("")}</ul>`
          : `<div class="book__empty"><strong>Aucune formation à comparer.</strong>Enregistrez au moins deux formations avec l'étoile.</div>`}`;
      if (pick.length < 2) { right.innerHTML = emptyRight("Cochez au moins deux formations pour les voir côte à côte."); return; }
      const fs = pick.map((id) => formations.get(id));
      const row = (l, fn) => `<tr><th scope="row">${l}</th>${fs.map((f) => `<td>${fn(f)}</td>`).join("")}</tr>`;
      right.innerHTML = `<div class="book__sub" style="margin-top:0">Comparaison</div><div class="book__scroll"><table class="book-compare">
        <thead><tr><th></th>${fs.map((f) => `<th><a href="formation.html?id=${f.id}" style="color:inherit">${esc(f.titre)}</a></th>`).join("")}</tr></thead><tbody>
        ${row("École", (f) => esc(ecoles.get(f.ecole).court))}
        ${row("Lieu", (f) => esc(f.lieu))}
        ${row("Diplôme", (f) => esc(f.diplomeLabel))}
        ${row("Reconnaissance", (f) => esc(f.reconnaissance))}
        ${row("Alternance", (f) => esc(f.alternance.label || "—"))}
        ${row("Accès", (f) => esc(f.acces.label || "Non précisé"))}
        ${row("Suivi", (f) => esc(A.STATUTS[(Carnet.state.formations[f.id] || {}).statut] || ""))}
      </tbody></table></div>`;
      return;
    }

    if (bookTab === "notes") {
      left.innerHTML = `${title}
        <p class="book__lead">Vos réflexions générales : questions à poser, impressions, idées de métiers.</p>
        <label class="sr-only" for="book-notes-general">Mes notes</label>
        <textarea id="book-notes-general" class="book__note book__note--big" placeholder="Écrivez ici…">${esc(Carnet.state.notes || "")}</textarea>`;
      const withNotes = [...bookItems("formations"), ...bookItems("ecoles")].filter((x) => (x.v.note || "").trim());
      right.innerHTML = `<div class="book__sub" style="margin-top:0">Notes sur mes favoris · ${withNotes.length}</div>
        ${withNotes.length ? `<div class="book__scroll">${withNotes.map((x) => `<div style="padding:8px 0;border-bottom:1px dashed rgba(122,92,50,.3)"><strong style="font-weight:600">${esc(x.name)}</strong><p style="margin:4px 0 0;font-size:.92rem;white-space:pre-wrap">${esc(x.v.note)}</p></div>`).join("")}</div>`
          : `<p class="book__empty">Les notes prises sur une formation ou un établissement apparaîtront ici.</p>`}`;
      return;
    }

    // Mon parcours
    const all = [...bookItems("formations"), ...bookItems("ecoles")];
    const count = (s) => all.filter((x) => x.v.statut === s).length;
    left.innerHTML = `${title}
      <p class="book__lead">Votre feuille de route de candidature.</p>
      <ul class="book__checklist">${CHECKLIST.map(([k, l]) => `<li><label><input type="checkbox" data-book-check="${k}" ${Carnet.state.checklist[k] ? "checked" : ""}><span>${esc(l)}</span></label></li>`).join("")}</ul>`;
    const rech = Carnet.state.recherches || [];
    right.innerHTML = `<div class="book__sub" style="margin-top:0">Suivi des candidatures</div>
      <div class="book__progress">
        <div><strong>${count("explorer")}</strong><span>à explorer</span></div>
        <div><strong>${count("preparer")}</strong><span>en préparation</span></div>
        <div><strong>${count("envoyee")}</strong><span>envoyées</span></div>
        <div><strong>${count("admis")}</strong><span>admissions</span></div>
      </div>
      <div class="book__sub">Mes recherches récentes</div>
      ${rech.length ? `<div class="book__chips">${rech.map((q) => `<a href="formations.html?q=${encodeURIComponent(q)}">${esc(q)}</a>`).join("")}</div>` : `<p class="book__empty" style="margin:0">Vos recherches apparaîtront ici.</p>`}
      <div class="book__actions"><a class="btn btn--small" href="questionnaire.html">Faire le questionnaire</a><a class="btn btn--small btn--ghost" href="calendrier.html">Voir le calendrier</a></div>`;
  }

  function closeCarnet() {
    const m = $("#book-modal");
    if (m) m.classList.remove("is-open");
    document.documentElement.style.overflow = "";
  }
  A.openCarnet = openCarnet;
  Carnet.on(() => {
    const m = $("#book-modal.is-open");
    if (!m) return;
    const active = document.activeElement;
    if (active && (active.tagName === "TEXTAREA" || (active.tagName === "INPUT" && active.type === "text")) && m.contains(active)) return;
    renderBook();
  });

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
      <text x="50" y="7" text-anchor="middle" font-size="7" fill="${accent}" font-family="DM Sans,sans-serif">N</text></svg>`;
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
    const ck = e.target.closest("[data-open-cookies]");
    if (ck) { e.preventDefault(); openCookies(true); return; }
    const sq = e.target.closest(".suggest__item");
    if (sq) { const form = sq.closest(".search-overlay__box, .search"); const input = form ? form.querySelector("input") : null; if (input && input.value.trim()) Carnet.addSearch(input.value); }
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

  /* ---------------------------------------------------------------------
     Consentement aux cookies (premier écran de l'expérience ATLAS)
     --------------------------------------------------------------------- */
  const CONSENT_KEY = "atlas.consent.v1";
  const CONSENT_CATS = [
    ["essentiels", "Essentiels", "Ton choix de cookies, ton carnet (favoris, notes, candidatures) et l'affichage des dates clés. Indispensables, stockés seulement sur ton appareil.", true],
    ["souvenirs", "Mémoire de navigation", "Tes dernières recherches et la reprise du questionnaire là où tu t'es arrêté(e). Rien n'est transmis : tout reste sur ton appareil.", false],
    ["mesure", "Mesure d'audience", "Statistiques de fréquentation avec Google Analytics (via Google Tag Manager) : pages vues, provenance des visites, utilisation du questionnaire et du carnet. Jamais tes réponses, ton prénom ni tes notes. Aucune publicité.", false],
  ];
  const consent = {
    get() { try { return JSON.parse(localStorage.getItem(CONSENT_KEY) || "null"); } catch (_) { return null; } },
    // un choix enregistré avant l'ajout de la mesure d'audience doit être redemandé
    given() { const c = this.get(); return !!(c && "mesure" in c); },
    has(cat) { const c = this.get(); return cat === "essentiels" || !!(c && c[cat]); },
    set(choices) {
      const v = Object.assign({ essentiels: true, souvenirs: false, mesure: false }, choices, { essentiels: true, date: new Date().toISOString() });
      try { localStorage.setItem(CONSENT_KEY, JSON.stringify(v)); } catch (_) { /* navigation privée */ }
      document.dispatchEvent(new CustomEvent("atlas:consent", { detail: v }));
    },
  };
  A.consent = consent;
  // Refus de la mémoire de navigation : on efface ce qui en relève
  function forget() {
    try { localStorage.removeItem("atlas.quiz.v1"); } catch (_) { /* */ }
    if (Carnet.state && Carnet.state.recherches && Carnet.state.recherches.length) { Carnet.state.recherches = []; Carnet.save(); }
  }

  function openCookies(force) {
    if (!force && consent.given()) return;
    let m = $("#cookie-modal");
    if (m) m.remove();
    const cur = consent.get() || {};
    m = document.createElement("div");
    m.id = "cookie-modal";
    m.className = "cookie-modal";
    m.setAttribute("role", "dialog");
    m.setAttribute("aria-modal", "true");
    m.setAttribute("aria-labelledby", "cookie-title");
    m.setAttribute("aria-describedby", "cookie-text");
    m.innerHTML = `<div class="cookie-modal__backdrop"></div>
      <div class="cookie-card">
        <button type="button" class="cookie-card__close" data-consent="close" aria-label="Fermer et continuer sans accepter les cookies facultatifs" title="Continuer sans accepter">${icon("close")}</button>
        <div class="cookie-card__art">
          <img src="assets/img/boussole-biscuit.png" alt="Biscuit en forme de boussole ATLAS" width="320" height="320">
        </div>
        <div class="cookie-card__body">
          <h2 id="cookie-title">Un cookie pour garder le cap ?</h2>
          <p id="cookie-text">Avant de partir à la découverte de ton avenir, ATLAS utilise des cookies pour assurer le bon fonctionnement du site et, avec ton accord, améliorer ton expérience. À toi de choisir la direction !</p>
          <div class="cookie-prefs" id="cookie-prefs" hidden>
            ${CONSENT_CATS.map(([k, l, d, locked]) => `<label class="cookie-pref">
              <span><strong>${l}</strong><small>${d}</small></span>
              <input type="checkbox" class="switch" name="${k}" ${locked ? "checked disabled" : cur[k] ? "checked" : ""} aria-label="${l}${locked ? " (toujours actifs)" : ""}">
            </label>`).join("")}
          </div>
          <div class="cookie-actions">
            <button type="button" class="btn" data-consent="all">Tout accepter</button>
            <button type="button" class="btn" data-consent="none">Tout refuser</button>
            <button type="button" class="btn btn--ghost" data-consent="custom" aria-expanded="false" aria-controls="cookie-prefs">Personnaliser mes choix</button>
          </div>
          <p class="cookie-card__foot">Aucune publicité. La mesure d'audience n'est activée qu'avec ton accord. Tu peux changer d'avis à tout moment via « Gérer les cookies », en bas de page. <a href="mentions-legales.html#cookies">En savoir plus</a></p>
        </div>
      </div>`;
    document.body.appendChild(m);
    document.documentElement.classList.add("has-cookie-modal");
    requestAnimationFrame(() => m.classList.add("is-open"));
    const first = $("[data-consent='all']", m);
    setTimeout(() => first.focus({ preventScroll: true }), 50);
    const close = () => {
      m.classList.remove("is-open");
      document.documentElement.classList.remove("has-cookie-modal");
      setTimeout(() => m.remove(), 400);
    };
    m.addEventListener("click", (e) => {
      const b = e.target.closest("[data-consent]");
      if (!b) return;
      const kind = b.dataset.consent;
      if (kind === "all") { consent.set({ souvenirs: true, mesure: true }); close(); }
      // Fermer (croix ou Échap) vaut refus des cookies facultatifs : seuls les essentiels restent actifs
      else if (kind === "none" || kind === "close") { consent.set({ souvenirs: false, mesure: false }); forget(); close(); }
      else {
        const prefs = $("#cookie-prefs", m);
        if (prefs.hidden) {
          prefs.hidden = false;
          b.textContent = "Enregistrer mes choix";
          b.setAttribute("aria-expanded", "true");
          const cb = $(".cookie-pref input:not([disabled])", m);
          if (cb) cb.focus();
        } else {
          const choice = {};
          $$(".cookie-pref input", m).forEach((i) => (choice[i.name] = i.checked));
          consent.set(choice);
          if (!choice.souvenirs) forget();
          close();
        }
      }
    });
    // Le choix est obligatoire : on garde le focus dans la fenêtre
    m.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { e.stopPropagation(); $(".cookie-card__close", m).click(); return; }
      if (e.key !== "Tab") return;
      const f = $$("button, input:not([disabled]), a[href]", m).filter((x) => x.offsetParent !== null);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });
  }
  A.openCookies = openCookies;

  /* Démarrage */
  renderHeader();
  renderFooter();
  datesTab();
  refreshFavs();
  openCookies(false);
  // Transition d'entrée de page (navigateurs sans View Transitions)
  if (!document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) document.documentElement.classList.add("page-enter");
  document.addEventListener("DOMContentLoaded", () => { reveal(); refreshFavs(); });
  if (document.readyState !== "loading") setTimeout(reveal, 0);
})();
