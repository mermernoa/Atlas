/* ATLAS — catalogue des formations */
(function () {
  "use strict";
  const A = window.ATLAS;
  const { D, $, $$, esc, icon, plural, fold, TYPE_META, params } = A;

  /* ---------- Présentation par type ---------- */
  const INTRO = {
    commerce: {
      eyebrow: "Formations · Écoles de commerce",
      title: 'Écoles de <span class="script">commerce</span>',
      lead: "Programmes Grande École, MSc et masters spécialisés : la voie la plus courante après un BUT TC pour viser un poste de manager, de chef·fe de produit ou de business developer.",
      facts: [
        ["#244536", "Grade de Master", "Le diplôme", "Le Programme Grande École délivre un diplôme visé par l'État, conférant le grade de Master. Les MSc sont des diplômes d'établissement, souvent enregistrés au RNCP niveau 7."],
        ["#D47745", "AST · Passerelle · Tremplin", "L'admission", "Entrée directe en 1re année de master (4e année) par admission parallèle : dossier, tests (Tage Mage, anglais) et entretien selon les concours."],
        ["#7197A5", "Alternance", "Le financement", "La plupart des écoles proposent le cycle master en alternance : l'entreprise prend alors en charge les frais de scolarité."],
      ],
    },
    communication: {
      eyebrow: "Formations · Écoles de communication",
      title: 'Écoles de <span class="script">communication</span>',
      lead: "Mastères, MBA et masters pour travailler en agence, chez l'annonceur ou dans les médias : stratégie de marque, publicité, influence, événementiel…",
      facts: [
        ["#D47745", "Titre RNCP niveau 7", "Le diplôme", "La plupart des écoles privées délivrent un mastère : un titre professionnel Bac+5 reconnu par l'État, sans grade de Master. Le CELSA délivre des masters nationaux."],
        ["#244536", "Dossier + entretien", "L'admission", "Candidature directe auprès de l'école : dossier, tests écrits ou épreuve créative selon l'école, puis entretien de motivation."],
        ["#7197A5", "Alternance", "Le rythme", "Très répandue : souvent 1 jour à l'école et 4 jours en entreprise, ou une semaine sur trois selon les écoles."],
      ],
    },
    iae: {
      eyebrow: "Formations · IAE",
      title: 'Les IAE, <span class="script">côté université</span>',
      lead: "Les écoles universitaires de management : des masters nationaux reconnus, des frais d'inscription universitaires et de nombreux parcours en alternance.",
      facts: [
        ["#244536", "Diplôme national", "Le diplôme", "Master universitaire de niveau Bac+5 conférant le grade de Master, inscrit de droit au RNCP niveau 7."],
        ["#7197A5", "Mon Master", "L'admission", "Candidature en M1 sur la plateforme nationale Mon Master ; certains IAE demandent aussi le Score IAE Message."],
        ["#D47745", "Frais universitaires", "Le coût", "Les frais sont ceux de l'université, bien inférieurs à ceux des écoles privées, et l'alternance est très développée."],
      ],
    },
    universite: {
      eyebrow: "Formations · Universités",
      title: 'Les <span class="script">universités</span>',
      lead: "Masters universitaires en information-communication, management et commerce, ainsi que les masters du Cnam accessibles en alternance partout en France.",
      facts: [
        ["#244536", "Diplôme national", "Le diplôme", "Master de niveau Bac+5 conférant le grade de Master, reconnu en France et en Europe."],
        ["#7197A5", "Mon Master", "L'admission", "Candidature en M1 sur la plateforme nationale Mon Master, sur dossier, parfois avec entretien."],
        ["#8A5A33", "Cnam", "La particularité", "Le Cnam propose des masters en alternance ou en cours du soir dans ses centres régionaux."],
      ],
    },
    specialisee: {
      eyebrow: "Formations · Écoles spécialisées",
      title: 'Écoles <span class="script">spécialisées</span>',
      lead: "Sport, luxe, tourisme, immobilier, culture, digital : des écoles centrées sur un secteur, avec des mastères et des MBA très professionnalisants.",
      facts: [
        ["#B08236", "Titre RNCP niveau 7", "Le diplôme", "La plupart délivrent un titre professionnel Bac+5 enregistré au RNCP : reconnu par l'État, sans grade de Master."],
        ["#244536", "Dossier + entretien", "L'admission", "Candidature directe auprès de l'école, souvent avec un entretien de motivation centré sur le secteur visé."],
        ["#7197A5", "Alternance", "Le rythme", "Beaucoup de cursus se suivent en alternance, ce qui finance la formation et ancre l'étudiant dans le secteur."],
      ],
    },
    autre: {
      eyebrow: "Formations · Autres établissements",
      title: 'Autres <span class="script">établissements</span>',
      lead: "Instituts et établissements qui ne sont ni des écoles de commerce ni des universités, comme Sciences Po ou certains CFA consulaires.",
      facts: [
        ["#5E6B63", "Selon l'établissement", "Le diplôme", "Diplôme d'établissement conférant le grade de Master ou master national délivré en partenariat : la fiche de chaque formation le précise."],
        ["#244536", "Sélection", "L'admission", "Admission sur dossier, parfois avec épreuves écrites ou entretien."],
        ["#D47745", "Sciences Po", "Exemple", "Les masters de Sciences Po sont ouverts aux titulaires d'un Bac+3, sur dossier."],
      ],
    },
  };

  // paramètres d'URL : on ne garde que des valeurs connues (pas de clés héritées comme "constructor")
  const own = (o, k) => k != null && Object.prototype.hasOwnProperty.call(o, k);
  const type = own(TYPE_META, params.get("type")) ? params.get("type") : null;
  const intro = own(INTRO, type) ? INTRO[type] : null;
  if (intro) {
    document.title = `${TYPE_META[type].pluriel} après le BUT TC — ATLAS`;
    $("#hero-eyebrow").textContent = intro.eyebrow;
    $("#hero-title").innerHTML = intro.title;
    $("#hero-lead").textContent = intro.lead;
    $("#crumb").textContent = TYPE_META[type].pluriel;
    $("#type-intro").hidden = false;
    $("#type-facts").innerHTML = intro.facts.map(([c, seal, h, p]) => `<div class="badge-card reveal"><div class="seal" style="--c:${c}"><span>${seal.split(" · ").map(esc).join("<br>")}</span></div><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join("");
    // le texte du tampon reste toujours à l'intérieur du cercle
    $$("#type-facts .seal > span").forEach((sp) => { let fs = 14; while (fs > 10 && (sp.scrollWidth > sp.clientWidth + 0.5 || sp.offsetHeight > 70)) { fs -= 0.5; sp.style.fontSize = fs + "px"; } });
    const schools = D.ecoles.filter((e) => e.type === type).sort((a, b) => (a.rang || 99) - (b.rang || 99) || a.nom.localeCompare(b.nom, "fr"));
    const lbl = { commerce: "écoles de commerce", communication: "écoles de communication", iae: "IAE", universite: "universités", specialisee: "écoles spécialisées", autre: "établissements" }[type];
    $("#schools-title").innerHTML = `${schools.length} ${lbl} <span class="script">sur la carte</span>`;
    $("#school-strip").innerHTML = schools.map((e) => `<a class="school-tile" href="ecole.html?id=${e.id}">${A.logoBox(e)}<span>${esc(e.court)}</span><small>${[A.villesLabel(e, 2), `${e.nbFormations} form.`].filter(Boolean).map(esc).join(" · ")}</small></a>`).join("");
  } else {
    $("#hero-lead").textContent = `${D.formations.length} formations accessibles après un BUT TC, avec leur domaine, leur reconnaissance, l'alternance et les modalités de candidature.`;
  }

  /* ---------- Filtres ---------- */
  const REGIONS = [...new Set(Object.values(D.villes).map((v) => v.region))].sort((a, b) => a.localeCompare(b, "fr"));
  const F = {
    q: params.get("q") || "",
    types: new Set(type && TYPE_META[type] ? [type] : (params.get("types") || "").split(",").filter(Boolean)),
    domaines: new Set((params.get("domaines") || "").split(",").filter(Boolean)),
    diplomes: new Set((params.get("diplomes") || "").split(",").filter(Boolean)),
    alt: params.get("alt") || "",
    bac3: params.get("bac3") === "1",
    region: params.get("region") || "",
    ville: params.get("ville") || "",
    ecole: params.get("ecole") || "",
    sort: params.get("sort") || "pertinence",
  };
  if (F.ecole && !A.ecoles.has(F.ecole)) F.ecole = "";
  [["types", TYPE_META], ["domaines", D.domaines], ["diplomes", D.diplomes]].forEach(([k, ref]) => { F[k] = new Set([...F[k]].filter((v) => own(ref, v))); });
  if (!["oui", "parcours"].includes(F.alt)) F.alt = "";
  if (!REGIONS.includes(F.region)) F.region = "";
  if (!own(D.villes, F.ville)) F.ville = "";
  if (F.q.length > 120) F.q = F.q.slice(0, 120);

  const count = (pred) => D.formations.filter(pred).length;
  const opt = (name, value, label, checked, n, extra = "") => `<label class="fopt"><input type="checkbox" name="${name}" value="${value}" ${checked ? "checked" : ""}>${extra}<span>${label}</span><span class="n">${n}</span></label>`;

  function renderFilters() {
    const sch = [...A.ecoles.values()].sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
    $("#filters-body").innerHTML = `
      <fieldset class="fgroup"><legend>Type d'établissement</legend>
        ${Object.entries(TYPE_META).map(([k, m]) => opt("types", k, m.pluriel, F.types.has(k), count((f) => A.ecoles.get(f.ecole).type === k), `<span class="sw" style="--c:${m.color}"></span>`)).join("")}
      </fieldset>
      <fieldset class="fgroup"><legend>Domaine</legend>
        ${Object.entries(D.domaines).map(([k, d]) => opt("domaines", k, d.label, F.domaines.has(k), count((f) => f.domaines.includes(k)), `<span class="dom dom--${k}" style="display:inline-grid;place-items:center;width:22px;height:22px;border-radius:6px;background:var(--bg);color:var(--c)">${icon(A.DOM_ICON[k]).replace("<svg ", '<svg width="13" height="13" ')}</span>`)).join("")}
      </fieldset>
      <fieldset class="fgroup"><legend>Diplôme</legend>
        ${Object.entries(D.diplomes).filter(([k]) => count((f) => f.diplome === k)).map(([k, d]) => opt("diplomes", k, d.label, F.diplomes.has(k), count((f) => f.diplome === k))).join("")}
        <a href="diplomes.html" style="font-size:.8rem;color:var(--terracotta-fonce)">Master, MSc, mastère : quelles différences ?</a>
      </fieldset>
      <fieldset class="fgroup"><legend>Alternance</legend>
        ${[["", "Peu importe"], ["oui", "Alternance possible"], ["parcours", "Possible ou selon le parcours"]].map(([v, l]) => `<label class="fopt"><input type="radio" name="alt" value="${v}" ${F.alt === v ? "checked" : ""}><span>${l}</span>${v ? `<span class="n">${count((f) => v === "oui" ? f.alternance.statut === "oui" : f.alternance.statut !== "non")}</span>` : ""}</label>`).join("")}
      </fieldset>
      <fieldset class="fgroup"><legend>Accès</legend>
        ${opt("bac3", "1", "Accessible directement après le BUT TC", F.bac3, count((f) => f.acces.code === "bac3"))}
      </fieldset>
      <div class="fgroup"><span>Région</span>
        <select class="select" id="f-region"><option value="">Toutes les régions</option>${REGIONS.map((r) => `<option ${F.region === r ? "selected" : ""}>${esc(r)}</option>`).join("")}</select>
      </div>
      <div class="fgroup"><span>Ville</span>
        <select class="select" id="f-ville"><option value="">Toutes les villes</option>${Object.entries(D.villes).sort((a, b) => a[1].nom.localeCompare(b[1].nom, "fr")).map(([id, v]) => `<option value="${id}" ${F.ville === id ? "selected" : ""}>${esc(v.nom)}</option>`).join("")}</select>
      </div>
      <div class="fgroup"><span>Établissement</span>
        <select class="select" id="f-ecole"><option value="">Tous les établissements</option>${sch.map((e) => `<option value="${e.id}" ${F.ecole === e.id ? "selected" : ""}>${esc(e.nom)}</option>`).join("")}</select>
      </div>`;
  }

  /* ---------- Recherche + filtrage ---------- */
  const textOf = new Map(D.formations.map((f) => {
    const e = A.ecoles.get(f.ecole);
    return [f.id, A.bilingual(fold(`${f.titre} ${e.nom} ${e.court} ${f.lieu} ${f.villes.map((v) => D.villes[v].nom).join(" ")} ${f.description} ${f.domaines.map((d) => D.domaines[d].label).join(" ")} ${f.diplomeLabel} ${TYPE_META[e.type].label} ${f.alternance.statut === "oui" ? "alternance" : ""}`))];
  }));
  function filtered() {
    const tokens = fold(F.q).split(/[\s,;'’]+/).filter((t) => t.length > 1);
    let list = D.formations.filter((f) => {
      const e = A.ecoles.get(f.ecole);
      if (F.types.size && !F.types.has(e.type)) return false;
      if (F.domaines.size && !f.domaines.some((d) => F.domaines.has(d))) return false;
      if (F.diplomes.size && !F.diplomes.has(f.diplome)) return false;
      if (F.alt === "oui" && f.alternance.statut !== "oui") return false;
      if (F.alt === "parcours" && !["oui", "parcours"].includes(f.alternance.statut)) return false;
      if (F.bac3 && f.acces.code !== "bac3") return false;
      if (F.region && !f.villes.some((v) => D.villes[v] && D.villes[v].region === F.region)) return false;
      if (F.ville && !f.villes.includes(F.ville)) return false;
      if (F.ecole && f.ecole !== F.ecole) return false;
      if (tokens.length) {
        const t = textOf.get(f.id);
        if (!tokens.every((k) => t.includes(k) || (k === "alternance" && ["oui", "parcours"].includes(f.alternance.statut)))) return false;
      }
      return true;
    });
    const score = (f) => {
      let s = 0;
      const title = fold(f.titre);
      tokens.forEach((k) => { if (title.includes(k)) s += 3; });
      const e = A.ecoles.get(f.ecole);
      if (e.rang) s += (21 - e.rang) / 20;
      if (f.alternance.statut === "oui") s += 0.3;
      return s;
    };
    const by = {
      pertinence: (a, b) => score(b) - score(a),
      ecole: (a, b) => A.ecoles.get(a.ecole).nom.localeCompare(A.ecoles.get(b.ecole).nom, "fr") || a.titre.localeCompare(b.titre, "fr"),
      titre: (a, b) => a.titre.localeCompare(b.titre, "fr"),
      ville: (a, b) => a.lieu.localeCompare(b.lieu, "fr"),
    }[F.sort] || (() => 0);
    return list.slice().sort(by);
  }

  let page = 1;
  const PER = 24;
  let searchTimer;
  function render({ keepPage = false } = {}) {
    if (!keepPage) page = 1;
    const list = filtered();
    $("#count").innerHTML = `<strong>${list.length}</strong> ${list.length > 1 ? "formations correspondent" : "formation correspond"} à votre recherche`;
    const shown = list.slice(0, page * PER);
    $("#results").innerHTML = shown.length
      ? shown.map((f) => A.formationCard(f)).join("")
      : `<div class="empty-state" style="grid-column:1/-1">${A.compassRoseSVG(80)}<h3>Aucune formation sur ce cap</h3><p>Essayez d'élargir les filtres ou un autre mot-clé.</p><button class="btn btn--small" type="button" id="reset2">Réinitialiser les filtres</button></div>`;
    $("#more").hidden = list.length <= shown.length;
    $("#more").textContent = `Afficher plus de formations (${list.length - shown.length} restantes)`;
    // Mesure d'audience : recherche par mot-clé, envoyée quand la saisie est terminée
    clearTimeout(searchTimer);
    if (F.q && !keepPage) {
      const term = F.q.toLowerCase(), n = list.length;
      searchTimer = setTimeout(() => A.track("view_search_results", { results_source: "recherche", search_term: term, results_count: n }, { once: true, key: "q-" + term, pageView: true }), 1500);
    }
    renderActive();
    syncURL();
    A.refreshFavs();
  }

  function renderActive() {
    const chips = [];
    const x = icon("close");
    if (F.q) chips.push(["q", "", `« ${F.q} »`]);
    F.types.forEach((t) => chips.push(["types", t, TYPE_META[t].pluriel]));
    F.domaines.forEach((d) => chips.push(["domaines", d, D.domaines[d].label]));
    F.diplomes.forEach((d) => chips.push(["diplomes", d, D.diplomes[d].label]));
    if (F.alt) chips.push(["alt", "", F.alt === "oui" ? "Alternance possible" : "Alternance (tous parcours)"]);
    if (F.bac3) chips.push(["bac3", "", "Accessible après le BUT TC"]);
    if (F.region) chips.push(["region", "", F.region]);
    if (F.ville) chips.push(["ville", "", D.villes[F.ville].nom]);
    if (F.ecole) chips.push(["ecole", "", A.ecoles.get(F.ecole).court]);
    $("#active").innerHTML = chips.map(([k, v, l]) => `<button type="button" data-rm="${k}" data-v="${v}" aria-label="Retirer le filtre ${esc(l)}">${esc(l)}${x}</button>`).join("");
  }

  function syncURL() {
    const p = new URLSearchParams();
    if (type && TYPE_META[type] && F.types.size === 1 && F.types.has(type)) p.set("type", type);
    else if (F.types.size) p.set("types", [...F.types].join(","));
    if (F.q) p.set("q", F.q);
    if (F.domaines.size) p.set("domaines", [...F.domaines].join(","));
    if (F.diplomes.size) p.set("diplomes", [...F.diplomes].join(","));
    if (F.alt) p.set("alt", F.alt);
    if (F.bac3) p.set("bac3", "1");
    if (F.region) p.set("region", F.region);
    if (F.ville) p.set("ville", F.ville);
    if (F.ecole) p.set("ecole", F.ecole);
    if (F.sort !== "pertinence") p.set("sort", F.sort);
    A.keepCampaignParams(p); // les paramètres utm_* restent dans l'adresse pour la mesure d'audience
    const qs = p.toString();
    history.replaceState(null, "", qs ? `?${qs}` : location.pathname);
  }

  /* ---------- Événements ---------- */
  renderFilters();
  $("#cat-q").value = F.q;
  if (![...$("#sort").options].some((o) => o.value === F.sort)) F.sort = "pertinence";
  $("#sort").value = F.sort;

  $("#filters").addEventListener("change", (e) => {
    const t = e.target;
    if (t.name === "types" || t.name === "domaines" || t.name === "diplomes") {
      F[t.name][t.checked ? "add" : "delete"](t.value);
    } else if (t.name === "alt") F.alt = t.value;
    else if (t.name === "bac3") F.bac3 = t.checked;
    else if (t.id === "f-region") F.region = t.value;
    else if (t.id === "f-ville") F.ville = t.value;
    else if (t.id === "f-ecole") F.ecole = t.value;
    render();
  });
  let debounce;
  $("#cat-q").addEventListener("input", (e) => { clearTimeout(debounce); debounce = setTimeout(() => { F.q = e.target.value.trim(); render(); }, 180); });
  $("#cat-search").addEventListener("submit", (e) => { e.preventDefault(); F.q = $("#cat-q").value.trim(); render(); });
  $("#sort").addEventListener("change", (e) => { F.sort = e.target.value; render(); });
  $("#more").addEventListener("click", () => { page++; render({ keepPage: true }); });
  const resetAll = () => {
    F.q = ""; F.types.clear(); F.domaines.clear(); F.diplomes.clear(); F.alt = ""; F.bac3 = false; F.region = ""; F.ville = ""; F.ecole = "";
    $("#cat-q").value = "";
    renderFilters();
    render();
  };
  $("#reset").addEventListener("click", resetAll);
  document.addEventListener("click", (e) => {
    if (e.target.closest("#reset2")) return resetAll();
    const rm = e.target.closest("[data-rm]");
    if (rm) {
      const k = rm.dataset.rm, v = rm.dataset.v;
      if (F[k] instanceof Set) F[k].delete(v);
      else if (k === "bac3") F.bac3 = false;
      else F[k] = "";
      if (k === "q") $("#cat-q").value = "";
      renderFilters();
      render();
    }
    if (e.target.closest("[data-open-filters]")) document.body.classList.add("filters-open");
    if (e.target.closest("[data-close-filters]")) document.body.classList.remove("filters-open");
  });

  render();
  A.reveal();

  /* Ouverture d'une formation précise (?open=f12) */
  const openId = params.get("open");
  if (openId && A.formations.has(openId)) {
    let list = filtered();
    if (!list.find((f) => f.id === openId)) { resetAll(); list = filtered(); }
    const idx = list.findIndex((f) => f.id === openId);
    if (idx >= PER) { page = Math.ceil((idx + 1) / PER); render({ keepPage: true }); }
    const card = document.getElementById(`formation-${openId}`);
    if (card) setTimeout(() => { card.scrollIntoView({ block: "center" }); A.toggleFold(card, true); }, 250);
  }
})();
