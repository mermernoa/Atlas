# Mesure d'audience ATLAS — Google Tag Manager + Google Analytics 4

Conteneur GTM : **GTM-NM827MRK**
Propriété GA4 : à relier (voir « Ce qu'il reste à configurer »). Aucun identifiant `G-…` n'est écrit dans le code du site : il se règle uniquement dans GTM.

---

## 1. Ce qui est installé sur le site

| Élément | Où | Rôle |
|---|---|---|
| `assets/js/analytics.js` | inclus une fois dans le `<head>` des 21 pages | consentement par défaut, chargement de GTM après accord, envoi des événements |
| Catégorie « Mesure d'audience » | fenêtre cookies (`assets/js/app.js`) | décochée par défaut ; « Tout accepter » l'active ; « Tout refuser » et la croix la refusent |
| Politique de sécurité (CSP) | balise `<meta>` de chaque page | autorise uniquement les domaines Google nécessaires à GTM / GA4 et au mode Aperçu |
| Mentions légales | `mentions-legales.html#mesure-audience` | information des visiteurs (finalité, données, durée, droits) |

### Fonctionnement

1. Dès le chargement, le site pose le **mode Consentement v2 avec tout refusé** (`analytics_storage`, `ad_storage`, `ad_user_data`, `ad_personalization` = `denied`).
2. **Tant que le visiteur n'a pas accepté la mesure d'audience, GTM n'est pas chargé** : aucune requête n'est envoyée à Google.
3. À l'acceptation, `analytics_storage` passe à `granted` et le conteneur `https://www.googletagmanager.com/gtm.js?id=GTM-NM827MRK` est chargé **une seule fois** (garde anti-doublon).
4. Si l'accord est retiré (« Gérer les cookies » en bas de page), la mesure s'arrête et les cookies `_ga` sont effacés.
5. Les anciens visiteurs, qui avaient fait leur choix avant l'ajout de cette catégorie, voient la fenêtre une nouvelle fois.

### Pourquoi le fragment de code fourni n'a pas été collé tel quel

```html
<script async src="https://www.googletagmanager.com/gtm.js?id=GTM-NM827MRK"></script>
<script> window.dataLayer = …; function gtag(){…} gtag('js', new Date()); </script>
```

- Il mélange deux installations : `gtm.js` (Tag Manager) et `gtag('js', …)` (qui sert à `gtag.js`, la balise Google directe). Avec GTM, `gtag('js')` est inutile.
- Il chargerait GTM **avant** le consentement.
- Le site interdit les scripts en ligne (CSP) : le code officiel GTM est donc reproduit dans un fichier externe, `assets/js/analytics.js`.
- La partie `<noscript><iframe …></noscript>` du code officiel n'est **pas** installée : elle chargerait GTM sans consentement pour les navigateurs sans JavaScript.

---

## 2. Événements envoyés (dataLayer)

Aucun événement n'est envoyé sans l'accord « Mesure d'audience ». Aucun ne contient de donnée personnelle : ni prénom, ni notes, ni réponses au questionnaire. Les valeurs ressemblant à une adresse e-mail ou un numéro de téléphone sont écartées automatiquement.

| Événement | Quand | Paramètres |
|---|---|---|
| `questionnaire_start` | clic sur « Commencer mon exploration » | `quiz_name` |
| `questionnaire_complete` | **conversion principale** : dernière étape validée, résultats calculés | `quiz_name`, `results_count` |
| `view_search_results` | affichage des résultats du questionnaire, ou d'une recherche par mot-clé dans le catalogue | `results_source` (`questionnaire` ou `recherche`), `results_count`, `search_term` (recherche uniquement) |
| `add_to_favorites` | ajout d'une école ou d'une formation au carnet | `item_type`, `item_id`, `item_name`, `ecole_id`, `ecole_name`, `ecole_type` ou `formation_id`, `formation_name` |
| `remove_from_favorites` | retrait du carnet | mêmes paramètres |
| `admission_link_click` | clic vers une page d'admission / de candidature (carnet, fiches, catalogue, Mon Master…) | `link_type` (`admissions`, `monmaster`, `site`, `formation`), `link_url`, `link_domain`, `ecole_id`, `ecole_name` |
| `formation_detail_view` | ouverture d'une fiche formation, ou carte dépliée dans le catalogue | `formation_id`, `formation_name`, `ecole_id`, `ecole_name`, `view_source` (`fiche` ou `catalogue`) |
| `school_detail_view` | ouverture d'une fiche école | `ecole_id`, `ecole_name`, `ecole_type` |

Tous les événements portent aussi `page_area` (nom de la page, ex. `formations`, `carnet`).

**Pas de doublon** : une vue de fiche ou de résultats n'est envoyée qu'une fois par page ; un même clic ne peut pas partir deux fois en moins de 800 ms ; recharger la page des résultats ne renvoie pas de `questionnaire_complete`. Chaque envoi remet à zéro les paramètres précédents, pour que GTM ne réutilise pas une ancienne valeur.

**`page_view`** n'est pas envoyé par le site : c'est la balise Google de GTM qui l'envoie, une fois par page. Ne créez pas de second `page_view` dans GTM.

---

## 3. Ce qu'il reste à configurer (GTM et GA4)

### 3.1 Créer ou retrouver la propriété GA4

1. [analytics.google.com](https://analytics.google.com) → **Administration** (roue dentée) → **Créer** → **Propriété** (fuseau : France, devise : euro).
2. **Flux de données** → **Ajouter un flux** → **Web** → URL `https://atlas-orientation.com`, nom « ATLAS ».
3. Copier l'**ID de mesure** (`G-XXXXXXXXXX`), affiché en haut à droite du flux.
4. Dans le même flux → **Mesure améliorée** → roue dentée :
   - garder **Pages vues**, puis **Afficher les paramètres avancés** → décocher **« Changements de page basés sur les événements de l'historique de navigation »** (sinon le catalogue, qui met à jour l'adresse quand on filtre, créerait de faux `page_view`) ;
   - **désactiver « Recherche sur le site »** (le site envoie déjà son propre `view_search_results` ; sinon chaque recherche compterait double) ;
   - garder **Clics sortants** (mesure les autres liens vers les sites des établissements) ;
   - désactiver **Interactions avec les formulaires** (inutile ici).
5. **Administration → Collecte et conservation des données → Conservation des données** → **14 mois** (c'est la durée annoncée dans les mentions légales), puis **Enregistrer**.
6. **Administration → Collecte de données** → laisser **Google Signals désactivé** (pas de croisement avec les comptes Google, pas de publicité).

### 3.2 Configurer GTM (tagmanager.google.com → conteneur GTM-NM827MRK)

**a) Balise Google (GA4)**, qui envoie aussi le `page_view` :
- Balises → **Nouvelle** → **Balise Google** → ID de la balise : `G-XXXXXXXXXX` (l'ID copié à l'étape 3.1).
- **Paramètres de configuration** → ajouter `cookie_expires` = `34128000` (395 jours ≈ 13 mois, la durée maximale recommandée par la CNIL).
- Déclencheur : **Initialization - All Pages** (Initialisation - Toutes les pages).
- Nom : « GA4 - Balise Google ». **Une seule** balise de ce type doit exister.

**b) Variables de la couche de données** (Variables → Variables définies par l'utilisateur → Nouvelle → **Variable de couche de données**) : créez-en une par paramètre, en gardant le même nom :
`quiz_name`, `results_count`, `results_source`, `search_term`, `item_type`, `item_id`, `item_name`, `ecole_id`, `ecole_name`, `ecole_type`, `formation_id`, `formation_name`, `view_source`, `link_type`, `link_url`, `link_domain`, `page_area` (nommez-les par ex. `DLV - ecole_name`).

**c) Déclencheur des événements ATLAS** :
- Déclencheurs → Nouveau → **Événement personnalisé**.
- Nom de l'événement : `^(questionnaire_start|questionnaire_complete|view_search_results|add_to_favorites|remove_from_favorites|admission_link_click|formation_detail_view|school_detail_view)$`
- Cocher **Utiliser la correspondance d'expressions régulières**. Nom : « Événements ATLAS ».

**d) Balise d'événement GA4** :
- Balises → Nouvelle → **Google Analytics : événement GA4** → ID de mesure : `G-XXXXXXXXXX`.
- Nom de l'événement : `{{Event}}` (variable intégrée « Event » ; l'activer dans Variables → Configurer si besoin).
- **Paramètres d'événement** : une ligne par paramètre, ex. `ecole_name` → `{{DLV - ecole_name}}` (les 17 de la liste ci-dessus).
- Déclencheur : « Événements ATLAS ». Nom : « GA4 - Événements ATLAS ».

**e) Consentement** : Administration du conteneur → **Paramètres du conteneur** → cocher **Activer la vue d'ensemble du consentement**. Les balises Google intègrent déjà la vérification d'`analytics_storage` : aucun réglage de plus n'est nécessaire. N'ajoutez pas de bannière de cookies via GTM : celle du site s'en charge.

**f) À ne pas faire** : pas de balise « HTML personnalisé » ni de variable « JavaScript personnalisé » (la sécurité du site les bloque) ; pas de seconde balise Google ou `page_view` ; ne pas coller le code GTM ailleurs sur le site.

**g) Publier** : bouton **Aperçu** pour tester (voir partie 6), puis **Envoyer** → **Publier**.

### 3.3 Marquer les événements clés (conversions) dans GA4

1. **Administration → Affichage des données → Événements clés** → **Nouvel événement clé** → saisir `questionnaire_complete` → Enregistrer. C'est la conversion principale.
2. Facultatif : faire de même pour `admission_link_click` et `add_to_favorites`.
3. Autre méthode, une fois que les événements apparaissent (24 à 48 h) : **Administration → Événements** → activer l'étoile / le bouton **Marquer comme événement clé**.

### 3.4 Dimensions personnalisées (pour lire les paramètres dans les rapports)

**Administration → Définitions personnalisées → Créer une dimension personnalisée**, portée **Événement**, paramètre identique au nom :
`ecole_name`, `formation_name`, `item_type`, `link_type`, `link_domain`, `results_source`, `view_source`, `page_area`, `quiz_name`.
Et une **métrique personnalisée** `results_count` (unité : standard). `search_term` existe déjà dans GA4 (« Terme de recherche »).

---

## 4. Liens de campagne (UTM)

Ce sont **trois liens**, pas trois balises GTM. GA4 lit automatiquement les paramètres `utm_*` de la page d'arrivée. Le site ne les retire jamais de l'adresse, même quand le catalogue réécrit ses filtres. N'ajoutez **jamais** d'UTM aux liens internes du site : cela couperait la session et fausserait la provenance.

| Canal | Lien à utiliser |
|---|---|
| QR code (affiches, flyers) | https://atlas-orientation.com/?utm_source=qr_code&utm_medium=offline&utm_campaign=atlas |
| Instagram (bio, stories) | https://atlas-orientation.com/?utm_source=instagram&utm_medium=social&utm_campaign=atlas |
| LinkedIn (posts, profil) | https://atlas-orientation.com/?utm_source=linkedin&utm_medium=social&utm_campaign=atlas |

Dans GA4 : **Rapports → Acquisition → Acquisition de trafic**, dimension **Source/support de la session** → `qr_code / offline`, `instagram / social`, `linkedin / social`.

### QR code (lien 1)

Le QR code est déjà généré et vérifié (il redonne exactement le lien 1) :
- `docs/qr/qr-atlas-affiches.svg` : vectoriel, pour l'impression ;
- `docs/qr/qr-atlas-affiches.png` : 980 × 980 px, pour les documents numériques.

Il est **statique** : il contient directement le lien, sans service de redirection. Il ne peut donc pas expirer et n'envoie aucune donnée à un tiers.

Pour en refaire un vous-même :
1. Copier le lien 1 **en entier**.
2. Utiliser un générateur de QR code **statique** (par exemple, dans Chrome : clic droit sur la page ouverte avec le lien → « Créer un code QR pour cette page »). Éviter les générateurs « dynamiques » ou à abonnement, qui redirigent via leurs serveurs et peuvent cesser de fonctionner.
3. Exporter en SVG ou en PNG haute définition. Imprimer au moins **2,5 × 2,5 cm**, en gardant une marge blanche autour.
4. Tester avec deux téléphones, puis vérifier dans GA4 (partie 6) qu'une visite apparaît en `qr_code / offline`.

### Créer de futurs liens de campagne

Partir de `https://atlas-orientation.com/` (ou d'une page précise, ex. `https://atlas-orientation.com/questionnaire.html`) et ajouter :
- `utm_source` = **où** est diffusé le lien : `instagram`, `linkedin`, `qr_code`, `tiktok`, `newsletter`, `discord`… ;
- `utm_medium` = **type** de canal, avec les valeurs reconnues par GA4 : `social` (réseaux sociaux), `offline` (papier, affiche), `email`, `referral` (site partenaire), `cpc` (publicité payante) ;
- `utm_campaign` = **opération** : `atlas`, `jpo_2027`, `rentree_2027`… ;
- facultatif : `utm_content` pour distinguer deux supports d'une même campagne (`affiche_a3`, `flyer`, `story_1`).

Règles : tout en minuscules, sans accent ni espace (utiliser `_`), toujours la même orthographe. Outil officiel de Google : [Campaign URL Builder](https://ga-dev-tools.google/campaign-url-builder/).

Exemple : `https://atlas-orientation.com/?utm_source=instagram&utm_medium=social&utm_campaign=jpo_2027&utm_content=story_1`

---

## 5. Où lire les données demandées dans GA4

| Question | Rapport GA4 |
|---|---|
| Nombre de visiteurs | Rapports → Vue d'ensemble / Acquisition → Utilisateurs |
| Provenance (QR, Instagram, LinkedIn, autres) | Acquisition → Acquisition de trafic → Source/support de la session |
| Pages les plus consultées | Engagement → Pages et écrans |
| Questionnaires commencés / terminés | Engagement → Événements → `questionnaire_start`, `questionnaire_complete` |
| Vues des résultats | Événements → `view_search_results` (dimension `results_source`) |
| Ajouts aux favoris | Événements → `add_to_favorites` (dimension `ecole_name` / `formation_name`) |
| Clics vers les pages d'admission | Événements → `admission_link_click` (dimensions `ecole_name`, `link_domain`) |
| Fiches écoles / formations vues | Événements → `school_detail_view`, `formation_detail_view` |

Pour un tableau sur mesure : **Explorer → Exploration libre**.

---

## 6. Vérifier que tout fonctionne

1. **Aucun envoi sans accord** : ouvrir le site en navigation privée, outils de développement (F12) → onglet **Réseau**, filtre `google`. Tant que la fenêtre cookies n'est pas acceptée (ou après « Tout refuser » ou la croix), aucune requête vers `googletagmanager.com` ni `google-analytics.com`.
2. **Un seul conteneur** : après « Tout accepter », une seule requête `gtm.js?id=GTM-NM827MRK`. Dans la console : `document.querySelectorAll('script[src*="gtm.js"]').length` doit renvoyer `1`.
3. **Mode Aperçu GTM** : dans GTM, cliquer **Aperçu**, saisir `https://atlas-orientation.com`, accepter les cookies dans la fenêtre ouverte, puis :
   - vérifier que « GA4 - Balise Google » se déclenche une fois par page ;
   - faire le questionnaire, ajouter un favori, ouvrir une fiche école, cliquer un lien d'admission : chaque événement apparaît une fois dans la colonne de gauche, et « GA4 - Événements ATLAS » se déclenche.
4. **GA4 DebugView** (Administration → DebugView) : pendant l'aperçu, les événements arrivent en direct avec leurs paramètres. Un seul `page_view` par page chargée.
5. **Temps réel** : Rapports → Temps réel → la visite apparaît en quelques secondes.
6. **UTM** : ouvrir le lien Instagram en navigation privée, accepter, puis dans DebugView cliquer le `page_view` : `campaign_source = instagram`, `campaign_medium = social`. Le lendemain, la visite apparaît dans « Source/support de la session ».
7. **Retrait de l'accord** : « Gérer les cookies » → désactiver « Mesure d'audience » → Enregistrer. Les cookies `_ga` disparaissent (F12 → Application → Cookies) et plus aucun événement n'est envoyé.

Tests automatiques réalisés avant mise en ligne (navigateur Chromium, 32 vérifications) : pas de GTM ni d'événement sans accord, croix = refus, conteneur chargé une fois, UTM conservés (y compris quand le catalogue réécrit l'adresse), chaque événement envoyé une seule fois avec ses paramètres, aucune réponse du questionnaire ni prénom transmis, vues de fiche transmises seulement après acceptation sur la page, effacement des cookies `_ga` au retrait de l'accord.
