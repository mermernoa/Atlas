#!/usr/bin/env python3
"""Optimise les logos et photos de campus fournis dans les dossiers zip.

Usage :
    python3 tools/build_images.py <dossier_commerce> <dossier_communication> [<dossier_universites>]

<dossier_commerce>       : dossier "Ecole de commerce" (un sous-dossier par école)
<dossier_communication>  : dossier contenant un sous-dossier par école de communication
                           (chaque archive dézippée dans son propre dossier)
<dossier_universites>    : dossier contenant un sous-dossier par université / IAE,
                           nommé comme l'archive zip (voir UNIV_FOLDERS)

Sortie : assets/img/ecoles/<id>-logo.webp, <id>-campus-N.webp (+ -thumb)
         data/images.json (manifeste lu par tools/build_data.py)
"""
import json
import os
import sys
import unicodedata

from PIL import Image, ImageChops

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "img", "ecoles")

# id d'école ATLAS -> (source, nom du dossier)
FOLDERS = {
    "audencia": ("commerce", "Audencia"),
    "bsb": ("commerce", "BSB"),
    "clermont": ("commerce", "Clermont bs"),
    "ebs": ("commerce", "EBS Paris"),
    "edc": ("commerce", "EDC paris"),
    "edhec": ("commerce", "EDHEC"),
    "emlyon": ("commerce", "EM Lyon"),
    "emnormandie": ("commerce", "EM normandie"),
    "emstrasbourg": ("commerce", "EM Strasbourg"),
    "emlv": ("commerce", "EMLV"),
    "escamiens": ("commerce", "ESC amiens"),
    "esce": ("commerce", "ESCE"),
    "escp": ("commerce", "ESCP"),
    "esdes": ("commerce", "ESDES"),
    "essca": ("commerce", "ESSCA"),
    "essec": ("commerce", "ESSEC"),
    "excelia": ("commerce", "Excelia"),
    "gem": ("commerce", "gem"),
    "hec": ("commerce", "HEC"),
    "icn": ("commerce", "ICN BS"),
    "idrac": ("commerce", "IDRAC BS"),
    "ieseg": ("commerce", "IESEG"),
    "imt": ("commerce", "IMT BS"),
    "inseec": ("commerce", "INSEEC"),
    "ipag": ("commerce", "IPAG"),
    "mbs": ("commerce", "MBS"),
    "neoma": ("commerce", "Néoma"),
    "rennes": ("commerce", "Rennes bs"),
    "skema": ("commerce", "Skema"),
    "tbs": ("commerce", "tbs education"),
    "cesacom": ("communication", "CESACOM"),
    "celsa": ("communication", "Celsa"),
    "e2se": ("communication", "E2SE Communication"),
    "ecs": ("communication", "ECS"),
    "efap": ("communication", "EFAP"),
    "esp": ("communication", "ESP"),
    "esupcom": ("communication", "ESUPCOM"),
    "iscom": ("communication", "ISCOM"),
    "iscpa": ("communication", "ISCPA Paris"),
    "isegcom": ("communication", "ISEGCOM"),
    "isit": ("communication", "ISIT"),
    "istc": ("communication", "ISTC"),
    "lisaa": ("communication", "LISAA Paris"),
    "narratiiv": ("communication", "Narratiiv"),
    "supdecom": ("communication", "SUP#U2019DE"),
    "supdepub": ("communication", "Sup de Pub"),
}

# Universités et IAE : id ATLAS -> nom du dossier (= nom de l'archive zip)
UNIV_FOLDERS = {
    "cnam": "CNAN",
    "grenoble-iae": "Grenoble IAE – INP",
    "iae-aix": "IAE Aix-Marseille",
    "iae-amiens": "IAE Amiens – UPJV",
    "iae-bordeaux": "IAE Bordeaux",
    "iae-bretagne-inp": "IAE Bretagne INP",
    "iae-bretagne-sud": "IAE Bretagne Sud",
    "iae-caen": "IAE Caen",
    "iae-clermont": "IAE Clermont Auvergne",
    "iae-dijon": "IAE Dijon",
    "iae-lille": "IAE Lille",
    "iae-metz": "IAE Metz",
    "iae-montpellier": "IAE Montpellier",
    "iae-nancy": "IAE Nancy",
    "iae-nice": "IAE Nice",
    "iae-orleans": "IAE Orléans",
    "iae-paris-est": "IAE Paris-Est",
    "iae-paris-sorbonne": "IAE Paris-Sorbonne",
    "iae-perpignan": "IAE Perpignan",
    "iae-poitiers": "IAE Poitiers",
    "iae-reunion": "IAE Réunion",
    "iae-rouen": "IAE Rouen Normandie",
    "iae-saint-etienne": "IAE Saint-Étienne",
    "iae-savoie": "IAE Savoie Mont Blanc",
    "iae-toulon": "IAE Toulon",
    "iae-tours": "IAE Tours Val de Loire",
    "iae-valenciennes": "IAE Valenciennes",
    "igr-iae-rennes": "IGR-IAE Rennes",
    "ism-iae-versailles": "ISM-IAE Versailles Saint-Quentin-en-Yvelines",
    "upjv": "IUT d’Amiens – UPJV",
    "tsm": "Toulouse School of Management (TSM)",
    "bordeaux-montaigne": "Université Bordeaux Montaigne",
    "lyon2": "Université Lumière Lyon 2",
    "paris-nanterre": "Université Paris Nanterre",
    "assas": "Université Paris-Panthéon-Assas – IFP",
    "paris-saclay": "Université Paris-Saclay",
    "rennes2": "Université Rennes 2",
    "sorbonne-nouvelle": "Université Sorbonne Nouvelle",
    "univ-reunion": "Université de La Réunion",
    "iaelyon": "iaelyon School of Management",
}

# Fichiers de logo qui ne s'appellent pas « Logo » (début du nom, sans accents)
LOGO_FILES = {
    "igr-iae-rennes": "photo.png",
    "rennes2": "universit",
}

# Ordre d'affichage préféré des photos (mot-clé dans le nom de fichier)
PREFERRED = {
    "audencia": "nantes",
    "bsb": "dijon",
    "edhec": "campus.jpeg",
    "emnormandie": "caen",
    "gem": "grenoble",
    "icn": "nancy",
    "inseec": "paris",
    "edc": "campus",
}

# Recadrages manuels (coordonnées dans l'image d'origine)
CROPS = {
    "escamiens": (0, 0, 382, 156),   # supprime un fragment de texte à droite
    "supdecom": (330, 90, 694, 446),  # resserre le fond bleu autour du logo
}

IMG_EXT = (".png", ".jpg", ".jpeg", ".webp", ".avif", ".jfif")


def norm(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
    return s


def find_folder(base, name):
    """Retrouve le dossier d'une école (noms parfois accentués / imbriqués)."""
    target = norm(name)
    candidates = []
    for dirpath, dirnames, filenames in os.walk(base):
        if "__MACOSX" in dirpath:
            continue
        leaf = norm(os.path.basename(dirpath))
        if leaf.startswith(target) and any(not f.startswith(".") for f in filenames):
            candidates.append(dirpath)
    candidates.sort(key=len)
    return candidates[0] if candidates else None


def find_univ_folder(base, name):
    """Dossier d'une université : on compare le nom de l'archive, puis on descend
    jusqu'au sous-dossier qui contient les fichiers."""
    target = norm(name)
    for d in os.listdir(base):
        if norm(d) == target and os.path.isdir(os.path.join(base, d)):
            found = []
            for dirpath, _, filenames in os.walk(os.path.join(base, d)):
                if "__MACOSX" not in dirpath and any(not f.startswith(".") for f in filenames):
                    found.append(dirpath)
            found.sort(key=len)
            return found[0] if found else None
    return None


def is_image(path):
    if os.path.basename(path).startswith("."):
        return False
    if path.lower().endswith(IMG_EXT):
        return True
    # fichier sans extension (ex. EFAP/Campus)
    if "." not in os.path.basename(path):
        try:
            Image.open(path).verify()
            return True
        except Exception:
            return False
    return False


def trim(im):
    """Supprime les marges vides (transparentes ou blanches) autour d'un logo."""
    rgba = im.convert("RGBA")
    bg = Image.new("RGBA", rgba.size, (255, 255, 255, 0))
    alpha_box = rgba.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox()
    rgb = rgba.convert("RGB")
    white = Image.new("RGB", rgb.size, (255, 255, 255))
    diff = ImageChops.difference(rgb, white).convert("L").point(lambda v: 255 if v > 18 else 0)
    white_box = diff.getbbox()
    box = alpha_box
    if rgba.getchannel("A").getextrema()[0] == 255:  # image opaque -> on se base sur le blanc
        box = white_box
    if box:
        pad = 6
        box = (max(0, box[0] - pad), max(0, box[1] - pad),
               min(rgba.width, box[2] + pad), min(rgba.height, box[3] + pad))
        rgba = rgba.crop(box)
    del bg
    return rgba


def save_logo(src, dst, crop=None):
    im = Image.open(src)
    if crop:
        im = im.crop(crop)
    im = trim(im)
    im.thumbnail((420, 220), Image.LANCZOS)
    im.save(dst, "WEBP", quality=92, method=6)
    return im.size


def save_photo(src, dst, max_w):
    im = Image.open(src).convert("RGB")
    if im.width > max_w:
        h = round(im.height * max_w / im.width)
        im = im.resize((max_w, h), Image.LANCZOS)
    im.save(dst, "WEBP", quality=78, method=6)
    return im.size


def main():
    if len(sys.argv) not in (3, 4):
        print(__doc__)
        sys.exit(1)
    bases = {"commerce": sys.argv[1], "communication": sys.argv[2]}
    if len(sys.argv) == 4:
        bases["universite"] = sys.argv[3]
    os.makedirs(OUT, exist_ok=True)
    manifest = {}
    jobs = list(FOLDERS.items())
    if "universite" in bases:
        jobs += [(sid, ("universite", folder)) for sid, folder in UNIV_FOLDERS.items()]
    for sid, (kind, folder) in jobs:
        path = find_univ_folder(bases[kind], folder) if kind == "universite" else find_folder(bases[kind], folder)
        if not path:
            print("!! dossier introuvable :", sid, folder)
            continue
        files = sorted(os.path.join(path, f) for f in os.listdir(path)
                       if os.path.isfile(os.path.join(path, f)))
        images = [f for f in files if is_image(f)]
        logo_key = LOGO_FILES.get(sid, "logo")
        logos = [f for f in images if norm(os.path.basename(f)).startswith(logo_key)]
        photos = [f for f in images if f not in logos]
        entry = {"logo": None, "photos": []}
        if logos:
            try:
                size = save_logo(logos[0], os.path.join(OUT, f"{sid}-logo.webp"), CROPS.get(sid))
                entry["logo"] = f"assets/img/ecoles/{sid}-logo.webp"
                entry["logoRatio"] = round(size[0] / size[1], 3)
            except Exception as exc:  # ex. JPEG XL non lisible
                print(f"!! logo illisible pour {sid} ({os.path.basename(logos[0])}): {exc}")
        pref = PREFERRED.get(sid)
        if pref:
            photos.sort(key=lambda f: 0 if pref in norm(os.path.basename(f)) else 1)
        for i, ph in enumerate(photos, 1):
            label = os.path.splitext(os.path.basename(ph))[0]
            label = label.replace("-", " ").replace("_", " ").strip()
            city = ""
            for word in ("paris", "lyon", "bordeaux", "nantes", "nancy", "berlin", "dijon",
                         "grenoble", "caen", "le havre", "lille"):
                if word in norm(label):
                    city = word.title()
            try:
                w, h = save_photo(ph, os.path.join(OUT, f"{sid}-campus-{i}.webp"), 1400)
                save_photo(ph, os.path.join(OUT, f"{sid}-campus-{i}-thumb.webp"), 560)
            except Exception as exc:
                print(f"!! photo illisible pour {sid}: {exc}")
                continue
            entry["photos"].append({
                "src": f"assets/img/ecoles/{sid}-campus-{i}.webp",
                "thumb": f"assets/img/ecoles/{sid}-campus-{i}-thumb.webp",
                "ville": city,
                "ratio": round(w / h, 3),
            })
        manifest[sid] = entry
        print(f"{sid:14s} logo={'oui' if entry['logo'] else 'NON'} photos={len(entry['photos'])}")
    with open(os.path.join(ROOT, "data", "images.json"), "w", encoding="utf-8") as fh:
        json.dump(manifest, fh, ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
