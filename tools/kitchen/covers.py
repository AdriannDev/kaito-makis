"""Coberturas y salsas: láminas apoyadas en el lomo del maki. `a` es el arco desde arriba, `z` el eje."""
from sculpt import *

Z = T / 2


def rimmed(d, h, soft=0.06):
    """Grosor de una lámina con canto redondeado; d es la distancia hacia adentro del borde."""
    t = np.clip(d / soft, 0, 1)
    return h * np.sqrt(np.clip(1 - (1 - t) ** 2, 0, 1))


def edge_in(a, z, a0, a1, wob, seed, zpad=0.035):
    p = np.stack([a * 1.0, z, 0 * a], 1)
    w = wob * noise(p, 2.3, seed) + wob * 0.5 * noise(p, 5.7, seed + 1)
    return np.minimum(np.minimum(a - a0 + w, a1 - a + w), Z + zpad - np.abs(z) + w * 0.5)


def fx(n, gloss, bump=0.05, trans=0.4):
    out = np.zeros((n, 3))
    out[:, 0], out[:, 1], out[:, 2] = gloss, bump, trans
    return out


def sheet(th, color, amax=1.95, **kw):
    """drape + fx por vértice."""
    store = {}

    def col(a, z, v, h):
        c, f = color(a, z, v, h)
        store.setdefault('fx', []).append(f)
        return c
    p = drape_fx(th, color, amax=amax, **kw)
    return p


def drape_fx(th, color, amax, zmax=Z + 0.05, nu=170, nv=92, base=0.026, cut=0.004):
    a = np.linspace(-amax, amax, nu)
    z = np.linspace(-zmax, zmax, nv)
    A, ZZ = np.meshgrid(a, z, indexing='ij')
    bx, by, _, _ = arch_at(A)
    P0 = np.stack([bx, by, ZZ], 2).reshape(-1, 3)
    H = th(A.ravel(), ZZ.ravel(), P0).reshape(A.shape)
    parts = []
    # el borde se dobla sobre el canto del corte, como una lámina que cae por su peso
    tuck = 0.085 * smooth(Z - 0.12, Z + 0.04, np.abs(ZZ)) ** 2
    H = _islands(H, cut)
    for side in (1, -1):
        off = base - tuck + (np.maximum(H, 0) if side > 0 else np.minimum(H, 0) * 0 - 0.012)
        x, y, nx, ny = arch_at(A, off)
        P = np.stack([x, y, ZZ], 2)
        if side > 0:
            N = grid_normals(P)
            if N[nu // 2, nv // 2, 1] < 0:
                N = -N
        else:
            N = -np.stack([nx, ny, 0 * nx], 2)
        st = 1 if side > 0 else 3
        P, N, Hs, As, Zs = P[::st, ::st], N[::st, ::st], H[::st, ::st], A[::st, ::st], ZZ[::st, ::st]
        V = P.reshape(-1, 3)
        F = grid_faces(*Hs.shape)
        F = F[(Hs.ravel()[F] > cut).any(1)]
        c, f = color(As.ravel(), Zs.ravel(), V, np.maximum(Hs.ravel(), 0))
        parts.append(orient(_compact(Part(V, F, N.reshape(-1, 3), c * (1 if side > 0 else 0.85), None, f))))
    return join(parts)


def _islands(H, cut):
    """Borra manchas sueltas que deja el ruido fuera de la lámina."""
    from scipy import ndimage
    lab, n = ndimage.label(H > cut)
    if n > 1:
        size = ndimage.sum(np.ones_like(H), lab, range(1, n + 1))
        for i, k in enumerate(size, 1):
            if k < size.max() * 0.12:
                H = np.where(lab == i, 0.0, H)
    return H


from sculpt import _compact  # noqa: E402


# ------------------------------------------------------------------ coberturas
def fishy(base, light, line, seed, gloss=0.78, edge=None):
    """Dos láminas de pescado montadas, con vetas."""
    def lap(a, z):
        return z + 0.34 * a - 0.02 + 0.03 * np.sin(a * 3 + seed)

    def th(a, z, p):
        d = edge_in(a, z, -1.32, 1.18, 0.07, seed)
        h = rimmed(d, 0.085, 0.075)
        step = lap(a, z)
        over = 0.052 * smooth(0.0, 0.05, step) * smooth(0, 0.1, d)
        return h + over + 0.012 * fbm(p, 3, 3, seed)

    def color(a, z, v, h):
        s2 = np.where(lap(a, z) > 0, 0.13, 0.0)
        w = (np.abs(a - 0.1) * 0.62 + z * 0.9 + s2 + 0.09 * noise(v, 2.1, seed + 2)) * 4.6
        s = np.abs((w % 1.0) - 0.5) * 2
        c = mix(hexc(base), hexc(light), smooth(-0.4, 0.6, fbm(v, 3, 3, seed + 4)))
        c = mix(c, hexc(line), 0.85 * smooth(0.74, 0.96, s))
        if edge:
            c = mix(c, hexc(edge), 0.8 * smooth(0.72, 1.18, np.abs(a + 0.06) + 0.12 * noise(v, 3, seed + 7)))
        dark = smooth(0.03, 0.0, np.abs(lap(a, z) + 0.012))
        return c * (1 - 0.28 * dark)[:, None], fx(len(a), gloss, 0.03, 0.5)
    return drape_fx(th, color, 1.45)


def fan(skin, mid, core, seed, width=0.21, gloss=0.6):
    """Abanico de láminas delgadas (palta o mango)."""
    def u(a, z):
        return (z + 0.16 * a + 0.5) / width

    def th(a, z, p):
        d = edge_in(a, z, -1.42, 1.36, 0.05, seed)
        f = u(a, z) % 1.0
        saw = 0.074 * (1 - f) * smooth(1.0, 0.86, f)
        arc = 0.10 * np.sin(np.floor(u(a, z)) * 2.4 + seed)
        d = np.minimum(d, np.minimum(a + 1.40 + arc, 1.34 - a + arc))
        return rimmed(d, 0.055, 0.05) + saw * smooth(0, 0.08, d)

    def color(a, z, v, h):
        f = u(a, z) % 1.0
        k = np.abs(a) / 1.35
        c = mix(hexc(core), hexc(mid), smooth(0.15, 0.62, k + 0.1 * noise(v, 4, seed)))
        c = mix(c, hexc(skin), smooth(0.70, 1.0, k + 0.05 * noise(v, 5, seed + 1)))
        c = mix(c, c * 0.62, np.clip(smooth(0.12, 0.0, f) + smooth(0.90, 1.0, f), 0, 1))
        return c, fx(len(a), gloss, 0.03, 0.45)
    return drape_fx(th, color, 1.6)


def carne(seed=5):
    def lap(a, z):
        return z * 1.0 - 0.42 * a + 0.05 * np.sin(a * 4)

    def th(a, z, p):
        d = edge_in(a, z, -1.22, 1.28, 0.10, seed)
        return rimmed(d, 0.095, 0.05) + 0.045 * smooth(0, 0.04, lap(a, z)) * smooth(0, 0.08, d) + 0.022 * fbm(p, 6, 4, seed) * smooth(0, 0.06, d)

    def color(a, z, v, h):
        g = fbm(np.stack([a * 2.0, z * 7.0, 0 * a], 1), 1.5, 4, seed) * 0.5 + 0.5
        c = mix(hexc('#7a3a2a'), hexc('#a65a45'), smooth(0.3, 0.8, g))
        c = mix(c, hexc('#c98a72'), 0.5 * smooth(0.72, 0.9, g))
        burn = smooth(0.52, 0.80, fbm(v, 3.1, 3, seed + 3) * 0.5 + 0.5 + 0.18 * smooth(0.9, 1.25, np.abs(a)))
        c = mix(c, hexc('#2c120b'), 0.85 * burn)
        c = c * (1 - 0.35 * smooth(0.03, 0.0, np.abs(lap(a, z) + 0.01)))[:, None]
        return c, fx(len(a), 0.62, 0.35, 0.12)
    return drape_fx(th, color, 1.5)


def pulpo(seed=9):
    r = np.random.default_rng(seed)
    discs = [(-0.72, -0.18, 0.40), (-0.18, 0.20, 0.42), (0.36, -0.16, 0.42), (0.86, 0.20, 0.36), (-0.98, 0.28, 0.27), (0.10, -0.36, 0.26)]

    def layers(a, z):
        best = np.full(len(a), -9.0); idx = np.zeros(len(a), int); top = np.zeros(len(a))
        for i, (ca, cz, rad) in enumerate(discs):
            q = np.arctan2(z - cz, a - ca)
            rr = rad * (1 + 0.07 * np.sin(q * 5 + i) + 0.04 * np.sin(q * 9 + i * 2))
            d = rr - np.hypot(a - ca, (z - cz) * 1.02)
            d = np.minimum(d, Z + 0.05 - np.abs(z))
            m = d > 0
            top = np.where(m, i, top); best = np.where(m, d, np.maximum(best, d)); idx = np.where(m, i, idx)
        return best, idx

    def th(a, z, p):
        d, i = layers(a, z)
        return rimmed(d, 0.07, 0.045) + 0.022 * (i % 3) * (d > 0) + 0.006 * noise(p, 9, seed)

    def color(a, z, v, h):
        d, i = layers(a, z)
        c = mix(hexc('#fbf1e8'), hexc('#f0dcd0'), smooth(-0.2, 0.6, fbm(v, 6, 3, seed)))
        c = mix(c, hexc('#a4476a'), smooth(0.085, 0.045, d + 0.02 * noise(v, 14, seed)))
        c = mix(c, hexc('#5d1f3c'), smooth(0.04, 0.0, d))
        return c, fx(len(a), 0.72, 0.06, 0.45)
    return drape_fx(th, color, 1.4)


def mozzarella(seed=3):
    def th(a, z, p):
        lim = 1.05 + 0.30 * noise(np.stack([z * 2.6, 0 * a, np.sign(a) * 3], 1), 1.3, seed)
        d = np.minimum(lim - np.abs(a), Z + 0.05 - np.abs(z) + 0.02 * noise(p, 4, seed))
        return rimmed(d, 0.115, 0.13) + 0.035 * smooth(0, .15, d) * fbm(p, 4.2, 3, seed + 1)

    def color(a, z, v, h):
        c = mix(hexc('#fff3d2'), hexc('#fbe0a2'), smooth(-0.3, 0.5, fbm(v, 4, 3, seed + 2)))
        b = fbm(v, 4.6, 3, seed + 5) * 0.5 + 0.5
        c = mix(c, hexc('#d98a35'), 0.9 * smooth(0.50, 0.66, b))
        c = mix(c, hexc('#5b2a10'), 0.9 * smooth(0.64, 0.76, b))
        return c, fx(len(a), 0.66, 0.08, 0.5)
    return drape_fx(th, color, 1.6)


def concha(seed=4):
    """Conchas de abanico gratinadas."""
    discs = [(-0.52, 0.02, 0.44), (0.34, 0.04, 0.46), (0.98, -0.05, 0.28)]

    def field(a, z):
        d = np.full(len(a), -9.0)
        for i, (ca, cz, rad) in enumerate(discs):
            q = np.arctan2(z - cz, a - ca)
            d = np.maximum(d, rad * (1 + 0.05 * np.sin(q * 4 + i)) - np.hypot(a - ca, z - cz))
        return d

    def th(a, z, p):
        d = field(a, z)
        melt = np.minimum(1.12 + 0.2 * noise(np.stack([z * 3, 0 * a, np.sign(a)], 1), 1.5, seed) - np.abs(a), Z + 0.04 - np.abs(z))
        return np.maximum(rimmed(d, 0.17, 0.22), rimmed(melt, 0.045, 0.06)) + 0.014 * fbm(p, 8, 3, seed)

    def color(a, z, v, h):
        d = field(a, z)
        c = mix(hexc('#ffe9b4'), hexc('#f8cf7c'), smooth(-0.3, 0.5, fbm(v, 5, 3, seed + 2)))
        c = mix(c, hexc('#fff6ea'), 0.8 * smooth(0.02, 0.16, d))
        b = fbm(v, 6.5, 3, seed + 6) * 0.5 + 0.5
        c = mix(c, hexc('#dd8a2c'), 0.85 * smooth(0.52, 0.70, b))
        c = mix(c, hexc('#7a3a12'), 0.8 * smooth(0.70, 0.82, b))
        return c, fx(len(a), 0.68, 0.12, 0.5)
    return drape_fx(th, color, 1.5)


COVERS = {
    'fish': lambda: fishy('#f7e6da', '#fff6ee', '#f3c9bd', 3, edge='#e0776d'),
    'salmon': lambda: fishy('#f7702e', '#ff9550', '#ffe0c4', 7),
    'trucha': lambda: fishy('#ee5a2c', '#fb7f45', '#ffcfae', 12),
    'palta': lambda: fan('#4e8420', '#a4c843', '#e6e288', 2),
    'mango': lambda: fan('#f08a12', '#fdb52e', '#ffd766', 6, gloss=0.7),
    'carne': carne, 'pulpo': pulpo, 'mozzarella': mozzarella, 'concha': concha,
}


# ------------------------------------------------------------------ salsas (blancas: el color se aplica en la web)
def drips(a, z, seed, lo, hi):
    """Límite inferior de la salsa: chorros que bajan por los costados."""
    q = np.stack([z * 3.4 + np.sign(a) * 7, 0 * a, 0 * a], 1)
    n = noise(q, 1.0, seed) * 0.5 + 0.5
    n2 = noise(q, 2.3, seed + 3) * 0.5 + 0.5
    return lo + (hi - lo) * smooth(0.35, 0.9, 0.7 * n + 0.3 * n2)


def sauce_color(speck, seed):
    def color(a, z, v, h):
        c = np.full((len(a), 3), 0.97)
        thin = smooth(0.05, 0.0, h)
        c = c * (1 - 0.10 * thin)[:, None]
        if speck:
            s = smooth(0.62, 0.78, noise(v, 26, seed)) * smooth(0.02, 0.05, h)
            c = mix(c, hexc(speck), 0.9 * s)
        return c, fx(len(a), 0.93, 0.0, 0.5)
    return color


def cap(seed=8, speck=None):
    def th(a, z, p):
        lim = drips(a, z, seed, 0.72, 1.62)
        d = np.minimum(lim - np.abs(a), (Z + 0.045 - np.abs(z)) + 0.05 * noise(np.stack([a * 2.2, 0 * a, np.sign(z)], 1), 1.4, seed + 9))
        bead = 0.035 * smooth(0.26, 0.05, lim - np.abs(a)) * smooth(0, 0.05, d)
        return rimmed(d, 0.085, 0.10) + bead + 0.018 * fbm(p, 2.6, 2, seed) * smooth(0, 0.1, d)
    return drape_fx(th, sauce_color(speck, seed), 1.9)


def ribbon(seed=8, speck=None, w=0.40):
    def th(a, z, p):
        mid = 0.10 * np.sin(z * 4 + seed)
        lim = w + 0.14 * noise(np.stack([z * 3.2, 0 * a, np.sign(a - mid) * 5], 1), 1.5, seed)
        run = drips(a - mid, z, seed + 4, 0, 0.75) * smooth(0.55, 0.95, noise(np.stack([z * 4.6 + 3 * np.sign(a), 0 * a, 0 * a], 1), 1.2, seed + 2) * .5 + .5)
        d = np.minimum(lim + run - np.abs(a - mid), Z + 0.03 - np.abs(z))
        return rimmed(d, 0.085, 0.11) + 0.012 * fbm(p, 3, 2, seed) * smooth(0, 0.1, d)
    return drape_fx(th, sauce_color(speck, seed), 1.7)


def drizzle(seed=8, w=0.052):
    """Hilo de salsa en zigzag."""
    t = np.linspace(0, 1, 900)
    zz = -Z + 0.06 + t * (2 * Z - 0.12)
    aa = 0.92 * np.sin(t * np.pi * 2 * 3.25 + 0.5) * (1 + 0.12 * np.sin(t * 23))
    path = np.stack([aa, zz], 1)
    from scipy.spatial import cKDTree
    tree = cKDTree(path)

    def th(a, z, p):
        d, _ = tree.query(np.stack([a, z], 1))
        ww = w * (1 + 0.25 * noise(p, 4, seed)) * (1 + 0.5 * smooth(0.75, 0.95, np.abs(a)))
        return np.sqrt(np.clip(ww ** 2 - d ** 2, 0, None)) * 1.25
    return drape_fx(th, sauce_color(None, seed), 1.25, nu=210, nv=150, cut=0.002)


SAUCES = {
    'cap': cap, 'ribbon': ribbon, 'drizzle': drizzle,
    'ribbon-seeds': lambda: ribbon(21, '#1d140c', 0.46),
}


def finish(p, dist=0.3, strength=0.8):
    """Sombra de contacto contra un maki liso."""
    t = np.linspace(-HALF, HALF, 200)
    x, y, _, _ = arch_at(t, -0.02)
    zs = np.linspace(-Z, Z, 2)
    V = np.stack([np.repeat(x, 2), np.repeat(y, 2), np.tile(zs, len(t))], 1)
    return bake_ao(p, [trimesh.Trimesh(V, grid_faces(len(t), 2), process=False)], rays=36, dist=dist, strength=strength, floor=0.15)
