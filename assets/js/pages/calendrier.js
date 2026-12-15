/* ATLAS — script de la page calendrier.html */
(function () {
  var A = window.ATLAS, esc = A.esc, cat = "Tous";
  var MOIS = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
  var cats = ["Tous", "ECRICOME", "Passerelle", "AST", "Mon Master"];
  function render() {
    document.getElementById("cats").innerHTML = cats.map(function (c) { return '<button type="button" class="filter-chip" data-c="' + c + '" aria-pressed="' + (c === cat) + '">' + c + "</button>"; }).join("");
    var groups = {};
    A.DATES.filter(function (d) { return cat === "Tous" || d.cat === cat; }).forEach(function (d) {
      var k = d.d.slice(0, 7); (groups[k] = groups[k] || []).push(d);
    });
    document.getElementById("cal").innerHTML = Object.keys(groups).sort().map(function (k) {
      var y = k.slice(0, 4), m = +k.slice(5, 7) - 1;
      return '<div class="cal-month"><h2>' + MOIS[m] + " " + y + '</h2><ul class="cal-list">' + groups[k].map(function (it) {
        var r = A.relTag(it);
        return '<li class="' + (r.past ? "is-past" : "") + '"><div class="tl-date">' + A.dateLabel(it) + '</div><div class="tl-body"><span class="cal-cat">' + esc(it.cat) + "</span><strong>" + esc(it.t) + "</strong>" + (it.info ? "<small>" + esc(it.info) + "</small>" : "") + (it.url ? ' <small><a href="' + it.url + '" target="_blank" rel="noopener">Site officiel</a></small>' : "") + '</div><span class="tl-tag ' + r.cls + '">' + (it.approx ? "≈ " : "") + r.txt + "</span></li>";
      }).join("") + "</ul></div>";
    }).join("");
  }
  document.addEventListener("click", function (e) { var b = e.target.closest("[data-c]"); if (b) { cat = b.dataset.c; render(); } });
  render();
})();
