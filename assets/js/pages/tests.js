/* ATLAS — script de la page tests.html */
(function () {
  var A = window.ATLAS, esc = A.esc;
  var rows = A.D.ecoles.filter(function (e) { return e.admission; })
    .sort(function (a, b) { return (a.rang || 99) - (b.rang || 99); })
    .map(function (e) {
      var tests = e.admission.tests.map(function (t) {
        var label = t === "Anglais" ? "Test d'anglais" : t;
        var cls = t === "Tage Mage" ? "chip--terra" : "chip--ardoise";
        return '<span class="chip ' + cls + '">' + esc(label) + "</span>";
      }).join(" ") || '<span class="chip">Dossier + entretien</span>';
      return "<tr><td><a href=\"ecole.html?id=" + e.id + "\">" + A.logoBox(e) + esc(e.nom) + "</a></td><td>" + tests + "</td><td>" + esc(e.admission.voie) + "</td></tr>";
    });
  rows.push('<tr><td><strong>IAE</strong> (réseau IAE France)</td><td><span class="chip chip--ardoise">Score IAE Message</span> <span class="chip">selon les parcours</span></td><td>Candidature en M1 sur Mon Master ; certains parcours demandent le Score IAE Message.</td></tr>');
  rows.push('<tr><td><strong>Écoles de communication</strong></td><td><span class="chip">Dossier + entretien</span></td><td>Candidature directe : dossier, tests écrits ou épreuve créative selon l\'école, entretien de motivation.</td></tr>');
  document.getElementById("req").innerHTML = "<thead><tr><th>Établissement</th><th>Tests</th><th>Voie d'admission après un Bac+3</th></tr></thead><tbody>" + rows.join("") + "</tbody>";
  A.reveal();
})();
