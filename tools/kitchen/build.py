"""Cocina completa: modela todas las piezas en crudo. Uso: python tools/kitchen/build.py [prefijo…]"""
import pathlib
import sys

import covers
import fills
import toppers
from sculpt import bake_ao, save

RAW = pathlib.Path(__file__).parent / '.raw'


def menu():
    for k in fills.FILLS:
        yield f'fill-{k}', lambda k=k: fills.build_fill(k)
    for k, f in covers.COVERS.items():
        yield f'cover-{k}', lambda f=f: {'cover': covers.finish(f())}
    for k, f in covers.SAUCES.items():
        yield f'sauce-{k}', lambda f=f: {'sauce': covers.finish(f())}
    for k, f in toppers.TOPPERS.items():
        yield f'top-{k}', lambda f=f: {'top': covers.finish(f(), 0.28, 0.95)}
    yield 'skin-crunch', lambda: {'skin': bake_ao(toppers.crunch(), rays=32, dist=0.16, floor=0.2)}


if __name__ == '__main__':
    only = sys.argv[1:]
    for name, make in menu():
        if not only or any(name.startswith(o) for o in only):
            save(RAW, name, make())
            print(name)
