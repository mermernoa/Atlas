# ATLAS — Orientation · Exploration · Avenir

Site d'orientation pour les étudiants de BUT Techniques de commercialisation : masters, Programmes Grande École, MSc et mastères accessibles après le BUT, sur une carte de France interactive.

Le site est **statique** (HTML, CSS, JavaScript sans framework ni étape de compilation). Il peut être hébergé tel quel sur GitHub Pages, Netlify, Vercel, OVH, etc.

## Pages

| Page | Contenu |
| --- | --- |
| `index.html` | Accueil : boussole interactive, recherche, carte de France des écoles, 4 types d'établissements, Top 20, Master vs Mastère, TOEIC / Tage Mage, sites officiels, popup des dates de concours |
| `formations.html` | Catalogue filtrable (type, domaine, diplôme, alternance, accès, région, ville, école). `?type=commerce`, `communication`, `iae` ou `universite` affiche la présentation du type et ses écoles |
| `ecole.html?id=…` | Fiche école : présentation, campus, formations regroupées par domaine, alternance, admission, mini-carte |
| `diplomes.html` | Master, Master avec titre RNCP 7, Mastère, MSc, PGE, MBA : schéma, tableau comparatif, FAQ |
| `tests.html` | TOEIC et Tage Mage : format, scores, qui demande quoi, calendrier de préparation |
| `carnet.html` | Profil « Mon carnet de bord » : favoris, statuts de candidature, comparateur, checklist, notes |
| `mentions-legales.html` | Mentions légales (éditeur et hébergeur à compléter) |

Le bouton **Mon carnet** (en-tête) ouvre le carnet d'exploration en cuir sur toutes les pages. Les favoris sont enregistrés dans le navigateur (`localStorage`), sans compte ni cookie.

## Arborescence

```
assets/
  css/atlas.css          feuille de style unique (palette, typographies, composants)
  js/data.js             données générées (écoles, formations, villes) — ne pas éditer
  js/map-geo.js          contours de la carte de France générés — ne pas éditer
  js/app.js              commun : en-tête, pied de page, recherche, cartes dépliables, carnet, dates
  js/map.js              carte interactive
  js/home.js, formations.js, ecole.js, carnet.js   scripts de chaque page
  img/ecoles/            logos et photos de campus optimisés (WebP)
  img/decor/             illustrations SVG (lignes topographiques, montagnes, lierre, papier)
  fonts/                 polices auto-hébergées
data/
  formations-source.json export du Google Sheet « Liste nationale »
  resumes-source.json    résumés des écoles (PDF des dossiers zip)
  images.json            manifeste des images
tools/                   scripts Python qui régénèrent les fichiers ci-dessus
```

## Mettre à jour les données

1. **Formations** : exporter l'onglet « Liste nationale » du Google Sheet et remplacer `lignes` dans `data/formations-source.json` (mêmes colonnes).
2. **Logos / photos** : déposer les dossiers d'écoles puis lancer
   `python3 tools/build_images.py <dossier écoles de commerce> <dossier écoles de communication> <dossier universités/IAE>`
   (ajouter l'école dans `FOLDERS` ou `UNIV_FOLDERS` si elle est nouvelle, et son résumé dans `data/resumes-source.json`).
3. **Régénérer les données du site** : `python3 tools/build_data.py`
   - une nouvelle école doit être déclarée dans `SCHOOLS` ou `IAE` (nom, type, villes, alias du tableur) ;
   - les mentions du type « à vérifier / non confirmé » du tableur sont retirées automatiquement ;
   - le domaine de chaque formation est déduit de son intitulé (`DOMAINS`).
4. Les dates de concours se modifient dans `assets/js/app.js` (tableau `DATES`), le Top 20 dans `TOP20` (`tools/build_data.py`).

Prévisualiser en local : `python3 -m http.server` puis ouvrir http://localhost:8000.

## Identité visuelle

- Vert profond `#244536`, crème `#F5F0E6`, terracotta `#D47745`, bleu ardoise `#7197A5`.
- Titres : Extenda 80 Peta si la police est installée, sinon **Archivo** (gras). Sous-titres : Symphony, sinon **Pinyon Script**. Texte : **Sanchez**.
  Pour utiliser les polices commerciales de la charte, ajouter leurs fichiers dans `assets/fonts/` et une règle `@font-face` nommée `Extenda 80 Peta` / `Symphony` en tête de `atlas.css`.
