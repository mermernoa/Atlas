/* ATLAS — questionnaire d'orientation adaptatif (10 étapes maximum)
   Les questions suivantes dépendent des réponses précédentes ; à la fin, chaque
   formation du catalogue reçoit un score de compatibilité et passe les filtres. */
(function () {
  "use strict";
  const A = window.ATLAS;
  const { D, $, $$, esc, icon, plural, fold, TYPE_META } = A;
  const root = $("#quiz");
  const KEY = "atlas.quiz.v1";

  /* ------------------------------------------------------------------
     Référentiels
     ------------------------------------------------------------------ */
  const SECTEURS = [
    ["immobilier", "Immobilier et construction", /immobili|foncier|construction|bâtiment|btp/],
    ["tourisme", "Tourisme, voyage et hôtellerie", /touris|voyage|hôtel|hospitality|hôtellerie/],
    ["luxe", "Luxe, mode, joaillerie et beauté", /luxe|luxury|\bmode\b|fashion|joaill|beauté|cosmét/],
    ["sport", "Sport", /sport/],
    ["auto", "Automobile et mobilité", /automobile|mobilité|\bauto\b/],
    ["medias", "Médias, influence et cinéma", /médias?\b|media|influence|cinéma|audiovisuel|journalis/],
    ["culture", "Culture, musique et événementiel", /culture|musique|événement|evenement|\bevent|\barts?\b/],
    ["gaming", "Gaming et e-sport", /gaming|e-?sport|jeux? vidéo|video game/],
    ["industrie", "Industrie et énergie", /industri|énergie|energy/],
    ["banque", "Banque, finance et assurance", /banque|bank|financ|assurance|patrimoine/],
    ["distribution", "Commerce et distribution", /distribution|retail|point de vente|magasin|vente|commercial/],
    ["numerique", "Numérique et nouvelles technologies", /digital|numérique|\bdata\b|tech|e-?commerce|e-?business|\bweb\b|intelligence artificielle/],
    ["environnement", "Environnement et développement durable", /durable|environnement|\brse\b|transition|climat|sustainab/],
    ["agro", "Agroalimentaire et gastronomie", /agro|alimentaire|\bfood|gastronom/],
    ["vins", "Vins et spiritueux", /\bvins?\b|wine|spiritueux/],
    ["transport", "Transport et logistique", /transport|logisti|supply/],
    ["sante", "Santé et pharmaceutique", /santé|pharma|health|médic/],
    ["public", "Secteur public et associations", /secteur public|association|économie sociale|territori|institution/],
    ["aucun", "Aucun secteur en particulier", null],
    ["autre", "Autre secteur", null],
  ];
  const SECT = Object.fromEntries(SECTEURS.map(([k, l, rx]) => [k, { label: l, rx }]));

  // Q2 domaine -> domaines ATLAS
  const DOMAINES = [
    ["commerce", "Commerce et négociation", ["commerce"]],
    ["marketing", "Marketing et digital", ["marketing", "data"]],
    ["communication", "Communication et médias", ["communication"]],
    ["management", "Management et entrepreneuriat", ["management"]],
    ["international", "Commerce international", ["international", "supply"]],
    ["finance", "Économie, finance et gestion", ["finance"]],
    ["rh", "Ressources humaines", ["rh"]],
    ["specialises", "Secteurs spécialisés", ["luxe"]],
    ["nsp", "Je ne sais pas encore", []],
  ];
  const DOM = Object.fromEntries(DOMAINES.map(([k, l, d]) => [k, { label: l, atlas: d }]));

  // Q3 spécialisations : [id, libellé, regex, secteurs prioritaires]
  const SPECS = {
    commerce: [
      ["bizdev", "Business development", /business development|développement commercial|business developer/, ["distribution", "numerique"]],
      ["nego", "Négociation commerciale", /négociation|negotiat/, ["distribution", "immobilier"]],
      ["mgtco", "Management commercial", /management commercial|direction commerciale|management des ventes|sales management/, ["distribution"]],
      ["relation", "Relation client", /relation client|expérience client|customer|\bcrm\b/, ["distribution", "banque"]],
      ["ingaff", "Ingénierie d'affaires", /ingénierie d.affaires|ingénierie commerciale|business engineering|grands comptes|key account/, ["industrie"]],
      ["distrib", "Management de la distribution", /distribution|retail|point de vente|magasin/, ["distribution", "agro"]],
    ],
    marketing: [
      ["mkstrat", "Marketing stratégique", /marketing stratégique|stratégie marketing|strategic marketing/, ["luxe", "distribution"]],
      ["mkop", "Marketing opérationnel", /marketing opérationnel|operational marketing/, ["distribution"]],
      ["mkdig", "Marketing digital", /digital|numérique|\bweb|e-?marketing/, ["numerique"]],
      ["ecom", "E-commerce", /e-?commerce|e-?business/, ["distribution", "numerique", "luxe"]],
      ["produit", "Marketing produit", /produit|product/, ["luxe", "agro"]],
      ["datamk", "Data marketing", /\bdata\b|analytics/, ["numerique"]],
      ["xp", "Expérience client", /expérience client|customer experience|relation client/, ["distribution", "tourisme"]],
      ["marque", "Stratégie de marque", /\bmarques?\b|\bbrand/, ["luxe", "medias"]],
    ],
    communication: [
      ["influence", "Marketing d'influence", /influence/, ["medias", "luxe"]],
      ["rs", "Réseaux sociaux", /réseaux sociaux|social media|community/, ["medias", "numerique"]],
      ["event", "Événementiel", /événement|evenement|\bevent/, ["culture", "sport", "tourisme", "luxe"]],
      ["pub", "Publicité", /publicit|advertising/, ["medias"]],
      ["contenu", "Médias et création de contenu", /médias?\b|media|contenu|content|éditorial/, ["medias", "culture"]],
      ["rp", "Relations publiques et relations presse", /relations publiques|relations presse/, ["medias", "public"]],
      ["comdig", "Communication digitale", /communication digitale|communication numérique|digital/, ["numerique", "medias"]],
      ["cominst", "Communication institutionnelle", /institutionnel|corporate|des organisations/, ["public", "industrie"]],
      ["av", "Audiovisuel", /audiovisuel|vidéo|cinéma/, ["medias", "culture"]],
    ],
    management: [
      ["equipe", "Management d'équipe", /management|manager/, []],
      ["projet", "Gestion de projet", /projets?\b|project/, ["immobilier", "industrie", "culture"]],
      ["entrep", "Entrepreneuriat", /entrepreneur|création d.entreprise|startup/, ["numerique"]],
      ["conseil", "Conseil et stratégie", /conseil|consulting|stratégi|strategy/, ["banque", "numerique"]],
      ["innov", "Management de l'innovation", /innovation/, ["numerique", "industrie"]],
      ["orga", "Management des organisations", /organisation/, ["public"]],
      ["mgtint", "Management international", /management international|international management/, ["industrie", "transport"]],
      ["rse", "RSE et développement durable", /\brse\b|durable|responsab|sustainab/, ["environnement"]],
    ],
    international: [
      ["impexp", "Import-export", /import|export/, ["transport", "industrie"]],
      ["achats", "Achats internationaux", /achats?\b|purchasing|procurement/, ["industrie", "transport"]],
      ["supply", "Supply chain et logistique", /supply|logisti/, ["transport", "industrie"]],
      ["intbiz", "International business", /international business|commerce international|international trade/, ["industrie", "distribution", "tourisme"]],
      ["devint", "Développement commercial international", /développement commercial international|international business development/, ["industrie", "distribution"]],
      ["intercult", "Management interculturel", /interculturel|intercultural/, ["tourisme"]],
    ],
    finance: [
      ["eco", "Économie", /économi/, ["public", "banque"]],
      ["fin", "Finance d'entreprise", /finance d.entreprise|corporate finance|financ/, ["banque"]],
      ["banque", "Banque et assurance", /banque|assurance|bank/, ["banque"]],
      ["patrim", "Gestion de patrimoine", /patrimoine|wealth/, ["banque", "immobilier"]],
      ["cdg", "Contrôle de gestion", /contrôle de gestion|controlling/, ["industrie"]],
      ["audit", "Audit", /audit/, ["banque"]],
      ["anafi", "Analyse financière", /analyse financière|financial analysis/, ["banque"]],
    ],
    rh: [
      ["recrut", "Recrutement", /recrutement|talent/, []],
      ["mgtrh", "Management RH", /ressources humaines|\brh\b|human resources/, []],
      ["talents", "Gestion des talents", /talent/, []],
      ["formpro", "Formation professionnelle", /formation professionnelle/, ["public"]],
      ["comint", "Communication interne", /communication interne/, []],
      ["competences", "Développement des compétences", /compétences|skills/, []],
    ],
    specialises: ["immobilier", "tourisme", "sport", "luxe", "auto", "culture", "gaming", "industrie", "environnement", "agro", "vins", "sante", "transport"]
      .map((k) => ["sp_" + k, SECT[k].label, SECT[k].rx, [k]]),
  };
  // Q3 si « Je ne sais pas encore » : activités -> domaines ATLAS
  const ACTIVITES = [
    ["act_echanger", "Échanger et rencontrer de nouvelles personnes", ["commerce", "communication"]],
    ["act_convaincre", "Convaincre et négocier", ["commerce"]],
    ["act_creer", "Créer et communiquer", ["communication", "marketing"]],
    ["act_organiser", "Organiser des projets", ["management"]],
    ["act_voyager", "Voyager et découvrir de nouvelles cultures", ["international"]],
    ["act_analyser", "Analyser des chiffres et des tendances", ["finance", "data", "marketing"]],
    ["act_manager", "Manager une équipe", ["management", "rh"]],
    ["act_imaginer", "Imaginer de nouveaux produits", ["marketing"]],
    ["act_entreprise", "Créer une entreprise", ["management"]],
    ["act_accompagner", "Accompagner et conseiller des personnes", ["rh", "commerce"]],
  ];
  // Q5 missions par domaine : [id, libellé, domaines ATLAS]
  const MISSIONS = {
    commerce: [["m_clients", "Rencontrer et conseiller des clients", ["commerce"]], ["m_nego", "Négocier des contrats", ["commerce"]], ["m_portef", "Développer un portefeuille clients", ["commerce"]]],
    marketing: [["m_produits", "Développer de nouveaux produits", ["marketing"]], ["m_tendances", "Analyser les tendances", ["marketing", "data"]], ["m_stratdig", "Créer une stratégie digitale", ["marketing", "data"]]],
    communication: [["m_contenu", "Créer du contenu", ["communication"]], ["m_events", "Organiser des événements", ["communication"]], ["m_notoriete", "Développer la notoriété d'une marque", ["communication", "marketing"]]],
    management: [["m_projets", "Piloter des projets", ["management"]], ["m_equipe", "Manager une équipe", ["management", "rh"]], ["m_creer", "Créer une entreprise", ["management"]], ["m_dev", "Accompagner le développement d'une entreprise", ["management", "commerce"]]],
    international: [["m_voyager", "Voyager pour le travail", ["international"]], ["m_fourn", "Négocier avec des fournisseurs", ["international", "supply"]], ["m_marches", "Développer de nouveaux marchés", ["international", "commerce"]], ["m_flux", "Organiser des flux de marchandises", ["supply"]]],
    finance: [["m_chiffres", "Analyser des chiffres", ["finance", "data"]], ["m_invest", "Conseiller des investisseurs", ["finance"]], ["m_etudes", "Étudier les marchés", ["finance", "marketing"]], ["m_budgets", "Gérer des budgets", ["finance"]]],
    rh: [["m_recruter", "Recruter des salariés", ["rh"]], ["m_accomp", "Accompagner les équipes", ["rh", "management"]], ["m_comp", "Développer les compétences", ["rh"]]],
  };
  const MISSIONS_COMMUNES = [["c_bouger", "Me déplacer et découvrir de nouveaux environnements"], ["c_equipe", "Travailler en équipe"], ["c_resp", "Prendre des responsabilités"], ["c_variees", "Avoir des missions variées"], ["c_autonome", "Être autonome"]];
  const PARCOURS = [
    ["mdee", "Marketing digital, e-business et entrepreneuriat (MDEE)", ["marketing", "data", "management"]],
    ["bdmrc", "Business développement et management de la relation client (BDMRC)", ["commerce"]],
    ["bi", "Business international : achat et vente (BI)", ["international", "supply"]],
    ["mmpv", "Marketing et management du point de vente (MMPV)", ["commerce", "marketing"]],
    ["sme", "Stratégie de marque et événementiel (SME)", ["communication", "marketing"]],
    ["aucun", "Je n'ai pas encore choisi mon parcours", []],
  ];
  const TYPES_ETAB = [
    ["commerce", "École de commerce et de management"],
    ["communication", "École de communication et de médias"],
    ["iae", "IAE"],
    ["universite", "Université"],
    ["specialisee", "École spécialisée"],
    ["autre", "Autre établissement ou institut"],
    ["tous", "Je suis ouvert(e) à toutes les possibilités"],
  ];
  const RECO = [
    ["grade", "Uniquement un diplôme national de master ou un diplôme conférant le grade de master"],
    ["officielle", "Toute formation possédant une reconnaissance officielle, y compris les certifications RNCP"],
    ["peu", "Peu importe la reconnaissance du diplôme"],
    ["nsp", "Je ne connais pas les différences"],
  ];
  const ALT = [
    ["uniquement", "Uniquement en alternance"],
    ["preference", "De préférence en alternance"],
    ["initiale", "Formation initiale avec stages"],
    ["distance", "Formation à distance"],
    ["peuimporte", "Peu importe"],
  ];
  const METRO = ["Hauts-de-France", "Normandie", "Île-de-France", "Bretagne", "Pays de la Loire", "Centre-Val de Loire", "Grand Est", "Bourgogne-Franche-Comté", "Nouvelle-Aquitaine", "Occitanie", "Auvergne-Rhône-Alpes", "Provence-Alpes-Côte d'Azur", "Corse"];
  const OUTREMER = ["La Réunion", "Martinique", "Guadeloupe", "Guyane", "Mayotte", "Nouvelle-Calédonie", "Polynésie française", "Saint-Martin", "Saint-Barthélemy", "Saint-Pierre-et-Miquelon", "Wallis-et-Futuna"];
  const BUDGET = [
    ["b500", "Moins de 500 €", 500],
    ["b3000", "Entre 500 € et 3 000 €", 3000],
    ["b6000", "Entre 3 000 € et 6 000 €", 6000],
    ["b10000", "Entre 6 000 € et 10 000 €", 10000],
    ["bplus", "Plus de 10 000 €", Infinity],
    ["blibre", "Aucune limite définie", Infinity],
  ];
  const MODALITES = {
    dossier: "Dossier de candidature", entretien: "Entretien", concours: "Concours", tagemage: "TAGE MAGE", anglais: "Tests d'anglais",
    scoreiae: "Score IAE-Message", prerequis: "Prérequis universitaires", portfolio: "Portfolio ou exercice créatif", epreuves: "Épreuves spécifiques",
  };
  const MOD_BY_TYPE = {
    commerce: ["dossier", "entretien", "concours", "tagemage", "anglais"],
    communication: ["dossier", "entretien", "concours", "portfolio"],
    iae: ["dossier", "entretien", "scoreiae"],
    universite: ["dossier", "entretien", "prerequis"],
    specialisee: ["dossier", "entretien", "concours", "epreuves"],
    autre: ["dossier", "entretien", "epreuves"],
  };

  /* ------------------------------------------------------------------
     État
     ------------------------------------------------------------------ */
  let ans = { q1: null, q2: [], q3: [], q4: [], q5: [], q6a: [], q6b: null, q7: null, q8: [], q9: null, q10: [] };
  let step = 0;
  let showResults = false;
  let interacted = false;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "null");
    if (saved && saved.ans) { ans = Object.assign(ans, saved.ans); step = saved.step || 0; showResults = !!saved.done; }
  } catch (_) { /* rien */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ ans, step, done: showResults })); } catch (_) { /* rien */ } };

  /* Options dynamiques */
  function q3Options() {
    if (ans.q2.includes("nsp")) return { title: "Quelles activités te plaisent naturellement ?", opts: ACTIVITES.map(([k, l]) => [k, l]) };
    const seen = new Set();
    const opts = [];
    ans.q2.forEach((d) => (SPECS[d] || []).forEach(([k, l]) => { if (!seen.has(l)) { seen.add(l); opts.push([k, l, DOM[d].label]); } }));
    return { title: "Parmi ces spécialisations, lesquelles t'intéressent ?", opts };
  }
  function specById(id) {
    for (const d of Object.keys(SPECS)) { const s = SPECS[d].find((x) => x[0] === id); if (s) return s; }
    return null;
  }
  function prioritySectors() {
    const pri = new Set();
    ans.q3.forEach((id) => { const s = specById(id); if (s) s[3].forEach((x) => pri.add(x)); });
    const byDom = { commerce: ["distribution"], marketing: ["numerique", "distribution"], communication: ["medias", "culture"], international: ["transport", "industrie"], finance: ["banque"], rh: ["public"], specialises: [] };
    ans.q2.forEach((d) => (byDom[d] || []).forEach((x) => pri.add(x)));
    return pri;
  }
  function q4Options() {
    const pri = prioritySectors();
    const base = SECTEURS.filter(([k]) => k !== "aucun" && k !== "autre");
    const first = base.filter(([k]) => pri.has(k)), rest = base.filter(([k]) => !pri.has(k));
    return [...first.map(([k, l]) => [k, l, "Suggéré"]), ...rest.map(([k, l]) => [k, l]), ["aucun", SECT.aucun.label], ["autre", SECT.autre.label]];
  }
  function q5Options() {
    let doms = ans.q2.filter((d) => MISSIONS[d]);
    if (ans.q2.includes("nsp") || !ans.q2.length) doms = Object.keys(MISSIONS);
    const opts = [];
    doms.forEach((d) => MISSIONS[d].forEach(([k, l]) => opts.push([k, l])));
    if (ans.q2.includes("specialises")) ans.q4.filter((s) => SECT[s] && SECT[s].rx).forEach((s) => opts.push(["ms_" + s, `Travailler dans le secteur : ${SECT[s].label.toLowerCase()}`]));
    MISSIONS_COMMUNES.forEach(([k, l]) => opts.push([k, l]));
    opts.push(["nsp", "Je ne sais pas encore"]);
    return opts;
  }
  function q10Options() {
    const types = ans.q6a.includes("tous") || !ans.q6a.length ? Object.keys(MOD_BY_TYPE) : ans.q6a;
    const set = [];
    types.forEach((t) => (MOD_BY_TYPE[t] || []).forEach((m) => { if (!set.includes(m)) set.push(m); }));
    const opts = set.map((m) => [m, MODALITES[m]]);
    opts.push(["anglais_partiel", "Formation partiellement en anglais"], ["anglais_total", "Formation entièrement en anglais"], ["toutes", "Toutes les modalités"]);
    return opts;
  }
  const EXCLUSIVE = { q2: ["nsp"], q3: ["indecis"], q4: ["aucun"], q5: ["nsp"], q6a: ["tous"], q8: ["partout"], q10: ["toutes"] };

  // Recalcul : on retire les réponses devenues incompatibles
  function prune() {
    const ok3 = new Set(q3Options().opts.map((o) => o[0]).concat(["indecis"]));
    ans.q3 = ans.q3.filter((x) => ok3.has(x));
    const ok4 = new Set(q4Options().map((o) => o[0]));
    ans.q4 = ans.q4.filter((x) => ok4.has(x));
    const ok5 = new Set(q5Options().map((o) => o[0]));
    ans.q5 = ans.q5.filter((x) => ok5.has(x));
    const ok10 = new Set(q10Options().map((o) => o[0]));
    ans.q10 = ans.q10.filter((x) => ok10.has(x));
    if (ans.q7 === "uniquement") ans.q9 = null;
  }

  /* ------------------------------------------------------------------
     Étapes
     ------------------------------------------------------------------ */
  function steps() {
    const q3 = q3Options();
    const list = [
      { id: "q1", type: "single", title: "Quel est ton parcours en BUT TC ?", hint: "Il nous aide à mieux te connaître, sans jamais limiter les domaines proposés.", opts: PARCOURS.map(([k, l]) => [k, l]) },
      { id: "q2", type: "multi", title: "Quels domaines t'attirent le plus ?", hint: "Plusieurs réponses possibles.", opts: DOMAINES.map(([k, l]) => [k, l]) },
      { id: "q3", type: "multi", title: q3.title, hint: "Plusieurs réponses possibles.", opts: [...q3.opts, ["indecis", "Je suis encore indécis(e)"]] },
      { id: "q4", type: "multi", title: "Dans quels secteurs aimerais-tu travailler ?", hint: "Les secteurs liés à tes réponses apparaissent en premier ; tous restent disponibles.", opts: q4Options() },
      { id: "q5", type: "multi", title: "Quelles missions aimerais-tu réaliser dans ton futur métier ?", hint: "Plusieurs réponses possibles.", opts: q5Options() },
      { id: "q6", type: "double", title: "Quel type de formation souhaiterais-tu intégrer ?" },
      { id: "q7", type: "single", title: "Souhaites-tu poursuivre tes études en alternance ?", opts: ALT },
      { id: "q8", type: "multi", title: "Où souhaites-tu poursuivre tes études ?", hint: "Plusieurs réponses possibles. Les résultats tiennent compte du campus de chaque formation.", opts: [["metro", "France métropolitaine"], ...METRO.map((r) => [r, r]), ["outremer", "Outre-mer"], ...OUTREMER.map((r) => [r, r]), ["partout", "Sans restriction : partout en France"]] },
      { id: "q9", type: "single", title: "Quel est ton budget annuel pour les frais de scolarité ?", hint: "Les établissements publics appliquent les frais d'inscription universitaires.", opts: BUDGET.map(([k, l]) => [k, l]) },
      { id: "q10", type: "multi", title: "Quelles modalités d'admission es-tu prêt(e) à accepter ?", hint: "Chaque formation est ensuite filtrée selon ses véritables conditions d'admission.", opts: q10Options() },
    ];
    return list.filter((s) => !(s.id === "q9" && ans.q7 === "uniquement"));
  }
  function answered(s) {
    if (s.type === "double") return ans.q6a.length > 0 && !!ans.q6b;
    const v = ans[s.id];
    return Array.isArray(v) ? v.length > 0 : !!v;
  }

  /* ------------------------------------------------------------------
     Rendu d'une question
     ------------------------------------------------------------------ */
  function optButton(qid, multi, [k, l, tag], selected) {
    return `<button type="button" class="q-opt ${selected ? "is-on" : ""}" role="${multi ? "checkbox" : "radio"}" aria-checked="${selected}" data-q="${qid}" data-v="${esc(k)}">
      <span class="q-opt__mark" aria-hidden="true">${multi ? icon("check") : ""}</span>
      <span class="q-opt__label">${esc(l)}${tag ? `<small>${esc(tag)}</small>` : ""}</span>
    </button>`;
  }
  function renderStep() {
    const all = steps();
    if (step >= all.length) step = all.length - 1;
    const s = all[step];
    const pct = Math.round((step / all.length) * 100);
    let body;
    if (s.type === "double") {
      body = `<fieldset class="q-group"><legend>Type d'établissement <span>plusieurs réponses possibles</span></legend>
          <div class="q-opts">${TYPES_ETAB.map((o) => optButton("q6a", true, o, ans.q6a.includes(o[0]))).join("")}</div></fieldset>
        <fieldset class="q-group"><legend>Reconnaissance du diplôme <span>une seule réponse</span></legend>
          <details class="q-info"><summary>${icon("info")}Master, grade de master, MSc, mastère, titre RNCP : quelle différence ?</summary>
            <p>Le <strong>master</strong> est un diplôme national (université, IAE). Le <strong>grade de master</strong> est aussi conféré à certains diplômes d'école visés, comme les Programmes Grande École. Le <strong>MSc</strong> est un diplôme d'établissement dont la reconnaissance varie. Le <strong>mastère</strong> prépare un <strong>titre RNCP de niveau 7</strong> : une certification professionnelle Bac+5 reconnue par l'État, sans grade de master. <a href="diplomes.html" target="_blank">En savoir plus</a></p>
          </details>
          <div class="q-opts q-opts--col">${RECO.map((o) => optButton("q6b", false, o, ans.q6b === o[0])).join("")}</div></fieldset>`;
    } else {
      const multi = s.type === "multi";
      const cur = ans[s.id];
      body = `<div class="q-opts ${s.opts.length > 12 ? "q-opts--dense" : ""}" role="${multi ? "group" : "radiogroup"}" aria-label="${esc(s.title)}">
        ${s.opts.map((o) => optButton(s.id, multi, o, multi ? cur.includes(o[0]) : cur === o[0])).join("")}</div>`;
    }
    root.innerHTML = `
      <div class="q-head">
        <a class="q-brand" href="index.html">${A.logoMark({ a: "#244536" })}<span>Trouver ma voie</span></a>
        <div class="q-progress" role="progressbar" aria-valuemin="0" aria-valuemax="${all.length}" aria-valuenow="${step + 1}" aria-label="Progression du questionnaire">
          <span style="width:${Math.max(pct, 4)}%"></span>
        </div>
        <span class="q-count">Question ${step + 1} sur ${all.length}</span>
      </div>
      <div class="q-card" key="${s.id}">
        <h1 class="q-title" tabindex="-1">${esc(s.title)}</h1>
        ${s.hint ? `<p class="q-hint">${esc(s.hint)}</p>` : ""}
        ${body}
      </div>
      <div class="q-nav">
        <button type="button" class="btn btn--ghost" data-nav="prev" ${step === 0 ? "disabled" : ""}>${icon("back")}Retour</button>
        <button type="button" class="btn ${step === all.length - 1 ? "btn--terra" : ""}" data-nav="next" ${answered(s) ? "" : "disabled"}>${step === all.length - 1 ? "Voir mes résultats" : "Continuer"}</button>
      </div>
      <p class="q-foot">Le questionnaire est une aide à l'orientation, pas une décision automatique. Tu peux explorer <a href="formations.html">toutes les formations</a> à tout moment.</p>`;
    const h = $(".q-title", root);
    if (h && interacted) h.focus({ preventScroll: true });
  }

  /* ------------------------------------------------------------------
     Calcul des résultats
     ------------------------------------------------------------------ */
  const textCache = new Map();
  function textOf(f) {
    if (!textCache.has(f.id)) textCache.set(f.id, fold(`${f.titre} ${f.description}`));
    return textCache.get(f.id);
  }
  const rxTest = (rx, f) => rx.test(textOf(f)) || rx.test(f.titre.toLowerCase());
  const domMatch = (f, doms) => (doms.includes(f.domaines[0]) ? 1 : f.domaines.some((d) => doms.includes(d)) ? 0.7 : 0);

  function regionsWanted() {
    if (!ans.q8.length || ans.q8.includes("partout")) return null;
    const set = new Set();
    ans.q8.forEach((r) => {
      if (r === "metro") METRO.forEach((x) => set.add(x));
      else if (r === "outremer") OUTREMER.forEach((x) => set.add(x));
      else set.add(r);
    });
    return set;
  }
  const isPublic = (e) => (e.type === "iae" || e.type === "universite" || e.id === "celsa") && e.id !== "dauphine";
  function requirements(f) {
    const e = A.ecoles.get(f.ecole);
    const t = fold(f.candidature || "");
    const req = new Set();
    const tests = (e.admission && e.admission.tests) || [];
    if (tests.includes("Tage Mage") || /tage mage|gmat/.test(t)) req.add("tagemage");
    if (tests.includes("Anglais") || tests.includes("TOEIC") || /toeic|test d.anglais|oral d.anglais/.test(t)) req.add("anglais");
    if (/concours|\bast\b|tremplin|passerelle|qcm|epreuves/.test(t)) req.add("concours");
    if (/entretien/.test(t)) req.add("entretien");
    if (/dossier|mon master/.test(t)) req.add("dossier");
    if (f.scoreIae || (/score iae/.test(t) && !/certains/.test(t))) req.add("scoreiae");
    if (/portfolio/.test(t)) req.add("portfolio");
    return req;
  }
  const englishRx = /en anglais|in english|english|enseigne en anglais/;
  const distanceRx = /a distance|distanciel|en ligne/;

  function compute() {
    const wanted = regionsWanted();
    const typesWanted = ans.q6a.includes("tous") || !ans.q6a.length ? null : ans.q6a;
    const budget = ans.q9 ? BUDGET.find((b) => b[0] === ans.q9)[2] : Infinity;
    const accepted = ans.q10.includes("toutes") || !ans.q10.length ? null : new Set(ans.q10);

    // critères de goût
    const domsQ2 = ans.q2.filter((d) => d !== "nsp");
    const actDoms = ans.q3.filter((x) => x.startsWith("act_")).flatMap((x) => (ACTIVITES.find((a) => a[0] === x) || [, , []])[2]);
    const specs = ans.q3.map(specById).filter(Boolean);
    const sectors = ans.q4.filter((s) => SECT[s] && SECT[s].rx);
    const missionDoms = [];
    const missionSectors = [];
    ans.q5.forEach((id) => {
      Object.values(MISSIONS).forEach((list) => list.forEach(([k, , d]) => { if (k === id) missionDoms.push(...d); }));
      if (id.startsWith("ms_")) missionSectors.push(id.slice(3));
    });
    const parcours = PARCOURS.find((p) => p[0] === ans.q1);
    const crit = [
      { w: 0.30, on: domsQ2.length > 0 || actDoms.length > 0, fn: (f) => domsQ2.length ? Math.max(...domsQ2.map((d) => domMatch(f, DOM[d].atlas.length ? DOM[d].atlas : []) || (d === "specialises" && SECTEURS.some(([, , rx]) => rx && rxTest(rx, f)) ? 0.6 : 0))) : domMatch(f, actDoms) },
      { w: 0.25, on: specs.length > 0 || actDoms.length > 0, fn: (f) => { if (!specs.length) return domMatch(f, actDoms); const n = specs.filter((s) => rxTest(s[2], f)).length; return n ? Math.min(1, 0.65 + 0.2 * n) : 0; } },
      { w: 0.20, on: sectors.length > 0, fn: (f) => (sectors.some((s) => rxTest(SECT[s].rx, f)) ? 1 : 0) },
      { w: 0.20, on: missionDoms.length > 0 || missionSectors.length > 0, fn: (f) => Math.max(domMatch(f, missionDoms), missionSectors.some((s) => rxTest(SECT[s].rx, f)) ? 1 : 0) },
      { w: 0.05, on: !!(parcours && parcours[2].length), fn: (f) => domMatch(f, parcours ? parcours[2] : []) },
    ];
    const totalW = crit.filter((c) => c.on).reduce((s, c) => s + c.w, 0);

    const excluded = { lieu: 0, type: 0, reco: 0, alternance: 0, budget: 0, admission: 0, acces: 0 };
    const excludedAll = { lieu: 0, type: 0, reco: 0, alternance: 0, budget: 0, admission: 0, acces: 0 };
    const results = [];
    D.formations.forEach((f) => {
      const e = A.ecoles.get(f.ecole);
      const fails = [];
      if (f.acces.code === "bac4" || f.acces.code === "m2") fails.push("acces");
      if (wanted && !f.villes.some((v) => D.villes[v] && wanted.has(D.villes[v].region))) fails.push("lieu");
      if (typesWanted && !typesWanted.includes(e.type)) fails.push("type");
      if (ans.q6b === "grade" && !(["master", "pge"].includes(f.diplome) || /grade de Master/.test(f.reconnaissance))) fails.push("reco");
      if (ans.q6b === "officielle" && !(["master", "pge", "mastere", "mba"].includes(f.diplome) || /RNCP|grade de Master|visé/.test(f.reconnaissance))) fails.push("reco");
      const altDetail = fold(f.alternance.detail || "");
      if (ans.q7 === "uniquement" && f.alternance.statut !== "oui") fails.push("alternance");
      if (ans.q7 === "initiale" && /uniquement|exclusivement|100 %/.test(altDetail)) fails.push("alternance");
      if (ans.q7 === "distance" && !distanceRx.test(textOf(f) + " " + fold(e.resume || ""))) fails.push("alternance");
      if (budget < Infinity && !isPublic(e)) fails.push("budget");
      if (accepted) {
        const req = requirements(f);
        if ([...req].some((r) => !accepted.has(r))) fails.push("admission");
      }
      if (fails.length) { if (fails.length === 1) excluded[fails[0]]++; fails.forEach((k) => excludedAll[k]++); return; }

      let score = totalW ? crit.filter((c) => c.on).reduce((s, c) => s + (c.w / totalW) * c.fn(f), 0) : 0.5;
      let bonus = 0;
      if (ans.q7 === "preference") bonus += f.alternance.statut === "oui" ? 0.08 : f.alternance.statut === "parcours" ? 0.03 : 0;
      if (ans.q10.includes("anglais_total") || ans.q10.includes("anglais_partiel")) bonus += englishRx.test(textOf(f) + " " + fold(f.mobilite || "")) ? 0.05 : 0;
      const pct = Math.round(Math.min(1, score + bonus) * 100);
      results.push({ f, e, pct });
    });
    results.sort((a, b) => b.pct - a.pct || (a.e.rang || 99) - (b.e.rang || 99) || a.f.titre.localeCompare(b.f.titre, "fr"));
    return { results, excluded, excludedAll };
  }

  /* ------------------------------------------------------------------
     Page de résultats
     ------------------------------------------------------------------ */
  let shown = 20;
  function profileText() {
    const parts = [];
    const doms = ans.q2.filter((d) => d !== "nsp").map((d) => DOM[d].label);
    parts.push(doms.length ? `Domaines qui t'attirent : ${doms.join(", ")}.` : "Tu explores encore plusieurs domaines, et c'est très bien ainsi.");
    const sect = ans.q4.filter((s) => SECT[s] && SECT[s].rx).map((s) => SECT[s].label);
    if (sect.length) parts.push(`Secteurs : ${sect.slice(0, 4).join(", ")}.`);
    const alt = { uniquement: "Tu veux étudier en alternance.", preference: "Tu préfères l'alternance, sans l'exclure.", initiale: "Tu privilégies la formation initiale avec des stages.", distance: "Tu cherches une formation à distance.", peuimporte: "Le rythme de formation t'importe peu." }[ans.q7];
    if (alt) parts.push(alt);
    if (regionsWanted()) parts.push(`Zone : ${ans.q8.map((r) => (r === "metro" ? "France métropolitaine" : r === "outremer" ? "Outre-mer" : r)).join(", ")}.`);
    return parts.join(" ");
  }
  function listFr(arr) { return arr.length < 2 ? arr.join("") : arr.slice(0, -1).join(", ") + " et " + arr[arr.length - 1]; }

  function renderResults() {
    const { results, excluded, excludedAll } = compute();
    const all = steps();
    const top = results.slice(0, shown);
    const EXCL = { lieu: "La localisation", type: "Le type d'établissement", reco: "La reconnaissance du diplôme", alternance: "Le rythme de formation", budget: "Le budget (frais non publiés ou supérieurs)", admission: "Les modalités d'admission", acces: "L'entrée à Bac+4 ou en M2" };
    const STEP_OF = { lieu: "q8", type: "q6", reco: "q6", alternance: "q7", budget: "q9", admission: "q10" };
    const limiting = Object.entries(excluded).filter(([k, n]) => n > 0 && STEP_OF[k]).sort((a, b) => b[1] - a[1]);
    const blocking = Object.entries(excludedAll).filter(([k, n]) => n > 0 && STEP_OF[k]).sort((a, b) => b[1] - a[1]);

    root.innerHTML = `
      <div class="q-head">
        <a class="q-brand" href="index.html">${A.logoMark({ a: "#244536" })}<span>Ton orientation</span></a>
        <div class="q-progress"><span style="width:100%"></span></div>
        <span class="q-count">Terminé</span>
      </div>
      <div class="r-intro">
        <h1 class="q-title">Les formations qui te correspondent</h1>
        <p class="r-profile">${esc(profileText())}</p>
        <div class="r-actions">
          <div class="r-edit"><span>Modifier un critère :</span>${all.map((s, i) => `<button type="button" class="filter-chip" data-goto="${i}">${esc(stepLabel(s.id))}</button>`).join("")}</div>
          <button type="button" class="btn btn--ghost btn--small" data-restart>Recommencer le questionnaire</button>
        </div>
      </div>
      ${results.length ? `<p class="catalog__count"><strong>${results.length}</strong> ${results.length > 1 ? "formations correspondent" : "formation correspond"} à tes critères, classées par compatibilité.</p>
        <ol class="r-list">${top.map(resultCard).join("")}</ol>
        ${results.length > shown ? `<div class="load-more"><button type="button" class="btn btn--ghost" data-more>Afficher ${Math.min(20, results.length - shown)} formations de plus</button></div>` : ""}`
      : `<div class="empty-state r-empty">
          <h2 style="font-size:1.6rem;margin-bottom:10px">Aucune formation ne réunit tous tes critères</h2>
          <p>Voici les critères qui limitent le plus les résultats :</p>
          <ul class="r-limits">${blocking.slice(0, 5).map(([k, n]) => `<li><span><strong>${EXCL[k]}</strong> écarte ${plural(n, "formation", "formations")} sur ${D.formations.length}.</span> <button type="button" class="btn btn--small btn--ghost" data-goto-step="${STEP_OF[k]}">Élargir ce critère</button></li>`).join("")}</ul>
          <p style="margin-top:14px">Astuce : choisis « Peu importe » pour la reconnaissance ou le rythme, ou ajoute une région voisine, puis relance la recherche.</p>
        </div>`}
      ${results.length && limiting.length ? `<p class="q-foot">Formations écartées par un seul critère : ${limiting.slice(0, 3).map(([k, n]) => `${EXCL[k].toLowerCase()} (${n})`).join(", ")}. <button type="button" class="linkish" style="color:var(--terracotta-fonce);text-decoration:underline" data-goto-step="${limiting[0][1] ? STEP_OF[limiting[0][0]] : "q8"}">Élargir</button></p>` : ""}
      <p class="q-foot">Les scores sont calculés à partir de tes réponses et des informations du catalogue ATLAS (domaines, spécialisations, secteurs, missions, parcours). Une information absente n'est jamais comptée comme favorable. Vérifie toujours les conditions sur la page officielle de la formation.</p>`;
    A.refreshFavs();
    if (window.ATLAS_TERRAIN) window.ATLAS_TERRAIN.scan(root);
  }
  function stepLabel(id) {
    return { q1: "Parcours", q2: "Domaines", q3: "Spécialisations", q4: "Secteurs", q5: "Missions", q6: "Type de formation", q7: "Alternance", q8: "Localisation", q9: "Budget", q10: "Admission" }[id];
  }
  function resultCard({ f, e, pct }) {
    const ring = 2 * Math.PI * 22;
    return `<li class="r-card">
      <div class="r-score" aria-label="Compatibilité ${pct} %">
        <svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="22" fill="none" stroke="#e6dcc8" stroke-width="5"/><circle cx="26" cy="26" r="22" fill="none" stroke="${pct >= 80 ? "#244536" : pct >= 60 ? "#D47745" : "#7197A5"}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${(ring * pct / 100).toFixed(1)} ${ring.toFixed(1)}" transform="rotate(-90 26 26)"/></svg>
        <strong>${pct}%</strong><span>compatibilité</span>
      </div>
      <div class="r-main">
        <div class="r-school">${A.logoBox(e)}<span>${esc(e.nom)}</span></div>
        <h2 class="r-title"><a href="formation.html?id=${f.id}">${esc(f.titre)}</a></h2>
        <p class="r-meta">${icon("pin", "inline-ico")}${esc(f.lieu)}</p>
        <div class="fcard__chips">${A.domChip(f.domaines[0])}<span class="chip chip--vert">${esc(f.diplomeLabel)}</span><span class="chip">${esc(f.reconnaissance)}</span>${A.altChip(f.alternance.statut, f.alternance.label)}</div>
      </div>
      <div class="r-side">
        ${A.favBtn("formation", f.id, f.titre)}
        <button type="button" class="btn btn--small btn--ghost" data-compare="${f.id}">Comparer</button>
        <a class="btn btn--small" href="formation.html?id=${f.id}">Voir la fiche</a>
      </div>
    </li>`;
  }

  /* ------------------------------------------------------------------
     Interactions
     ------------------------------------------------------------------ */
  function toggle(qid, v) {
    const multi = Array.isArray(ans[qid]);
    if (!multi) { ans[qid] = v; }
    else {
      const ex = EXCLUSIVE[qid] || [];
      let cur = ans[qid];
      if (cur.includes(v)) cur = cur.filter((x) => x !== v);
      else if (ex.includes(v)) cur = [v];
      else cur = cur.filter((x) => !ex.includes(x)).concat(v);
      ans[qid] = cur;
    }
    prune();
    save();
    // mise à jour sur place : pas de nouveau rendu, donc pas d'animation rejouée
    $$(`.q-opt[data-q="${qid}"]`, root).forEach((b) => {
      const on = Array.isArray(ans[qid]) ? ans[qid].includes(b.dataset.v) : ans[qid] === b.dataset.v;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-checked", String(on));
    });
    const s = steps()[step];
    const nx = $("[data-nav='next']", root);
    if (nx && s) nx.disabled = !answered(s);
  }
  root.addEventListener("click", (e) => {
    interacted = true;
    const o = e.target.closest(".q-opt");
    if (o) return toggle(o.dataset.q, o.dataset.v);
    const nav = e.target.closest("[data-nav]");
    if (nav) {
      const all = steps();
      if (nav.dataset.nav === "prev") step = Math.max(0, step - 1);
      else if (step < all.length - 1) step++;
      else { showResults = true; shown = 20; save(); renderResults(); window.scrollTo({ top: 0 }); return; }
      save();
      renderStep();
      window.scrollTo({ top: 0 });
      return;
    }
    const g = e.target.closest("[data-goto]");
    if (g) { step = +g.dataset.goto; showResults = false; save(); renderStep(); window.scrollTo({ top: 0 }); return; }
    const gs = e.target.closest("[data-goto-step]");
    if (gs) { const i = steps().findIndex((s) => s.id === gs.dataset.gotoStep); step = Math.max(0, i); showResults = false; save(); renderStep(); window.scrollTo({ top: 0 }); return; }
    if (e.target.closest("[data-restart]")) {
      ans = { q1: null, q2: [], q3: [], q4: [], q5: [], q6a: [], q6b: null, q7: null, q8: [], q9: null, q10: [] };
      step = 0; showResults = false; save(); renderStep(); window.scrollTo({ top: 0 }); return;
    }
    if (e.target.closest("[data-more]")) { shown += 20; renderResults(); return; }
    const c = e.target.closest("[data-compare]");
    if (c) {
      const id = c.dataset.compare;
      if (!A.Carnet.has("formation", id)) A.Carnet.toggle("formation", id);
      let list = (A.Carnet.state.compare || []).filter((x) => x !== id);
      list.push(id);
      A.Carnet.state.compare = list.slice(-3);
      A.Carnet.save();
      A.toast(`Ajouté à vos comparaisons (${A.Carnet.state.compare.length}/3)`, false);
      if (A.Carnet.state.compare.length >= 2) A.openCarnet("comparaisons");
    }
  });
  root.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.classList.contains("q-title")) {
      const next = $("[data-nav='next']", root);
      if (next && !next.disabled) next.click();
    }
  });

  if (showResults) renderResults(); else renderStep();
})();
