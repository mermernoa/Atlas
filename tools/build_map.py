#!/usr/bin/env python3
"""Génère assets/js/map-geo.js (tracés SVG de la France) à partir de GeoJSON.

Usage :
    python3 tools/build_map.py <regions.geojson> <guadeloupe.geojson> <martinique.geojson> <reunion.geojson> \
        <guyane.geojson> <nouvelle-caledonie.geojson> <polynesie.geojson>

Sources : github.com/gregoiredavid/france-geojson (données IGN / OSM, licence ouverte) ;
Natural Earth (domaine public) pour la Nouvelle-Calédonie et la Polynésie française.
"""
import json
import math
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

LAT0 = 46.6
COS0 = math.cos(math.radians(LAT0))
LON_MIN, LAT_MAX = -5.4, 51.3
K = 84.0
PAD_X, PAD_Y = 40.0, 30.0

# encarts outre-mer : (id, x, y, largeur, hauteur, libellé, emprise lon/lat facultative)
INSETS = [
    ("guadeloupe", 24, 652, 104, 74, "Guadeloupe", None),
    ("martinique", 24, 734, 104, 74, "Martinique", None),
    ("reunion", 24, 816, 104, 74, "La Réunion", None),
    ("guyane", 136, 652, 104, 74, "Guyane", None),
    ("nouvelle-caledonie", 136, 734, 104, 74, "N.-Calédonie", (163.5, -22.8, 168.2, -20.0)),
    ("polynesie", 136, 816, 104, 74, "Tahiti", (-149.95, -17.95, -149.1, -17.45)),
]


def proj(lon, lat):
    return ((lon - LON_MIN) * COS0 * K + PAD_X, (LAT_MAX - lat) * K + PAD_Y)


def rdp(points, eps):
    if len(points) < 3:
        return points
    (x1, y1), (x2, y2) = points[0], points[-1]
    dx, dy = x2 - x1, y2 - y1
    norm = math.hypot(dx, dy) or 1e-9
    dmax, idx = 0.0, 0
    for i in range(1, len(points) - 1):
        x0, y0 = points[i]
        d = abs(dy * x0 - dx * y0 + x2 * y1 - y2 * x1) / norm
        if d > dmax:
            dmax, idx = d, i
    if dmax > eps:
        left = rdp(points[: idx + 1], eps)
        right = rdp(points[idx:], eps)
        return left[:-1] + right
    return [points[0], points[-1]]


def rdp_ring(points, eps):
    """Simplifie un anneau fermé (premier point = dernier point)."""
    if len(points) < 8:
        return points
    mid = len(points) // 2
    return rdp(points[: mid + 1], eps)[:-1] + rdp(points[mid:], eps)


def rings(geom):
    if geom["type"] == "Polygon":
        return [geom["coordinates"][0]]
    return [poly[0] for poly in geom["coordinates"]]


def to_path(pts):
    return "M" + "L".join(f"{x:.1f},{y:.1f}" for x, y in pts) + "Z"


def main():
    regions = json.load(open(sys.argv[1], encoding="utf-8"))
    out_regions = []
    for f in regions["features"]:
        d = ""
        for ring in rings(f["geometry"]):
            pts = [proj(lon, lat) for lon, lat in ring]
            pts = rdp_ring(pts, 0.55)
            if len(pts) >= 4:
                d += to_path(pts)
        out_regions.append({"code": f["properties"]["code"], "nom": f["properties"]["nom"], "d": d})

    insets = []
    for (iid, x, y, w, h, label, bbox), path in zip(INSETS, sys.argv[2:8]):
        g = json.load(open(path, encoding="utf-8"))
        geoms = [feat["geometry"] for feat in g.get("features", [])] or [g.get("geometry", g)]
        all_rings = [r for geom in geoms for r in rings(geom)]
        if bbox:
            all_rings = [r for r in all_rings
                         if all(bbox[0] <= p[0] <= bbox[2] and bbox[1] <= p[1] <= bbox[3] for p in r)]
        lons = [p[0] for r in all_rings for p in r]
        lats = [p[1] for r in all_rings for p in r]
        lon_min, lon_max, lat_min, lat_max = min(lons), max(lons), min(lats), max(lats)
        c = math.cos(math.radians((lat_min + lat_max) / 2))
        gw, gh = (lon_max - lon_min) * c, lat_max - lat_min
        inner_w, inner_h = w - 14, h - 24
        s = min(inner_w / gw, inner_h / gh)
        ox = x + 7 + (inner_w - gw * s) / 2
        oy = y + 6 + (inner_h - gh * s) / 2

        def p(lon, lat):
            return (ox + (lon - lon_min) * c * s, oy + (lat_max - lat) * s)

        d = ""
        for ring in all_rings:
            pts = rdp_ring([p(lon, lat) for lon, lat in ring], 0.35)
            if len(pts) >= 4:
                d += to_path(pts)
        insets.append({
            "id": iid, "label": label, "x": x, "y": y, "w": w, "h": h, "d": d,
            "proj": {"lonMin": lon_min, "latMax": lat_max, "c": c, "s": s, "ox": ox, "oy": oy},
        })

    width = round((9.7 - LON_MIN) * COS0 * K + PAD_X * 2)
    height = round((LAT_MAX - 41.2) * K + PAD_Y * 2)
    data = {
        "viewBox": [0, 0, width, height],
        "proj": {"lat0": LAT0, "cos0": COS0, "lonMin": LON_MIN, "latMax": LAT_MAX, "k": K, "padX": PAD_X, "padY": PAD_Y},
        "regions": out_regions,
        "insets": insets,
    }
    js = ("/* Généré par tools/build_map.py — contours © IGN / contributeurs OpenStreetMap "
          "(github.com/gregoiredavid/france-geojson). */\nwindow.ATLAS_GEO = "
          + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n")
    with open(os.path.join(ROOT, "assets", "js", "map-geo.js"), "w", encoding="utf-8") as fh:
        fh.write(js)
    print("viewBox", data["viewBox"], "taille %.0f Ko" % (len(js) / 1024))


if __name__ == "__main__":
    main()
