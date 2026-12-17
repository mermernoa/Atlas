/* ATLAS — mesure d'audience : Google Tag Manager (GTM-NM827MRK) + Google Analytics 4.

   Principes :
   - le conteneur GTM n'est chargé QU'APRÈS l'accord explicite « Mesure d'audience »
     donné dans la fenêtre cookies (catégorie « mesure ») ; sans accord, aucune requête
     n'est envoyée à Google ;
   - le conteneur est chargé une seule fois par page (garde anti-doublon) ;
   - mode Consentement v2 : tout est refusé par défaut, puis analytics_storage passe à
     « granted » au moment de l'accord ; la publicité reste toujours refusée ;
   - si l'accord est retiré, la mesure s'arrête et les cookies _ga sont effacés ;
   - les événements envoyés ne contiennent aucune donnée personnelle ni aucune réponse
     au questionnaire (uniquement des identifiants publics d'écoles ou de formations).

   Ce fichier est externe (et non un script en ligne) pour respecter la politique de
   sécurité du contenu (CSP) du site, qui interdit les scripts en ligne. */
(function () {
  "use strict";
  var GTM_ID = "GTM-NM827MRK";
  var CONSENT_KEY = "atlas.consent.v1";
  var w = window;

  w.dataLayer = w.dataLayer || [];
  function gtag() { w.dataLayer.push(arguments); }

  // Consentement par défaut : tout est refusé tant que la personne n'a pas choisi
  gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "denied",
    functionality_storage: "denied",
    personalization_storage: "denied",
    security_storage: "granted",
    wait_for_update: 500,
  });
  gtag("set", "ads_data_redaction", true);
  gtag("set", "url_passthrough", false);

  function readConsent() {
    try { return JSON.parse(localStorage.getItem(CONSENT_KEY) || "null"); } catch (_) { return null; }
  }
  function measureAllowed() { var c = readConsent(); return !!(c && c.mesure === true); }

  var loaded = false;
  function loadGTM() {
    if (loaded || w.__atlasGtmLoaded) return;
    // conteneur déjà présent (autre inclusion) : on ne le recharge pas
    if (document.querySelector('script[src*="googletagmanager.com/gtm.js"]')) { loaded = w.__atlasGtmLoaded = true; return; }
    loaded = w.__atlasGtmLoaded = true;
    // Code officiel GTM (équivalent du fragment <head>), sous forme de script externe
    w.dataLayer.push({ "gtm.start": new Date().getTime(), event: "gtm.js" });
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtm.js?id=" + GTM_ID;
    var first = document.getElementsByTagName("script")[0];
    first.parentNode.insertBefore(s, first);
  }

  function deleteGaCookies() {
    var host = location.hostname;
    var domains = ["", host, "." + host, "." + host.split(".").slice(-2).join(".")];
    document.cookie.split(";").forEach(function (c) {
      var name = c.split("=")[0].trim();
      if (!/^(_ga|_gid|_gat)/.test(name)) return;
      domains.forEach(function (d) {
        document.cookie = name + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" + (d ? "; domain=" + d : "");
      });
    });
  }

  function applyConsent() {
    if (measureAllowed()) {
      gtag("consent", "update", { analytics_storage: "granted" });
      loadGTM();
      var q = pending; pending = [];
      q.forEach(function (a) { track(a[0], a[1], a[2]); });
    } else {
      pending = [];
      gtag("consent", "update", { analytics_storage: "denied" });
      deleteGaCookies();
    }
  }


  /* ---------- Événements ---------- */
  // Garde anti-doublon : un même événement avec la même clé n'est envoyé qu'une fois
  // par page (ex. : vue de fiche), ou pas plus d'une fois toutes les 800 ms (clics).
  var sentOnce = {};
  var lastSent = {};
  // Paramètres possibles des événements ATLAS. Chaque envoi les remet tous à zéro
  // (undefined) pour qu'une valeur d'un événement précédent ne soit jamais réutilisée
  // par GTM dans le suivant.
  var KEYS = ["quiz_name", "results_count", "results_source", "search_term", "item_type", "item_id", "item_name",
    "ecole_id", "ecole_name", "ecole_type", "formation_id", "formation_name", "view_source", "link_type", "link_url", "link_domain", "page_area"];
  function clean(params) {
    var out = {};
    KEYS.forEach(function (k) { out[k] = undefined; });
    Object.keys(params || {}).forEach(function (k) {
      if (KEYS.indexOf(k) < 0) return;
      var v = params[k];
      if (v == null || v === "") return;
      if (typeof v === "number" || typeof v === "boolean") { out[k] = v; return; }
      v = String(v).replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 100);
      var isUrl = /^https:\/\//.test(v);
      // jamais d'adresse e-mail ni de numéro de téléphone, même saisis par erreur dans la recherche
      if (!isUrl && (/@/.test(v) || /\d[\d .-]{7,}\d/.test(v))) return;
      out[k] = v;
    });
    return out;
  }
  // Vues de fiche ou de résultats survenues avant l'accord : conservées en mémoire
  // (jamais envoyées) et transmises seulement si l'accord est donné sur cette même page.
  var pending = [];
  function track(name, params, opts) {
    opts = opts || {};
    if (!measureAllowed()) {
      if (opts.pageView && !readConsent()) pending.push([name, params, opts]);
      return false;
    }
    var key = name + "|" + (opts.key || "");
    if (opts.once) { if (sentOnce[key]) return false; sentOnce[key] = true; }
    var now = Date.now();
    if (lastSent[key] && now - lastSent[key] < 800) return false;
    lastSent[key] = now;
    var payload = clean(params);
    payload.event = name;
    w.dataLayer.push(payload);
    return true;
  }
  w.ATLAS_TRACK = track;

  // Au chargement de la page : n'agit que si l'accord a déjà été donné
  if (measureAllowed()) applyConsent();
  // Choix fait (ou modifié) dans la fenêtre cookies
  document.addEventListener("atlas:consent", applyConsent);
})();
