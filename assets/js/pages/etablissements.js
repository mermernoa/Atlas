/* ATLAS — script de la page etablissements.html */
(function () {
  var A = window.ATLAS, D = A.D, $ = A.$, esc = A.esc;
  var p = A.params;
  var state = { zone: p.get("zone") || "france", type: p.get("type") || "", q: p.get("q") || "" };
  if (!A.ZONES.some(function (z) { return z.id === state.zone; })) state.zone = "france";
  $("#lead").textContent = D.ecoles.length + " établissements accessibles après un BUT TC, avec leurs campus, leurs formations et leurs liens officiels.";
  $("#dir-q").value = state.q;
  function chips() {
    $("#zones").innerHTML = A.ZONES.map(function (z) {
      var n = D.ecoles.filter(function (e) { return A.inZone(e, z.id); }).length;
      return '<button type="button" class="filter-chip" data-zone="' + z.id + '" aria-pressed="' + (state.zone === z.id) + '">' + z.label + ' <span class="n">' + n + '</span></button>';
    }).join("");
    $("#types").innerHTML = '<button type="button" class="filter-chip" data-type="" aria-pressed="' + (!state.type) + '">Tous les types</button>' + Object.keys(A.TYPE_META).map(function (k) {
      return '<button type="button" class="filter-chip" data-type="' + k + '" aria-pressed="' + (state.type === k) + '"><span class="dot" style="--c:' + A.TYPE_META[k].color + '">' + A.icon(A.TYPE_META[k].icon) + '</span>' + A.TYPE_META[k].pluriel + '</button>';
    }).join("");
  }
  function render() {
    var q = A.fold(state.q);
    var list = D.ecoles.filter(function (e) {
      if (!A.inZone(e, state.zone)) return false;
      if (state.type && e.type !== state.type) return false;
      if (q && A.fold(e.nom + " " + e.court + " " + A.villesLabel(e, 20)).indexOf(q) < 0) return false;
      return true;
    }).sort(function (a, b) { return a.nom.localeCompare(b.nom, "fr"); });
    $("#count").innerHTML = "<strong>" + list.length + "</strong> " + (list.length > 1 ? "établissements" : "établissement");
    var zoneId = state.zone === "amiens" ? "amiens" : null;
    $("#grid").innerHTML = list.length ? list.map(function (e) { return A.schoolCard(e, { ville: zoneId }); }).join("") : '<div class="empty-state">Aucun établissement ne correspond. Essayez une autre zone ou un autre type.</div>';
    var u = new URLSearchParams();
    if (state.zone !== "france") u.set("zone", state.zone);
    if (state.type) u.set("type", state.type);
    if (state.q) u.set("q", state.q);
    A.keepCampaignParams(u);
    history.replaceState(null, "", u.toString() ? "?" + u : location.pathname);
    A.refreshFavs();
  }
  document.addEventListener("click", function (e) {
    var z = e.target.closest("[data-zone]"); if (z) { state.zone = z.dataset.zone; chips(); render(); }
    var t = e.target.closest("#types [data-type]"); if (t) { state.type = t.dataset.type; chips(); render(); }
  });
  $("#dir-q").addEventListener("input", function (e) { state.q = e.target.value.trim(); render(); });
  $("#dir-search").addEventListener("submit", function (e) { e.preventDefault(); });
  chips(); render();
})();
