#!/usr/bin/env python3
"""Génère les illustrations décoratives SVG d'ATLAS (assets/img/decor/).

- topo-clair.svg / topo-sombre.svg : lignes topographiques (fonds)
- montagnes-hero.svg               : chaîne de montagnes en aplats (héros)
- montagnes-gravure.svg            : montagnes façon gravure (sections claires)
- lierre-gauche.svg / lierre-droit.svg : branches de lierre
- papier.svg                       : grain de papier

Usage : python3 tools/build_decor.py
"""
import math
import os
import random

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "img", "decor")


def smooth_closed(pts):
    """Catmull-Rom fermé -> chemin de Bézier cubique."""
    n = len(pts)
    d = f"M{pts[0][0]:.1f},{pts[0][1]:.1f}"
    for i in range(n):
        p0, p1, p2, p3 = pts[(i - 1) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f"C{c1[0]:.1f},{c1[1]:.1f} {c2[0]:.1f},{c2[1]:.1f} {p2[0]:.1f},{p2[1]:.1f}"
    return d + "Z"


def smooth_open(pts):
    d = f"M{pts[0][0]:.1f},{pts[0][1]:.1f}"
    n = len(pts)
    for i in range(n - 1):
        p0 = pts[max(i - 1, 0)]
        p1, p2 = pts[i], pts[i + 1]
        p3 = pts[min(i + 2, n - 1)]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f"C{c1[0]:.1f},{c1[1]:.1f} {c2[0]:.1f},{c2[1]:.1f} {p2[0]:.1f},{p2[1]:.1f}"
    return d


def topo(color, opacity, name, seed=7):
    rnd = random.Random(seed)
    w, h = 1200, 900
    paths = []
    centers = [(180, 160), (760, 120), (1080, 520), (420, 640), (900, 860), (60, 760), (600, 380)]
    for cx, cy in centers:
        harmonics = [(rnd.randint(2, 4), rnd.uniform(0, 6.28), rnd.uniform(0.08, 0.18)),
                     (rnd.randint(5, 7), rnd.uniform(0, 6.28), rnd.uniform(0.03, 0.07))]
        rings = rnd.randint(6, 10)
        base = rnd.uniform(16, 26)
        for k in range(1, rings + 1):
            r = base * k * rnd.uniform(0.96, 1.04)
            pts = []
            for i in range(36):
                a = i / 36 * 2 * math.pi
                f = 1 + sum(amp * math.sin(n * a + ph + k * 0.18) for n, ph, amp in harmonics)
                pts.append((cx + math.cos(a) * r * f * 1.25, cy + math.sin(a) * r * f))
            paths.append(smooth_closed(pts))
    body = "".join(f'<path d="{d}"/>' for d in paths)
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">'
           f'<g fill="none" stroke="{color}" stroke-opacity="{opacity}" stroke-width="1.1">{body}</g></svg>')
    open(os.path.join(OUT, name), "w").write(svg)


def ridge(rnd, w, base_y, amp, rough, n=9):
    """Ligne de crête par déplacement du point médian."""
    pts = [(0, base_y + rnd.uniform(-amp, amp) * 0.3), (w, base_y + rnd.uniform(-amp, amp) * 0.3)]
    disp = amp
    for _ in range(n):
        new = [pts[0]]
        for a, b in zip(pts, pts[1:]):
            mx = (a[0] + b[0]) / 2
            my = (a[1] + b[1]) / 2 + rnd.uniform(-disp, disp)
            new += [(mx, my), b]
        pts = new
        disp *= rough
    return pts


def peaks(rnd, w, base_y, heights, step=(150, 330)):
    """Crête avec quelques sommets marqués et un relief fractal."""
    pts = [(0, base_y - rnd.choice(heights) * 0.3)]
    x = 0
    while x < w:
        st = rnd.uniform(*step)
        peak_h = rnd.choice(heights) * rnd.uniform(0.75, 1.15)
        shoulder = rnd.uniform(0.3, 0.7)
        pts.append((x + st * rnd.uniform(0.35, 0.6), base_y - peak_h))
        pts.append((x + st, base_y - peak_h * shoulder))
        x += st
    pts.append((w, base_y - heights[0] * 0.3))
    # détail fractal (déplacement du point médian, 3 itérations)
    disp = 14.0
    for _ in range(3):
        out = [pts[0]]
        for a, b in zip(pts, pts[1:]):
            mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + rnd.uniform(-disp, disp)
            out += [(mx, my), b]
        pts = out
        disp *= 0.55
    return pts


def mountains_hero():
    rnd = random.Random(11)
    w, h = 1600, 520
    layers = [
        (250, [150, 210, 260, 180], "#3E6A5A", 0.55),
        (310, [110, 160, 200, 130], "#335C4C", 0.75),
        (380, [80, 120, 150, 95], "#2A4D40", 0.9),
        (450, [50, 80, 105, 70], "#1F3B32", 1.0),
    ]
    body = []
    for base, hs, col, op in layers:
        pts = peaks(rnd, w, base, hs)
        d = "M" + " L".join(f"{x:.1f},{y:.1f}" for x, y in pts) + f" L{w},{h} L0,{h} Z"
        body.append(f'<path d="{d}" fill="{col}" fill-opacity="{op}"/>')
        # stries de relief (hachures) sur les faces
        hatch = []
        for (x1, y1), (x2, y2) in zip(pts, pts[1:]):
            if y2 > y1 and rnd.random() < 0.85:  # pente descendante = ombre
                for t in [i / 6 for i in range(1, 6)]:
                    px, py = x1 + (x2 - x1) * t, y1 + (y2 - y1) * t
                    hatch.append(f"M{px:.1f},{py + 4:.1f}l{rnd.uniform(-10, -4):.1f},{rnd.uniform(18, 40):.1f}")
        body.append(f'<path d="{"".join(hatch)}" stroke="#F5F0E6" stroke-opacity="0.07" stroke-width="1" fill="none"/>')
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" preserveAspectRatio="xMidYMax slice">'
           + "".join(body) + "</svg>")
    open(os.path.join(OUT, "montagnes-hero.svg"), "w").write(svg)


def mountains_engraving():
    rnd = random.Random(5)
    w, h = 900, 300
    body = []
    for base, hs, sw in [(200, [120, 175, 140], 1.4), (245, [70, 100, 60], 1.2), (285, [30, 45], 1.0)]:
        pts = peaks(rnd, w, base, hs, step=(110, 240))
        body.append(f'<path d="M{" L".join(f"{x:.1f},{y:.1f}" for x, y in pts)}" fill="none" stroke="#244536" stroke-width="{sw}" stroke-linejoin="round" stroke-linecap="round"/>')
        hatch = []
        for (x1, y1), (x2, y2) in zip(pts, pts[1:]):
            if y2 > y1:
                steps = max(1, int(abs(x2 - x1) / 4))
                for i in range(1, steps):
                    t = i / steps
                    px, py = x1 + (x2 - x1) * t, y1 + (y2 - y1) * t
                    hatch.append(f"M{px:.1f},{py + 3:.1f}l{rnd.uniform(-7, -3):.1f},{rnd.uniform(10, 30):.1f}")
        body.append(f'<path d="{"".join(hatch)}" stroke="#244536" stroke-opacity="0.55" stroke-width="0.7" fill="none"/>')
    # sapins stylisés
    for _ in range(26):
        x = rnd.uniform(20, w - 20)
        y = rnd.uniform(262, 296)
        s = rnd.uniform(0.6, 1.1)
        body.append(f'<path d="M{x:.1f},{y - 18 * s:.1f}l{-5 * s:.1f},{9 * s:.1f}h{3 * s:.1f}l{-4 * s:.1f},{7 * s:.1f}h{12 * s:.1f}'
                    f'l{-4 * s:.1f},{-7 * s:.1f}h{3 * s:.1f}z" fill="#244536" fill-opacity="0.75"/>')
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}">' + "".join(body) + "</svg>"
    open(os.path.join(OUT, "montagnes-gravure.svg"), "w").write(svg)


IVY_LEAF = ("M0,0C-3,3-9,2-13,5C-17,8-15,12-20,15C-14,16-13,20-11,26C-7,24-3,27,0,35"
            "C3,27,7,24,11,26C13,20,14,16,20,15C15,12,17,8,13,5C9,2,3,3,0,0Z")
IVY_VEINS = "M0,2L0,31M0,10L-12,9M0,10L12,9M0,17L-9,23M0,17L9,23"


def ivy(name, flip, seed):
    rnd = random.Random(seed)
    w, h = 260, 620
    # tige principale qui descend en ondulant
    stem = []
    for i in range(14):
        y = i * 46
        x = 70 + math.sin(i * 0.9) * 34 + i * 4
        stem.append((x, y))
    body = [f'<path d="{smooth_open(stem)}" fill="none" stroke="#3B2A1A" stroke-width="3.2" stroke-linecap="round"/>']
    leaves = []
    for i, (x, y) in enumerate(stem[1:], 1):
        for side in (-1, 1):
            if rnd.random() < 0.85:
                ang = side * rnd.uniform(35, 80) + rnd.uniform(-10, 10)
                sc = rnd.uniform(0.9, 1.5) * (1.15 - i / 30)
                lx, ly = x + side * 6, y + rnd.uniform(-8, 8)
                # petite tige de la feuille
                tip = (lx + side * 14 * sc, ly + 8 * sc)
                body.append(f'<path d="M{x:.1f},{y:.1f}Q{lx:.1f},{ly:.1f} {tip[0]:.1f},{tip[1]:.1f}" stroke="#3B2A1A" stroke-width="1.4" fill="none"/>')
                shade = rnd.choice(["#244536", "#2C5442", "#1E3A2F", "#355F4B"])
                leaves.append(f'<g transform="translate({tip[0]:.1f},{tip[1]:.1f}) rotate({ang - 90 * side * 0:.0f}) rotate({-side * 30:.0f}) scale({sc:.2f})">'
                              f'<path d="{IVY_LEAF}" fill="{shade}" stroke="#14271F" stroke-width="0.8"/>'
                              f'<path d="{IVY_VEINS}" stroke="#8FB39A" stroke-opacity="0.55" stroke-width="0.7" fill="none"/></g>')
    body += leaves
    tr = f' transform="translate({w},0) scale(-1,1)"' if flip else ""
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}"><g{tr}>' + "".join(body) + "</g></svg>")
    open(os.path.join(OUT, name), "w").write(svg)


def paper():
    svg = ('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300">'
           '<filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch"/>'
           '<feColorMatrix values="0 0 0 0 0.42  0 0 0 0 0.33  0 0 0 0 0.2  0 0 0 0.09 0"/></filter>'
           '<rect width="100%" height="100%" filter="url(#n)"/></svg>')
    open(os.path.join(OUT, "papier.svg"), "w").write(svg)


def main():
    os.makedirs(OUT, exist_ok=True)
    topo("#F5F0E6", 0.10, "topo-clair.svg")
    topo("#244536", 0.10, "topo-sombre.svg", seed=21)
    mountains_hero()
    mountains_engraving()
    ivy("lierre-gauche.svg", False, 3)
    ivy("lierre-droit.svg", True, 9)
    paper()
    for f in sorted(os.listdir(OUT)):
        print(f, os.path.getsize(os.path.join(OUT, f)) // 1024, "Ko")


if __name__ == "__main__":
    main()
