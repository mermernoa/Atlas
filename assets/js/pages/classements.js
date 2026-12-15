/* ATLAS — script de la page classements.html */
(function () {
  var A = window.ATLAS, esc = A.esc;
  var pin = function (c) { return '<svg viewBox="0 0 44 52" aria-hidden="true"><path d="M22 1C10.4 1 1 10.2 1 21.6 1 36 22 51 22 51s21-15 21-29.4C43 10.2 33.6 1 22 1z" fill="' + c + '"/></svg>'; };
  document.getElementById("top-list").innerHTML = A.D.top20.map(function (id, i) {
    var e = A.ecoles.get(id); if (!e) return "";
    return '<li class="top-item"><a href="ecole.html?id=' + id + '"><span class="rank">' + pin(i < 3 ? "#D47745" : i < 10 ? "#244536" : "#7197A5") + (i + 1) + '</span>' + A.logoBox(e) + '<span><strong>' + esc(e.nom) + '</strong><small>' + esc(A.villesLabel(e, 3)) + '</small></span>' + A.icon("arrow", "go") + '</a></li>';
  }).join("");
})();
