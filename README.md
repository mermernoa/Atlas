# ATLAS — Orientation · Exploration · Avenir

Site d'orientation pour les étudiants de BUT Techniques de commercialisation : masters, Programmes Grande École, MSc et mastères accessibles après le BUT, sur une carte de France interactive.

Le site est **statique** (HTML, CSS, JavaScript sans framework ni étape de compilation). Il peut être hébergé tel quel sur GitHub Pages, Netlify, Vercel, OVH, etc.

## Pages

| Rubrique | Page | Contenu |
| --- | --- | --- |
| Accueil | `index.html` | Boussole interactive, recherche, carte de France des écoles, secteurs, localisation, « Que faire avec un Bac+3 ? », Top 20, popup des dates de concours |
| Trouver ma voie | `questionnaire.html` | Questionnaire « carte d'expédition » adaptatif (10 étapes maximum, budget ignoré si alternance exclusive) et page « Tes destinations » avec score de compatibilité |
| Comprendre | `apres-but-tc.html` | Les options après le BUT TC (poursuite d'études, emploi, concours) |
| | `fonction-publique.html` | Concours de la fonction publique et de l'enseignement (CRPE, catégories A/B, versants) accessibles avec un Bac+3 |
| | `diplomes.html` | Master, grade de master, Mastère / titre RNCP 7, MSc, PGE, MBA |
| | `admissions.html`, `alternance.html` | Voies d'admission ; formation initiale ou alternance |
| Explorer | `formations.html` | Catalogue filtrable (type, domaine, diplôme, alternance, accès, région, ville, école) |
| | `formation.html?id=…` | Fiche d'une formation : établissement, campus, diplôme, reconnaissance, admission, alternance, coût, débouchés, liens |
| | `etablissements.html` | Annuaire des établissements par type et par zone (Amiens, Hauts-de-France, Île-de-France, autres régions) |
| | `ecole.html?id=…` | Fiche établissement |
| | `liste.html` | Liste complète et imprimable de toutes les formations |
| | `classements.html` | Classements publiés (sources, dates, méthodologie) et sélection ATLAS |
| Préparer sa candidature | `concours.html`, `tests.html`, `calendrier.html`, `ressources.html` | Concours, TAGE MAGE et TOEIC, calendrier des échéances, sites officiels |
| Carnet | `carnet.html` | Carnet d'exploration en grand : favoris, statuts, comparateur, checklist, notes |
| | `sources.html`, `mentions-legales.html` | Sources et date de mise à jour ; mentions légales et cookies |

Le bouton **Mon carnet** ouvre le carnet en cuir sur toutes les pages (onglets Mes formations, Mes établissements, Mes comparaisons, Mes notes, Mon parcours). **ATLAS n'a pas de comptes utilisateurs** : le carnet, les réponses au questionnaire et le choix de cookies sont enregistrés uniquement dans le navigateur (`localStorage`).

### Cookies

Au premier passage, la fenêtre « Un cookie pour garder le cap ? » demande le consentement (Tout accepter / Tout refuser / Personnaliser mes choix ; la croix vaut « continuer sans accepter »). Trois catégories : **essentiels** (choix de cookies, carnet, dates clés), **mémoire de navigation** (dernières recherches, reprise du questionnaire ; sans elle, le questionnaire n'est gardé que le temps de l'onglet) et **mesure d'audience** (Google Analytics 4 via Google Tag Manager, chargé seulement après accord). Le choix est stocké sous `atlas.consent.v1` et modifiable via « Gérer les cookies » en pied de page. L'illustration est `assets/img/boussole-biscuit.png`.

### Mesure d'audience

Conteneur **GTM-NM827MRK**, chargé par `assets/js/analytics.js` uniquement après accord, avec le mode Consentement v2. Événements, configuration GTM / GA4, liens UTM, QR code et vérifications : voir **[docs/SUIVI-AUDIENCE.md](docs/SUIVI-AUDIENCE.md)**. QR code des affiches : `docs/qr/`.

## Arborescence

```
assets/
  css/atlas.css          feuille de style unique (palette, typographies, composants)
  js/data.js             données générées (écoles, formations, villes) — ne pas éditer
  js/map-geo.js          contours de la carte de France générés — ne pas éditer
  js/app.js              commun : en-tête, pied de page, recherche, cartes dépliables, carnet, dates
  js/map.js              carte interactive
  js/home.js, formations.js, formation.js, ecole.js, carnet.js   scripts de chaque page
  js/quiz.js             questionnaire « carte d'expédition » et calcul des scores
  js/terrain.js          relief topographique animé (WebGL) des en-têtes et du pied de page (jamais sur les photos), boussole des en-têtes
  js/motion.js           animations du contenu : apparitions au défilement, titres mot par mot, chiffres, barre de lecture
  img/ecoles/            logos et photos de campus optimisés (WebP)
  img/decor/             illustrations SVG (lignes topographiques, montagnes, lierre, papier)
  fonts/                 polices auto-hébergées
data/
  formations-source.json export du Google Sheet « Liste nationale »
  catalogue-source.json  export du Google Sheet « liste des écoles complètes » (onglet « Détails des formations »)
  resumes-source.json    résumés des écoles (PDF des dossiers zip)
  images.json            manifeste des images
tools/                   scripts Python qui régénèrent les fichiers ci-dessus
```

## Mettre à jour les données

1. **Formations** : exporter l'onglet « Liste nationale » du Google Sheet et remplacer `lignes` dans `data/formations-source.json` (mêmes colonnes).
   **Catalogue complet** : exporter l'onglet « Détails des formations » et remplacer `lignes` dans `data/catalogue-source.json`.
   Les lignes déjà présentes dans ATLAS (même établissement, intitulé proche) ne sont pas dupliquées : seuls leurs débouchés sont repris ;
   les autres deviennent de nouvelles fiches. Une alternance « non vérifiée / à confirmer » n'est pas affichée.
2. **Logos / photos** : déposer les dossiers d'écoles puis lancer
   `python3 tools/build_images.py <dossier écoles de commerce> <dossier écoles de communication> <dossier universités/IAE>`
   (ajouter l'école dans `FOLDERS` ou `UNIV_FOLDERS` si elle est nouvelle, et son résumé dans `data/resumes-source.json`).
3. **Régénérer les données du site** : `python3 tools/build_data.py`
   - une nouvelle école doit être déclarée dans `SCHOOLS`, `IAE` ou `CATALOGUE_SCHOOLS` (nom, type, villes, alias du tableur) ;
   - types d'établissement : commerce, communication, IAE, université, école spécialisée, autre établissement ;
   - les mentions du type « à vérifier / non confirmé » du tableur sont retirées automatiquement ;
   - le domaine de chaque formation est déduit de son intitulé (`DOMAINS`).
4. Les dates de concours se modifient dans `assets/js/app.js` (tableau `DATES`), le Top 20 dans `TOP20` (`tools/build_data.py`).

5. **Carte** : `python3 tools/build_map.py <regions> <guadeloupe> <martinique> <reunion> <guyane> <nouvelle-caledonie> <polynesie>` (GeoJSON).

Prévisualiser en local : `python3 -m http.server` puis ouvrir http://localhost:8000.

## Identité visuelle

- Vert profond `#244536`, crème `#F5F0E6`, terracotta `#D47745`, bleu ardoise `#7197A5`.
- Titres : Extenda 80 Peta si la police est installée, sinon **Archivo** (gras, élargi). Texte et interface : **DM Sans**. Accents manuscrits ponctuels : Symphony, sinon **Pinyon Script** (jamais dans le carnet, pour la lisibilité).
  Pour utiliser les polices commerciales de la charte, ajouter leurs fichiers dans `assets/fonts/` et compléter les règles `@font-face` `Extenda 80 Peta` / `Symphony` en tête de `atlas.css`.

## Mise en ligne et sécurité

Le site est publié avec **GitHub Pages** (dépôt public, publication depuis la branche par défaut, dossier racine ; `.nojekyll` désactive Jekyll).

Sécurité mise en place :

- **Politique de sécurité du contenu (CSP)** sur chaque page (balise `<meta http-equiv="Content-Security-Policy">`) : scripts, polices et images ne peuvent venir que du site lui-même, plus les seuls domaines Google nécessaires à GTM / GA4 (`*.googletagmanager.com`, `*.google-analytics.com`, `*.analytics.google.com`, et ceux du mode Aperçu de GTM) ; aucun script en ligne (ceux des pages sont dans `assets/js/pages/`), aucun plugin, aucun envoi de formulaire vers un autre site.
- **Un seul service tiers, sur accord** : Google Tag Manager / Google Analytics, chargés uniquement si le visiteur accepte la mesure d'audience. Pas de CDN, de police Google ni de compte utilisateur. Le carnet et le questionnaire restent dans le navigateur du visiteur.
- **Paramètres d'URL filtrés** : seules les valeurs connues (types, domaines, villes, régions…) sont acceptées ; tout le texte affiché est échappé.
- Liens externes ouverts avec `rel="noopener"`, politique de référent `strict-origin-when-cross-origin`, page `404.html`, `robots.txt` et `sitemap.xml`.
- GitHub Pages ne permet pas d'ajouter des en-têtes HTTP (X-Frame-Options, HSTS…) : la CSP en balise meta couvre l'essentiel, et HTTPS est imposé par l'option *Enforce HTTPS*.

### Nom de domaine atlas-orientation.com (OVHcloud)

1. **GitHub** → *Settings* du compte → *Pages* → *Add a domain* : saisir `atlas-orientation.com`. GitHub affiche un enregistrement TXT (`_github-pages-challenge-<compte>`) à créer chez OVH. Cette vérification empêche quiconque d'utiliser le domaine sur un autre compte GitHub.
2. **OVHcloud** → *Noms de domaine* → `atlas-orientation.com` → *Zone DNS* :
   - supprimer les enregistrements `A`, `AAAA` et `CNAME` existants sur `atlas-orientation.com` et `www` (page de parking OVH) ;
   - ajouter 4 enregistrements `A` pour le domaine nu : `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` ;
   - ajouter 4 enregistrements `AAAA` : `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153` ;
   - ajouter un `CNAME` pour `www` vers `mermernoa.github.io.` (avec le point final) ;
   - ajouter le `TXT` de vérification donné à l'étape 1.
3. **GitHub** → dépôt *Atlas* → *Settings* → *Pages* → *Custom domain* : saisir `atlas-orientation.com`, enregistrer, puis cocher **Enforce HTTPS** dès que le certificat est prêt (de quelques minutes à 24 h). GitHub ajoute alors un fichier `CNAME` à la racine du dépôt.
4. Facultatif mais conseillé chez OVH : activer **DNSSEC** et le **verrouillage du domaine** (protection contre le transfert), et la double authentification sur les comptes OVH et GitHub.
