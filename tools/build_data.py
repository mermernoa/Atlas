#!/usr/bin/env python3
"""Construit assets/js/data.js à partir des sources ATLAS.

Sources (dans data/) :
  formations-source.json : export du Google Sheet « Liste nationale »
  catalogue-source.json  : export du Google Sheet « liste des écoles complètes » (onglet Détails des formations)
  resumes-source.json    : résumés des écoles (PDF fournis dans les dossiers zip)
  images.json            : manifeste produit par tools/build_images.py

Usage : python3 tools/build_data.py
"""
import json
import os
import re
import unicodedata
from collections import Counter, OrderedDict
from urllib.parse import urlparse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "data")


def slug(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def fold(s):
    s = s.replace("’", "'").replace("œ", "oe").replace("Œ", "Oe").replace("æ", "ae")
    return unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()


# ---------------------------------------------------------------------------
# Villes (pôles affichés sur la carte)
# ---------------------------------------------------------------------------
CITIES = OrderedDict([
    # id: (nom, lat, lon, région)
    ("paris", ("Paris & Île-de-France", 48.8566, 2.3522, "Île-de-France")),
    ("lille", ("Lille", 50.6292, 3.0573, "Hauts-de-France")),
    ("amiens", ("Amiens", 49.8941, 2.2958, "Hauts-de-France")),
    ("arras", ("Arras", 50.2910, 2.7775, "Hauts-de-France")),
    ("valenciennes", ("Valenciennes", 50.3570, 3.5235, "Hauts-de-France")),
    ("rouen", ("Rouen", 49.4432, 1.0999, "Normandie")),
    ("evreux", ("Évreux", 49.0241, 1.1508, "Normandie")),
    ("le-havre", ("Le Havre", 49.4944, 0.1079, "Normandie")),
    ("caen", ("Caen", 49.1829, -0.3707, "Normandie")),
    ("reims", ("Reims", 49.2583, 4.0317, "Grand Est")),
    ("metz", ("Metz", 49.1193, 6.1757, "Grand Est")),
    ("nancy", ("Nancy", 48.6921, 6.1844, "Grand Est")),
    ("strasbourg", ("Strasbourg", 48.5734, 7.7521, "Grand Est")),
    ("dijon", ("Dijon", 47.3220, 5.0415, "Bourgogne-Franche-Comté")),
    ("lyon", ("Lyon", 45.7640, 4.8357, "Auvergne-Rhône-Alpes")),
    ("saint-etienne", ("Saint-Étienne", 45.4397, 4.3872, "Auvergne-Rhône-Alpes")),
    ("grenoble", ("Grenoble", 45.1885, 5.7245, "Auvergne-Rhône-Alpes")),
    ("annecy", ("Annecy", 45.8992, 6.1294, "Auvergne-Rhône-Alpes")),
    ("chambery", ("Chambéry", 45.5646, 5.9178, "Auvergne-Rhône-Alpes")),
    ("valence", ("Valence", 44.9334, 4.8924, "Auvergne-Rhône-Alpes")),
    ("bourg", ("Bourg-en-Bresse", 46.2052, 5.2255, "Auvergne-Rhône-Alpes")),
    ("clermont", ("Clermont-Ferrand", 45.7772, 3.0870, "Auvergne-Rhône-Alpes")),
    ("marseille", ("Marseille", 43.2965, 5.3698, "Provence-Alpes-Côte d'Azur")),
    ("aix", ("Aix-en-Provence", 43.5297, 5.4474, "Provence-Alpes-Côte d'Azur")),
    ("toulon", ("Toulon", 43.1242, 5.9280, "Provence-Alpes-Côte d'Azur")),
    ("nice", ("Nice", 43.7102, 7.2620, "Provence-Alpes-Côte d'Azur")),
    ("sophia", ("Sophia Antipolis", 43.6163, 7.0552, "Provence-Alpes-Côte d'Azur")),
    ("montpellier", ("Montpellier", 43.6108, 3.8767, "Occitanie")),
    ("perpignan", ("Perpignan", 42.6887, 2.8948, "Occitanie")),
    ("toulouse", ("Toulouse", 43.6047, 1.4442, "Occitanie")),
    ("bordeaux", ("Bordeaux", 44.8378, -0.5792, "Nouvelle-Aquitaine")),
    ("la-rochelle", ("La Rochelle", 46.1603, -1.1511, "Nouvelle-Aquitaine")),
    ("poitiers", ("Poitiers", 46.5802, 0.3404, "Nouvelle-Aquitaine")),
    ("niort", ("Niort", 46.3237, -0.4588, "Nouvelle-Aquitaine")),
    ("tours", ("Tours", 47.3941, 0.6848, "Centre-Val de Loire")),
    ("orleans", ("Orléans", 47.9030, 1.9093, "Centre-Val de Loire")),
    ("nantes", ("Nantes", 47.2184, -1.5536, "Pays de la Loire")),
    ("angers", ("Angers", 47.4784, -0.5632, "Pays de la Loire")),
    ("rennes", ("Rennes", 48.1173, -1.6778, "Bretagne")),
    ("vannes", ("Vannes", 47.6582, -2.7608, "Bretagne")),
    ("brest", ("Brest", 48.3904, -4.4861, "Bretagne")),
    ("reunion", ("La Réunion", -20.8823, 55.4504, "La Réunion")),
    ("guadeloupe", ("Guadeloupe", 16.2411, -61.5331, "Guadeloupe")),
    ("martinique", ("Martinique", 14.6161, -61.0588, "Martinique")),
    ("guyane", ("Guyane", 4.9224, -52.3135, "Guyane")),
    ("nouvelle-caledonie", ("Nouvelle-Calédonie", -22.2758, 166.4580, "Nouvelle-Calédonie")),
    ("polynesie", ("Polynésie française", -17.5530, -149.6070, "Polynésie française")),
    # pôles ajoutés avec le catalogue complet (décembre 2026)
    ("dunkerque", ("Dunkerque", 51.0344, 2.3768, "Hauts-de-France")),
    ("beauvais", ("Beauvais", 49.4295, 2.0807, "Hauts-de-France")),
    ("cherbourg", ("Cherbourg", 49.6337, -1.6222, "Normandie")),
    ("troyes", ("Troyes", 48.2973, 4.0744, "Grand Est")),
    ("mulhouse", ("Mulhouse", 47.7508, 7.3359, "Grand Est")),
    ("besancon", ("Besançon", 47.2378, 6.0241, "Bourgogne-Franche-Comté")),
    ("limoges", ("Limoges", 45.8336, 1.2611, "Nouvelle-Aquitaine")),
    ("bayonne", ("Bayonne", 43.4929, -1.4748, "Nouvelle-Aquitaine")),
    ("le-mans", ("Le Mans", 48.0061, 0.1996, "Pays de la Loire")),
    ("saint-nazaire", ("Saint-Nazaire", 47.2735, -2.2138, "Pays de la Loire")),
    ("quimper", ("Quimper", 47.9960, -4.1020, "Bretagne")),
    ("corte", ("Corte", 42.3061, 9.1500, "Corse")),
])

# localité écrite dans le tableur -> (pôle carte, libellé affiché)
LOCALITIES = {
    "paris": ("paris", "Paris"),
    "paris-la defense": ("paris", "Paris-La Défense"),
    "la defense": ("paris", "Paris-La Défense"),
    "neuilly-sur-seine": ("paris", "Neuilly-sur-Seine"),
    "cergy": ("paris", "Cergy"),
    "jouy-en-josas": ("paris", "Jouy-en-Josas"),
    "nanterre": ("paris", "Nanterre"),
    "champs-sur-marne": ("paris", "Champs-sur-Marne"),
    "saclay": ("paris", "Saclay"),
    "orsay": ("paris", "Orsay"),
    "guyancourt": ("paris", "Guyancourt"),
    "versailles": ("paris", "Versailles"),
    "saint-quentin-en-yvelines": ("paris", "Saint-Quentin-en-Yvelines"),
    "arcueil": ("paris", "Arcueil"),
    "evry": ("paris", "Évry"),
    "lille": ("lille", "Lille"),
    "roubaix": ("lille", "Roubaix"),
    "amiens": ("amiens", "Amiens"),
    "arras": ("arras", "Arras"),
    "valenciennes": ("valenciennes", "Valenciennes"),
    "rouen": ("rouen", "Rouen"),
    "bois-guillaume": ("rouen", "Bois-Guillaume (Rouen)"),
    "evreux": ("evreux", "Évreux"),
    "le havre": ("le-havre", "Le Havre"),
    "caen": ("caen", "Caen"),
    "reims": ("reims", "Reims"),
    "metz": ("metz", "Metz"),
    "nancy": ("nancy", "Nancy"),
    "strasbourg": ("strasbourg", "Strasbourg"),
    "dijon": ("dijon", "Dijon"),
    "lyon": ("lyon", "Lyon"),
    "bron": ("lyon", "Bron (Lyon)"),
    "saint-etienne": ("saint-etienne", "Saint-Étienne"),
    "grenoble": ("grenoble", "Grenoble"),
    "annecy": ("annecy", "Annecy"),
    "annecy-le-vieux": ("annecy", "Annecy-le-Vieux"),
    "chambery": ("chambery", "Chambéry"),
    "valence": ("valence", "Valence"),
    "clermont-ferrand": ("clermont", "Clermont-Ferrand"),
    "marseille": ("marseille", "Marseille"),
    "aix-en-provence": ("aix", "Aix-en-Provence"),
    "toulon": ("toulon", "Toulon"),
    "nice": ("nice", "Nice"),
    "sophia antipolis": ("sophia", "Sophia Antipolis"),
    "montpellier": ("montpellier", "Montpellier"),
    "perpignan": ("perpignan", "Perpignan"),
    "toulouse": ("toulouse", "Toulouse"),
    "bordeaux": ("bordeaux", "Bordeaux"),
    "pessac": ("bordeaux", "Pessac (Bordeaux)"),
    "la rochelle": ("la-rochelle", "La Rochelle"),
    "poitiers": ("poitiers", "Poitiers"),
    "niort": ("niort", "Niort"),
    "tours": ("tours", "Tours"),
    "orleans": ("orleans", "Orléans"),
    "nantes": ("nantes", "Nantes"),
    "angers": ("angers", "Angers"),
    "rennes": ("rennes", "Rennes"),
    "vannes": ("vannes", "Vannes"),
    "brest": ("brest", "Brest"),
    "saint-denis": ("reunion", "Saint-Denis (La Réunion)"),
    "le tampon": ("reunion", "Le Tampon (La Réunion)"),
    "pointe-a-pitre": ("guadeloupe", "Pointe-à-Pitre"),
    "fort-de-france": ("martinique", "Fort-de-France"),
    # catalogue complet
    "paris la defense": ("paris", "Paris-La Défense"),
    "paris – la defense": ("paris", "Paris-La Défense"),
    "region parisienne": ("paris", "Région parisienne"),
    "evry-courcouronnes": ("paris", "Évry-Courcouronnes"),
    "malakoff": ("paris", "Malakoff"),
    "creteil": ("paris", "Créteil"),
    "noisiel": ("paris", "Noisiel"),
    "serris": ("paris", "Serris"),
    "montreuil": ("paris", "Montreuil"),
    "villeneuve-d'ascq": ("lille", "Villeneuve-d'Ascq"),
    "dunkerque": ("dunkerque", "Dunkerque"),
    "beauvais": ("beauvais", "Beauvais"),
    "creil": ("beauvais", "Creil"),
    "cambrai": ("valenciennes", "Cambrai"),
    "cherbourg": ("cherbourg", "Cherbourg"),
    "troyes": ("troyes", "Troyes"),
    "mulhouse": ("mulhouse", "Mulhouse"),
    "besancon": ("besancon", "Besançon"),
    "limoges": ("limoges", "Limoges"),
    "bayonne": ("bayonne", "Bayonne"),
    "le mans": ("le-mans", "Le Mans"),
    "saint-nazaire": ("saint-nazaire", "Saint-Nazaire"),
    "quimper": ("quimper", "Quimper"),
    "corte": ("corte", "Corte"),
    "echirolles": ("grenoble", "Échirolles"),
    "saint-martin-d'heres": ("grenoble", "Saint-Martin-d'Hères"),
    "la garde": ("toulon", "La Garde"),
    "cannes": ("nice", "Cannes"),
    "foix": ("toulouse", "Foix"),
    "schoelcher": ("martinique", "Schœlcher"),
    "martinique": ("martinique", "Martinique"),
    "guadeloupe": ("guadeloupe", "Guadeloupe"),
    "la reunion": ("reunion", "La Réunion"),
    "cayenne": ("guyane", "Cayenne"),
    "nouvelle-caledonie": ("nouvelle-caledonie", "Nouméa"),
    "faa'a": ("polynesie", "Faa'a (Tahiti)"),
}


def parse_places(raw):
    """'Lille, Paris, Sophia Antipolis + campus internationaux' -> [(hub, label)]."""
    s = re.sub(r"\(([^)]*)\)", lambda m: " / " + m.group(1) if fold(m.group(1)) in LOCALITIES else "", raw)
    parts = re.split(r"\s*(?:/|,|\+|\bet\b)\s*", s)
    out = []
    for p in parts:
        p = re.sub(r"\s+selon.*$", "", p.strip())
        key = fold(p).strip()
        if key in LOCALITIES and LOCALITIES[key] not in out:
            out.append(LOCALITIES[key])
    return out


# ---------------------------------------------------------------------------
# Écoles
# ---------------------------------------------------------------------------
# id, nom, nom court, type, villes (campus connus), alias du tableur
SCHOOLS = [
    # --- Écoles de commerce
    ("hec", "HEC Paris", "HEC", "commerce", ["paris"], ["HEC Paris", "HEC Paris – Jouy-en-Josas"]),
    ("essec", "ESSEC Business School", "ESSEC", "commerce", ["paris"], ["ESSEC Business School"]),
    ("escp", "ESCP Business School", "ESCP", "commerce", ["paris"], ["ESCP Business School"]),
    ("edhec", "EDHEC Business School", "EDHEC", "commerce", ["lille", "paris"], ["EDHEC Business School"]),
    ("emlyon", "emlyon business school", "emlyon", "commerce", ["lyon", "paris"], ["emlyon business school"]),
    ("skema", "SKEMA Business School", "SKEMA", "commerce", ["lille", "paris", "sophia"], ["SKEMA Business School"]),
    ("audencia", "Audencia", "Audencia", "commerce", ["nantes", "paris"], ["Audencia", "Audencia Business School"]),
    ("gem", "Grenoble École de Management", "GEM", "commerce", ["grenoble", "paris"],
     ["GEM – Grenoble École de Management", "Grenoble École de Management (GEM)"]),
    ("neoma", "NEOMA Business School", "NEOMA", "commerce", ["reims", "rouen", "paris"], ["NEOMA Business School"]),
    ("kedge", "KEDGE Business School", "KEDGE", "commerce", ["marseille", "bordeaux"], ["KEDGE Business School"]),
    ("tbs", "TBS Education", "TBS", "commerce", ["toulouse", "paris"], ["TBS Education"]),
    ("ieseg", "IÉSEG School of Management", "IÉSEG", "commerce", ["lille", "paris"], ["IÉSEG School of Management"]),
    ("rennes", "Rennes School of Business", "Rennes SB", "commerce", ["rennes", "paris"], ["Rennes School of Business"]),
    ("mbs", "Montpellier Business School", "MBS", "commerce", ["montpellier"], ["Montpellier Business School (MBS)"]),
    ("emstrasbourg", "EM Strasbourg Business School", "EM Strasbourg", "commerce", ["strasbourg"],
     ["EM Strasbourg Business School", "EM Strasbourg Business School / Université de Strasbourg"]),
    ("icn", "ICN Business School", "ICN", "commerce", ["nancy", "paris"], ["ICN Business School"]),
    ("bsb", "BSB – Burgundy School of Business", "BSB", "commerce", ["dijon", "lyon"], ["Burgundy School of Business (BSB)"]),
    ("imt", "Institut Mines-Télécom Business School", "IMT-BS", "commerce", ["paris"], ["Institut Mines-Télécom Business School"]),
    ("emnormandie", "EM Normandie", "EM Normandie", "commerce", ["caen", "le-havre", "paris"], ["EM Normandie"]),
    ("excelia", "Excelia Business School", "Excelia", "commerce", ["la-rochelle", "tours", "orleans", "paris"], ["Excelia Business School"]),
    ("essca", "ESSCA School of Management", "ESSCA", "commerce", ["angers", "paris", "lyon", "bordeaux", "strasbourg", "aix"],
     ["ESSCA School of Management"]),
    ("clermont", "Clermont School of Business", "Clermont SB", "commerce", ["clermont"], ["Clermont School of Business"]),
    ("escamiens", "ESC Amiens", "ESC Amiens", "commerce", ["amiens"], ["ESC Amiens"]),
    ("esdes", "ESDES Business School", "ESDES", "commerce", ["lyon"], ["ESDES Business School"]),
    ("emlv", "EMLV – École de Management Léonard de Vinci", "EMLV", "commerce", ["paris", "nantes", "montpellier"],
     ["EMLV – École de Management Léonard de Vinci", "EMLV — École de Management Léonard de Vinci"]),
    ("edc", "EDC Paris Business School", "EDC", "commerce", ["paris"], ["EDC Paris Business School"]),
    ("esce", "ESCE International Business School", "ESCE", "commerce", ["paris"], ["ESCE", "ESCE International Business School"]),
    ("ebs", "EBS Paris – European Business School", "EBS Paris", "commerce", ["paris"], ["EBS Paris – European Business School"]),
    ("inseec", "INSEEC Grande École", "INSEEC", "commerce", ["paris", "lyon", "bordeaux"], ["INSEEC", "INSEEC Grande École"]),
    ("ipag", "IPAG Business School", "IPAG", "commerce", ["paris", "nice"], ["IPAG Business School"]),
    ("idrac", "IDRAC Business School", "IDRAC", "commerce", ["lyon", "paris", "bordeaux", "nantes", "toulouse"], ["IDRAC Business School"]),
    ("psb", "Paris School of Business", "PSB", "commerce", ["paris"], ["Paris School of Business (PSB)"]),
    ("isc", "ISC Paris Business School", "ISC Paris", "commerce", ["paris"], ["ISC Paris", "ISC Paris Business School"]),
    ("isg", "ISG – Institut Supérieur de Gestion", "ISG", "commerce", ["paris"], ["ISG – Institut Supérieur de Gestion"]),
    ("istec", "ISTEC Paris", "ISTEC", "commerce", ["paris"], ["ISTEC", "ISTEC Paris"]),
    ("esg", "ESG", "ESG", "commerce", ["paris", "lyon", "bordeaux", "rouen"],
     ["ESG", "ESG / écoles privées du réseau", "ESG Rouen"]),
    ("esgci", "ESGCI", "ESGCI", "commerce", ["paris"], ["ESGCI"]),
    ("mbway", "MBway", "MBway", "commerce", ["paris"], ["MBway", "Écoles privées du réseau MBway"]),
    ("ppa", "PPA Business School", "PPA", "commerce", ["paris"], ["PPA Business School"]),
    # --- Écoles de communication
    ("celsa", "CELSA – Sorbonne Université", "CELSA", "communication", ["paris"], ["CELSA – Sorbonne Université"]),
    ("efap", "EFAP", "EFAP", "communication",
     ["paris", "lille", "lyon", "bordeaux", "aix", "montpellier", "nice", "rennes", "strasbourg", "toulouse"],
     ["EFAP", "EFAP Lille", "EFAP Paris", "Écoles privées spécialisées en communication (catalogue EFAP)"]),
    ("iscom", "ISCOM", "ISCOM", "communication",
     ["paris", "lille", "rouen", "strasbourg", "lyon", "bordeaux", "toulouse", "montpellier", "rennes", "nice"],
     ["ISCOM Lille", "ISCOM Paris", "ISCOM Rouen"]),
    ("supdepub", "Sup de Pub", "Sup de Pub", "communication", ["paris", "lyon", "bordeaux", "toulouse", "rennes", "marseille"],
     ["Sup de Pub", "Sup de Pub Paris", "Écoles privées de communication (Sup de Pub)"]),
    ("supdecom", "SUP'DE COM", "SUP'DE COM", "communication", ["amiens", "caen", "lille", "paris", "lyon", "bordeaux", "montpellier"],
     ["SUP’DE COM Amiens", "SUP’DE COM Caen", "SUP’DE COM Lille"]),
    ("esp", "ESP – École Supérieure de Publicité", "ESP", "communication",
     ["paris", "lyon", "bordeaux", "toulouse", "nantes", "lille", "strasbourg"],
     ["ESP Lille – École Supérieure de Publicité", "ESP Paris – École Supérieure de Publicité"]),
    ("esupcom", "ESUPCOM", "ESUPCOM", "communication", ["paris", "lille", "lyon", "reims", "aix"], ["ESUPCOM Lille"]),
    ("isegcom", "ISEGCOM", "ISEGCOM", "communication",
     ["paris", "lille", "lyon", "bordeaux", "nantes", "nice", "strasbourg", "toulouse"], ["ISEGCOM Lille", "ISEGCOM Paris"]),
    ("ecs", "ECS – European Communication School", "ECS", "communication",
     ["paris", "rouen", "reims", "rennes", "strasbourg", "toulouse", "montpellier", "marseille", "nice"],
     ["ECS – European Communication School Paris"]),
    ("cesacom", "CESACOM", "CESACOM", "communication", ["lille"], ["CESACOM Lille"]),
    ("e2se", "E2SE Communication", "E2SE", "communication", ["caen", "le-havre"], ["E2SE Communication"]),
    ("istc", "ISTC – Lille", "ISTC", "communication", ["lille"], ["ISTC – Lille"]),
    ("isit", "ISIT – Institut de management et de communication interculturels", "ISIT", "communication", ["paris"], ["ISIT"]),
    ("iscpa", "ISCPA Paris", "ISCPA", "communication", ["paris"], ["ISCPA Paris"]),
    ("lisaa", "LISAA Paris", "LISAA", "communication", ["paris"], ["LISAA Paris"]),
    ("narratiiv", "Narratiiv", "Narratiiv", "communication", ["paris"], ["Narratiiv"]),
    # --- Universités (hors IAE)
    ("cnam", "Le Cnam", "Cnam", "universite",
     ["paris", "lille", "arras", "amiens", "rouen", "evreux", "lyon", "strasbourg", "guadeloupe", "martinique"],
     ["Cnam", "Cnam Auvergne-Rhône-Alpes", "Cnam Grand Est", "Cnam Guadeloupe", "Cnam Hauts-de-France",
      "Cnam Martinique", "Cnam Normandie", "Cnam — CFA Île-de-France", "CNAM Amiens"]),
    ("upjv", "IUT d'Amiens – UPJV", "IUT d'Amiens", "universite", ["amiens"], ["IUT d’Amiens – UPJV"]),
    ("paris-nanterre", "Université Paris Nanterre", "Paris Nanterre", "universite", ["paris"], ["Université Paris Nanterre"]),
    ("assas", "Université Paris-Panthéon-Assas – IFP", "Paris-Panthéon-Assas", "universite", ["paris"],
     ["Université Paris-Panthéon-Assas – IFP"]),
    ("sorbonne-nouvelle", "Université Sorbonne Nouvelle", "Sorbonne Nouvelle", "universite", ["paris"], ["Université Sorbonne Nouvelle"]),
    ("paris-saclay", "Université Paris-Saclay", "Paris-Saclay", "universite", ["paris"], ["Université Paris-Saclay"]),
    ("bordeaux-montaigne", "Université Bordeaux Montaigne", "Bordeaux Montaigne", "universite", ["bordeaux"],
     ["Université Bordeaux Montaigne"]),
    ("lyon2", "Université Lumière Lyon 2", "Lyon 2", "universite", ["lyon"], ["Université Lumière Lyon 2"]),
    ("rennes2", "Université Rennes 2", "Rennes 2", "universite", ["rennes"], ["Université Rennes 2"]),
    ("univ-reunion", "Université de La Réunion", "Univ. La Réunion", "universite", ["reunion"], ["Université de La Réunion"]),
]

# IAE : alias -> (id, nom)
IAE = [
    ("iae-savoie", "IAE Savoie Mont Blanc", ["IAE Savoie Mont Blanc"]),
    ("iae-clermont", "IAE Clermont Auvergne", ["IAE Clermont Auvergne"]),
    ("iae-aix", "IAE Aix-Marseille", ["IAE Aix-Marseille Graduate School of Management"]),
    ("iae-amiens", "IAE Amiens", ["IAE Amiens", "IAE Amiens – UPJV"]),
    ("iae-bordeaux", "IAE Bordeaux", ["IAE Bordeaux"]),
    ("iae-bretagne-inp", "IAE Bretagne INP", ["IAE Bretagne INP"]),
    ("iae-bretagne-sud", "IAE Bretagne Sud", ["IAE Bretagne Sud"]),
    ("iae-caen", "IAE Caen", ["IAE Caen"]),
    ("iae-dijon", "IAE Dijon", ["IAE Dijon"]),
    ("iae-lille", "IAE Lille", ["IAE Lille"]),
    ("iae-metz", "IAE Metz", ["IAE Metz – Université de Lorraine"]),
    ("iae-montpellier", "IAE Montpellier", ["IAE Montpellier"]),
    ("iae-nancy", "IAE Nancy", ["IAE Nancy – Université de Lorraine"]),
    ("iae-nice", "IAE Nice", ["IAE Nice"]),
    ("iae-orleans", "IAE Orléans", ["IAE Orléans"]),
    ("iae-paris-est", "IAE Paris-Est", ["IAE Paris-Est", "IAE Paris-Est (Université Gustave Eiffel)"]),
    ("iae-paris-sorbonne", "IAE Paris-Sorbonne", ["IAE Paris-Sorbonne", "IAE Paris-Sorbonne Business School"]),
    ("iae-perpignan", "IAE Perpignan", ["IAE Perpignan"]),
    ("iae-poitiers", "IAE Poitiers", ["IAE Poitiers", "IAE Poitiers / Université de Poitiers"]),
    ("iae-rouen", "IAE Rouen Normandie", ["IAE Rouen Normandie"]),
    ("iae-reunion", "IAE Réunion", ["IAE Réunion"]),
    ("iae-saint-etienne", "IAE Saint-Étienne", ["IAE Saint-Étienne"]),
    ("iae-toulon", "IAE Toulon", ["IAE Toulon"]),
    ("iae-tours", "IAE Tours Val de Loire", ["IAE Tours Val de Loire"]),
    ("iae-valenciennes", "IAE Valenciennes", ["IAE Valenciennes"]),
    ("igr-iae-rennes", "IGR-IAE Rennes", ["IGR-IAE Rennes"]),
    ("ism-iae-versailles", "ISM-IAE Versailles", ["ISM-IAE Versailles", "ISM-IAE Versailles Saint-Quentin-en-Yvelines"]),
    ("iaelyon", "iaelyon School of Management", ["iaelyon School of Management"]),
    ("grenoble-iae", "Grenoble IAE – INP", ["Grenoble IAE – INP"]),
    ("tsm", "Toulouse School of Management (TSM)", ["Toulouse School of Management (TSM)"]),
]

# Top 20 ATLAS (synthèse des grands classements nationaux des PGE)
TOP20 = ["hec", "essec", "escp", "edhec", "emlyon", "skema", "audencia", "gem", "neoma", "kedge",
         "tbs", "ieseg", "rennes", "mbs", "emstrasbourg", "icn", "bsb", "imt", "emnormandie", "excelia"]

# Tests / concours demandés (informations issues des résumés fournis)
ADMISSION = {
    "hec": {"tests": ["Tage Mage", "Anglais"], "voie": "Admission sur titre : dossier, test de management (Tage Mage, GMAT ou GRE), test d'anglais et entretien."},
    "essec": {"tests": ["Tage Mage", "Anglais"], "voie": "Admission sur titre (AST) : dossier, test de management, test d'anglais et entretien."},
    "escp": {"tests": ["Tage Mage", "Anglais"], "voie": "Direct Admissions en plusieurs rounds : dossier, test de management, test d'anglais et entretien."},
    "edhec": {"tests": ["Tage Mage", "Anglais"], "voie": "Concours AST2 pour une entrée après un Bac+3."},
    "skema": {"tests": ["Tage Mage", "Anglais"], "voie": "Concours AST2 : dossier, tests de management et d'anglais, épreuves orales."},
    "emlyon": {"tests": ["Tage Mage", "Anglais"], "voie": "Admission sur titre après un Bac+3."},
    "neoma": {"tests": ["Anglais"], "voie": "Concours ECRICOME Tremplin Bac+3."},
    "kedge": {"tests": ["Anglais"], "voie": "Concours ECRICOME Tremplin Bac+3."},
    "emstrasbourg": {"tests": ["Anglais"], "voie": "Concours ECRICOME Tremplin Bac+3 ; Score IAE Message pour certains masters."},
    "imt": {"tests": ["Anglais"], "voie": "Concours Passerelle M1 : dossier, test d'anglais et entretien."},
    "bsb": {"tests": ["Anglais"], "voie": "Concours Passerelle."},
    "emnormandie": {"tests": ["Anglais"], "voie": "Concours Passerelle."},
    "ieseg": {"tests": ["Anglais"], "voie": "Concours ACCÈS Admissions Parallèles : dossier, test d'anglais, entretien de motivation et oral d'anglais."},
    "icn": {"tests": ["Anglais"], "voie": "Dossier de candidature, entretien de motivation et oral d'anglais."},
    "idrac": {"tests": ["TOEIC"], "voie": "Entrée en 4e année : Bac+3 tertiaire, deux langues étrangères et score TOEIC minimum de 700."},
    "inseec": {"tests": [], "voie": "Concours Évolution 2 : dossier de candidature et entretien."},
    "rennes": {"tests": [], "voie": "Dossier de candidature et entretien en ligne."},
}

TYPES = {
    "commerce": "École de commerce",
    "communication": "École de communication",
    "iae": "IAE",
    "universite": "Université",
    "specialisee": "École spécialisée",
    "autre": "Autre établissement",
}

# ---------------------------------------------------------------------------
# Nettoyage des textes : aucune mention « à vérifier / non confirmé »
# ---------------------------------------------------------------------------
META = re.compile(
    r"vérif|confirm|consult(é|e|er|ez)|garanti|précis|non indiqu|non annonc|"
    r"demander|interroger|déterminer|transpos|\bPDF\b|document|contrôler|présumer|"
    r"fiche (générale|officielle|régionale|nationale|du parcours|catalogue)|page (d.admission|officielle|publique)|"
    r"plateforme (d.admission|MSc)|selon l.édition|n.est pas automatiquement",
    re.I,
)
META_PHRASES = [
    r"\s*(indiqu|annonc|référenc|mentionn|affich)\w*\s+(au|aux|dans|sur|par|selon)\s+(le|la|les|l[’'])?\s*(catalogue|fiche|offre|page|site|école|l[’']école|l[’']iae|bsb|centre|programme|cursus)[^;,.]*",
    r"\s*selon (la|le|les) (fiche|catalogue|page)s?[^;,.]*",
    r"\s*sur la fiche( consultée)?",
    r"\s*dans (le|la) (catalogue|fiche)( consulté[e]?)?",
    r"\s*\(?PDF, p\. ?\d+\)?",
]


COMMON_STARTERS = {
    "certains", "certaines", "un", "une", "le", "la", "les", "diplôme", "dossier", "admission", "candidature",
    "entretien", "alternance", "formation", "possibilité", "possibilités", "sélection", "plusieurs", "pour", "sur",
    "selon", "accès", "entrée", "rythme", "apprentissage", "stage", "mobilité", "semestre", "échanges", "cursus",
    "parcours", "programme", "contrat", "voie", "initiale", "prérequis", "conditions", "sessions", "calendrier",
    "épreuves", "tests", "dimension", "ouverture", "partenariats", "doubles", "modalités", "spécialisation",
    "dépôt", "étude", "examen", "en", "des", "du", "dès", "inscription", "fast", "regular", "bac", "niveau", "m1", "m2", "oui", "non",
}
REWRITES = [
    (r"la fiche (officielle )?consultée (demande|indique|exige)", r"l'école \2"),
    (r"\b(référencé|annoncé)(e?s?)\b", r"proposé\2"),
    (r"^Oui\b[\s:,]*", ""),
    (r"\(ex\. ", "(par exemple "),
    (r"^Non\b\s*:\s*", ""),
]


def lower_starter(m):
    word = m.group(2)
    if fold(word) in {fold(w) for w in COMMON_STARTERS} and not word.isupper():
        return m.group(1) + word[0].lower() + word[1:]
    return m.group(0)


def clean(text, keep_if=None):
    if not text:
        return ""
    t = text.strip()
    for a, b in REWRITES:
        t = re.sub(a, b, t)
    for pat in META_PHRASES:
        t = re.sub(pat, "", t, flags=re.I)
    clauses = re.split(r"\s*;\s*|(?<=[.!?])\s+", t)
    kept = [c.strip(" .;,") for c in clauses if c.strip(" .;,") and not META.search(c)]
    out = " ; ".join(kept)
    out = re.sub(r"^(Oui|Non)\s*[:,]\s*", "", out)
    out = re.sub(r"\s+", " ", out).strip(" ;,")
    out = re.sub(r"(; )([A-Za-zÀ-ÿ0-9]+)", lower_starter, out)
    if not out:
        return ""
    out = out[0].upper() + out[1:]
    if keep_if and not re.search(keep_if, out, re.I):
        return ""
    if len(out) < 18 or re.match(r"^(erasmus|mobilité)( /)?( mobilité)? non", out, re.I):
        return ""
    return out + ("" if out.endswith((".", "!", "?")) else ".")


def alternance(raw):
    t = fold(raw)
    if re.match(r"^non\b", t) and "non confirm" not in t:
        status = "non"
    elif re.match(r"^(oui\b(?! sur certains| en m2| selon)|alternance\.?$|alternance possible\.?$|alternance indiquee|"
                  r"apprentissage possible\.?$|apprentissage possible en m1 et m2|alternance possible pendant|"
                  r"alternance possible sur les 2|alternance possible en cycle master|alternance sur plusieurs)", t):
        status = "oui"
    else:
        status = "parcours"
    detail = clean(raw)
    if status == "non":
        detail = "Formation à temps plein (stage ou mémoire en fin de cursus)." if "stage" in t or "temps plein" in t else ""
    if detail and fold(detail).strip(". ") in ("alternance", "alternance possible", "oui", "apprentissage possible",
                                               "alternance indiquee", "formation en alternance"):
        detail = ""
    labels = {"oui": "Alternance possible", "parcours": "Alternance selon le parcours", "non": "Temps plein"}
    label = labels[status]
    if status == "parcours" and re.search(r"(seulement|uniquement|possible|oui) en m2|en m2 uniquement|^oui en m2|2e annee|deuxieme annee", t) and "certain" not in t:
        label = "Alternance en 2e année"
    return {"statut": status, "label": label, "detail": detail}


def acces(raw):
    t = fold(raw)
    if not t or "non indique" in t:
        return {"code": "", "label": "", "detail": ""}
    if re.search(r"ne suffit|annonces en admission parallele a bac\+4", t):
        code = "bac4"
    elif re.search(r"parcours m2 apres|^m2 ", t):
        code = "m2"
    elif re.search(r"varient|certaines fiches|en principe un bachelor de 4|varient fortement", t):
        code = "variable"
    elif re.search(r"bac\+3|180 ects|m1 |m1$|4e annee|licence|bachelor|niveau 6|admission possible|acces apres", t):
        code = "bac3"
    elif re.search(r"bac\+4|240", t):
        code = "bac4"
    else:
        code = ""
    labels = {"bac3": "Accessible après le BUT TC", "bac4": "Entrée à Bac+4", "m2": "Entrée en M2",
              "variable": "Selon la spécialité", "": ""}
    detail = clean(raw)
    detail = re.sub(r"BUT TC = Bac\+3 / 180 ECTS : ", "Avec un BUT TC (Bac+3) : ", detail)
    return {"code": code, "label": labels[code], "detail": detail}


# ---------------------------------------------------------------------------
# Domaines et diplômes
# ---------------------------------------------------------------------------
DOMAINS = OrderedDict([
    ("marketing", ("Marketing & digital", r"marketing|digital|numérique|e-?commerce|e-?business|brand|\bmarques?\b|influence|réseaux sociaux|growth|\bcrm\b|expérience client|customer|omnicanal|\bweb\b",
                   "stratégie de marque, marketing digital, expérience client et pilotage de la performance commerciale.")),
    ("commerce", ("Commerce & vente", r"vente|commercial|business development|développement commercial|négociation|\bsales\b|grands comptes|key account|retail|distribution|business to business|\bb2b\b|business developer",
                  "développement commercial, négociation, gestion de grands comptes et management des ventes.")),
    ("international", ("International", r"international|export|global|interculturel|europ|world|multicultur",
                       "commerce international, stratégie export et management interculturel.")),
    ("communication", ("Communication & médias", r"communication|publicit|médias?\b|media|relations publiques|journalis|contenu|content|éditorial|direction artistique|création|créati|événement|evenement|\bevent|audiovisuel|graphi|information",
                       "stratégie de communication, publicité, contenus, relations presse et événementiel.")),
    ("finance", ("Finance & gestion", r"financ|audit|contrôle de gestion|comptab|banque|bank|gestion de patrimoine|wealth|investment|fintech|accounting|corporate finance|asset",
                 "finance d'entreprise, contrôle de gestion, audit et marchés financiers.")),
    ("luxe", ("Luxe, sport & tourisme", r"luxe|luxury|\bmode\b|fashion|sport|touris|hospitality|hôtel|\bvins?\b|wine|food|culture|\bart\b|\barts\b|entertainment",
              "management des marques de luxe, du sport, de la culture, de l'hôtellerie et du tourisme.")),
    ("supply", ("Supply chain & achats", r"supply|logisti|\bachats?\b|purchasing|procurement|opérations|operations",
                "achats, logistique, supply chain et pilotage des opérations.")),
    ("rh", ("Ressources humaines", r"ressources humaines|\brh\b|human resources|talent|\bhr\b",
            "recrutement, gestion des talents et management des ressources humaines.")),
    ("data", ("Data & tech", r"\bdata\b|analytics|intelligence artificielle|\bia\b|\bai\b|systèmes d.information|cyber|\btech|technolog|transformation digitale|digital transformation|business analysis|decision intelligence|big data",
              "data, analytics, transformation numérique et innovation technologique.")),
    ("immobilier", ("Immobilier", r"immobili|real estate|foncier|\bproperty\b|promotion immobili|\bproptech\b",
                    "promotion, transaction, gestion et investissement immobiliers.")),
    ("banque", ("Banque", r"banque|bancaire|\bbank|banking|\bcrédit\b",
                "management bancaire, conseil clientèle, crédit et produits financiers.")),
    ("assurance", ("Assurance", r"(?<!d')\bassurances?\b(?! qualité)|insurance|actuari",
                   "assurance de biens et de personnes, gestion des risques et conseil.")),
    ("patrimoine", ("Gestion de patrimoine", r"gestion de patrimoine|patrimoniale?s?\b|wealth|gestion de fortune|private bank|family office|\bcgp\b",
                    "conseil patrimonial, gestion de fortune et investissement pour les particuliers.")),
    ("evenementiel", ("Événementiel", r"[eé]v[eéè]nement|\bevents?\b|salons?\b|festival|\bmice\b",
                      "conception, production et management d'événements.")),
    ("medias", ("Médias & influence", r"médias?\b|\bmedia|influence|réseaux sociaux|social media|journalis|audiovisuel|création de contenu|content|community manag|podcast|\bpresse\b",
                "médias, influence, réseaux sociaux, contenus et audiovisuel.")),
    ("management", ("Management & stratégie", r"management|stratégi|strategy|entrepreneur|innovation|conseil|consulting|projets?\b|project|leadership|organisation|administration|grande école|\bmim\b|gestion",
                    "stratégie d'entreprise, conseil, entrepreneuriat et pilotage de projets.")),
])
PRIMARY_ORDER = ["immobilier", "patrimoine", "assurance", "banque", "evenementiel", "medias", "luxe", "rh", "supply", "finance", "data", "communication", "international", "marketing", "commerce", "management"]


def domains_of(title, desc):
    found = [k for k, (_, rx, _) in DOMAINS.items() if re.search(rx, title, re.I)]
    if not found:
        found = [k for k, (_, rx, _) in DOMAINS.items() if re.search(rx, desc, re.I)]
    if not found:
        found = ["management"]
    primary = next(k for k in PRIMARY_ORDER if k in found)
    ordered = [primary] + [k for k in found if k != primary]
    return ordered[:3]


DIPLOMAS = OrderedDict([
    ("master", ("Master", "Diplôme national · grade de Master")),
    ("pge", ("Programme Grande École", "Diplôme visé · grade de Master")),
    ("msc", ("MSc", "Diplôme d'établissement · Bac+5")),
    ("mastere", ("Mastère", "Titre RNCP niveau 7 · Bac+5")),
    ("ms", ("Mastère Spécialisé", "Label Conférence des grandes écoles")),
    ("mba", ("MBA", "Titre RNCP niveau 7 · Bac+5")),
])


def diploma_of(cat, title, school_type, alltext):
    t = title
    if re.search(r"mastère spécialisé", t, re.I):
        code = "ms"
    elif re.search(r"\bMBA\b", t):
        code = "mba"
    elif re.search(r"mast[eè]re|cycle supérieur|cycle mba", t, re.I):
        code = "mastere"
    elif "Programme Grande École" in cat or re.search(r"grande école|master in management|\bPGE\b", t, re.I):
        code = "pge"
    elif re.search(r"\bMSc\b|master of science|speciali[sz]ed master|master spécialisé|\bM\.?Sc", t, re.I) or "MSc" in cat:
        code = "msc"
    elif cat.startswith("Master universitaire") or school_type in ("iae", "universite"):
        code = "master"
    elif re.search(r"^masters?\b", t, re.I):
        code = "master"
    else:
        code = "mastere" if school_type == "communication" else "msc"
    label, reco = DIPLOMAS[code]
    if code == "msc" and re.search(r"RNCP", alltext):
        reco = "MSc · titre RNCP niveau 7"
    if code == "master" and school_type == "communication" and re.search(r"ISIT|ISTC", alltext):
        reco = "Diplôme d'établissement reconnu par l'État · Bac+5"
    return code, label, reco


def clean_title(t):
    t = re.sub(r"\s*[–—-]\s*intitulés? à préciser", "", t)
    t = re.sub(r"\s*\((intitulé|campus|spécialité)[^)]*(confirmer|vérifier|préciser)[^)]*\)", "", t, flags=re.I)
    return t.strip()


def good_url(u):
    u = (u or "").strip()
    return u if re.match(r"^https?://[^\s]+\.[a-z]{2,}", u) else ""


# ---------------------------------------------------------------------------
# Résumés
# ---------------------------------------------------------------------------
RESUME_FILES = {
    "audencia": "Audencia", "bsb": "BSB", "cesacom": "CESACOM", "celsa": "Celsa", "clermont": "Clermont bs",
    "e2se": "E2SE Communication", "ebs": "EBS Paris", "ecs": "ECS – European Communication School  ",
    "edc": "EDC paris", "edhec": "EDHEC", "efap": "EFAP", "emstrasbourg": "EM Strasbourg",
    "emnormandie": "EM normandie", "emlv": "EMLV", "escamiens": "ESC amiens", "esce": "ESCE", "escp": "ESCP",
    "esdes": "ESDES", "esp": "ESP", "essca": "ESSCA", "essec": "ESSEC", "esupcom": "ESUPCOM",
    "excelia": "Excelia", "hec": "HEC", "icn": "ICN BS", "idrac": "IDRAC BS", "ieseg": "IESEG", "imt": "IMT BS",
    "inseec": "INSEEC", "ipag": "IPAG", "iscom": "ISCOM", "iscpa": "ISCPA Paris", "isegcom": "ISEGCOM",
    "isit": "ISIT", "istc": "ISTC #U2013 Lille", "lisaa": "LISAA Paris", "mbs": "MBS", "narratiiv": "Narratiiv",
    "neoma": "Néoma", "rennes": "Rennes bs", "supdecom": "SUP#U2019DE COM", "skema": "Skema",
    "supdepub": "Sup de Pub", "gem": "gem",
    # Universités et IAE (dossier « Université / IAE »)
    "cnam": "CNAN", "grenoble-iae": "Grenoble IAE – INP", "iae-aix": "IAE Aix-Marseille",
    "iae-amiens": "IAE Amiens – UPJV", "iae-bordeaux": "IAE Bordeaux", "iae-bretagne-inp": "IAE Bretagne INP",
    "iae-bretagne-sud": "IAE Bretagne Sud", "iae-caen": "IAE Caen", "iae-clermont": "IAE Clermont Auvergne",
    "iae-dijon": "IAE Dijon", "iae-lille": "IAE Lille", "iae-metz": "IAE Metz", "iae-montpellier": "IAE Montpellier",
    "iae-nancy": "IAE Nancy", "iae-nice": "IAE Nice", "iae-orleans": "IAE Orléans", "iae-paris-est": "IAE Paris-Est",
    "iae-paris-sorbonne": "IAE Paris-Sorbonne", "iae-perpignan": "IAE Perpignan", "iae-poitiers": "IAE Poitiers",
    "iae-reunion": "IAE Réunion", "iae-rouen": "IAE Rouen Normandie", "iae-saint-etienne": "IAE Saint-Étienne",
    "iae-savoie": "IAE Savoie Mont Blanc", "iae-toulon": "IAE Toulon", "iae-tours": "IAE Tours Val de Loire",
    "iae-valenciennes": "IAE Valenciennes", "igr-iae-rennes": "IGR-IAE Rennes",
    "ism-iae-versailles": "ISM-IAE Versailles Saint-Quentin-en-Yvelines", "upjv": "IUT d’Amiens – UPJV",
    "tsm": "Toulouse School of Management (TSM)", "bordeaux-montaigne": "Université Bordeaux Montaigne",
    "lyon2": "Université Lumière Lyon 2", "paris-nanterre": "Université Paris Nanterre",
    "assas": "Université Paris-Panthéon-Assas – IFP", "paris-saclay": "Université Paris-Saclay",
    "rennes2": "Université Rennes 2", "sorbonne-nouvelle": "Université Sorbonne Nouvelle",
    "univ-reunion": "Université de La Réunion", "iaelyon": "iaelyon School of Management",
}

# Campus mentionnés dans les résumés mais absents du tableur
EXTRA_CAMPUS = {
    "grenoble-iae": ["grenoble"],
    "iae-savoie": ["chambery"],
    "iaelyon": ["bourg"],
}

# Corrections ponctuelles des résumés (doublons, mentions « à confirmer »)
RESUME_FIXES = [
    (r", à confirmer selon le campus", ", selon le campus"),
    (r"L'alternance fait partie des possibilités de professionnalisation du programme, mais ses modalités exactes en M1 et M2 sont à confirmer auprès de l'école\.",
     "L'alternance fait partie des possibilités de professionnalisation du programme."),
    (r"L’admission se fait via le concours ECRICOME Tremplin Bac\+3\.", "L’admission après un Bac+3 se fait en admissions parallèles."),
    (r"\s*INP, UGA\)\+1\s*", " "),
    (r"\s*\.$", "."),
]

WRITTEN = {
    "emlyon": "emlyon business school est l'une des grandes écoles de commerce françaises, implantée à Lyon et à Paris. Son Programme Grande École (Master in Management) est accessible après un Bac+3 par admission sur titre et délivre un diplôme visé conférant le grade de Master. L'école est réputée pour son approche entrepreneuriale et propose un parcours en apprentissage.",
    "tbs": "TBS Education est une grande école de commerce basée à Toulouse, avec un campus à Paris et des implantations à l'international. Son Programme Grande École, accessible après un Bac+3 en admission parallèle, délivre un diplôme visé conférant le grade de Master. L'école propose aussi une large gamme de MSc spécialisés.",
    "kedge": "KEDGE Business School est une grande école de commerce implantée principalement à Marseille et à Bordeaux. Son Programme Grande École, accessible après un Bac+3 via le concours ECRICOME Tremplin Bac+3, délivre un diplôme visé conférant le grade de Master. Les étudiants peuvent se spécialiser en marketing, finance, supply chain ou management international.",
    "isc": "ISC Paris est une école de commerce parisienne qui propose un Programme Grande École et une gamme de Master of Science accessibles après un Bac+3. Les MSc peuvent être suivis en formation initiale ou en alternance selon la spécialité.",
    "psb": "Paris School of Business (PSB) est une école de commerce située à Paris. Elle propose un Programme Grande École et des MSc spécialisés accessibles après un Bac+3, sur dossier et entretien.",
    "isg": "L'ISG (Institut Supérieur de Gestion) est une école de commerce parisienne. Son Programme Grande École est accessible en admission parallèle après un Bac+3.",
    "istec": "L'ISTEC est une école de commerce et de marketing située à Paris. Son Programme Grande École est accessible en admission parallèle après un Bac+3.",
    "esg": "L'ESG est un réseau d'écoles de commerce privées présent dans plusieurs grandes villes (Paris, Lyon, Bordeaux, Rouen…). Il propose des MSc et MBA spécialisés accessibles après un Bac+3, souvent en alternance.",
    "esgci": "L'ESGCI est une école de commerce parisienne spécialisée dans le commerce international. Elle propose des mastères accessibles après un Bac+3.",
    "mbway": "MBway est un réseau d'écoles de management privées implanté dans de nombreuses villes de France. Ses MSc et MBA, accessibles après un Bac+3, sont généralement proposés en alternance.",
    "ppa": "PPA Business School est une école de commerce parisienne tournée vers l'alternance, avec des MSc et des mastères accessibles après un Bac+3.",
    "cnam": "Le Cnam (Conservatoire national des arts et métiers) est un établissement public d'enseignement supérieur présent partout en France grâce à ses centres régionaux. Il propose des masters nationaux, souvent accessibles en alternance (apprentissage ou contrat de professionnalisation).",
}


def summary_for(sid, name, stype, resumes):
    if sid in RESUME_FILES and RESUME_FILES[sid] in resumes:
        paras = resumes[RESUME_FILES[sid]]
        # premier paragraphe = titre si court
        if len(paras) > 1 and len(paras[0]) < 120 and not paras[0].endswith("."):
            paras = paras[1:]
        text = "\n\n".join(paras)
        half = len(text) // 2
        if text[:half].strip() and text.count(text[:120]) > 1:  # résumé dupliqué (ESDES)
            text = text[: text.index(text[:120], 10)].strip()
        for a, b in RESUME_FIXES:
            text = re.sub(a, b, text)
        return text.strip()
    if sid in WRITTEN:
        return WRITTEN[sid]
    if stype == "iae":
        return (f"{name} fait partie du réseau IAE France, les écoles universitaires de management. "
                "Ses masters sont des diplômes nationaux de niveau Bac+5 conférant le grade de Master. "
                "L'entrée en M1 se fait sur dossier via la plateforme Mon Master ; certains parcours prennent aussi "
                "en compte le Score IAE Message. Les frais d'inscription sont ceux de l'université.")
    if stype == "universite":
        return (f"{name} propose des masters universitaires : des diplômes nationaux de niveau Bac+5 conférant "
                "le grade de Master. La candidature en M1 se fait via la plateforme nationale Mon Master.")
    return ""


# ---------------------------------------------------------------------------
# Catalogue complet (Google Sheet « liste des écoles complètes », décembre 2026)
# ---------------------------------------------------------------------------
# Établissements ajoutés avec le catalogue complet : id, nom, nom court, type, villes, alias du tableur
CATALOGUE_SCHOOLS = [
    ("icd", "ICD – IGENSIA School of Business", "ICD", "commerce", ["paris", "toulouse"], ["ICD – IGENSIA School of Business"]),
    ("scbs", "South Champagne Business School", "SCBS", "commerce", ["troyes"], ["South Champagne Business School (SCBS)"]),
    ("sciencescom", "Audencia SciencesCom", "SciencesCom", "communication", ["nantes"], ["Audencia SciencesCom"]),
    ("ejcam", "EJCAM – Aix-Marseille Université", "EJCAM", "communication", ["aix", "marseille"], ["EJCAM – Aix-Marseille Université"]),
    ("amos", "AMOS Sport Business School", "AMOS", "specialisee", [], ["AMOS Sport Business School"]),
    ("efab", "EFAB", "EFAB", "specialisee", [], ["EFAB"]),
    ("efht", "EFHT", "EFHT", "specialisee", ["paris"], ["EFHT"]),
    ("escaet", "ESCAET", "ESCAET", "specialisee", ["aix"], ["ESCAET"]),
    ("espi", "ESPI – École supérieure des professions immobilières", "ESPI", "specialisee", [],
     ["ESPI – École supérieure des professions immobilières"]),
    ("gaming-campus", "Gaming Campus – G. Business", "Gaming Campus", "specialisee", ["paris"], ["Gaming Campus – G. Business"]),
    ("icart", "ICART", "ICART", "specialisee", [], ["ICART"]),
    ("iim", "IIM Digital School", "IIM", "specialisee", ["paris"], ["IIM Digital School"]),
    ("imsi", "IMSI", "IMSI", "specialisee", [], ["IMSI"]),
    ("isteli", "ISTELI – AFTRAL", "ISTELI", "specialisee", [], ["ISTELI – AFTRAL"]),
    ("mydigitalschool", "MyDigitalSchool", "MyDigitalSchool", "specialisee", [], ["MyDigitalSchool"]),
    ("supdeluxe", "Sup de Luxe – EDC Paris Business School", "Sup de Luxe", "specialisee", ["paris"],
     ["Sup de Luxe – EDC Paris Business School"]),
    ("tunon", "Tunon – École internationale", "Tunon", "specialisee", [], ["Tunon – École internationale"]),
    ("win-sport", "WIN Sport School", "WIN Sport School", "specialisee", [], ["WIN Sport School"]),
    ("sciencespo", "Sciences Po", "Sciences Po", "autre", ["paris"], ["Sciences Po Paris"]),
    ("cfa-cci-guadeloupe", "CFA de la CCI des Îles de Guadeloupe", "CFA CCI Guadeloupe", "autre", ["guadeloupe"],
     ["CFA de la CCI des Îles de Guadeloupe"]),
    # IAE
    ("iae-angers", "IAE Angers", "IAE Angers", "iae", ["angers"], ["IAE Angers"]),
    ("iae-corse", "IAE Corse", "IAE Corse", "iae", ["corte"], ["IAE Corse"]),
    ("iae-evry", "IAE Évry Paris-Saclay", "IAE Évry", "iae", ["paris"], ["IAE Évry Paris-Saclay"]),
    ("iae-la-rochelle", "IAE La Rochelle", "IAE La Rochelle", "iae", ["la-rochelle"], ["IAE La Rochelle"]),
    ("iae-limoges", "IAE Limoges", "IAE Limoges", "iae", ["limoges"], ["IAE Limoges"]),
    ("iae-nantes", "IAE Nantes", "IAE Nantes", "iae", ["nantes"], ["IAE Nantes"]),
    ("iae-nouvelle-caledonie", "IAE Nouvelle-Calédonie", "IAE Nouvelle-Calédonie", "iae", ["nouvelle-caledonie"],
     ["IAE Nouvelle-Calédonie"]),
    ("iae-pau-bayonne", "IAE Pau-Bayonne", "IAE Pau-Bayonne", "iae", ["bayonne"], ["IAE Pau-Bayonne"]),
    ("iae-reims", "IAE Reims-Troyes", "IAE Reims-Troyes", "iae", ["reims"], ["IAE Reims-Troyes"]),
    # Universités
    ("amu", "Aix-Marseille Université", "Aix-Marseille", "universite", ["aix"], ["Aix-Marseille Université"]),
    ("univ-la-rochelle", "La Rochelle Université", "La Rochelle Univ.", "universite", ["la-rochelle"], ["La Rochelle Université"]),
    ("univ-le-mans", "Le Mans Université", "Le Mans Univ.", "universite", ["le-mans"], ["Le Mans Université"]),
    ("nantes-univ", "Nantes Université", "Nantes Univ.", "universite", ["saint-nazaire"], ["Nantes Université"]),
    ("ube", "Université Bourgogne Europe", "Bourgogne Europe", "universite", ["dijon"], ["Université Bourgogne Europe"]),
    ("uca", "Université Clermont Auvergne", "Clermont Auvergne", "universite", ["clermont"], ["Université Clermont Auvergne"]),
    ("univ-cote-azur", "Université Côte d'Azur", "Côte d'Azur", "universite", ["nice"], ["Université Côte d’Azur"]),
    ("ubo", "Université de Bretagne Occidentale", "UBO", "universite", ["quimper"], ["Université de Bretagne Occidentale"]),
    ("unicaen", "Université de Caen Normandie", "Caen Normandie", "universite", ["caen"], ["Université de Caen Normandie"]),
    ("univ-guyane", "Université de Guyane", "Univ. Guyane", "universite", ["guyane"], ["Université de Guyane"]),
    ("uha", "Université de Haute-Alsace", "Haute-Alsace", "universite", ["mulhouse"], ["Université de Haute-Alsace"]),
    ("upf", "Université de la Polynésie française", "Univ. Polynésie", "universite", ["polynesie"],
     ["Université de la Polynésie française"]),
    ("univ-lille", "Université de Lille", "Univ. Lille", "universite", ["lille"], ["Université de Lille"]),
    ("univ-lorraine", "Université de Lorraine", "Univ. Lorraine", "universite", ["nancy"], ["Université de Lorraine"]),
    ("upjv-oise", "UPJV – IUT de l'Oise", "IUT de l'Oise", "universite", ["beauvais"],
     ["Université de Picardie Jules Verne – IUT Oise"]),
    ("univ-poitiers", "Université de Poitiers", "Univ. Poitiers", "universite", ["poitiers"], ["Université de Poitiers"]),
    ("unistra", "Université de Strasbourg", "Univ. Strasbourg", "universite", ["strasbourg"], ["Université de Strasbourg"]),
    ("univ-toulon", "Université de Toulon", "Univ. Toulon", "universite", ["toulon"], ["Université de Toulon"]),
    ("univ-antilles", "Université des Antilles", "Univ. Antilles", "universite", ["guadeloupe", "martinique"],
     ["Université des Antilles"]),
    ("ulco", "Université du Littoral Côte d'Opale", "ULCO", "universite", ["dunkerque"], ["Université du Littoral Côte d’Opale"]),
    ("univ-angers", "Université d'Angers – ESTHUA", "ESTHUA Angers", "universite", ["angers"],
     ["Université d’Angers – ESTHUA / INNTO"]),
    ("univ-artois", "Université d'Artois", "Univ. Artois", "universite", ["arras"], ["Université d’Artois"]),
    ("uga", "Université Grenoble Alpes", "UGA", "universite", ["grenoble"], ["Université Grenoble Alpes"]),
    ("univ-eiffel", "Université Gustave Eiffel", "Gustave Eiffel", "universite", ["paris"], ["Université Gustave Eiffel"]),
    ("univ-le-havre", "Université Le Havre Normandie", "Le Havre Normandie", "universite", ["le-havre"],
     ["Université Le Havre Normandie"]),
    ("umlp", "Université Marie et Louis Pasteur", "Marie et Louis Pasteur", "universite", ["besancon"],
     ["Université Marie et Louis Pasteur"]),
    ("paris1", "Université Paris 1 Panthéon-Sorbonne", "Paris 1", "universite", ["paris"], ["Université Paris 1 Panthéon-Sorbonne"]),
    ("paris8", "Université Paris 8", "Paris 8", "universite", ["paris"], ["Université Paris 8"]),
    ("paris-cite", "Université Paris Cité", "Paris Cité", "universite", ["paris"], ["Université Paris Cité"]),
    ("dauphine", "Université Paris Dauphine-PSL", "Dauphine-PSL", "universite", ["paris"], ["Université Paris Dauphine-PSL"]),
    ("upec", "Université Paris-Est Créteil", "UPEC", "universite", ["paris"], ["Université Paris-Est Créteil"]),
    ("paul-valery", "Université Paul-Valéry Montpellier 3", "Paul-Valéry", "universite", ["montpellier"],
     ["Université Paul-Valéry Montpellier 3"]),
    ("uphf", "Université Polytechnique Hauts-de-France", "UPHF", "universite", ["valenciennes"],
     ["Université Polytechnique Hauts-de-France"]),
    ("ut-capitole", "Université Toulouse Capitole", "Toulouse Capitole", "universite", ["toulouse"], ["Université Toulouse Capitole"]),
    ("ut2j", "Université Toulouse Jean Jaurès", "Toulouse Jean Jaurès", "universite", ["toulouse"],
     ["Université Toulouse Jean Jaurès"]),
]

# Noms du catalogue qui désignent un établissement déjà présent dans ATLAS
CATALOGUE_ALIASES = {
    "IAE Rouen": "iae-rouen", "IAE Tours": "iae-tours", "iaelyon": "iaelyon",
    "Toulouse School of Management": "tsm", "Université Paris-Panthéon-Assas": "assas",
    "IFP – Paris-Panthéon-Assas": "assas", "Montpellier Management": "iae-montpellier",
    "Montpellier Business School": "mbs", "Burgundy School of Business (BSB)": "bsb", "EM Strasbourg": "emstrasbourg",
    "ESCE International Business School": "esce", "ESP – École supérieure de publicité": "esp",
    "Grenoble École de Management": "gem", "Grenoble IAE – INP": "grenoble-iae", "IAE Aix-Marseille": "iae-aix",
    "IAE Metz": "iae-metz", "IAE Nancy": "iae-nancy", "IAE Paris-Est": "iae-paris-est",
    "IAE Paris-Sorbonne": "iae-paris-sorbonne", "INSEEC Grande École": "inseec", "ISCOM": "iscom",
    "ISEGCOM": "isegcom", "ISM-IAE Versailles": "ism-iae-versailles", "Sup de Pub": "supdepub",
    "SUP'DE COM": "supdecom", "ECS – European Communication School": "ecs", "EFAP": "efap", "ESUPCOM": "esupcom",
    "ISIT – Institut de management et de communication interculturels": "isit", "Cnam": "cnam",
}

CAT_TYPES = {
    "Écoles de commerce et de management": "commerce",
    "IAE – Écoles universitaires de management": "iae",
    "Universités": "universite",
    "Écoles de communication et de médias": "communication",
    "Écoles spécialisées": "specialisee",
    "Autres établissements et instituts": "autre",
}

# Mots ignorés pour comparer deux intitulés
TITLE_STOP = set("in of the de des du la le les et and en a au aux pour mention master masters msc programme grande "
                 "ecole pge parcours specialisation specialite m1 m2 management business school s d l to from with "
                 "track majeure".split())


def title_tokens(t):
    return {w for w in re.sub(r"[^a-z0-9]+", " ", fold(t)).split() if w not in TITLE_STOP and len(w) > 1}


def same_formation(t1, t2):
    a, b = title_tokens(t1), title_tokens(t2)
    if not a or not b:
        return False
    j = len(a & b) / len(a | b)
    return j >= 0.6 or (j >= 0.5 and (a <= b or b <= a))


def cat_places(raw, sid):
    """Campus du catalogue -> [(pôle, libellé)], dédoublonné par pôle."""
    t = re.sub(r"\(exemples?\)", "", raw)
    t = t.replace(";", ",")
    if re.search(r"confirm|vérif|précis", t, re.I):
        return []
    if sid == "paris8":
        t = re.sub(r"Saint-Denis", "Paris", t)
    places = parse_places(t)
    out, hubs = [], set()
    for h, lbl in places:
        if h not in hubs:
            hubs.add(h)
            out.append((h, lbl))
    return out


ALT_DETAILS = [
    (r"100 ?%", "oui", "Formation 100 % en alternance."),
    (r"^oui – (12 ou 24 mois|12 mois|24 mois|1 ou 2 ans|deux ans|jusqu.a 24 mois)$", "oui", None),
    (r"^oui – 1 ou 2 ans a paris", "oui", "Alternance sur 1 ou 2 ans, sur le campus de Paris."),
    (r"^oui \(cycle 24 mois possible\)", "oui", "Cycle de 24 mois possible en alternance."),
    (r"^oui – m1 possible et m2|^oui – m1 ou m2", "oui", "Alternance possible en M1 et en M2."),
    (r"^oui – des m1", "oui", "Alternance possible dès le M1."),
    (r"^oui – (m2|5e annee|m2 possible)$|^possible en m2", "parcours", "Alternance possible en M2 (dernière année)."),
    (r"^oui – m2 a lyon", "parcours", "Alternance possible en M2, sur le campus de Lyon."),
    (r"^oui \(aix\)", "parcours", "Alternance possible sur le campus d'Aix-en-Provence."),
    (r"^oui – flexible track", "parcours", "Alternance possible uniquement dans le Flexible Track."),
    (r"^oui pour les mba", "parcours", "Alternance possible pour les MBA ; selon le parcours pour les MSc."),
    (r"^oui – filiere apprentissage|^oui – filieres dediees", "oui", "Filière dédiée en apprentissage."),
    (r"selon parcours|selon campus|parcours specifiques|alternance proposee", "parcours", ""),
    (r"^oui|^alternance$|^initiale? (/|ou) alternance$|^oui / initial", "oui", ""),
    (r"^non\b(?! (verifi|document|renseign))|^initiale$", "non", ""),
]


def cat_alternance(raw):
    t = fold(raw).strip()
    for rx, status, detail in ALT_DETAILS:
        if re.search(rx, t):
            if detail is None:
                rest = re.sub(r"^oui – ", "", raw.strip())
                detail = f"Alternance sur {rest.replace('deux ans', '2 ans').replace('jusqu’à', 'jusqu’à')}."
            if status == "non":
                detail = "Formation à temps plein." if "temps plein" in t else ""
            labels = {"oui": "Alternance possible", "parcours": "Alternance selon le parcours", "non": "Temps plein"}
            label = labels[status]
            if status == "parcours" and detail and detail.startswith("Alternance possible en M2"):
                label = "Alternance en 2e année"
            return {"statut": status, "label": label, "detail": detail}
    # non renseigné dans le catalogue : rien n'est affiché comme acquis
    return {"statut": "nc", "label": "", "detail": ""}


def cat_rncp(*cells):
    """Numéro RNCP seulement s'il est publié sans réserve dans le catalogue."""
    t = " ".join(cells)
    m = re.search(r"RNCP\s*(\d{4,6})", t)
    if not m or re.search(r"v[ée]rifi|expir|contr[ôo]l|annonc|renouvel|confirmer", t, re.I):
        return ""
    return m.group(1)


def cat_reconnaissance(raw, dcode, title):
    t = fold(raw)
    default = DIPLOMAS[dcode][1]
    if "sciences po" in t:
        return "Diplôme de Sciences Po · grade de Master"
    if "psl" in t:
        return "Diplôme d'établissement (PSL) · grade de Master"
    if "diplome national de master" in t:
        return "Diplôme national · grade de Master"
    grade_ok = "grade de master" in t and not re.search(r"grade non verifie|pas de grade|grade[^;]{0,25}(a confirmer|a verifier|specifique)", t)
    if dcode == "msc" and "reconnaissance du msc distincte" in t:
        grade_ok = False
    if grade_ok:
        if re.search(r"vise|dessmi|desmi", t) and dcode != "msc":
            return "Diplôme visé · grade de Master"
        if dcode == "msc":
            return "MSc · grade de Master"
        if re.search(r"vise|dessmi|desmi", t):
            return "Diplôme visé · grade de Master"
        return "Grade de Master · Bac+5"
    if re.search(r"diplome vise bac\+5", t) and dcode != "msc":
        return "Diplôme visé · Bac+5"
    if re.search(r"rncp|niveau 7", t):
        return "MSc · titre RNCP niveau 7" if dcode == "msc" else "Titre RNCP niveau 7 · Bac+5"
    if dcode == "pge" and "grade de master" in t:
        return default
    return default


def cat_acces(raw):
    a = acces(raw)
    t = fold(raw)
    if "non accessible directement au bac+3" in t:
        a["code"], a["label"] = "bac4", "Entrée à Bac+4"
    if not a["code"]:
        a["code"], a["label"] = "bac3", "Accessible après le BUT TC"
    d = a["detail"]
    d = re.sub(r"\s+(indiqué|annoncé|proposé)( au catalogue)?\b", "", d)
    d = re.sub(r"^Bac\+3 ; sélection\.?$", "Bac+3 ; admission sur sélection.", d)
    a["detail"] = d
    return a


def cat_text(raw):
    """Texte court du catalogue (débouchés) : sans mention éditoriale."""
    t = (raw or "").strip()
    if not t or META.search(t):
        t = "; ".join(c for c in re.split(r"\s*;\s*", t) if c and not META.search(c))
    t = re.sub(r"\s+", " ", t).strip(" ;,.")
    if not t:
        return ""
    return t[0].upper() + t[1:] + "."


def cat_link_label(u, first):
    h = urlparse(u).netloc
    if "onisep" in h:
        return "Fiche Onisep"
    if "monmaster" in h:
        return "Mon Master"
    if "iae-france" in h:
        return "Annuaire IAE France"
    return "Page officielle de la formation" if first else "Admissions et diplôme"


def merge_catalogue(rows, schools, alias, formations):
    """Ajoute les formations du catalogue complet absentes d'ATLAS ; complète les débouchés des autres."""
    by_school = {}
    for f in formations:
        by_school.setdefault(f["ecole"], []).append(f)
    folded = {fold(a).strip(): sid for a, sid in alias.items()}
    for sid, sc in schools.items():
        folded.setdefault(fold(sc["nom"]).strip(), sid)
        folded.setdefault(fold(sc["court"]).strip(), sid)
    added = matched = 0
    for r in rows:
        r = r + [""] * (17 - len(r))
        etab, cat, titre, campus, alt, dipl, adm, dnm, dom, deb = r[:10]
        src_f, src_a = r[12], r[13]
        sid = alias.get(etab.strip()) or CATALOGUE_ALIASES.get(etab.strip()) or folded.get(fold(etab).strip())
        if not sid:
            raise SystemExit(f"Établissement du catalogue non reconnu : {etab!r}")
        school = schools[sid]
        titre = clean_title(titre.strip())
        debouches = cat_text(deb)
        is_dnm = fold(dnm).startswith("oui") or "diplome national de master" in fold(dipl)
        pcat = "Master universitaire" if is_dnm else ""
        if re.search(r"programme grande [ée]cole|\bPGE\b|master in management|grande [ée]cole", titre, re.I):
            pcat = "Programme Grande École"
        dcode, dlabel, _ = diploma_of(pcat, titre, school["type"], dipl)
        if dcode in ("msc", "mastere") and school["type"] in ("specialisee", "autre", "communication") \
                and not re.search(r"\bMSc\b|master of science", titre, re.I):
            dcode = "mastere" if not re.search(r"^master\b", titre, re.I) else dcode
            dlabel = DIPLOMAS[dcode][0]
        generic = not title_tokens(titre)
        twin = next((f for f in by_school.get(sid, []) if same_formation(f["titre"], titre)
                     or (generic and f["diplome"] == dcode and not title_tokens(f["titre"]))), None)
        if twin:
            matched += 1
            if debouches and not twin.get("debouches"):
                twin["debouches"] = debouches
            if cat_rncp(dipl, dnm) and not twin.get("rncp"):
                twin["rncp"] = cat_rncp(dipl, dnm)
            continue
        places = cat_places(campus, sid)
        if places:
            hubs = [h for h, _ in places]
            lieu = " · ".join(lbl for _, lbl in places)
        else:
            hubs = list(school["villes"])
            lieu = "Plusieurs campus" if len(hubs) > 1 else (CITIES[hubs[0]][0] if hubs else "")
            if not hubs and re.search(r"france", campus, re.I):
                lieu = "France métropolitaine"
        for h in hubs:
            if h not in school["villes"]:
                school["villes"].append(h)
        reco = cat_reconnaissance(dipl, dcode, titre)
        doms = domains_of(titre, f"{dom} {deb}")
        dl = DOMAINS[doms[0]]
        desc = f"Formation orientée {dl[0].lower()} : {dl[2]}"
        acc = cat_acces(adm)
        links, seen_u = [], set()
        for u in (good_url(src_f), good_url(src_a)):
            if u and u not in seen_u and "github.com" not in u and "information.monmaster" not in u:
                seen_u.add(u)
                links.append({"label": cat_link_label(u, not links), "url": u})
        cand = "Candidature en M1 sur la plateforme nationale Mon Master." if is_dnm else ""
        f = {
            "id": f"f{len(formations) + 1}",
            "ecole": sid,
            "titre": titre,
            "diplome": dcode,
            "diplomeLabel": dlabel,
            "reconnaissance": reco,
            "domaines": doms,
            "lieu": lieu,
            "villes": hubs,
            "description": desc,
            "alternance": cat_alternance(alt),
            "acces": acc,
            "mobilite": "",
            "candidature": cand,
            "monMaster": is_dnm,
            "scoreIae": bool(re.search(r"score iae", adm, re.I)),
            "liens": links,
        }
        if cat_rncp(dipl, dnm):
            f["rncp"] = cat_rncp(dipl, dnm)
        if debouches:
            f["debouches"] = debouches
        formations.append(f)
        by_school.setdefault(sid, []).append(f)
        added += 1
    return added, matched


OUTREMER_HUBS = ("guyane", "guadeloupe", "martinique", "nouvelle-caledonie", "polynesie")
# Collectivités dont les masters ne relèvent pas forcément de la plateforme Mon Master
HORS_MON_MASTER = ("iae-nouvelle-caledonie", "upf")


def generic_summary(s, fs):
    """Présentation factuelle d'un établissement sans résumé fourni, à partir de ses formations."""
    kind = {"commerce": "une école de commerce et de management", "communication": "une école de communication",
            "specialisee": "une école spécialisée", "autre": "un établissement d'enseignement supérieur",
            "iae": "une école universitaire de management (IAE)", "universite": "une université"}[s["type"]]
    n = len(fs)
    dips = [k for k, _ in Counter(f["diplomeLabel"] for f in fs).most_common(3)]
    doms = [DOMAINS[d][0].lower() for d, _ in Counter(d for f in fs for d in f["domaines"]).most_common(2)]
    villes = [v for v in s["villes"] if v in CITIES]
    if len(villes) == 1:
        v = villes[0]
        name = "Île-de-France" if v == "paris" else CITIES[v][0]
        prep = "en" if v in OUTREMER_HUBS or v == "paris" else "à"
        where = f" Les formations ont lieu {prep} {name}."
    elif villes:
        names = [CITIES[v][0] for v in villes]
        where = f" Campus : {', '.join(names[:-1])} et {names[-1]}."
    else:
        where = ""
    what = "formation accessible" if n == 1 else "formations accessibles"
    return (f"{s['nom']} est {kind}. ATLAS référence {n} {what} après un BUT TC, "
            f"principalement en {' et '.join(doms)}. Diplômes proposés : {', '.join(dips)}.{where}")


# ---------------------------------------------------------------------------
def main():
    src = json.load(open(os.path.join(DATA, "formations-source.json"), encoding="utf-8"))
    resumes = json.load(open(os.path.join(DATA, "resumes-source.json"), encoding="utf-8"))
    images = json.load(open(os.path.join(DATA, "images.json"), encoding="utf-8"))
    credits_path = os.path.join(DATA, "credits-images.json")
    credits = json.load(open(credits_path, encoding="utf-8")) if os.path.exists(credits_path) else {}
    rows = src["lignes"]

    alias = {}
    schools = OrderedDict()
    for sid, name, short, stype, cities, aliases in SCHOOLS:
        schools[sid] = {"id": sid, "nom": name, "court": short, "type": stype, "villes": list(cities)}
        for a in aliases:
            alias[a] = sid
    for sid, name, aliases in IAE:
        schools[sid] = {"id": sid, "nom": name, "court": name.replace(" School of Management", ""), "type": "iae", "villes": []}
        for a in aliases:
            alias[a] = sid
    for sid, name, short, stype, cities, aliases in CATALOGUE_SCHOOLS:
        schools[sid] = {"id": sid, "nom": name, "court": short, "type": stype, "villes": list(cities)}
        for a in aliases:
            alias[a] = sid

    formations = []
    domains_used = Counter()
    seen = set()
    for i, r in enumerate(rows):
        cat, region, ville, etab, titre, niveau, desc, alt, mob, insc, url, url_adm, _src = r[:13]
        sid = alias.get(etab.strip())
        if not sid:
            raise SystemExit(f"Établissement non reconnu : {etab!r}")
        school = schools[sid]
        titre = clean_title(titre)
        key = (sid, fold(titre), fold(ville))
        if key in seen:
            continue
        seen.add(key)
        places = parse_places(ville)
        if not places:
            hubs = list(school["villes"])
            lieu = "Plusieurs campus" if len(hubs) > 1 else CITIES[hubs[0]][0] if hubs else ""
            if sid == "cnam":
                lieu = "Centres Cnam en France" if "Plusieurs" in ville else f"Centres Cnam · {region}"
                hubs = {"Auvergne-Rhône-Alpes": ["lyon"], "Grand Est": ["strasbourg"],
                        "Île-de-France": ["paris"]}.get(region, ["paris"])
        else:
            hubs = []
            for h, _ in places:
                if h not in hubs:
                    hubs.append(h)
            lieu = " · ".join(lbl for _, lbl in places)
        for h in hubs:
            if h not in school["villes"]:
                school["villes"].append(h)
        desc_c = clean(desc)
        doms = domains_of(titre, desc_c)
        for d in doms:
            domains_used[d] += 1
        dcode, dlabel, reco = diploma_of(cat, titre, school["type"], " ".join(r))
        if not desc_c:
            dl = DOMAINS[doms[0]]
            desc_c = f"Formation orientée {dl[0].lower()} : {dl[2]}"
        mob_c = clean(mob, keep_if=r"mobil|internation|échange|erasmus|étranger|double|anglais|campus|semestre")
        insc_c = clean(insc)
        a = alternance(alt)
        acc = acces(niveau)
        if not acc["code"] and dcode == "master":
            acc = {"code": "bac3", "label": "Accessible après le BUT TC",
                   "detail": "Candidature en M1 après un Bac+3 : le BUT confère le grade de licence."}
        links = []
        u1, u2 = good_url(url), good_url(url_adm)
        if u1:
            links.append({"label": "Page officielle de la formation", "url": u1})
        if u2 and u2 != u1:
            links.append({"label": "Admissions" if "monmaster" not in u2 else "Mon Master", "url": u2})
        formations.append({
            "id": f"f{len(formations) + 1}",
            "ecole": sid,
            "titre": titre,
            "diplome": dcode,
            "diplomeLabel": dlabel,
            "reconnaissance": reco,
            "domaines": doms,
            "lieu": lieu,
            "villes": hubs,
            "description": desc_c,
            "alternance": a,
            "acces": acc,
            "mobilite": mob_c,
            "candidature": insc_c,
            "monMaster": bool(re.search(r"mon master", insc, re.I)),
            "scoreIae": bool(re.search(r"score iae", insc + niveau, re.I)),
            "liens": links,
        })

    # Catalogue complet : nouvelles formations et débouchés
    catalogue = json.load(open(os.path.join(DATA, "catalogue-source.json"), encoding="utf-8"))
    n_before = len(formations)
    added, matched = merge_catalogue(catalogue["lignes"], schools, alias, formations)
    # dédoublonnage interne au catalogue déjà fait dans merge_catalogue (par établissement)
    print(f"catalogue : {added} formations ajoutées, {matched} déjà présentes (sur {len(catalogue['lignes'])} lignes)")
    new_ids = {f["id"] for f in formations[n_before:]}
    # doublons hérités : intitulés génériques identiques dans un même établissement (ex. deux fiches « PGE »)
    kept, generic_seen = [], set()
    for f in formations:
        if not title_tokens(f["titre"]):
            k = (f["ecole"], f["diplome"])
            if k in generic_seen:
                continue
            generic_seen.add(k)
        kept.append(f)
    print(f"doublons génériques retirés : {len(formations) - len(kept)}")
    # doublons stricts : même établissement, même intitulé, même campus
    strict, seen_strict = [], set()
    for f in kept:
        k = (f["ecole"], " ".join(sorted(title_tokens(f["titre"]))) or fold(f["titre"]), f["lieu"])
        if k in seen_strict:
            print(f"  doublon : {f['ecole']} | {f['titre']} | {f['lieu']}")
            continue
        seen_strict.add(k)
        strict.append(f)
    print(f"doublons stricts retirés : {len(kept) - len(strict)}")
    kept = strict
    formations[:] = kept
    for f in (f for f in formations if f["id"] in new_ids):
        if f["ecole"] in HORS_MON_MASTER:
            f["monMaster"], f["candidature"] = False, ""
        for d in f["domaines"]:
            domains_used[d] += 1

    # Compléments écoles
    for sid, s in schools.items():
        fs = [f for f in formations if f["ecole"] == sid]
        for c in reversed(EXTRA_CAMPUS.get(sid, [])):
            if c not in s["villes"]:
                s["villes"].insert(0 if c == "grenoble" else len(s["villes"]), c)
        s["nbFormations"] = len(fs)
        s["resume"] = summary_for(sid, s["nom"], s["type"], resumes)
        if fs and (not s["resume"] or sid in HORS_MON_MASTER):
            s["resume"] = generic_summary(s, fs)
        img = images.get(sid, {})
        s["logo"] = img.get("logo")
        s["logoRatio"] = img.get("logoRatio")
        s["photos"] = img.get("photos", [])
        if sid in credits:  # images issues de Wikimedia Commons : auteur et licence
            s["credits"] = credits[sid]
        hosts = Counter()
        for f in fs:
            for l in f["liens"]:
                h = urlparse(l["url"]).netloc
                if h and not re.search(r"monmaster|iae-france|onisep|univ-lille\.fr$", h):
                    hosts[h] += 1
        s["site"] = f"https://{hosts.most_common(1)[0][0]}/" if hosts else ""
        alts = Counter(f["alternance"]["statut"] for f in fs)
        s["alternance"] = "oui" if alts.get("oui") else ("parcours" if alts.get("parcours") else ("non" if alts.get("non") else ""))
        s["diplomes"] = sorted({f["diplome"] for f in fs}, key=list(DIPLOMAS).index)
        dcount = Counter(d for f in fs for d in f["domaines"])
        s["domaines"] = [d for d, _ in dcount.most_common(4)]
        s["rang"] = TOP20.index(sid) + 1 if sid in TOP20 else None
        s["admission"] = ADMISSION.get(sid)
        s["villes"] = [v for v in s["villes"] if v in CITIES]
        if s["type"] in ("iae", "universite"):
            s["court"] = s["court"]
    # écoles sans formation (ne devrait pas arriver)
    empty = [sid for sid, s in schools.items() if not s["nbFormations"]]
    for sid in empty:
        del schools[sid]

    used_cities = sorted({c for s in schools.values() for c in s["villes"]}, key=list(CITIES).index)
    # alternance réservée à la 2e année (M2 / 5e année) : on le dit explicitement
    n_m2 = 0
    for f in formations:
        a = f["alternance"]
        t = fold(a.get("detail") or "")
        if a["statut"] in ("oui", "parcours") and re.search(r"\bm2\b|5e annee|2e annee|deuxieme annee|derniere annee", t) \
                and not re.search(r"\bm1\b|des la 1re|1re et 2e|4e et 5e|4e annee|premiere annee|sur les 2|deux ans|24 mois|certains parcours", t):
            a["statut"], a["label"] = "parcours", "Alternance en 2e année"
            n_m2 += 1
    print(f"alternance en 2e année seulement : {n_m2}")
    out = {
        "types": TYPES,
        "domaines": {k: {"label": v[0], "resume": v[2]} for k, v in DOMAINS.items()},
        "diplomes": {k: {"label": v[0], "reconnaissance": v[1]} for k, v in DIPLOMAS.items()},
        "villes": {c: {"nom": CITIES[c][0], "lat": CITIES[c][1], "lon": CITIES[c][2], "region": CITIES[c][3]}
                   for c in used_cities},
        "ecoles": list(schools.values()),
        "formations": formations,
        "top20": TOP20,
    }
    js = "/* Généré par tools/build_data.py — ne pas modifier à la main. */\nwindow.ATLAS_DATA = " + \
         json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n"
    with open(os.path.join(ROOT, "assets", "js", "data.js"), "w", encoding="utf-8") as fh:
        fh.write(js)
    print(f"{len(formations)} formations, {len(schools)} établissements, {len(used_cities)} villes")
    print("domaines :", dict(domains_used))
    print("types :", Counter(s["type"] for s in schools.values()))
    print("diplômes :", Counter(f["diplome"] for f in formations))
    print("alternance :", Counter(f["alternance"]["statut"] for f in formations))
    print("accès :", Counter(f["acces"]["code"] for f in formations))
    print("taille data.js : %.0f Ko" % (len(js.encode()) / 1024))


if __name__ == "__main__":
    main()
