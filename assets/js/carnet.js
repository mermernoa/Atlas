/* ATLAS — page « Mon carnet de bord » */
(function () {
  "use strict";
  const A = window.ATLAS;
  const { D, $, $$, esc, icon, plural, TYPE_META, Carnet, STATUTS } = A;
  const S = Carnet.state;
  const STATUS_COLOR = { explorer: "#7197A5", preparer: "#d9a24a", envoyee: "#D47745", admis: "#3f8a5f" };

  const CHECK = [
    ["monmaster", "M’inscrire sur la plateforme Mon Master", "Pour les masters universitaires et les IAE"],
    ["toeic", "Passer le TOEIC", "Score sur 990", "toeic"],
    ["tage", "Passer le Tage Mage", "Score sur 600", "tage"],
    ["liste", "Choisir au moins 5 écoles ou formations cibles", "Avec l'étoile ☆ sur la carte ou le catalogue"],
    ["cv", "Mettre à jour mon CV", "Stages, alternance, projets du BUT"],
    ["lettre", "Rédiger une lettre de motivation type", "À adapter à chaque formation"],
    ["concours", "M'inscrire aux concours", "ECRICOME, Passerelle, admissions sur titre…"],
    ["jpo", "Aller à des journées portes ouvertes", "En présentiel ou en ligne"],
    ["oraux", "Préparer les entretiens de motivation", "Projet professionnel, motivations, anglais"],
    ["alternance", "Trouver une entreprise pour l'alternance", "Si vous visez un cursus en alternance"],
  ];

  /* ---------- Profil ---------- */
  const prenom = $("#prenom");
  prenom.value = S.profil.prenom || "";
  const avatar = () => {
    const p = (S.profil.prenom || "").trim();
    $("#avatar").innerHTML = p ? esc(p[0].toUpperCase()) : A.logoMark({ a: "#fff", ring: "#fff" }).replace("<svg ", '<svg width="56" height="56" ');
  };
  prenom.addEventListener("input", () => { S.profil.prenom = prenom.value; Carnet.save(); avatar(); });
  avatar();

  /* ---------- Statistiques + anneau ---------- */
  function stats() {
    const all = [...Object.values(S.ecoles), ...Object.values(S.formations)];
    const sent = all.filter((x) => x.statut === "envoyee" || x.statut === "admis").length;
    const admis = all.filter((x) => x.statut === "admis").length;
    $("#stats").innerHTML = [
      [Object.keys(S.ecoles).length, "écoles favorites"],
      [Object.keys(S.formations).length, "formations repérées"],
      [sent, "candidatures envoyées"],
      [admis, "admissions"],
    ].map(([n, l]) => `<div class="stat-card"><strong>${n}</strong><span>${l}</span></div>`).join("");
    const done = CHECK.filter(([k]) => S.checklist[k]).length;
    const pct = done / CHECK.length;
    const C = 2 * Math.PI * 50;
    $("#ring").innerHTML = `<circle cx="60" cy="60" r="50" fill="none" stroke="rgba(245,240,230,.18)" stroke-width="10"/>
      <circle cx="60" cy="60" r="50" fill="none" stroke="#D47745" stroke-width="10" stroke-linecap="round" stroke-dasharray="${(C * pct).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 60 60)" style="transition:stroke-dasharray .8s var(--ease)"/>
      <text x="60" y="58" text-anchor="middle" font-family="Archivo, sans-serif" font-weight="900" font-size="26" fill="#F5F0E6">${Math.round(pct * 100)}%</text>
      <text x="60" y="78" text-anchor="middle" font-family="DM Sans, sans-serif" font-size="10" fill="rgba(245,240,230,.75)">checklist</text>`;
  }

  /* ---------- Favoris ---------- */
  const statusSelect = (kind, id, v) => `<label class="sr-only" for="st-${kind}-${id}">Statut</label><select class="status-select" id="st-${kind}-${id}" data-status data-kind="${kind}" data-id="${id}">${Object.entries(STATUTS).map(([k, l]) => `<option value="${k}" ${v.statut === k ? "selected" : ""}>${l}</option>`).join("")}</select>`;
  const empty = (txt, href, cta) => `<div class="empty-state" style="grid-column:1/-1">${A.compassRoseSVG(70)}<h3 style="margin-top:8px">${txt}</h3><p style="margin:10px 0 16px">Cliquez sur l'étoile ☆ d'une école ou d'une formation pour l'ajouter ici.</p><a class="btn btn--small" href="${href}">${cta}</a></div>`;

  function favs() {
    const ecs = Object.entries(S.ecoles).map(([id, v]) => ({ id, v, e: A.ecoles.get(id) })).filter((x) => x.e).sort((a, b) => a.v.ajoute - b.v.ajoute);
    $("#fav-ecoles").innerHTML = ecs.length ? ecs.map(({ id, v, e }) => `<article class="fav-card" style="border-left:4px solid ${STATUS_COLOR[v.statut] || "#7197A5"}">
        <div class="fav-card__top">${A.logoBox(e)}<div style="flex:1;min-width:0"><h3>${esc(e.nom)}</h3><small>${TYPE_META[e.type].label} · ${esc(A.villesLabel(e))}</small></div>${A.favBtn("ecole", id, e.court)}</div>
        ${A.admissionBlock(e, null)}
        <label class="sr-only" for="n-e-${id}">Notes sur ${esc(e.court)}</label>
        <textarea id="n-e-${id}" data-note data-kind="ecole" data-id="${id}" placeholder="Mes notes…">${esc(v.note || "")}</textarea>
        <div class="fav-card__foot">${statusSelect("ecole", id, v)}<a class="btn btn--small btn--ghost" href="ecole.html?id=${id}">Fiche ${icon("arrow")}</a></div>
      </article>`).join("") : empty("Aucune école pour l'instant", "index.html#carte", "Explorer la carte");

    const fos = Object.entries(S.formations).map(([id, v]) => ({ id, v, f: A.formations.get(id) })).filter((x) => x.f).sort((a, b) => a.v.ajoute - b.v.ajoute);
    $("#fav-formations").innerHTML = fos.length ? fos.map(({ id, v, f }) => { const e = A.ecoles.get(f.ecole); return `<article class="fav-card dom dom--${f.domaines[0]}" style="border-left:4px solid ${STATUS_COLOR[v.statut] || "#7197A5"}">
        <div class="fav-card__top">${A.logoBox(e)}<div style="flex:1;min-width:0"><h3>${esc(f.titre)}</h3><small>${esc(e.court)} · ${esc(f.lieu)}</small></div>${A.favBtn("formation", id, f.titre)}</div>
        <div class="fav-card__chips">${A.domChip(f.domaines[0])}<span class="chip chip--vert">${esc(f.diplomeLabel)}</span>${A.altChip(f.alternance.statut, f.alternance.label)}</div>
        ${A.admissionBlock(e, f)}
        <label class="sr-only" for="n-f-${id}">Notes</label>
        <textarea id="n-f-${id}" data-note data-kind="formation" data-id="${id}" placeholder="Mes notes…">${esc(v.note || "")}</textarea>
        <div class="fav-card__foot">${statusSelect("formation", id, v)}<a class="btn btn--small btn--ghost" href="formations.html?ecole=${e.id}&amp;open=${id}">Détails ${icon("arrow")}</a></div>
      </article>`; }).join("") : empty("Aucune formation repérée", "formations.html", "Parcourir les formations");
    A.refreshFavs();
  }

  /* ---------- Comparateur ---------- */
  let picked = [];
  function comparator() {
    const ids = Object.keys(S.formations).filter((id) => A.formations.has(id));
    picked = picked.filter((id) => ids.includes(id));
    if (!picked.length) picked = ids.slice(0, 3);
    $("#pick").innerHTML = ids.length ? ids.map((id) => { const f = A.formations.get(id); return `<button type="button" data-pick="${id}" aria-pressed="${picked.includes(id)}">${esc(A.ecoles.get(f.ecole).court)} · ${esc(f.titre.length > 46 ? f.titre.slice(0, 44) + "…" : f.titre)}</button>`; }).join("") : "";
    if (ids.length < 2) {
      $("#compare-out").innerHTML = `<div class="empty-state">${A.compassRoseSVG(70)}<h3 style="margin-top:8px">Ajoutez au moins deux formations à votre carnet</h3><p style="margin:10px 0 16px">Le comparateur affichera côte à côte le diplôme, la reconnaissance, l'alternance et l'accès après le BUT TC.</p><a class="btn btn--small" href="formations.html">Trouver des formations</a></div>`;
      return;
    }
    const fs = picked.map((id) => A.formations.get(id));
    const row = (label, fn) => `<tr><th scope="row">${label}</th>${fs.map((f) => `<td>${fn(f, A.ecoles.get(f.ecole))}</td>`).join("")}</tr>`;
    $("#compare-out").innerHTML = `<div class="table-wrap"><table class="compare" style="min-width:${260 + fs.length * 240}px">
      <thead><tr><th></th>${fs.map((f) => `<th>${esc(f.titre)}<small>${esc(A.ecoles.get(f.ecole).nom)}</small></th>`).join("")}</tr></thead>
      <tbody>
        ${row("Type", (f, e) => esc(TYPE_META[e.type].label))}
        ${row("Lieu", (f) => esc(f.lieu))}
        ${row("Domaine", (f) => f.domaines.map(A.domChip).join(" "))}
        ${row("Diplôme", (f) => `<strong style="font-weight:400;color:var(--vert)">${esc(f.diplomeLabel)}</strong><br><small>${esc(f.reconnaissance)}</small>`)}
        ${row("Alternance", (f) => A.altChip(f.alternance.statut, f.alternance.label) || "—")}
        ${row("Accès après le BUT TC", (f) => esc(f.acces.label || "—"))}
        ${row("Candidature", (f) => esc(f.candidature || "—"))}
        ${row("Statut", (f) => esc(STATUTS[(S.formations[f.id] || {}).statut] || ""))}
      </tbody></table></div>
      <div class="cmp-cards">${fs.map((f) => { const e = A.ecoles.get(f.ecole); return `<article class="cmp-card">
        <h3>${esc(f.titre)}</h3><p class="cmp-card__sub">${esc(e.nom)} · ${esc(f.lieu)}</p>
        <dl>
          <div><dt>Diplôme</dt><dd><strong>${esc(f.diplomeLabel)}</strong>${f.reconnaissance ? `<small>${esc(f.reconnaissance)}</small>` : ""}</dd></div>
          <div><dt>Type</dt><dd>${esc(TYPE_META[e.type].label)}</dd></div>
          <div><dt>Domaine</dt><dd class="cmp-card__chips">${f.domaines.map(A.domChip).join(" ")}</dd></div>
          <div><dt>Alternance</dt><dd>${A.altChip(f.alternance.statut, f.alternance.label) || "—"}</dd></div>
          <div><dt>Accès après le BUT TC</dt><dd>${esc(f.acces.label || "—")}</dd></div>
          <div><dt>Candidature</dt><dd>${esc(f.candidature || "—")}</dd></div>
          <div><dt>Statut</dt><dd>${esc(STATUTS[(S.formations[f.id] || {}).statut] || "")}</dd></div>
        </dl></article>`; }).join("")}</div>`;
  }

  /* ---------- Checklist ---------- */
  function checklist() {
    $("#check").innerHTML = CHECK.map(([k, l, sub, score]) => `<li><label>
      <input type="checkbox" data-check="${k}" ${S.checklist[k] ? "checked" : ""}>
      <span>${esc(l)}<br><small>${esc(sub)}</small></span>
      ${score ? `<span><span class="sr-only">Score ${esc(l)}</span><input class="score-input" type="number" min="0" max="${score === "toeic" ? 990 : 600}" placeholder="Score" data-score="${score}" value="${esc(S.scores[score] || "")}"></span>` : "<span></span>"}
    </label></li>`).join("");
  }

  /* ---------- Notes ---------- */
  $("#notes-area").value = S.notes || "";
  $("#notes-area").addEventListener("input", (e) => { S.notes = e.target.value; Carnet.save(); });

  /* ---------- Événements ---------- */
  document.addEventListener("change", (e) => {
    const t = e.target;
    if (t.matches("[data-status]")) { Carnet.update(t.dataset.kind, t.dataset.id, { statut: t.value }); }
    if (t.matches("[data-check]")) { S.checklist[t.dataset.check] = t.checked; Carnet.save(); }
  });
  document.addEventListener("input", (e) => {
    const t = e.target;
    if (t.matches("[data-note]")) { const b = Carnet.bucket(t.dataset.kind); if (b[t.dataset.id]) { b[t.dataset.id].note = t.value; try { localStorage.setItem("atlas.carnet.v1", JSON.stringify(S)); } catch (_) { /* */ } } }
    if (t.matches("[data-score]")) { S.scores[t.dataset.score] = t.value; Carnet.save(); }
  });
  document.addEventListener("click", (e) => {
    const p = e.target.closest("[data-pick]");
    if (p) {
      const id = p.dataset.pick;
      if (picked.includes(id)) picked = picked.filter((x) => x !== id);
      else { picked.push(id); if (picked.length > 3) picked.shift(); }
      if (!picked.length) picked = [id];
      comparator();
    }
  });
  $("#print").addEventListener("click", () => window.print());
  $("#wipe").addEventListener("click", () => {
    if (!confirm("Vider votre carnet ? Vos favoris, statuts, notes et checklist seront effacés de cet appareil.")) return;
    S.ecoles = {}; S.formations = {}; S.checklist = {}; S.scores = {}; S.notes = ""; S.profil = { prenom: "" };
    Carnet.save();
    location.reload();
  });

  // Re-rendu quand le carnet change ailleurs (étoile, livre…), sans perturber la saisie en cours
  let lastKeys = "";
  Carnet.on(() => {
    const keys = Object.keys(S.ecoles).join() + "|" + Object.keys(S.formations).join() + "|" + Object.values(S.ecoles).map((v) => v.statut).join() + Object.values(S.formations).map((v) => v.statut).join();
    stats();
    if (keys !== lastKeys) { lastKeys = keys; favs(); comparator(); }
  });

  stats();
  favs();
  comparator();
  checklist();
  lastKeys = Object.keys(S.ecoles).join() + "|" + Object.keys(S.formations).join() + "|" + Object.values(S.ecoles).map((v) => v.statut).join() + Object.values(S.formations).map((v) => v.statut).join();
})();
