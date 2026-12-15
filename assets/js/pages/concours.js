/* ATLAS — script de la page concours.html */
(function () {
  var A = window.ATLAS, esc = A.esc;
  var rows = A.D.ecoles.filter(function (e) { return e.admission; }).sort(function (a, b) { return (a.rang || 99) - (b.rang || 99); }).map(function (e) {
    return '<tr><td><a href="ecole.html?id=' + e.id + '" style="display:inline-flex;gap:10px;align-items:center">' + A.logoBox(e).replace('class="logo-box', 'style="width:48px;height:34px" class="logo-box') + esc(e.court) + '</a></td><td>' + esc(e.admission.voie) + '</td></tr>';
  });
  document.getElementById("req").innerHTML = "<thead><tr><th>Établissement</th><th>Voie d'admission après un Bac+3</th></tr></thead><tbody>" + rows.join("") + "</tbody>";
})();
