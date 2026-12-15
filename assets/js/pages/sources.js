/* ATLAS — script de la page sources.html */
(function () {
  var ul = document.getElementById("credits-list");
  if (!ul || !window.ATLAS_DATA) return;
  var esc = function (t) { return String(t || "").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var item = function (kind, c) { return '<a href="' + esc(c.url) + '" target="_blank" rel="noopener">' + kind + "</a> : " + esc(c.auteur || "auteur non indiqué") + " · " + esc(c.licence); };
  var rows = [];
  window.ATLAS_DATA.ecoles.forEach(function (e) {
    if (!e.credits) return;
    var parts = [];
    if (e.credits.logo) parts.push(item("logo", e.credits.logo));
    (e.credits.photos || []).forEach(function (c, i) { parts.push(item("photo" + (e.credits.photos.length > 1 ? " " + (i + 1) : ""), c)); });
    rows.push([e.nom, '<li><strong>' + esc(e.nom) + "</strong> — " + parts.join(" ; ") + "</li>"]);
  });
  rows.sort(function (a, b) { return a[0].localeCompare(b[0], "fr"); });
  ul.innerHTML = rows.map(function (r) { return r[1]; }).join("");
  if (!rows.length) document.getElementById("credits").hidden = true;
})();
