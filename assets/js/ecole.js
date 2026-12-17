/* ATLAS — fiche école */
(function () {
  "use strict";
  const A = window.ATLAS;
  const G = window.ATLAS_GEO;
  const { D, $, $$, esc, icon, plural, TYPE_META, params } = A;
  const main = $("#contenu");
  const e = A.ecoles.get(params.get("id"));

  if (!e) {
    main.innerHTML = `<section class="section"><div class="wrap empty-state">${A.compassRoseSVG(90)}<h2 style="font-size:2rem;margin:10px 0">Cette école est hors carte</h2><p>Le lien semble incomplet. Retrouvez toutes les écoles sur la carte ou dans le catalogue.</p><p><a class="btn" href="index.html#carte">Explorer la carte</a> <a class="btn btn--ghost" href="formations.html">Toutes les formations</a></p></div></section>`;
    return;
  }

  document.title = `${e.nom} — ATLAS`;
  A.schoolViewEvent(e);
  const m = TYPE_META[e.type];
  const fs = (A.formationsParEcole.get(e.id) || []).slice();
  const photo = e.photos[0];
  const paras = (e.resume || "").split(/\n\n/).filter(Boolean);
  const nAlt = fs.filter((f) => f.alternance.statut === "oui").length;
  const nParcours = fs.filter((f) => f.alternance.statut === "parcours").length;
  const altText = nAlt ? `${plural(nAlt, "formation", "formations")} en alternance${nParcours ? ` · ${nParcours} selon le parcours` : ""}` : nParcours ? `Selon le parcours (${plural(nParcours, "formation", "formations")})` : "Formations à temps plein";
  const adm = e.admission;
  const monMaster = fs.some((f) => f.monMaster);
  const scoreIae = fs.some((f) => f.scoreIae);

  // regroupement par domaine principal
  const groups = new Map();
  fs.forEach((f) => { const d = f.domaines[0]; if (!groups.has(d)) groups.set(d, []); groups.get(d).push(f); });
  const order = Object.keys(D.domaines);
  const groupList = [...groups.entries()].sort((a, b) => b[1].length - a[1].length || order.indexOf(a[0]) - order.indexOf(b[0]));

  // écoles proches (même type, domaines communs)
  const similar = D.ecoles.filter((x) => x.id !== e.id && x.type === e.type)
    .map((x) => ({ x, s: x.domaines.filter((d) => e.domaines.includes(d)).length + (x.villes.some((v) => e.villes.includes(v)) ? 1.5 : 0) + (x.logo ? 0.5 : 0) }))
    .sort((a, b) => b.s - a.s).slice(0, 4).map((o) => o.x);

  main.innerHTML = `
    <section class="school-hero">
      ${photo ? `<div class="school-hero__bg"><img src="${photo.src}" alt="" aria-hidden="true"></div>${photo.credit ? `<small class="photo-credit photo-credit--hero">Photo : ${esc(photo.credit)}</small>` : ""}` : ""}
      <div class="wrap">
        ${A.logoBox(e, "logo-box--lg")}
        <div>
          <nav class="breadcrumb" aria-label="Fil d'Ariane"><a href="index.html">Accueil</a><span><a href="formations.html?type=${e.type}">${m.pluriel}</a></span><span>${esc(e.court)}</span></nav>
          <h1>${esc(e.nom)}</h1>
          <div class="chips">
            ${A.typeChip(e.type)}
            ${e.rang ? `<span class="chip chip--terra">${icon("award")}Top 20 ATLAS · n°${e.rang}</span>` : ""}
            ${e.villes.map((v) => `<span class="chip" style="background:rgba(245,240,230,.12);color:#F5F0E6;border-color:rgba(245,240,230,.3)">${icon("pin")}${esc(D.villes[v].nom.replace(" & Île-de-France", ""))}</span>`).join("")}
          </div>
          <div class="actions">
            <button class="btn btn--terra" type="button" data-fav-big>${icon("star")}<span>Ajouter à mon carnet</span></button>
            ${e.site ? `<a class="btn btn--ghost-clair" href="${esc(e.site)}" target="_blank" rel="noopener">Site officiel ${icon("external")}</a>` : ""}
            <a class="btn btn--ghost-clair" href="#formations">${plural(fs.length, "formation", "formations")} ${icon("arrow")}</a>
          </div>
        </div>
      </div>
      <div class="hero__edge" aria-hidden="true"><svg viewBox="0 0 1440 60" preserveAspectRatio="none"><path d="M0 34c120-18 240 14 360 6s240-30 360-20 240 34 360 26 240-24 360-18v32H0z" fill="currentColor"/></svg></div>
    </section>

    <section class="section" style="padding-top:56px">
      <div class="wrap school-layout">
        <div>
          <p class="eyebrow">Présentation</p>
          <h2 style="font-size:clamp(1.8rem,3.4vw,2.6rem);margin-bottom:18px">L'école <span class="script">en quelques mots</span></h2>
          <div class="prose">${paras.map((p) => `<p>${esc(p)}</p>`).join("") || `<p>${esc(m.label)} référencé·e par ATLAS.</p>`}</div>

          ${e.photos.length ? `<h3 style="margin:34px 0 6px">Le${e.photos.length > 1 ? "s" : ""} campus</h3>
          <div class="gallery">${e.photos.map((p) => `<figure><img src="${p.thumb}" alt="Campus ${esc(e.court)}${p.ville ? " de " + esc(p.ville) : ""}" loading="lazy">${p.ville ? `<figcaption>${esc(p.ville)}</figcaption>` : ""}${p.credit ? `<small class="photo-credit">${esc(p.credit)}</small>` : ""}</figure>`).join("")}</div>` : ""}

          <div id="formations" style="scroll-margin-top:100px;margin-top:56px">
            <p class="eyebrow">Parcours & formations</p>
            <h2 style="font-size:clamp(1.8rem,3.4vw,2.6rem)">${plural(fs.length, "formation", "formations")} <span class="script">à explorer</span></h2>
            <p class="muted" style="margin-top:10px">Regroupées par domaine. Cliquez sur une formation pour la déplier : reconnaissance du diplôme, alternance, accès et candidature.</p>
            ${groupList.map(([d, list]) => `
              <div class="dom-group dom dom--${d}">
                <div class="dom-group__head"><span class="dom-group__ico">${icon(A.DOM_ICON[d])}</span><div><h3>${esc(D.domaines[d].label)}</h3><span>${plural(list.length, "formation", "formations")}</span></div></div>
                <div style="display:flex;flex-direction:column;gap:12px">${list.map((f) => A.formationCard(f, { showSchool: false })).join("")}</div>
              </div>`).join("")}
          </div>
        </div>

        <aside class="school-aside">
          <div class="panel">
            <h3 style="font-size:1.2rem;margin-bottom:14px">L'essentiel</h3>
            <div class="facts" style="grid-template-columns:1fr">
              <div class="fact"><small>Type</small><strong>${esc(m.label)}</strong></div>
              <div class="fact"><small>Diplômes proposés</small><strong>${esc(e.diplomes.map((d) => D.diplomes[d].label).join(", "))}</strong></div>
              <div class="fact"><small>Alternance</small><strong>${esc(altText)}</strong></div>
              ${adm ? `<div class="fact"><small>Admission après un Bac+3</small><strong>${esc(adm.voie)}</strong></div>` : ""}
              ${!adm && monMaster ? `<div class="fact"><small>Admission</small><strong>Candidature en M1 via Mon Master${scoreIae ? " ; Score IAE Message selon les parcours" : ""}.</strong></div>` : ""}
              ${adm && adm.tests.length ? `<div class="fact"><small>Tests à prévoir</small><strong>${adm.tests.map((t) => `<a href="tests.html#${t === "Tage Mage" ? "tage-mage" : "toeic"}">${esc(t === "Anglais" ? "Test d'anglais (TOEIC…)" : t)}</a>`).join(" · ")}</strong></div>` : ""}
            </div>
          </div>
          <div class="panel" style="padding:18px">
            <h3 style="font-size:1.05rem;margin-bottom:6px">Sur la carte</h3>
            <svg class="map" id="mini-map" viewBox="${G.viewBox.join(" ")}" style="width:100%;height:auto" role="img" aria-label="Campus de ${esc(e.court)}"></svg>
          </div>
          ${similar.length ? `<div class="panel" style="padding:18px">
            <h3 style="font-size:1.05rem;margin-bottom:12px">À explorer aussi</h3>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">${similar.map((x) => `<a class="school-tile" href="ecole.html?id=${x.id}">${A.logoBox(x)}<span>${esc(x.court)}</span></a>`).join("")}</div>
          </div>` : ""}
        </aside>
      </div>
    </section>`;

  /* Mini-carte des campus */
  const svg = $("#mini-map");
  const regionsD = G.regions.map((r) => r.d).join("");
  const insetsUsed = G.insets.filter((i) => e.villes.includes(i.id));
  svg.innerHTML = `<path d="${regionsD}" fill="#efe2c6" stroke="#8b7650" stroke-width="1.2"/>
    ${insetsUsed.map((i) => `<rect class="inset-frame" x="${i.x}" y="${i.y}" width="${i.w}" height="${i.h}" rx="4"/><path class="inset-land" d="${i.d}"/>`).join("")}
    ${e.villes.map((v, idx) => { const [x, y] = A.projectCity(v); return `<g transform="translate(${x} ${y})"><g class="pin-drop" style="animation-delay:${idx * 120}ms"><path d="M0 0C0 0-28-24-28-46a28 28 0 0 1 56 0C28-24 0 0 0 0z" fill="${m.color}" stroke="#F5F0E6" stroke-width="4"/><circle cy="-46" r="10" fill="#F5F0E6"/></g>${e.villes.length <= 4 ? `<text x="34" y="-26" class="pin__label" style="font-size:40px;stroke-width:10px">${esc(D.villes[v].nom.replace(" & Île-de-France", ""))}</text>` : ""}</g>`; }).join("")}`;
  svg.classList.add("map");

  /* Bouton favori principal */
  const big = $("[data-fav-big]");
  const sync = () => {
    const on = A.Carnet.has("ecole", e.id);
    big.classList.toggle("btn--clair", on);
    big.classList.toggle("btn--terra", !on);
    $("span", big).textContent = on ? "Dans mon carnet" : "Ajouter à mon carnet";
    big.querySelector("svg").style.fill = on ? "currentColor" : "none";
  };
  big.addEventListener("click", () => {
    const on = A.Carnet.toggle("ecole", e.id);
    A.toast(on ? `<b>${esc(e.court)}</b> ajouté à votre carnet` : `${esc(e.court)} retiré du carnet`, on);
  });
  A.Carnet.on(sync);
  sync();
  A.refreshFavs();

  const open = params.get("open");
  if (open) {
    const card = document.getElementById(`formation-${open}`);
    if (card) setTimeout(() => { card.scrollIntoView({ block: "center" }); A.toggleFold(card, true); }, 300);
  }
})();
