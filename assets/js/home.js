/* ATLAS — page d'accueil */
(function () {
  "use strict";
  const A = window.ATLAS;
  const { D, $, $$, esc, icon, plural, TYPE_META } = A;

  /* ---------- Recherche du héros ---------- */
  const form = $("#hero-search");
  const { input, update } = A.attachSearch(form);
  $$(".search__chips [data-q]").forEach((b) => b.addEventListener("click", () => {
    input.value = b.dataset.q;
    input.focus();
    update();
  }));

  /* ---------- Chiffres clés ---------- */
  const nAlt = D.formations.filter((f) => f.alternance.statut === "oui").length;
  const stats = [
    [D.formations.length, "formations détaillées"],
    [D.ecoles.length, "établissements"],
    [Object.keys(D.villes).length, "villes"],
    [nAlt, "en alternance"],
  ];
  $("#hero-stats").innerHTML = stats.map(([n, l]) => `<div><strong data-count="${n}">0</strong><span>${l}</span></div>`).join("");
  const animateCount = (el) => {
    const target = +el.dataset.count;
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - t0) / 1400);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  setTimeout(() => $$("#hero-stats [data-count]").forEach(animateCount), 400);

  /* Titre d'accueil sur une seule ligne (ordinateur) : ajusté à la largeur disponible */
  const heroTitle = $("#hero-title");
  function fitTitle() {
    if (!heroTitle) return;
    heroTitle.style.fontSize = "";
    if (window.innerWidth <= 900) return;
    const box = heroTitle.parentElement.clientWidth;
    let size = parseFloat(getComputedStyle(heroTitle).fontSize);
    for (let i = 0; i < 30 && heroTitle.scrollWidth > box; i++) { size -= 1; heroTitle.style.fontSize = size + "px"; }
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitTitle);
  fitTitle();
  window.addEventListener("resize", fitTitle);

  /* ---------- Boussole interactive ---------- */
  function buildCompass(svg) {
    const C = 250;
    const pt = (r, deg) => { const a = (deg * Math.PI) / 180; return [C + Math.sin(a) * r, C - Math.cos(a) * r]; };
    let ring = `<circle cx="250" cy="250" r="238" fill="none" stroke="#F5F0E6" stroke-opacity=".3"/>
      <circle cx="250" cy="250" r="229" fill="rgba(245,240,230,.03)" stroke="#F5F0E6" stroke-opacity=".55" stroke-width="2"/>`;
    for (let d = 0; d < 360; d += 2) {
      const len = d % 30 === 0 ? 16 : d % 10 === 0 ? 10 : 5;
      const [x1, y1] = pt(228, d), [x2, y2] = pt(228 - len, d);
      ring += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#F5F0E6" stroke-opacity="${d % 30 === 0 ? .8 : .45}" stroke-width="${d % 30 === 0 ? 1.6 : 1}"/>`;
      if (d % 30 === 0 && d % 90 !== 0) {
        const [tx, ty] = pt(198, d);
        ring += `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" fill="#F5F0E6" fill-opacity=".55" font-size="11" font-family="DM Sans, sans-serif" text-anchor="middle" dominant-baseline="middle" transform="rotate(${d} ${tx.toFixed(1)} ${ty.toFixed(1)})">${d}°</text>`;
      }
    }
    let rose = `<circle cx="250" cy="250" r="186" fill="rgba(245,240,230,.035)" stroke="#F5F0E6" stroke-opacity=".25"/>
      <circle cx="250" cy="250" r="150" fill="none" stroke="#F5F0E6" stroke-opacity=".3" stroke-dasharray="2 5"/>`;
    const star = (deg, r, w, light, dark) => {
      const tip = pt(r, deg), l = pt(w, deg - 90), rr = pt(w, deg + 90);
      return `<path d="M250 250L${l}L${tip}z" fill="${light}"/><path d="M250 250L${rr}L${tip}z" fill="${dark}"/>`;
    };
    for (let i = 0; i < 16; i++) {
      const deg = i * 22.5;
      if (i % 2 === 1) rose += star(deg, 96, 10, "rgba(245,240,230,.55)", "rgba(245,240,230,.18)");
    }
    for (let i = 0; i < 4; i++) rose += star(45 + i * 90, 132, 17, "rgba(245,240,230,.75)", "rgba(245,240,230,.25)");
    for (let i = 0; i < 4; i++) rose += star(i * 90, 178, 23, i === 0 ? "#E08A5A" : "#F5F0E6", i === 0 ? "#B45D2F" : "rgba(245,240,230,.35)");
    [["N", 0], ["E", 90], ["S", 180], ["O", 270]].forEach(([t, d]) => {
      const [x, y] = pt(203, d);
      rose += `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" fill="${t === "N" ? "#E08A5A" : "#F5F0E6"}" font-size="24" font-family="Archivo, sans-serif" font-weight="900" text-anchor="middle" dominant-baseline="central">${t}</text>`;
    });
    rose += `<circle cx="250" cy="250" r="58" fill="#1d3a2e" stroke="#F5F0E6" stroke-opacity=".35"/>`;
    const needle = `<g class="compass__needle">
        <path d="M250 96 266 250H234z" fill="#D47745"/><path d="M250 96 250 250H234z" fill="#E9925F"/>
        <path d="M250 404 266 250H234z" fill="#E9E1D0"/><path d="M250 404 250 250H234z" fill="#F5F0E6"/>
        <circle cx="250" cy="250" r="50" fill="#244536" stroke="#C79B52" stroke-width="3.5"/>
        <g transform="translate(211 210) scale(.39)">${A.logoMark({ a: "#F5F0E6", ring: "#D47745" }).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</g>
      </g>`;
    const shadow = `<g class="compass__needle compass__needle--shadow" opacity=".28"><path d="M250 96 266 250 250 404 234 250z" fill="#0b1712"/><circle cx="250" cy="250" r="50" fill="#0b1712"/></g>`;
    svg.innerHTML = `<g class="compass__rose">${ring}</g>${rose}<g transform="translate(7 11)">${shadow}</g>${needle}`;
    return $$(".compass__needle", svg);
  }
  const compass = $("#compass");
  const needle = buildCompass(compass);
  (function animateNeedle() {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let target = 0, cur = -60, vel = 0, last = -1e9, visible = true;
    window.addEventListener("pointermove", (e) => {
      const r = compass.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      target = (Math.atan2(e.clientX - cx, -(e.clientY - cy)) * 180) / Math.PI;
      last = performance.now();
    }, { passive: true });
    if ("IntersectionObserver" in window) new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) requestAnimationFrame(tick); }).observe(compass);
    function tick(t) {
      if (!visible) return;
      if (t - last > 2600) target = Math.sin(t / 1500) * 16 + Math.sin(t / 3900) * 9; // dérive douce vers le nord
      const diff = ((target - cur + 540) % 360) - 180;
      vel = vel * 0.86 + diff * 0.016;
      cur += vel;
      needle.forEach((n) => n.setAttribute("transform", `rotate(${cur.toFixed(2)} 250 250)`));
      requestAnimationFrame(tick);
    }
    if (reduced) needle.forEach((n) => n.setAttribute("transform", "rotate(0 250 250)"));
    else requestAnimationFrame(tick);
  })();

  /* ---------- Carte ---------- */
  const map = A.createMap($("#atlas-map"));
  const v = A.params.get("ville");
  if (v && D.villes[v]) setTimeout(() => { map.selectCity(v, { scroll: false }); $("#carte").scrollIntoView(); }, 300);

  /* ---------- Types d'établissements ---------- */
  const TYPE_TEXT = {
    commerce: "Programmes Grande École, MSc et masters de management : la voie classique vers un Bac+5 en business.",
    communication: "Mastères et masters pour devenir chargé·e de communication, brand manager, chef·fe de publicité…",
    iae: "Les écoles universitaires de management : masters nationaux, frais universitaires et beaucoup d'alternance.",
    universite: "Masters universitaires en information-communication, management et commerce, dont le Cnam.",
    specialisee: "Sport, luxe, tourisme, immobilier, culture ou digital : des écoles centrées sur un secteur.",
    autre: "Sciences Po et d'autres instituts qui délivrent des masters ouverts après un Bac+3.",
  };
  $("#types-grid").innerHTML = Object.entries(TYPE_META).map(([k, m], i) => {
    const ne = D.ecoles.filter((e) => e.type === k).length;
    const nf = D.formations.filter((f) => A.ecoles.get(f.ecole).type === k).length;
    const deep = { communication: "#B45D2F", iae: "#4F7684" }[k] || m.color;
    return `<a class="type-card reveal" style="--c:${deep};transition-delay:${i * 80}ms" href="formations.html?type=${k}">
      ${A.pinSVG("rgba(245,240,230,.95)", m.icon, { size: 58, cls: "type-card__pin" }).replace('stroke="#F5F0E6"', `stroke="${m.color}"`)}
      <h3>${m.pluriel}</h3>
      <p>${TYPE_TEXT[k]}</p>
      <div class="type-card__foot"><span>${plural(ne, "établissement", "établissements")} · ${plural(nf, "formation", "formations")}</span>${icon("arrow")}</div>
    </a>`;
  }).join("");

  /* ---------- Top 20 ---------- */
  const pinPath = (c) => `<svg viewBox="0 0 44 52" aria-hidden="true"><path d="M22 1C10.4 1 1 10.2 1 21.6 1 36 22 51 22 51s21-15 21-29.4C43 10.2 33.6 1 22 1z" fill="${c}"/></svg>`;
  $("#top-list").innerHTML = D.top20.map((id, i) => {
    const e = A.ecoles.get(id);
    if (!e) return "";
    return `<li class="top-item reveal" style="transition-delay:${(i % 10) * 50}ms"><a href="ecole.html?id=${id}">
      <span class="rank">${pinPath(i < 3 ? "#D47745" : i < 10 ? "#244536" : "#7197A5")}${i + 1}</span>
      ${A.logoBox(e)}
      <span><strong>${esc(e.court === e.nom ? e.nom : e.nom)}</strong><small>${esc(A.villesLabel(e, 3))}</small></span>
      ${icon("arrow", "go")}
    </a></li>`;
  }).join("");

  /* ---------- Master / Mastère ---------- */
  const yes = icon("check"), no = icon("x");
  $('[data-list="master"]').innerHTML = [
    [yes, "Diplôme national (université, IAE) ou diplôme d'école visé conférant le grade de Master."],
    [yes, "Reconnaissance académique : poursuite en doctorat, équivalence européenne (120 ECTS)."],
    [yes, "Inscrit automatiquement au RNCP au niveau 7 (Bac+5)."],
    [yes, "Candidature via Mon Master pour les masters universitaires."],
  ].map(([i, t]) => `<li>${i}<span>${t}</span></li>`).join("");
  $('[data-list="mastere"]').innerHTML = [
    [yes, "Titre professionnel certifié par l'État et enregistré au RNCP niveau 7 (Bac+5)."],
    [yes, "Très professionnalisant, souvent en alternance, reconnu par les employeurs."],
    [no, "Ne confère pas le grade de Master : pas de reconnaissance académique automatique."],
    [no, "Poursuite en doctorat ou à l'étranger plus difficile."],
  ].map(([i, t]) => `<li>${i}<span>${t}</span></li>`).join("");
  $$(".flip").forEach((f) => {
    const go = () => f.classList.toggle("is-flipped");
    f.addEventListener("click", go);
    f.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
  });

  /* ---------- Tests & concours ---------- */
  const upcoming = A.DATES.filter((d) => !A.relTag(d).past).slice(0, 3);
  $("#tests-grid").innerHTML = `
    <a class="type-card reveal" style="--c:var(--ardoise-fonce)" href="tests.html#toeic">
      ${A.pinSVG("rgba(245,240,230,.95)", "language", { size: 58, cls: "type-card__pin" }).replace('stroke="#F5F0E6"', 'stroke="#4f7684"')}
      <h3>TOEIC</h3>
      <p>Le test d'anglais de référence : score sur 990, valable 2 ans. Beaucoup d'écoles de commerce attendent 750 à 850 points.</p>
      <div class="type-card__foot"><span>Tout savoir sur le TOEIC</span>${icon("arrow")}</div>
    </a>
    <a class="type-card reveal" style="--c:var(--terracotta-fonce);transition-delay:80ms" href="tests.html#tage-mage">
      ${A.pinSVG("rgba(245,240,230,.95)", "puzzle", { size: 58, cls: "type-card__pin" }).replace('stroke="#F5F0E6"', 'stroke="#b45d2f"')}
      <h3>Tage Mage</h3>
      <p>Le test d'aptitude aux études de gestion : 6 sous-tests, score sur 600. Demandé par la plupart des admissions sur titre.</p>
      <div class="type-card__foot"><span>Tout savoir sur le Tage Mage</span>${icon("arrow")}</div>
    </a>
    <a class="type-card reveal" style="--c:var(--vert);transition-delay:160ms" href="#" data-open-dates>
      ${A.pinSVG("rgba(245,240,230,.95)", "calendar", { size: 58, cls: "type-card__pin" }).replace('stroke="#F5F0E6"', 'stroke="#244536"')}
      <h3>Prochaines dates</h3>
      <div style="display:flex;flex-direction:column;gap:8px;margin:12px 0 18px;font-size:.86rem">
        ${upcoming.map((d) => `<div style="display:flex;gap:10px;align-items:baseline"><span class="chip" style="background:rgba(245,240,230,.12);color:#F5F0E6;border-color:rgba(245,240,230,.25)">${A.relTag(d).txt}</span><span style="color:rgba(245,240,230,.88)">${esc(d.t)}</span></div>`).join("")}
      </div>
      <div class="type-card__foot"><span>Calendrier complet des concours</span>${icon("arrow")}</div>
    </a>`;

  /* ---------- Sites officiels ---------- */
  const SITES = [
    { n: "Mon Master", u: "https://www.monmaster.gouv.fr/", d: "La plateforme nationale pour candidater en master à l'université et en IAE.", c: "var(--vert)", i: "graduation", key: true },
    { n: "Tage Mage", u: "https://www.tagemage.fr/", d: "Inscription aux sessions, centres d'examen et entraînement officiel au test de management.", c: "var(--terracotta)", i: "puzzle", key: true },
    { n: "TOEIC — ETS Global", u: "https://www.etsglobal.org/fr/fr", d: "Inscription au TOEIC Listening & Reading et liste des sessions près de chez vous.", c: "var(--ardoise-fonce)", i: "language", key: true },
    { n: "ECRICOME", u: "https://www.ecricome.org/", d: "Le concours Tremplin Bac+3 pour intégrer EM Strasbourg, KEDGE ou NEOMA.", c: "var(--vert)", i: "award" },
    { n: "Concours Passerelle", u: "https://grande-ecole.passerelle-esc.com/", d: "Les admissions parallèles en Programme Grande École, dont la voie M1 après un Bac+3.", c: "var(--cuir)", i: "route" },
    { n: "Score IAE Message", u: "https://www.iae-message.fr/", d: "Le test demandé par de nombreux IAE pour l'entrée en master de management.", c: "var(--ardoise-fonce)", i: "file" },
    { n: "IAE France", u: "https://www.iae-france.fr/", d: "Le catalogue des masters du réseau des écoles universitaires de management.", c: "var(--vert)", i: "columns" },
    { n: "France Compétences", u: "https://www.francecompetences.fr/", d: "Le répertoire national (RNCP) qui indique le niveau officiel d'un titre ou d'un mastère.", c: "var(--terracotta-fonce)", i: "award" },
    { n: "La bonne alternance", u: "https://labonnealternance.apprentissage.beta.gouv.fr/", d: "Le service public pour trouver une entreprise et des offres d'alternance.", c: "var(--cuir)", i: "briefcase" },
    { n: "ONISEP", u: "https://www.onisep.fr/", d: "L'information officielle sur les études, les diplômes et les métiers.", c: "var(--ardoise-fonce)", i: "book" },
  ];
  $("#stamps").innerHTML = SITES.map((s, i) => `<a class="stamp reveal ${s.key ? "stamp--new" : ""}" style="--c:${s.c};transition-delay:${(i % 4) * 60}ms" href="${s.u}" target="_blank" rel="noopener">
      <div class="stamp__in">
        <div class="stamp__top"><span class="stamp__ico">${icon(s.i)}</span><h3>${esc(s.n)}</h3></div>
        <p>${esc(s.d)}</p>
        <span class="stamp__url">${icon("external")}${esc(new URL(s.u).hostname.replace(/^www\./, ""))}</span>
      </div>
    </a>`).join("");


  /* ---------- Explorer par secteur ---------- */
  const sectorGrid = $("#sector-grid");
  if (sectorGrid) {
    const order = ["marketing", "commerce", "communication", "medias", "evenementiel", "international", "management", "finance", "banque", "assurance", "patrimoine", "immobilier", "data", "luxe", "supply", "rh"];
    sectorGrid.innerHTML = order.map((d) => {
      const n = D.formations.filter((f) => f.domaines.includes(d)).length;
      return `<a class="sector dom dom--${d}" href="formations.html?domaines=${d}">
        <span class="sector__ico">${icon(A.DOM_ICON[d])}</span>
        <strong>${esc(D.domaines[d].label)}</strong>
        <span class="sector__n">${plural(n, "formation", "formations")}</span>
      </a>`;
    }).join("");
  }

  /* ---------- Explorer par localisation ---------- */
  const locList = $("#loc-list");
  if (locList) {
    locList.innerHTML = A.ZONES.map((z) => {
      const ne = D.ecoles.filter((e) => A.inZone(e, z.id)).length;
      return `<a class="loc" href="etablissements.html?zone=${z.id}"><strong>${esc(z.label)}</strong><span>${plural(ne, "établissement", "établissements")}</span></a>`;
    }).join("");
  }

  A.reveal();
  A.refreshFavs();

  /* ---------- Popup des dates (première visite) ---------- */
  let auto = true;
  try { auto = !sessionStorage.getItem("atlas.dates.seen") && !localStorage.getItem("atlas.dates.hide"); } catch (_) { /* */ }
  const scheduleDates = () => setTimeout(() => A.openDates(), 1200);
  if (auto && !A.params.has("ville")) {
    if (A.consent.given()) scheduleDates();
    else document.addEventListener("atlas:consent", scheduleDates, { once: true });
  }
})();
