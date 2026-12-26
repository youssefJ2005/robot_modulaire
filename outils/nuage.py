#!/usr/bin/env python3
"""Échantillonne le module principal en nuage de points pour le fond 3D des pages d'accueil.

  python3 outils/nuage.py   écrit outils/fond3d.bin, à copier dans le site personnel (fond3d.bin)

Format : int16 x, y, z normalisés sur [-1, 1] puis 1 si le point est sur une arête vive (0 sinon) ;
points mélangés, les N premiers couvrent déjà la pièce.
"""
import math, random, struct
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent
OBJ = SITE / 'robot_modulaire' / 'assets' / 'modeles' / 'module-principal.obj'
SORTIE = SITE / 'outils' / 'fond3d.bin'
N, PART_ARETES = 12000, 0.6

def charger(chemin):
    v, tris = [], []
    for ligne in chemin.read_text().splitlines():
        p = ligne.split()
        if not p: continue
        if p[0] == 'v':
            x, y, z = map(float, p[1:4]); v.append((x, z, -y))   # même redressement que la visionneuse (rotation.x = -90°)
        elif p[0] == 'f':
            ids = [int(t.split('/')[0]) for t in p[1:]]
            ids = [i - 1 if i > 0 else len(v) + i for i in ids]
            tris += [(ids[0], ids[k], ids[k + 1]) for k in range(1, len(ids) - 1)]
    return v, tris

sub = lambda a, b: (a[0] - b[0], a[1] - b[1], a[2] - b[2])
cross = lambda a, b: (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])
norm = lambda a: math.sqrt(sum(c * c for c in a))

def main():
    random.seed(3)
    v, tris = charger(OBJ)
    aires, normales, aretes = [], [], {}
    for t in tris:
        c = cross(sub(v[t[1]], v[t[0]]), sub(v[t[2]], v[t[0]])); n = norm(c) or 1e-9
        aires.append(n / 2); normales.append(tuple(x / n for x in c))
        for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
            aretes.setdefault((min(a, b), max(a, b)), []).append(len(normales) - 1)
    # Arêtes vives : faces voisines à plus de 30°, ou bord ouvert.
    vives = [(a, b) for (a, b), fs in aretes.items()
             if len(fs) != 2 or sum(x * y for x, y in zip(normales[fs[0]], normales[fs[1]])) < math.cos(math.radians(30))]
    longueurs = [norm(sub(v[a], v[b])) for a, b in vives]
    points = []
    for t in random.choices(tris, weights=aires, k=int(N * (1 - PART_ARETES))):
        r1, r2 = random.random(), random.random()
        if r1 + r2 > 1: r1, r2 = 1 - r1, 1 - r2
        a, b, c = (v[i] for i in t)
        points.append((*(a[k] + r1 * (b[k] - a[k]) + r2 * (c[k] - a[k]) for k in range(3)), 0))
    for a, b in random.choices(vives, weights=longueurs, k=N - len(points)):
        s = random.random(); points.append((*(v[a][k] + s * (v[b][k] - v[a][k]) for k in range(3)), 1))
    random.shuffle(points)
    lo = [min(p[k] for p in points) for k in range(3)]; hi = [max(p[k] for p in points) for k in range(3)]
    centre = [(lo[k] + hi[k]) / 2 for k in range(3)]; demi = max(hi[k] - lo[k] for k in range(3)) / 2
    q = [x for p in points for x in (*(round(max(-1, min(1, (p[k] - centre[k]) / demi)) * 32767) for k in range(3)), p[3])]
    assert len(q) == 4 * N and max(map(abs, q)) <= 32767
    SORTIE.write_bytes(struct.pack(f'<{len(q)}h', *q))
    print(f'{N} points ({len(vives)} arêtes vives), taille {[round((hi[k]-lo[k])/demi/2, 3) for k in range(3)]} -> {SORTIE}')

if __name__ == '__main__':
    main()
