/* ATLAS — questionnaire d'orientation « carte d'expédition » (10 étapes maximum)
   Les questions suivantes dépendent des réponses précédentes ; à la fin, chaque
   formation du catalogue reçoit un score de compatibilité et passe les filtres. */
(function () {
  "use strict";
  const A = window.ATLAS;
  const { D, $, $$, esc, icon, plural, fold } = A;
  const root = $("#quiz");
  const section = root.closest(".quiz");
  const KEY = "atlas.quiz.v1";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------
     Référentiels
     ------------------------------------------------------------------ */
  const SECTEURS = [
    ["immobilier", "Immobilier et construction", /immobili|real estate|foncier|construction|batiment|btp/],
    ["banque", "Banque, assurance et patrimoine", /banque|bancaire|bank|assurance|insurance|patrimoine|wealth/],
    ["medias", "Médias, influence et cinéma", /medias?\b|media|influence|cinema|audiovisuel|journalis|reseaux sociaux/],
    ["evenementiel", "Événementiel", /evenement|\bevents?\b|festival|salons?\b/],
    ["luxe", "Luxe, mode, joaillerie et beauté", /luxe|luxury|\bmode\b|fashion|joaill|beaute|cosmet/],
    ["tourisme", "Tourisme, voyage et hôtellerie", /touris|voyage|hotel|hospitality/],
    ["sport", "Sport", /sport/],
    ["culture", "Culture, musique et arts", /culture|musique|\barts?\b|spectacle/],
    ["auto", "Automobile et mobilité", /automobile|mobilite|\bauto\b/],
    ["gaming", "Gaming et e-sport", /gaming|e-?sport|jeux? video|video game/],
    ["distribution", "Commerce et distribution", /distribution|retail|point de vente|magasin|vente|commercial/],
    ["numerique", "Numérique et nouvelles technologies", /digital|numerique|\bdata\b|tech|e-?commerce|e-?business|\bweb\b|intelligence artificielle/],
    ["industrie", "Industrie et énergie", /industri|energie|energy/],
    ["environnement", "Environnement et développement durable", /durable|environnement|\brse\b|transition|climat|sustainab/],
    ["agro", "Agroalimentaire et gastronomie", /agro|alimentaire|\bfood|gastronom/],
    ["vins", "Vins et spiritueux", /\bvins?\b|wine|spiritueux/],
    ["transport", "Transport et logistique", /transport|logisti|supply/],
    ["sante", "Santé et pharmaceutique", /sante|pharma|health|medic/],
    ["public", "Secteur public et associations", /secteur public|association|economie sociale|territori|institution/],
    ["aucun", "Aucun secteur en particulier", null],
    ["autre", "Autre secteur", null],
  ];
  const SECT = Object.fromEntries(SECTEURS.map(([k, l, rx]) => [k, { label: l, rx }]));

  // Étape 2 : domaine -> domaines ATLAS
  const DOMAINES = [
    ["commerce", "Commerce et négociation", ["commerce"]],
    ["marketing", "Marketing et digital", ["marketing", "data"]],
    ["communication", "Communication, médias et événementiel", ["communication", "medias", "evenementiel"]],
    ["management", "Management et entrepreneuriat", ["management"]],
    ["international", "Commerce international", ["international", "supply"]],
    ["finance", "Banque, finance et assurance", ["finance", "banque", "assurance", "patrimoine"]],
    ["immobilier", "Immobilier", ["immobilier", "patrimoine"]],
    ["rh", "Ressources humaines", ["rh"]],
    ["specialises", "Secteurs spécialisés : luxe, sport, tourisme…", ["luxe"]],
    ["nsp", "Je ne sais pas encore", []],
  ];
  const DOM = Object.fromEntries(DOMAINES.map(([k, l, d]) => [k, { label: l, atlas: d }]));

  // Étape 3 : spécialisations, dans l'ordre de pertinence [id, libellé, regex (texte replié), secteurs liés]
  const SPECS = {
    commerce: [
      ["bizdev", "Business development", /business development|developpement commercial|business developer/, ["distribution", "numerique"]],
      ["nego", "Négociation commerciale", /negociation|negotiat/, ["distribution", "immobilier"]],
      ["mgtco", "Management commercial", /management commercial|direction commerciale|management des ventes|sales management/, ["distribution"]],
      ["relation", "Relation client", /relation client|experience client|customer|\bcrm\b/, ["distribution", "banque"]],
      ["ingaff", "Ingénierie d'affaires", /ingenierie d.affaires|ingenierie commerciale|business engineering|grands comptes|key account/, ["industrie"]],
      ["distrib", "Management de la distribution", /distribution|retail|point de vente|magasin/, ["distribution", "agro"]],
    ],
    marketing: [
      ["mkdig", "Marketing digital", /digital|numerique|\bweb|e-?marketing/, ["numerique"]],
      ["mkstrat", "Marketing stratégique", /marketing strategique|strategie marketing|strategic marketing/, ["luxe", "distribution"]],
      ["marque", "Stratégie de marque", /\bmarques?\b|\bbrand/, ["luxe", "medias"]],
      ["ecom", "E-commerce", /e-?commerce|e-?business/, ["distribution", "numerique", "luxe"]],
      ["datamk", "Data marketing", /\bdata\b|analytics/, ["numerique"]],
      ["xp", "Expérience client", /experience client|customer experience|relation client/, ["distribution", "tourisme"]],
      ["mkop", "Marketing opérationnel", /marketing operationnel|operational marketing/, ["distribution"]],
      ["produit", "Marketing produit", /produit|product/, ["luxe", "agro"]],
    ],
    communication: [
      ["influence", "Influence", /influence/, ["medias", "luxe"]],
      ["rs", "Réseaux sociaux", /reseaux sociaux|social media|community/, ["medias", "numerique"]],
      ["event", "Événementiel", /evenement|\bevents?\b/, ["evenementiel", "culture", "sport", "luxe"]],
      ["contenu", "Création de contenu", /contenu|content|editorial|redaction/, ["medias", "culture"]],
      ["pub", "Publicité", /publicit|advertising/, ["medias"]],
      ["rp", "Relations publiques et relations presse", /relations publiques|relations presse|public relations|\brp\b/, ["medias", "public"]],
      ["comdig", "Communication digitale", /communication digitale|communication numerique|digital/, ["numerique", "medias"]],
      ["cominst", "Communication institutionnelle", /institutionnel|corporate|des organisations/, ["public", "industrie"]],
      ["av", "Audiovisuel", /audiovisuel|video|cinema/, ["medias", "culture"]],
    ],
    management: [
      ["projet", "Gestion de projet", /projets?\b|project/, ["immobilier", "industrie", "culture"]],
      ["entrep", "Entrepreneuriat", /entrepreneur|creation d.entreprise|startup/, ["numerique"]],
      ["conseil", "Conseil et stratégie", /conseil|consulting|strategi|strategy/, ["banque", "numerique"]],
      ["equipe", "Management d'équipe", /management|manager/, []],
      ["innov", "Management de l'innovation", /innovation/, ["numerique", "industrie"]],
      ["rse", "RSE et développement durable", /\brse\b|durable|responsab|sustainab/, ["environnement"]],
      ["mgtint", "Management international", /management international|international management/, ["industrie", "transport"]],
      ["orga", "Management des organisations", /organisation/, ["public"]],
    ],
    international: [
      ["intbiz", "International business", /international business|commerce international|international trade/, ["industrie", "distribution", "tourisme"]],
      ["impexp", "Import-export", /import|export/, ["transport", "industrie"]],
      ["supply", "Supply chain et logistique", /supply|logisti/, ["transport", "industrie"]],
      ["achats", "Achats internationaux", /achats?\b|purchasing|procurement/, ["industrie", "transport"]],
      ["devint", "Développement commercial international", /developpement commercial international|international business development/, ["industrie", "distribution"]],
      ["intercult", "Management interculturel", /interculturel|intercultural/, ["tourisme"]],
    ],
    finance: [
      ["patrim", "Gestion de patrimoine", /patrimoine|patrimonial|wealth|gestion de fortune/, ["banque", "immobilier"]],
      ["mgtbank", "Management bancaire", /banque|bancaire|banking|\bbank/, ["banque"]],
      ["fin", "Finance d'entreprise", /finance d.entreprise|corporate finance|financ/, ["banque"]],
      ["assur", "Assurance", /assurance|insurance|actuari/, ["banque"]],
      ["risques", "Gestion des risques", /risques?\b|\brisk/, ["banque", "industrie"]],
      ["conseilfin", "Conseil financier", /conseil financier|conseiller|financial advis|gestion de fortune|clientele/, ["banque"]],
      ["cdg", "Contrôle de gestion", /controle de gestion|controlling/, ["industrie"]],
      ["audit", "Audit", /audit/, ["banque"]],
      ["anafi", "Analyse financière", /analyse financiere|financial analysis|marches financiers|financial markets/, ["banque"]],
      ["eco", "Économie", /economi/, ["public", "banque"]],
    ],
    immobilier: [
      ["promo", "Promotion immobilière", /promotion immobili|amenagement|developpement immobili/, ["immobilier"]],
      ["transac", "Transaction immobilière", /transaction|agent immobili|negociat/, ["immobilier"]],
      ["gestimmo", "Gestion immobilière", /gestion immobili|property|administration de biens|syndic/, ["immobilier"]],
      ["patrim", "Gestion de patrimoine", /patrimoine|patrimonial|wealth|gestion de fortune/, ["banque", "immobilier"]],
      ["investimmo", "Investissement immobilier", /invest|evaluation|finance immobili|asset/, ["immobilier", "banque"]],
      ["mgtimmo", "Management immobilier", /management immobili|real estate management|manager immobili|immobili/, ["immobilier"]],
    ],
    rh: [
      ["mgtrh", "Management RH", /ressources humaines|\brh\b|human resources/, []],
      ["recrut", "Recrutement", /recrutement|talent/, []],
      ["talents", "Gestion des talents", /talent/, []],
      ["competences", "Développement des compétences", /competences|skills/, []],
      ["comint", "Communication interne", /communication interne/, []],
      ["formpro", "Formation professionnelle", /formation professionnelle/, ["public"]],
    ],
    specialises: ["luxe", "sport", "tourisme", "evenementiel", "culture", "auto", "gaming", "vins", "agro", "environnement", "industrie", "sante", "transport"]
      .map((k) => ["sp_" + k, SECT[k].label, SECT[k].rx, [k]]),
  };
  // Étape 3 si « Je ne sais pas encore » : goûts -> domaines ATLAS
  const ACTIVITES = [
    ["act_echanger", "Échanger et rencontrer de nouvelles personnes", ["commerce", "communication"]],
    ["act_convaincre", "Convaincre et négocier", ["commerce", "immobilier"]],
    ["act_creer", "Créer et raconter des histoires", ["communication", "medias", "marketing"]],
    ["act_organiser", "Organiser des projets ou des événements", ["management", "evenementiel"]],
    ["act_voyager", "Voyager et découvrir de nouvelles cultures", ["international"]],
    ["act_analyser", "Analyser des chiffres et des tendances", ["finance", "data", "marketing"]],
    ["act_conseiller", "Conseiller et accompagner des personnes", ["rh", "commerce", "patrimoine", "banque"]],
    ["act_manager", "Manager une équipe", ["management", "rh"]],
    ["act_imaginer", "Imaginer de nouveaux produits", ["marketing"]],
    ["act_entreprise", "Créer une entreprise", ["management"]],
  ];
  // Étape 5 : missions par domaine [id, libellé, domaines ATLAS]
  const MISSIONS = {
    commerce: [["m_clients", "Rencontrer et conseiller des clients", ["commerce"]], ["m_nego", "Négocier des contrats", ["commerce"]], ["m_portef", "Développer un portefeuille clients", ["commerce"]]],
    marketing: [["m_produits", "Développer de nouveaux produits", ["marketing"]], ["m_tendances", "Analyser les tendances", ["marketing", "data"]], ["m_stratdig", "Créer une stratégie digitale", ["marketing", "data"]]],
    communication: [["m_contenu", "Créer du contenu", ["communication", "medias"]], ["m_events", "Organiser des événements", ["evenementiel", "communication"]], ["m_communaute", "Animer une communauté sur les réseaux sociaux", ["medias", "marketing"]], ["m_notoriete", "Développer la notoriété d'une marque", ["communication", "marketing"]]],
    management: [["m_projets", "Piloter des projets", ["management"]], ["m_equipe", "Manager une équipe", ["management", "rh"]], ["m_creer", "Créer une entreprise", ["management"]], ["m_dev", "Accompagner le développement d'une entreprise", ["management", "commerce"]]],
    international: [["m_voyager", "Voyager pour le travail", ["international"]], ["m_fourn", "Négocier avec des fournisseurs", ["international", "supply"]], ["m_marches", "Développer de nouveaux marchés", ["international", "commerce"]], ["m_flux", "Organiser des flux de marchandises", ["supply"]]],
    finance: [["m_epargne", "Conseiller des clients sur leur argent", ["banque", "patrimoine"]], ["m_chiffres", "Analyser des chiffres", ["finance", "data"]], ["m_risques", "Évaluer et assurer des risques", ["assurance", "finance"]], ["m_budgets", "Gérer des budgets", ["finance"]]],
    immobilier: [["m_acquereurs", "Accompagner des acheteurs ou des investisseurs", ["immobilier", "patrimoine"]], ["m_programme", "Piloter un projet immobilier", ["immobilier", "management"]], ["m_biens", "Gérer un parc de biens", ["immobilier"]]],
    rh: [["m_recruter", "Recruter des salariés", ["rh"]], ["m_accomp", "Accompagner les équipes", ["rh", "management"]], ["m_comp", "Développer les compétences", ["rh"]]],
  };
  const MISSIONS_COMMUNES = [["c_bouger", "Me déplacer et découvrir de nouveaux environnements"], ["c_equipe", "Travailler en équipe"], ["c_resp", "Prendre des responsabilités"], ["c_variees", "Avoir des missions variées"], ["c_autonome", "Être autonome"]];
  const PARCOURS = [
    ["mdee", "Marketing digital, e-business et entrepreneuriat (MDEE)", ["marketing", "data", "management"]],
    ["bdmrc", "Business développement et management de la relation client (BDMRC)", ["commerce"]],
    ["bi", "Business international : achat et vente (BI)", ["international", "supply"]],
    ["mmpv", "Marketing et management du point de vente (MMPV)", ["commerce", "marketing"]],
    ["sme", "Stratégie de marque et événementiel (SME)", ["communication", "evenementiel", "marketing"]],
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
    ["officielle", "Toute formation reconnue officiellement, y compris les titres RNCP"],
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
  // [id, libellé, plafond annuel]
  const BUDGET = [
    ["b500", "Moins de 500 €", 500],
    ["b5000", "Entre 500 € et 5 000 €", 5000],
    ["b6000", "Plus de 5 000 € et moins de 6 000 €", 6000],
    ["b10000", "Entre 6 000 € et 10 000 €", 10000],
    ["b15000", "Plus de 10 000 € et jusqu'à 15 000 €", 15000],
    ["bplus", "Plus de 15 000 €", Infinity],
    ["blibre", "Aucun budget défini", Infinity],
  ];
  // En dessous de ce plafond, seules les formations publiques (ou financées par l'alternance) restent
  const PRIVATE_FLOOR = 10000;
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
     État (mémorisé seulement si la « mémoire de navigation » est acceptée ;
     sinon, le temps de l'onglet)
     ------------------------------------------------------------------ */
  const EMPTY = () => ({ q1: null, q2: [], q3: [], q4: [], q5: [], q6a: [], q6b: null, q7: null, q8: [], q9: null, q10: [] });
  let ans = EMPTY();
  let step = 0;
  let view = "intro"; // intro | map | results
  let runId = 0; // n° de parcours terminé sur cette page (évite les vues de résultats en double)
  let interacted = false;
  const expanded = new Set(); // étapes dont toutes les options sont affichées
  const store = () => (A.consent && A.consent.has("souvenirs") ? localStorage : sessionStorage);
  try {
    const saved = JSON.parse(store().getItem(KEY) || sessionStorage.getItem(KEY) || "null");
    if (saved && saved.ans) {
      ans = Object.assign(ans, saved.ans);
      step = saved.step || 0;
      view = saved.done ? "results" : "map";
    }
  } catch (_) { /* rien */ }
  const save = () => { try { store().setItem(KEY, JSON.stringify({ ans, step, done: view === "results" })); } catch (_) { /* rien */ } };

  /* ------------------------------------------------------------------
     Options dynamiques
     ------------------------------------------------------------------ */
  const chosenDomains = () => ans.q2.filter((d) => d !== "nsp" && SPECS[d]);
  // Fusion des spécialisations de plusieurs domaines : en alternance, sans doublon
  function q3Options() {
    if (ans.q2.includes("nsp") || !chosenDomains().length) return { title: "Qu'est-ce qui te plaît naturellement ?", hint: "Pas besoin de savoir déjà : on part de tes goûts.", opts: ACTIVITES.map(([k, l]) => [k, l]), visible: ACTIVITES.length };
    const doms = chosenDomains();
    const lists = doms.map((d) => SPECS[d].map((s) => [s[0], s[1], doms.length > 1 ? DOM[d].label : ""]));
    const seen = new Set();
    const opts = [];
    for (let i = 0; i < Math.max(...lists.map((l) => l.length)); i++) {
      lists.forEach((l) => { const o = l[i]; if (o && !seen.has(o[1])) { seen.add(o[1]); opts.push(o); } });
    }
    const visible = doms.length === 1 ? 7 : doms.length === 2 ? 10 : 12;
    return { title: "Quelles spécialisations t'attirent ?", hint: "Les plus proches de tes domaines apparaissent en premier.", opts, visible };
  }
  function specById(id) {
    for (const d of Object.keys(SPECS)) { const s = SPECS[d].find((x) => x[0] === id); if (s) return s; }
    return null;
  }
  function prioritySectors() {
    const pri = new Set();
    ans.q3.forEach((id) => { const s = specById(id); if (s) s[3].forEach((x) => pri.add(x)); });
    const byDom = { commerce: ["distribution"], marketing: ["numerique", "distribution"], communication: ["medias", "evenementiel", "culture"], international: ["transport", "industrie"], finance: ["banque"], immobilier: ["immobilier", "banque"], rh: ["public"], specialises: ["luxe", "sport", "tourisme"] };
    ans.q2.forEach((d) => (byDom[d] || []).forEach((x) => pri.add(x)));
    return pri;
  }
  function q4Options() {
    const pri = prioritySectors();
    const base = SECTEURS.filter(([k]) => k !== "aucun" && k !== "autre");
    const first = base.filter(([k]) => pri.has(k)), rest = base.filter(([k]) => !pri.has(k));
    return { opts: [...first.map(([k, l]) => [k, l, "Suggéré"]), ...rest.map(([k, l]) => [k, l]), ["aucun", SECT.aucun.label], ["autre", SECT.autre.label]], visible: Math.max(8, first.length + 3) };
  }
  function q5Options() {
    let doms = ans.q2.filter((d) => MISSIONS[d]);
    if (ans.q2.includes("nsp") || !doms.length) doms = Object.keys(MISSIONS);
    const opts = [];
    doms.forEach((d) => MISSIONS[d].forEach(([k, l]) => { if (!opts.some((o) => o[0] === k)) opts.push([k, l]); }));
    if (ans.q2.includes("specialises")) ans.q4.filter((s) => SECT[s] && SECT[s].rx).forEach((s) => opts.push(["ms_" + s, `Travailler dans le secteur : ${SECT[s].label.toLowerCase()}`]));
    const visible = opts.length + 2;
    MISSIONS_COMMUNES.forEach(([k, l]) => opts.push([k, l]));
    opts.push(["nsp", "Je ne sais pas encore"]);
    return { opts, visible: Math.min(visible, 12) };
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
    const ok4 = new Set(q4Options().opts.map((o) => o[0]));
    ans.q4 = ans.q4.filter((x) => ok4.has(x));
    const ok5 = new Set(q5Options().opts.map((o) => o[0]));
    ans.q5 = ans.q5.filter((x) => ok5.has(x));
    const ok10 = new Set(q10Options().map((o) => o[0]));
    ans.q10 = ans.q10.filter((x) => ok10.has(x));
    if (ans.q7 === "uniquement") ans.q9 = null;
  }

  /* ------------------------------------------------------------------
     Étapes (le budget disparaît si l'alternance est exclusive)
     ------------------------------------------------------------------ */
  function steps() {
    const q3 = q3Options(), q4 = q4Options(), q5 = q5Options();
    const list = [
      { id: "q1", type: "single", title: "Quel est ton parcours en BUT TC ?", hint: "Il aide à te connaître, sans limiter les domaines proposés.", opts: PARCOURS.map(([k, l]) => [k, l]) },
      { id: "q2", type: "multi", title: "Quels domaines t'attirent ?", hint: "Plusieurs réponses possibles.", opts: DOMAINES.map(([k, l]) => [k, l]) },
      { id: "q3", type: "multi", title: q3.title, hint: q3.hint, opts: [...q3.opts, ["indecis", "Je suis encore indécis(e)"]], visible: q3.visible },
      { id: "q4", type: "multi", title: "Dans quels secteurs aimerais-tu travailler ?", hint: "Ceux liés à tes réponses apparaissent en premier.", opts: q4.opts, visible: q4.visible },
      { id: "q5", type: "multi", title: "Quelles missions aimerais-tu réaliser ?", hint: "Plusieurs réponses possibles.", opts: q5.opts, visible: q5.visible },
      { id: "q6", type: "double", title: "Quel type de formation vises-tu ?" },
      { id: "q7", type: "single", title: "Et l'alternance ?", opts: ALT },
      { id: "q8", type: "multi", title: "Où souhaites-tu étudier ?", hint: "Plusieurs réponses possibles, outre-mer compris.", opts: [["partout", "Partout en France"], ["metro", "France métropolitaine"], ["outremer", "Outre-mer"], ...METRO.map((r) => [r, r]), ...OUTREMER.map((r) => [r, r])], visible: 9 },
      { id: "q9", type: "single", title: "Quel budget annuel pour les frais de scolarité ?", hint: "Les universités et IAE appliquent les frais d'inscription nationaux ; en alternance, l'entreprise paie la formation.", opts: BUDGET.map(([k, l]) => [k, l]) },
      { id: "q10", type: "multi", title: "Quelles épreuves d'admission acceptes-tu ?", hint: "Chaque formation est filtrée selon ses vraies conditions d'admission.", opts: q10Options() },
    ];
    return list.filter((s) => !(s.id === "q9" && ans.q7 === "uniquement"));
  }
  function answered(s) {
    if (s.type === "double") return ans.q6a.length > 0 && !!ans.q6b;
    const v = ans[s.id];
    return Array.isArray(v) ? v.length > 0 : !!v;
  }

  /* ------------------------------------------------------------------
     Illustrations (traits fins, façon carnet d'expédition)
     ------------------------------------------------------------------ */
  function compassSvg(cls, rot = 0) {
    const ticks = Array.from({ length: 32 }, (_, i) => { const a = (i * Math.PI) / 16, r1 = i % 4 ? 41 : 38; return `<line x1="${(50 + Math.sin(a) * r1).toFixed(1)}" y1="${(50 - Math.cos(a) * r1).toFixed(1)}" x2="${(50 + Math.sin(a) * 44).toFixed(1)}" y2="${(50 - Math.cos(a) * 44).toFixed(1)}"/>`; }).join("");
    return `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="47" fill="none" stroke="currentColor" stroke-width="1.2"/>
      <circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" stroke-width=".6"/>
      <g stroke="currentColor" stroke-width=".7">${ticks}</g>
      <circle cx="50" cy="50" r="30" fill="none" stroke="currentColor" stroke-width=".5" stroke-dasharray="1.5 2.5"/>
      <path d="M50 18 54 46 82 50 54 54 50 82 46 54 18 50 46 46Z" fill="none" stroke="currentColor" stroke-width=".8" opacity=".55"/>
      <text x="50" y="13.5" text-anchor="middle" font-size="8" font-family="Georgia,serif" fill="currentColor">N</text>
      <g class="needle" style="transform:rotate(${rot}deg)"><path d="M50 22 54.5 50 50 53 45.5 50Z" fill="var(--terracotta, #D47745)"/><path d="M50 78 54.5 50 50 47 45.5 50Z" fill="currentColor" opacity=".55"/></g>
      <circle cx="50" cy="50" r="2.6" fill="currentColor"/>
    </svg>`;
  }
  const flagSvg = (cls = "") => `<svg class="${cls}" viewBox="0 0 24 32" aria-hidden="true"><path d="M5 31V3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M5.6 4.2c4.3-2 7.4 1.6 11.6.2l2.4-.8-2.2 5.6 2.2 5.4c-4.6 1.8-7.6-1.6-12 .4" fill="var(--terracotta, #D47745)" stroke="currentColor" stroke-width="1" stroke-linejoin="round"/></svg>`;
  const mapSvg = `<svg class="xp-art__map" viewBox="0 0 160 110" aria-hidden="true"><path d="M8 18 52 6l52 12 48-12v86l-48 12-52-12L8 104Z" fill="#efe4cc" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><path d="M52 6v86M104 18v86" stroke="currentColor" stroke-width="1" opacity=".5"/><path d="M52 6 8 18v86l44-12Z" fill="#000" opacity=".06"/><path d="M104 18v86l48-12V6Z" fill="#000" opacity=".04"/><path d="M22 84c14-6 18-22 34-26s22 8 36-4 20-26 40-30" fill="none" stroke="var(--terracotta, #D47745)" stroke-width="1.8" stroke-dasharray="1 5" stroke-linecap="round"/><path d="M128 18l8 8m0-8-8 8" stroke="var(--terracotta, #D47745)" stroke-width="2" stroke-linecap="round"/><path d="M20 40c8-4 12 2 20-2M70 76c8-4 14 2 22-2M112 62c8-4 12 2 20-2" fill="none" stroke="currentColor" stroke-width=".8" opacity=".5"/><path d="M30 64l7-10 5 6 4-5 7 9" fill="none" stroke="currentColor" stroke-width="1" stroke-linejoin="round"/></svg>`;
  const carnetSvg = `<svg class="xp-art__carnet" viewBox="0 0 90 110" aria-hidden="true"><rect x="10" y="6" width="70" height="98" rx="5" fill="#2d5240" stroke="currentColor" stroke-width="1.4"/><path d="M18 6v98" stroke="#1c3428" stroke-width="2"/><rect x="66" y="6" width="5" height="98" fill="var(--terracotta, #D47745)" opacity=".9"/><path d="M68.5 104v8l-2.5-3-2.5 3v-8" fill="var(--terracotta, #D47745)"/><circle cx="46" cy="44" r="15" fill="none" stroke="#e8cda4" stroke-width="1.2"/><path d="M46 31l3 13-3 13-3-13Z" fill="#e8cda4"/><path d="M30 76h32M30 84h24" stroke="#e8cda4" stroke-width="1.2" stroke-linecap="round" opacity=".7"/></svg>`;

  // Bords irréguliers de la carte (calculés une fois, toujours les mêmes)
  let paperClip = "";
  function paperPolygon() {
    if (paperClip) return paperClip;
    let seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const j = (m) => (rnd() * m).toFixed(2);
    const pts = [];
    for (let x = 0; x <= 100; x += 2.5) pts.push(`${x}% ${j(0.55)}%`);
    for (let y = 2; y <= 98; y += 2) pts.push(`${(100 - rnd() * 0.5).toFixed(2)}% ${y}%`);
    for (let x = 100; x >= 0; x -= 2.5) pts.push(`${x}% ${(100 - rnd() * 0.55).toFixed(2)}%`);
    for (let y = 98; y >= 2; y -= 2) pts.push(`${j(0.5)}% ${y}%`);
    paperClip = `polygon(${pts.join(",")})`;
    return paperClip;
  }

  // Itinéraire pointillé : une étape par question, drapeau à l'arrivée
  function routeSvg(n, cur) {
    // largeur réelle approximative : les étapes restent rondes sur mobile
    const W = Math.round(Math.min(640, Math.max(230, root.clientWidth - 170))), x0 = 14, x1 = W - 46;
    const pts = Array.from({ length: n }, (_, i) => [x0 + (i * (x1 - x0)) / Math.max(1, n - 1), 26 + (i % 2 ? -9 : 9) * (i % 3 === 2 ? 0.4 : 1)]);
    const seg = (a, b) => { const mx = (a[0] + b[0]) / 2; return `M${a[0].toFixed(1)} ${a[1].toFixed(1)}C${mx.toFixed(1)} ${a[1].toFixed(1)} ${mx.toFixed(1)} ${b[1].toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`; };
    let html = "";
    for (let i = 0; i < n - 1; i++) html += `<path class="xp-route__seg ${i < cur ? "is-done" : ""}" d="${seg(pts[i], pts[i + 1])}"/>`;
    const last = pts[n - 1];
    html += `<path class="xp-route__seg ${cur >= n ? "is-done" : ""}" d="${seg(last, [W - 20, 20])}"/>`;
    html += pts.map((p, i) => `<circle class="xp-route__pt ${i < cur ? "is-done" : i === cur ? "is-cur" : ""}" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${i === cur ? 6.5 : 4.5}"/>`).join("");
    html += `<g transform="translate(${W - 30} -2)" class="xp-route__flag"><path d="M6 32V4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M6.6 5c4.3-2 7.4 1.6 11.6.2l2.4-.8-2.2 5.6 2.2 5.4c-4.6 1.8-7.6-1.6-12 .4" fill="var(--terracotta)" stroke="currentColor" stroke-width="1" stroke-linejoin="round"/></g>`;
    return `<svg class="xp-route__svg" viewBox="0 0 ${W} 48" preserveAspectRatio="none" aria-hidden="true">${html}</svg>`;
  }

  /* ------------------------------------------------------------------
     Écran d'entrée
     ------------------------------------------------------------------ */
  function setView(v) {
    view = v;
    section.dataset.view = v;
    document.body.classList.toggle("quiz-immersive", v !== "results");
  }
  function renderIntro() {
    setView("intro");
    root.innerHTML = `
      <div class="xp-intro">
        <div class="xp-art" aria-hidden="true">${mapSvg}${compassSvg("xp-art__compass", -18)}${carnetSvg}</div>
        <h1 class="xp-intro__title" tabindex="-1">Prêt(e) à tracer <span class="script">ton chemin</span> ?</h1>
        <p class="xp-intro__lead">Cette carte t'aidera à explorer les études qui te correspondent après ton BUT TC.</p>
        <button type="button" class="btn btn--terra xp-intro__go" data-start>Commencer mon exploration</button>
        <p class="xp-intro__meta">Une dizaine d'étapes · sans inscription</p>
      </div>`;
  }

  /* ------------------------------------------------------------------
     La carte d'expédition (une question à la fois)
     ------------------------------------------------------------------ */
  function optButton(qid, multi, [k, l, tag], selected, hidden) {
    return `<button type="button" class="q-opt ${selected ? "is-on" : ""}" ${hidden ? "hidden" : ""} role="${multi ? "checkbox" : "radio"}" aria-checked="${selected}" data-q="${qid}" data-v="${esc(k)}">
      <span class="q-opt__mark" aria-hidden="true">${multi ? icon("check") : ""}</span>
      <span class="q-opt__label">${esc(l)}${tag ? `<small>${esc(tag)}</small>` : ""}</span>
    </button>`;
  }
  function optionsBlock(s) {
    const multi = s.type === "multi";
    const cur = ans[s.id];
    const isOn = (k) => (multi ? cur.includes(k) : cur === k);
    let limit = s.visible && s.visible < s.opts.length - 1 && !expanded.has(s.id) ? s.visible : Infinity;
    // une option déjà cochée n'est jamais cachée
    if (limit < Infinity && s.opts.some((o, i) => i >= limit && isOn(o[0]) && !(EXCLUSIVE[s.id] || []).includes(o[0]))) limit = Infinity;
    const excl = EXCLUSIVE[s.id] || [];
    const hiddenCount = s.opts.filter((o, i) => i >= limit && !excl.includes(o[0]) && o[0] !== "indecis").length;
    return `<div class="q-opts ${s.opts.length > 12 ? "q-opts--dense" : ""}" role="${multi ? "group" : "radiogroup"}" aria-label="${esc(s.title)}">
        ${s.opts.map((o, i) => optButton(s.id, multi, o, isOn(o[0]), i >= limit && !excl.includes(o[0]) && o[0] !== "indecis")).join("")}</div>
      ${hiddenCount ? `<button type="button" class="q-more" data-more-opts="${s.id}">${icon("plus")}Afficher plus d'options <span>(${hiddenCount})</span></button>` : ""}`;
  }
  function renderStep({ unfold = false } = {}) {
    setView("map");
    const all = steps();
    if (step >= all.length) step = all.length - 1;
    const s = all[step];
    let body;
    if (s.type === "double") {
      body = `<fieldset class="q-group"><legend>Type d'établissement <span>plusieurs réponses</span></legend>
          <div class="q-opts">${TYPES_ETAB.map((o) => optButton("q6a", true, o, ans.q6a.includes(o[0]))).join("")}</div></fieldset>
        <fieldset class="q-group"><legend>Reconnaissance du diplôme <span>une réponse</span></legend>
          <details class="q-info"><summary>${icon("info")}Master, grade de master, MSc, mastère : quelle différence ?</summary>
            <p>Le <strong>master</strong> est un diplôme national (université, IAE). Le <strong>grade de master</strong> est aussi conféré à certains diplômes d'école visés, comme les Programmes Grande École. Le <strong>MSc</strong> est un diplôme d'établissement : sa reconnaissance varie. Le <strong>mastère</strong> prépare un <strong>titre RNCP de niveau 7</strong>, reconnu par l'État, sans grade de master. <a href="diplomes.html" target="_blank">En savoir plus</a></p>
          </details>
          <div class="q-opts q-opts--col">${RECO.map((o) => optButton("q6b", false, o, ans.q6b === o[0])).join("")}</div></fieldset>`;
    } else body = optionsBlock(s);
    const last = step === all.length - 1;
    const existing = $(".xp-map", root);
    const inner = `
        <div class="xp-route" role="progressbar" aria-valuemin="1" aria-valuemax="${all.length}" aria-valuenow="${step + 1}" aria-label="Progression de l'expédition">
          <div class="xp-route__head">${compassSvg("xp-route__compass", step * (360 / all.length))}<span class="xp-route__label">Expédition – Étape ${step + 1} sur ${all.length}</span></div>
          ${routeSvg(all.length, step)}
        </div>
        <div class="xp-q" data-step="${s.id}">
          <h1 class="q-title" tabindex="-1">${esc(s.title)}</h1>
          ${s.hint ? `<p class="q-hint">${esc(s.hint)}</p>` : ""}
          ${body}
        </div>
        <div class="q-nav">
          <button type="button" class="btn btn--ghost" data-nav="prev">${icon("back")}Revenir sur mes pas</button>
          <button type="button" class="btn ${last ? "btn--terra" : ""}" data-nav="next" ${answered(s) ? "" : "disabled"}>${last ? "Découvrir mes destinations" : "Poursuivre l'exploration"}${icon("arrow")}</button>
        </div>`;
    if (existing && !unfold) {
      $(".xp-map__inner", existing).innerHTML = inner;
    } else {
      root.innerHTML = `
        <div class="xp-stage">
          <div class="xp-map ${unfold && !reduced ? "is-unfolding" : ""}">
            <div class="xp-map__paper" style="clip-path:${paperPolygon()}">
              <img class="xp-map__ivy" src="assets/img/decor/lierre-droit.svg" alt="" aria-hidden="true">
              <img class="xp-map__peaks" src="assets/img/decor/montagnes-gravure.svg" alt="" aria-hidden="true">
              ${compassSvg("xp-map__compass", 24)}
              <div class="xp-map__inner">${inner}</div>
              <span class="xp-map__folds" aria-hidden="true"></span>
            </div>
          </div>
          <p class="q-foot">Une aide pour t'orienter, pas une décision automatique. <a href="formations.html">Explorer toutes les formations</a></p>
        </div>`;
      const map = $(".xp-map", root);
      if (map.classList.contains("is-unfolding")) map.addEventListener("animationend", (e) => { if (e.target === map) map.classList.remove("is-unfolding"); });
    }
    const h = $(".q-title", root);
    if (h && interacted) h.focus({ preventScroll: true });
  }

  /* ------------------------------------------------------------------
     Calcul des résultats
     ------------------------------------------------------------------ */
  const textCache = new Map();
  function textOf(f) {
    if (!textCache.has(f.id)) textCache.set(f.id, A.bilingual(fold(`${f.titre} ${f.description} ${f.debouches || ""}`)));
    return textCache.get(f.id);
  }
  const rxTest = (rx, f) => rx.test(textOf(f));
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
    const altOk = ans.q7 !== "initiale" && ans.q7 !== "distance";

    const domsQ2 = ans.q2.filter((d) => d !== "nsp");
    const actDoms = ans.q3.filter((x) => x.startsWith("act_")).flatMap((x) => (ACTIVITES.find((a) => a[0] === x) || [0, 0, []])[2]);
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
      { w: 0.30, on: domsQ2.length > 0 || actDoms.length > 0, fn: (f) => domsQ2.length ? Math.max(...domsQ2.map((d) => domMatch(f, DOM[d].atlas) || (d === "specialises" && SPECS.specialises.some((s) => rxTest(s[2], f)) ? 0.6 : 0))) : domMatch(f, actDoms) },
      { w: 0.25, on: specs.length > 0 || actDoms.length > 0, fn: (f) => { if (!specs.length) return domMatch(f, actDoms); const n = specs.filter((s) => rxTest(s[2], f)).length; return n ? Math.min(1, 0.65 + 0.2 * n) : 0; } },
      { w: 0.20, on: sectors.length > 0, fn: (f) => (sectors.some((s) => rxTest(SECT[s].rx, f)) ? 1 : 0) },
      { w: 0.20, on: missionDoms.length > 0 || missionSectors.length > 0, fn: (f) => Math.max(domMatch(f, missionDoms), missionSectors.some((s) => rxTest(SECT[s].rx, f)) ? 1 : 0) },
      { w: 0.05, on: !!(parcours && parcours[2].length), fn: (f) => domMatch(f, parcours ? parcours[2] : []) },
    ];
    const totalW = crit.filter((c) => c.on).reduce((s, c) => s + c.w, 0);

    const excluded = { lieu: 0, type: 0, reco: 0, alternance: 0, budget: 0, admission: 0, acces: 0 };
    const excludedAll = { ...excluded };
    const results = [];
    D.formations.forEach((f) => {
      const e = A.ecoles.get(f.ecole);
      const fails = [];
      // jamais une formation réservée aux Bac+4 ou aux entrées en M2
      if (f.acces.code === "bac4" || f.acces.code === "m2") fails.push("acces");
      if (wanted && !f.villes.some((v) => D.villes[v] && wanted.has(D.villes[v].region))) fails.push("lieu");
      if (typesWanted && !typesWanted.includes(e.type)) fails.push("type");
      if (ans.q6b === "grade" && !(["master", "pge"].includes(f.diplome) || /grade de Master/.test(f.reconnaissance))) fails.push("reco");
      if (ans.q6b === "officielle" && !(["master", "pge", "mastere", "mba"].includes(f.diplome) || /RNCP|grade de Master|visé/.test(f.reconnaissance))) fails.push("reco");
      const altDetail = fold(f.alternance.detail || "");
      if (ans.q7 === "uniquement" && f.alternance.statut !== "oui") fails.push("alternance");
      if (ans.q7 === "initiale" && /uniquement|exclusivement|100 %/.test(altDetail)) fails.push("alternance");
      if (ans.q7 === "distance" && !distanceRx.test(textOf(f) + " " + fold(e.resume || ""))) fails.push("alternance");
      // budget : établissements publics ; écoles privées au-delà du plafond, ou si l'alternance finance la formation
      if (budget < PRIVATE_FLOOR && !isPublic(e) && !(altOk && f.alternance.statut === "oui")) fails.push("budget");
      if (accepted) {
        const req = requirements(f);
        if ([...req].some((r) => !accepted.has(r))) fails.push("admission");
      }
      if (fails.length) { if (fails.length === 1) excluded[fails[0]]++; fails.forEach((k) => excludedAll[k]++); return; }

      const score = totalW ? crit.filter((c) => c.on).reduce((s, c) => s + (c.w / totalW) * c.fn(f), 0) : 0.5;
      let bonus = 0;
      if (ans.q7 === "preference") bonus += f.alternance.statut === "oui" ? 0.08 : f.alternance.statut === "parcours" ? 0.03 : 0;
      if (ans.q10.includes("anglais_total") || ans.q10.includes("anglais_partiel")) bonus += englishRx.test(textOf(f) + " " + fold(f.mobilite || "")) ? 0.05 : 0;
      const pct = Math.round(Math.min(1, score + bonus) * 100);
      results.push({ f, e, pct, viaAlt: budget < PRIVATE_FLOOR && !isPublic(e) });
    });
    results.sort((a, b) => b.pct - a.pct || (a.e.rang || 99) - (b.e.rang || 99) || a.f.titre.localeCompare(b.f.titre, "fr"));
    return { results, excluded, excludedAll };
  }

  /* ------------------------------------------------------------------
     « Tes destinations »
     ------------------------------------------------------------------ */
  const FIRST = 8, MORE = 10;
  let shown = FIRST;
  function profileItems() {
    const items = [];
    const doms = ans.q2.filter((d) => d !== "nsp").map((d) => DOM[d].label);
    items.push(["compass", doms.length ? doms.join(", ") : "Domaines encore ouverts"]);
    const specs = ans.q3.map(specById).filter(Boolean).map((s) => s[1]);
    if (specs.length) items.push(["target", specs.slice(0, 4).join(", ") + (specs.length > 4 ? "…" : "")]);
    const sect = ans.q4.filter((s) => SECT[s] && SECT[s].rx).map((s) => SECT[s].label);
    if (sect.length) items.push(["flag", sect.slice(0, 3).join(", ") + (sect.length > 3 ? "…" : "")]);
    const alt = { uniquement: "Uniquement en alternance", preference: "De préférence en alternance", initiale: "Formation initiale avec stages", distance: "Formation à distance", peuimporte: "Rythme indifférent" }[ans.q7];
    if (alt) items.push(["calendar", alt]);
    items.push(["pin", regionsWanted() ? ans.q8.map((r) => (r === "metro" ? "France métropolitaine" : r === "outremer" ? "Outre-mer" : r)).join(", ") : "Partout en France"]);
    if (ans.q9) items.push(["coins", BUDGET.find((b) => b[0] === ans.q9)[1]]);
    return items;
  }
  // « Programme Grande École – Finance » -> titre + spécialisation
  function splitTitle(t) {
    const m = t.match(/^(.+?)\s+[–—]\s+(?:parcours\s+)?(.+)$/i) || t.match(/^(.+?),?\s+parcours\s+(.+)$/i);
    if (!m || m[2].length < 3 || /^(selon|plusieurs|voir|au choix)/i.test(m[2])) return [t, ""];
    return [m[1], m[2].charAt(0).toUpperCase() + m[2].slice(1)];
  }
  function renderResults() {
    setView("results");
    const { results, excluded, excludedAll } = compute();
    A.track("view_search_results", { results_source: "questionnaire", results_count: results.length }, { once: true, key: "quiz-" + runId, pageView: true });
    const all = steps();
    const top = results.slice(0, shown);
    const EXCL = { lieu: "La localisation", type: "Le type d'établissement", reco: "La reconnaissance du diplôme", alternance: "Le rythme de formation", budget: "Le budget", admission: "Les épreuves d'admission", acces: "L'entrée à Bac+4 ou en M2" };
    const STEP_OF = { lieu: "q8", type: "q6", reco: "q6", alternance: "q7", budget: "q9", admission: "q10" };
    const limiting = Object.entries(excluded).filter(([k, n]) => n > 0 && STEP_OF[k]).sort((a, b) => b[1] - a[1]);
    const blocking = Object.entries(excludedAll).filter(([k, n]) => n > 0 && STEP_OF[k]).sort((a, b) => b[1] - a[1]);
    const viaAlt = results.some((r) => r.viaAlt);

    root.innerHTML = `
      <header class="dest-head">
        ${compassSvg("dest-head__compass", 32)}
        <h1 class="q-title" tabindex="-1">Tes destinations</h1>
        <p class="dest-head__lead">Découvre les formations qui correspondent le mieux à ton profil.</p>
      </header>
      <div class="dest-grid">
        <aside class="dest-card" aria-labelledby="carte-titre">
          <div class="dest-card__paper" style="clip-path:${paperPolygon()}">
            <h2 id="carte-titre">Ma carte d'orientation</h2>
            <ul class="dest-profile">${profileItems().map(([ic, t]) => `<li>${icon(ic)}<span>${esc(t)}</span></li>`).join("")}</ul>
            <div class="dest-edit"><span>Ajuster une étape</span>${all.map((s, i) => `<button type="button" class="dest-edit__chip" data-goto="${i}">${esc(stepLabel(s.id))}</button>`).join("")}</div>
            <button type="button" class="btn btn--ghost btn--small" data-restart>${icon("route")}Explorer un nouveau chemin</button>
            ${carnetSvg}
          </div>
        </aside>
        <section class="dest-list" aria-labelledby="chemins-titre">
          <h2 id="chemins-titre">Les chemins qui te correspondent</h2>
          ${results.length ? `<p class="dest-count"><strong>${results.length}</strong> ${results.length > 1 ? "formations retenues" : "formation retenue"}, de la plus compatible à la moins compatible.</p>
            <ol class="r-list">${top.map((r, i) => resultCard(r, i)).join("")}</ol>
            ${results.length > shown ? `<div class="load-more"><button type="button" class="btn btn--ghost" data-more>Afficher ${Math.min(MORE, results.length - shown)} destinations de plus</button></div>` : ""}`
          : `<div class="r-empty">
              <h3>Aucune formation ne réunit tous tes critères</h3>
              <p>Voici ce qui limite le plus tes résultats. Rien n'est élargi sans ton accord :</p>
              <ul class="r-limits">${blocking.slice(0, 5).map(([k, n]) => `<li><span><strong>${EXCL[k]}</strong> écarte ${plural(n, "formation", "formations")} sur ${D.formations.length}.</span> <button type="button" class="btn btn--small btn--ghost" data-goto-step="${STEP_OF[k]}">Élargir ce critère</button></li>`).join("")}</ul>
              <p>Par exemple : choisis « Peu importe » pour la reconnaissance ou le rythme, ou ajoute une région voisine.</p>
            </div>`}
          ${results.length && limiting.length ? `<p class="q-foot">Écartées pour un seul critère : ${limiting.slice(0, 3).map(([k, n]) => `${EXCL[k].toLowerCase()} (${n})`).join(", ")}. <button type="button" class="linkish" data-goto-step="${STEP_OF[limiting[0][0]]}">Élargir</button></p>` : ""}
          ${viaAlt ? `<p class="q-foot">Avec ton budget, les écoles privées apparaissent seulement en alternance : l'entreprise prend alors en charge les frais de formation.</p>` : ""}
          <p class="q-foot">Le score compare tes réponses aux informations du catalogue ATLAS (domaines, spécialisations, secteurs, missions, parcours). Une information absente n'est jamais comptée comme favorable. Vérifie toujours les conditions sur le site officiel.</p>
        </section>
      </div>`;
    A.refreshFavs();
  }
  function stepLabel(id) {
    return { q1: "Parcours", q2: "Domaines", q3: "Spécialisations", q4: "Secteurs", q5: "Missions", q6: "Type de formation", q7: "Alternance", q8: "Lieu", q9: "Budget", q10: "Admission" }[id];
  }
  function resultCard({ f, e, pct }, i) {
    const ring = 2 * Math.PI * 22;
    const [main, spec] = splitTitle(f.titre);
    const tr = A.enFr(f.titre);
    return `<li class="r-card ${i === 0 ? "r-card--first" : ""}">
      ${i === 0 ? `<span class="r-note" aria-hidden="true"><span class="script">ton meilleur cap</span><svg viewBox="0 0 60 40"><path d="M4 6c14 2 30 8 40 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><path d="M38 26l6 5 2-8" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span>` : ""}
      <div class="r-score" aria-label="Compatibilité ${pct} %">
        <svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="22" fill="none" stroke="#e6dcc8" stroke-width="4"/><circle cx="26" cy="26" r="22" fill="none" stroke="${pct >= 80 ? "#244536" : pct >= 60 ? "#D47745" : "#5f8494"}" stroke-width="4" stroke-linecap="round" stroke-dasharray="${(ring * pct / 100).toFixed(1)} ${ring.toFixed(1)}" transform="rotate(-90 26 26)"/></svg>
        <strong>${pct}%</strong><span>compatibilité</span>
      </div>
      <div class="r-main">
        <div class="r-school">${A.logoBox(e)}<span>${esc(e.nom)}</span></div>
        <h3 class="r-title"><a href="formation.html?id=${f.id}">${esc(main)}</a></h3>
        ${spec ? `<p class="r-spec">Spécialisation : <strong>${esc(spec)}</strong></p>` : ""}
        ${tr ? `<p class="ftrad">En français : ${esc(tr)}</p>` : ""}
        <p class="r-meta">${icon("pin", "inline-ico")}${esc(f.lieu)}</p>
        <div class="fcard__chips"><span class="chip chip--vert">${esc(f.diplomeLabel)}</span><span class="chip">${esc(f.reconnaissance)}</span>${A.altChip(f.alternance.statut, f.alternance.label)}</div>
      </div>
      <div class="r-side">
        ${A.favBtn("formation", f.id, f.titre)}
        <button type="button" class="btn btn--small btn--ghost" data-compare="${f.id}">Comparer</button>
        <a class="btn btn--small" href="formation.html?id=${f.id}">Voir la formation</a>
      </div>
    </li>`;
  }

  /* ------------------------------------------------------------------
     Interactions
     ------------------------------------------------------------------ */
  function toggle(qid, v) {
    const multi = Array.isArray(ans[qid]);
    if (!multi) ans[qid] = v;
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
    // mise à jour sur place : rien n'est redessiné, aucune animation rejouée
    $$(`.q-opt[data-q="${qid}"]`, root).forEach((b) => {
      const on = Array.isArray(ans[qid]) ? ans[qid].includes(b.dataset.v) : ans[qid] === b.dataset.v;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-checked", String(on));
    });
    const s = steps()[step];
    const nx = $("[data-nav='next']", root);
    if (nx && s) nx.disabled = !answered(s);
  }
  const top0 = () => window.scrollTo({ top: Math.max(0, section.offsetTop - 80), behavior: reduced ? "auto" : "smooth" });
  root.addEventListener("click", (e) => {
    interacted = true;
    if (e.target.closest("[data-start]")) { A.track("questionnaire_start", { quiz_name: "atlas_orientation" }); step = 0; save(); renderStep({ unfold: true }); top0(); return; }
    const o = e.target.closest(".q-opt");
    if (o) return toggle(o.dataset.q, o.dataset.v);
    const mo = e.target.closest("[data-more-opts]");
    if (mo) {
      expanded.add(mo.dataset.moreOpts);
      $$(".q-opt[hidden]", root).forEach((b, i) => { b.hidden = false; if (i === 0) b.focus(); });
      mo.remove();
      return;
    }
    const nav = e.target.closest("[data-nav]");
    if (nav) {
      const all = steps();
      if (nav.dataset.nav === "prev") {
        if (step === 0) { renderIntro(); save(); top0(); return; }
        step--;
      } else if (step < all.length - 1) step++;
      else {
        view = "results"; shown = FIRST; save(); runId++;
        // conversion principale : aucune réponse n'est transmise, seulement le nombre de résultats
        A.track("questionnaire_complete", { quiz_name: "atlas_orientation", results_count: compute().results.length });
        renderResults(); top0(); return;
      }
      save();
      renderStep();
      top0();
      return;
    }
    const g = e.target.closest("[data-goto]");
    if (g) { step = +g.dataset.goto; save(); renderStep({ unfold: true }); top0(); return; }
    const gs = e.target.closest("[data-goto-step]");
    if (gs) { const i = steps().findIndex((s) => s.id === gs.dataset.gotoStep); step = Math.max(0, i); save(); renderStep({ unfold: true }); top0(); return; }
    if (e.target.closest("[data-restart]")) {
      ans = EMPTY(); step = 0; expanded.clear(); view = "intro"; save(); renderIntro(); top0(); return;
    }
    if (e.target.closest("[data-more]")) {
      const n = $$(".r-card", root).length;
      shown += MORE; renderResults();
      const next = $$(".r-card", root)[n];
      if (next) { const a = $(".r-title a", next); if (a) a.focus({ preventScroll: false }); }
      return;
    }
    const c = e.target.closest("[data-compare]");
    if (c) {
      const id = c.dataset.compare;
      if (!A.Carnet.has("formation", id)) A.Carnet.toggle("formation", id);
      const list = (A.Carnet.state.compare || []).filter((x) => x !== id);
      list.push(id);
      A.Carnet.state.compare = list.slice(-3);
      A.Carnet.save();
      A.toast(`Ajouté à tes comparaisons (${A.Carnet.state.compare.length}/3)`, false);
      if (A.Carnet.state.compare.length >= 2) A.openCarnet("comparaisons");
    }
  });
  root.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.classList.contains("q-title")) {
      const next = $("[data-nav='next']", root);
      if (next && !next.disabled) next.click();
    }
  });

  if (view === "results") renderResults();
  else if (view === "map") renderStep();
  else renderIntro();
})();
