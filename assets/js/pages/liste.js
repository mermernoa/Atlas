/* ATLAS — script de la page liste.html */
(function () {
  var A = window.ATLAS, D = A.D, esc = A.esc;
  var order = ["commerce", "communication", "iae", "universite", "specialisee", "autre"];
  document.getElementById("lead").textContent = D.formations.length + " formations dans " + D.ecoles.length + " établissements, classées par type d'établissement puis par école. Chaque ligne mène à la fiche détaillée.";
  var rows = D.formations.slice().sort(function (a, b) {
    var ea = A.ecoles.get(a.ecole), eb = A.ecoles.get(b.ecole);
    return order.indexOf(ea.type) - order.indexOf(eb.type) || ea.nom.localeCompare(eb.nom, "fr") || a.titre.localeCompare(b.titre, "fr");
  });
  var text = new Map(rows.map(function (f) { var e = A.ecoles.get(f.ecole); return [f.id, A.fold(f.titre + " " + e.nom + " " + e.court + " " + f.lieu + " " + f.diplomeLabel)]; }));
  function render(q) {
    q = A.fold(q || "");
    var html = "", cur = null, n = 0;
    rows.forEach(function (f) {
      if (q && text.get(f.id).indexOf(q) < 0) return;
      var e = A.ecoles.get(f.ecole);
      if (e.type !== cur) { cur = e.type; html += '<tr class="group"><th colspan="6">' + A.TYPE_META[cur].pluriel + "</th></tr>"; }
      n++;
      html += "<tr><td><a href=\"formation.html?id=" + f.id + "\">" + esc(f.titre) + "</a></td><td><a href=\"ecole.html?id=" + e.id + "\">" + esc(e.court) + "</a></td><td class=\"hide-sm\">" + esc(f.lieu) + "</td><td class=\"hide-sm\">" + esc(f.diplomeLabel) + "<br><small>" + esc(f.reconnaissance) + "</small></td><td>" + esc(f.alternance.label) + "</td><td class=\"hide-sm\">" + esc(f.acces.label || "Non précisé") + "</td></tr>";
    });
    document.getElementById("rows").innerHTML = html || '<tr><td colspan="6">Aucune formation ne correspond à ce filtre.</td></tr>';
    document.getElementById("count").innerHTML = "<strong>" + n + "</strong> formations";
  }
  document.getElementById("lq").addEventListener("input", function (e) { render(e.target.value); });
  render("");
})();

/* gestionnaires sortis du HTML (CSP sans script en ligne) */
document.querySelectorAll("form.search").forEach(function (el) { el.addEventListener("submit", function (ev) { ev.preventDefault(); }); });
document.querySelectorAll("[data-print]").forEach(function (el) { el.addEventListener("click", function () { window.print(); }); });
