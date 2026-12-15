/* ATLAS — script de la page ressources.html */
(function () {
  var A = window.ATLAS, esc = A.esc, icon = A.icon;
  var G = [
    ["Plateformes de candidature", [
      ["Mon Master", "https://www.monmaster.gouv.fr/", "Candidater en master à l'université et en IAE.", "graduation"],
      ["ECRICOME", "https://www.ecricome.org/", "Concours Tremplin Bac+3 : EM Strasbourg, KEDGE, NEOMA.", "award"],
      ["Concours Passerelle", "https://grande-ecole.passerelle-esc.com/", "Admissions parallèles en Programme Grande École.", "route"],
    ]],
    ["Tests", [
      ["TAGE MAGE", "https://www.tagemage.fr/", "Inscription, sessions et entraînement officiel.", "puzzle"],
      ["TOEIC — ETS Global", "https://www.etsglobal.org/fr/fr", "Inscription au TOEIC Listening & Reading.", "language"],
      ["Score IAE Message", "https://www.iae-message.fr/", "Le test demandé par de nombreux IAE.", "file"],
    ]],
    ["S'orienter", [
      ["ONISEP", "https://www.onisep.fr/", "Fiches métiers, formations et diplômes.", "book"],
      ["IAE France", "https://www.iae-france.fr/", "Le catalogue des masters des IAE.", "columns"],
      ["France Compétences", "https://www.francecompetences.fr/", "Le répertoire RNCP et le niveau officiel des titres.", "award"],
      ["La bonne alternance", "https://labonnealternance.apprentissage.beta.gouv.fr/", "Offres et entreprises qui recrutent en alternance.", "briefcase"],
      ["Portail de l'alternance", "https://www.alternance.emploi.gouv.fr/", "Contrats, rémunération, simulateur officiel.", "briefcase"],
    ]],
    ["Fonction publique", [
      ["Choisir le service public", "https://choisirleservicepublic.gouv.fr/", "Offres d'emploi et concours des trois fonctions publiques.", "columns"],
      ["fonction-publique.gouv.fr", "https://www.fonction-publique.gouv.fr/", "Catégories, conditions d'accès, équivalences.", "info"],
      ["Devenir enseignant", "https://www.devenirenseignant.gouv.fr/", "Le CRPE et la formation des enseignants.", "graduation"],
      ["CNFPT", "https://www.cnfpt.fr/", "Métiers et concours de la fonction publique territoriale.", "map"],
    ]],
  ];
  document.getElementById("groups").innerHTML = G.map(function (g) {
    return '<div style="margin-bottom:44px"><h2 style="font-size:clamp(1.5rem,2.6vw,2rem);margin-bottom:16px">' + g[0] + '</h2><div class="stamps">' + g[1].map(function (s) {
      return '<a class="stamp" href="' + s[1] + '" target="_blank" rel="noopener"><div class="stamp__in"><div class="stamp__top"><span class="stamp__ico">' + icon(s[3]) + "</span><h3>" + esc(s[0]) + "</h3></div><p>" + esc(s[2]) + '</p><span class="stamp__url">' + icon("external") + esc(new URL(s[1]).hostname.replace(/^www\./, "")) + "</span></div></a>";
    }).join("") + "</div></div>";
  }).join("") + '<div class="callout"><strong>Préparer les entretiens.</strong> Relisez la page <a href="admissions.html">Comprendre les admissions</a> et utilisez l\'onglet « Mon parcours » de votre carnet pour suivre chaque candidature.</div>';
})();
