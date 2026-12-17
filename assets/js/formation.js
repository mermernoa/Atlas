/* ATLAS — fiche détaillée d'une formation */
(function () {
  "use strict";
  const A = window.ATLAS;
  const { D, $, esc, icon, plural, TYPE_META, params } = A;
  const main = $("#contenu");
  const f = A.formations.get(params.get("id"));
  if (!f) {
    main.innerHTML = `<section class="section"><div class="wrap empty-state">${A.compassRoseSVG(90)}<h2 style="font-size:2rem;margin:10px 0">Formation introuvable</h2><p>Le lien semble incomplet. Retrouvez toutes les formations dans le catalogue.</p><p><a class="btn" href="formations.html">Ouvrir le catalogue</a></p></div></section>`;
    return;
  }
  const e = A.ecoles.get(f.ecole);
  const m = TYPE_META[e.type];
  document.title = `${f.titre} · ${e.court} — ATLAS`;
  A.formationViewEvent(f.id, "fiche");
  const photo = e.photos[0];
  const publicFees = (e.type === "iae" || e.type === "universite" || e.id === "celsa") && e.id !== "dauphine";
  const DIPLOMA_TEXT = {
    master: "Diplôme national de master : reconnaissance académique complète (grade de master), inscrit de droit au RNCP niveau 7.",
    pge: "Diplôme d'école visé par l'État et conférant le grade de master lorsque le programme est reconnu.",
    msc: "Diplôme d'établissement (Master of Science). Il peut être enregistré au RNCP niveau 7 ou labellisé ; il ne confère le grade de master que pour certains programmes.",
    mastere: "Titre professionnel certifié de niveau 7 (Bac+5) enregistré au RNCP. Il ne confère pas le grade de master.",
    ms: "Label de la Conférence des grandes écoles, accessible après un Bac+5.",
    mba: "Programme de management ; certains MBA sont enregistrés au RNCP niveau 7.",
  };
  const altText = f.alternance.detail || ({ oui: "L'alternance est possible pour cette formation.", parcours: "L'alternance est proposée sur certains parcours ou spécialités : le rythme dépend de la spécialité choisie.", non: "Formation suivie à temps plein, avec stage.", nc: "Le rythme (formation initiale ou alternance) est précisé sur la page officielle de la formation." }[f.alternance.statut]);
  const others = (A.formationsParEcole.get(e.id) || []).filter((x) => x.id !== f.id).slice(0, 6);
  const similar = D.formations.filter((x) => x.ecole !== e.id && x.domaines[0] === f.domaines[0] && x.acces.code === "bac3")
    .sort((a, b) => (A.ecoles.get(a.ecole).rang || 99) - (A.ecoles.get(b.ecole).rang || 99)).slice(0, 4);
  const fav = A.Carnet.has("formation", f.id);

  main.innerHTML = `
    <section class="school-hero">
      ${photo ? `<div class="school-hero__bg"><img src="${photo.src}" alt="" aria-hidden="true"></div>${photo.credit ? `<small class="photo-credit photo-credit--hero">Photo : ${esc(photo.credit)}</small>` : ""}` : ""}
      <div class="wrap">
        ${A.logoBox(e, "logo-box--lg")}
        <div>
          <nav class="breadcrumb" aria-label="Fil d'Ariane"><a href="index.html">Accueil</a><span><a href="formations.html">Formations</a></span><span><a href="ecole.html?id=${e.id}">${esc(e.court)}</a></span></nav>
          <h1 style="font-size:clamp(1.9rem,4vw,3.2rem);max-width:22ch">${esc(f.titre)}</h1>
          ${A.enFr(f.titre) ? `<p class="ftrad ftrad--hero">En français : ${esc(A.enFr(f.titre))}</p>` : ""}
          <p style="margin:12px 0 0;color:rgba(245,240,230,.85)">${esc(e.nom)} · ${esc(f.lieu)}</p>
          <div class="chips">
            <span class="chip chip--vert" style="background:#F5F0E6;color:#244536;border-color:#F5F0E6">${esc(f.diplomeLabel)}</span>
            ${A.altChip(f.alternance.statut, f.alternance.label)}
            ${f.domaines.map(A.domChip).join("")}
          </div>
          <div class="actions">
            <button class="btn btn--terra" type="button" data-fav-big>${icon("star")}<span>${fav ? "Dans mon carnet" : "Ajouter à mon carnet"}</span></button>
            ${f.liens[0] ? `<a class="btn btn--ghost-clair" href="${esc(f.liens[0].url)}" target="_blank" rel="noopener">Site officiel de la formation ${icon("external")}</a>` : ""}
          </div>
        </div>
      </div>
      <div class="hero__edge" aria-hidden="true"><svg viewBox="0 0 1440 60" preserveAspectRatio="none"><path d="M0 34c120-18 240 14 360 6s240-30 360-20 240 34 360 26 240-24 360-18v32H0z" fill="currentColor"/></svg></div>
    </section>

    <section class="section" style="padding-top:48px">
      <div class="wrap school-layout">
        <div>
          <h2 style="font-size:clamp(1.6rem,3vw,2.3rem);margin-bottom:14px">La formation</h2>
          <p class="lead" style="max-width:70ch">${esc(f.description)}</p>
          <dl class="spec">
            <div><dt>Établissement</dt><dd><a href="ecole.html?id=${e.id}">${esc(e.nom)}</a> · ${esc(m.label)}</dd></div>
            <div><dt>Ville et campus</dt><dd>${esc(f.lieu)}</dd></div>
            <div><dt>Type de diplôme</dt><dd>${esc(f.diplomeLabel)}</dd></div>
            <div><dt>Reconnaissance</dt><dd>${esc(f.reconnaissance)}${f.rncp ? ` · <a href="https://www.francecompetences.fr/recherche/rncp/${esc(f.rncp)}/" target="_blank" rel="noopener">RNCP ${esc(f.rncp)}</a>` : ""}<br><span class="muted">${esc(DIPLOMA_TEXT[f.diplome] || "")}</span> <a href="diplomes.html">Comprendre les diplômes</a></dd></div>
            <div><dt>Admission après un BUT TC</dt><dd>${f.acces.label ? `<strong>${esc(f.acces.label)}.</strong> ` : ""}${esc(f.acces.detail || "Les conditions d'entrée figurent sur la page officielle de la formation.")}</dd></div>
            ${f.candidature ? `<div><dt>Comment candidater</dt><dd>${esc(f.candidature)}${f.monMaster ? ` <a href="https://www.monmaster.gouv.fr/" target="_blank" rel="noopener">Mon Master</a>` : ""}</dd></div>` : ""}
            <div><dt>Formation initiale ou alternance</dt><dd>${f.alternance.label ? `<strong>${esc(f.alternance.label)}.</strong> ` : ""}${esc(altText)} <a href="alternance.html">Initial ou alternance ?</a></dd></div>
            <div><dt>Coût de la formation</dt><dd>${publicFees ? "Établissement public : frais d'inscription universitaires fixés chaque année par l'État (quelques centaines d'euros par an)." : "Les frais de scolarité sont publiés par l'établissement sur sa page officielle."} En alternance, les frais de formation sont pris en charge par l'entreprise.</dd></div>
            ${f.mobilite ? `<div><dt>International</dt><dd>${esc(f.mobilite)}</dd></div>` : ""}
            ${f.debouches ? `<div><dt>Débouchés</dt><dd>${esc(f.debouches)}</dd></div>` : ""}
            <div><dt>${f.debouches ? "Domaines" : "Domaines et débouchés"}</dt><dd>${f.domaines.map((d) => `<strong>${esc(D.domaines[d].label)}</strong> : ${esc(D.domaines[d].resume)}`).join("<br>")}</dd></div>
            <div><dt>Liens officiels</dt><dd>${f.liens.length ? f.liens.map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join(" · ") : "—"}${e.site ? ` · <a href="${esc(e.site)}" target="_blank" rel="noopener">Site de l'établissement</a>` : ""}</dd></div>
          </dl>
          ${others.length ? `<h3 style="margin:44px 0 12px">Autres formations ${esc(e.court)}</h3><div style="display:flex;flex-direction:column;gap:12px">${others.map((x) => A.formationCard(x, { showSchool: false })).join("")}</div>` : ""}
        </div>
        <aside class="school-aside">
          <div class="panel">
            ${A.logoBox(e)}
            <h3 style="font-size:1.15rem;margin:12px 0 6px">${esc(e.nom)}</h3>
            <p class="muted" style="font-size:.9rem;margin:0 0 12px">${esc(m.label)} · ${esc(A.villesLabel(e))}</p>
            <a class="btn btn--small" href="ecole.html?id=${e.id}">Fiche de l'établissement</a>
          </div>
          ${similar.length ? `<div class="panel" style="padding:18px"><h3 style="font-size:1.05rem;margin-bottom:10px">Formations proches</h3><ul class="mini-list">${similar.map((x) => `<li class="dom dom--${x.domaines[0]}" style="grid-template-columns:30px 1fr"><span class="dom-ico">${icon(A.DOM_ICON[x.domaines[0]])}</span><a href="formation.html?id=${x.id}">${esc(x.titre)}<br><small class="muted">${esc(A.ecoles.get(x.ecole).court)} · ${esc(x.lieu)}</small></a></li>`).join("")}</ul></div>` : ""}
        </aside>
      </div>
    </section>`;

  const big = $("[data-fav-big]");
  const sync = () => {
    const on = A.Carnet.has("formation", f.id);
    big.classList.toggle("btn--clair", on);
    big.classList.toggle("btn--terra", !on);
    $("span", big).textContent = on ? "Dans mon carnet" : "Ajouter à mon carnet";
  };
  big.addEventListener("click", () => {
    const on = A.Carnet.toggle("formation", f.id);
    A.toast(on ? `<b>${esc(f.titre)}</b> ajouté à votre carnet` : `${esc(f.titre)} retiré du carnet`, on);
  });
  A.Carnet.on(sync);
  sync();
  A.refreshFavs();
})();
