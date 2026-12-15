/* ATLAS — script de la page diplomes.html */
(function () {
  var A = window.ATLAS, icon = A.icon;
  var Y = function (t) { return '<span class="yes">' + icon("check") + t + "</span>"; };
  var N = function (t) { return '<span class="no">' + icon("x") + t + "</span>"; };
  var M = function (t) { return '<span class="mid">' + icon("tilde") + t + "</span>"; };
  var cols = [
    ["Master", "université · IAE"],
    ["Programme Grande École", "école de commerce"],
    ["MSc", "Master of Science"],
    ["Mastère", "école privée"],
    ["Mastère Spécialisé", "label CGE"],
    ["MBA", "école ou université"]
  ];
  var rows = [
    ["Délivré par", ["Une université ou un IAE", "Une école de commerce reconnue", "Une école (diplôme d'établissement)", "Une école privée", "Une école membre de la Conférence des grandes écoles", "Une école ou une université"]],
    ["Niveau", ["Bac+5", "Bac+5", "Bac+5 (programme de 1 à 2 ans)", "Bac+5", "Bac+6 : il se prépare après un Bac+5", "Bac+5 ou plus"]],
    ["Grade de Master", [Y("Oui"), Y("Oui, si le diplôme est visé avec grade"), M("Seulement pour certains programmes"), N("Non"), N("Non"), N("Non, sauf exception")]],
    ["Reconnaissance", ["Diplôme national, inscrit de droit au RNCP niveau 7", "Diplôme visé par l'État, RNCP niveau 7", "Titre RNCP 7 et/ou label CGE selon le programme", "Titre professionnel RNCP niveau 7", "Label de la Conférence des grandes écoles", "Titre RNCP 7 pour certains, label privé pour d'autres"]],
    ["Accès après le BUT TC", [Y("En M1, via Mon Master"), Y("En 1re année de master, par admission parallèle"), M("Souvent, mais certains exigent un Bac+4"), Y("En 4e année"), N("Non, un Bac+5 est requis"), M("Souvent avec de l'expérience")]],
    ["Coût d'une année", ["Frais universitaires : quelques centaines d'euros", "Élevé : souvent plus de 10 000 €", "Élevé : souvent plus de 10 000 €", "Plusieurs milliers d'euros", "Élevé", "Très variable"]],
    ["Alternance", [Y("Fréquente"), Y("Fréquente"), M("Selon le programme"), Y("Très fréquente"), M("Plus rare"), M("Selon le programme")]],
    ["Poursuite en doctorat", [Y("Oui"), Y("Oui"), M("Si grade de Master"), N("Non"), N("Non"), N("Non")]]
  ];
  document.getElementById("compare").innerHTML =
    "<thead><tr><th></th>" + cols.map(function (c) { return "<th>" + c[0] + "<small>" + c[1] + "</small></th>"; }).join("") + "</tr></thead><tbody>" +
    rows.map(function (r) { return "<tr><th scope=\"row\">" + r[0] + "</th>" + r[1].map(function (c) { return "<td>" + c + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody>";

  var faq = [
    ["Le BUT TC permet-il d'entrer directement en master ?", "Oui. Le BUT confère le grade de licence : vous pouvez candidater en première année de master (M1) à l'université ou en IAE via Mon Master, et en première année du cycle master des écoles par admission parallèle. L'admission n'est jamais automatique : chaque formation sélectionne sur dossier, tests et entretien."],
    ["Un mastère vaut-il un master aux yeux d'un employeur ?", "Pour un recrutement en entreprise, un mastère enregistré au RNCP niveau 7 est reconnu comme un Bac+5 et s'appuie souvent sur une forte expérience en alternance. La différence se fait surtout pour la poursuite d'études (doctorat), les concours de la fonction publique et les équivalences à l'étranger, où le grade de Master compte."],
    ["Quelle différence entre « Mastère » et « Mastère Spécialisé » ?", "Le mastère est un titre professionnel Bac+5 délivré par une école privée. Le Mastère Spécialisé® est un label de la Conférence des grandes écoles pour une formation de spécialisation suivie après un Bac+5 : il ne s'adresse donc pas directement aux diplômés de BUT."],
    ["Un MSc, c'est un master ?", "Pas forcément. MSc signifie Master of Science : c'est un diplôme d'établissement. Il peut être enregistré au RNCP niveau 7, labellisé par la Conférence des grandes écoles, et parfois conférer le grade de Master. Regardez la mention exacte sur la fiche du programme."],
    ["Qu'est-ce que la plateforme Mon Master ?", "C'est la plateforme nationale de candidature en première année de master à l'université et en IAE. Les candidatures se déposent généralement de mi-février à mi-mars, puis les réponses arrivent en juin. Les écoles de commerce et de communication ont leurs propres procédures."],
    ["L'alternance change-t-elle le diplôme obtenu ?", "Non. Le diplôme est le même en formation initiale ou en alternance. L'alternance permet surtout de financer ses études (frais pris en charge par l'entreprise) et d'acquérir une expérience professionnelle."]
  ];
  document.getElementById("faq-list").innerHTML = faq.map(function (q, i) {
    return "<details" + (i === 0 ? " open" : "") + "><summary>" + q[0] + icon("plus") + "</summary><div>" + q[1] + "</div></details>";
  }).join("");
  A.reveal();
})();
