"""Cada nombre de maki se estira o se encoge hasta llenar el ancho de la pantalla.

Mide Anybody en sus dos ejes y guarda, por nombre, el ancho de letra y el tamaño (fracción del
contenedor) para escritorio y para celular. Uso: python tools/type/fit.py
"""
import json
import pathlib

from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = pathlib.Path(__file__).parents[2]
FONT = ROOT / 'node_modules/@fontsource-variable/anybody/files/anybody-latin-wdth-normal.woff2'
STOPS = [50, 75, 100, 125, 150]
TRACK = -0.012


def meters():
    out = {}
    for w in STOPS:
        f = instantiateVariableFont(TTFont(FONT), {'wdth': w, 'wght': 900})
        cmap, hmtx, upm = f.getBestCmap(), f['hmtx'], f['head'].unitsPerEm
        out[w] = lambda s, cmap=cmap, hmtx=hmtx, upm=upm: sum(hmtx[cmap[ord(c)]][0] / upm + TRACK for c in s)
    return out


M = meters()


def em(s, w):
    lo = max(x for x in STOPS if x <= w)
    hi = min(x for x in STOPS if x >= w)
    a, b = M[lo](s), M[hi](s)
    return a if lo == hi else a + (b - a) * (w - lo) / (hi - lo)


def fit(name, size, cap):
    s = name.upper()
    if em(s, 50) * size > 1:
        return round(1 / em(s, 50), 4), 50
    if em(s, 150) * size < 1:
        return round(min(cap, 1 / em(s, 150)), 4), 150
    lo, hi = 50, 150
    for _ in range(30):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if em(s, mid) * size < 1 else (lo, mid)
    return size, round(lo, 1)


makis = json.loads((ROOT / 'src/data/makis.json').read_text())
out = {m['id']: {'d': fit(m['name'], 0.150, 0.20), 'm': fit(m['name'], 0.250, 0.30)} for m in makis}
(ROOT / 'src/data/letras.json').write_text(json.dumps(out, indent=1).replace('\n   ', '').replace('\n  ]', ']'))
for w in STOPS:
    print(w, {s: round(em(s, w), 2) for s in ('JAPÓN', 'POR FUERA', 'JAPÓN POR FUERA', 'PERÚ', 'POR DENTRO', 'PERÚ POR DENTRO', 'BARRA LIBRE')})
print({k: v for k, v in list(out.items())[:9]})
