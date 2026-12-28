"""Rellenos: cada ingrediente ocupa una celda del corte y conserva su nombre para poder separarlo."""
from sculpt import *

DEEP = T / 2


def cell(sites, i, x, y, gap=0.012, k=0.11):
    """Distancia 2D a la celda del ingrediente i dentro del hueco que deja el arroz."""
    cx, cy, w = sites[i]
    d = arch(x, y, INNER + gap)
    pi = (x - cx) ** 2 + (y - cy) ** 2 - w * w
    for j, (jx, jy, jw) in enumerate(sites):
        if j != i:
            pj = (x - jx) ** 2 + (y - jy) ** 2 - jw * jw
            d = smax(d, (pi - pj) / (2 * np.hypot(jx - cx, jy - cy)) + gap, k)
    return d


def _flat(p, z=0.0):
    q = p.copy(); q[:, 2] = z
    return q


def crusted(d2, core, seed, crust=0.105, dome=0.02, at=(0, 0), r=(0.5, 0.5)):
    """Pieza empanizada o en tempura: costra irregular y un corazón redondo que se ve en el corte."""
    def edge(p):
        """Cuánta costra hay en cada punto: rellena las esquinas y deja el corazón redondo."""
        q = _flat(p, np.sign(p[:, 2]) * 3)
        e = -d2(p[:, 0], p[:, 1])
        x, y = (p[:, 0] - at[0]) / r[0], (p[:, 1] - at[1]) / r[1]
        oval = (np.hypot(x, y) - 1) * min(r)
        wob = 0.036 * fbm(q, 6, 3, seed + 5) + 0.020 * noise(q, 3, seed + 6)
        return e + smax(crust - e, oval, 0.05) + wob

    def sdf(p):
        d = d2(p[:, 0], p[:, 1])
        rough = 0.034 * fbm(p, 9, 3, seed) + 0.030 * np.abs(noise(p, 21, seed + 9))
        e = -d
        incrust = 1 - smooth(-0.015, 0.02, e - edge(p))
        face = DEEP + (0.040 * noise(p, 17, seed + 2) + 0.016) * incrust + dome * smooth(0.0, 0.35, e - edge(p))
        face = face - 0.022 * smooth(0.03, 0.0, np.abs(e - edge(p)))
        return smax(d - rough * 0.9, np.abs(p[:, 2]) - face, 0.022)

    def color(p, n):
        e = -d2(p[:, 0], p[:, 1])
        t = fbm(p, 11, 3, seed + 21) * 0.5 + 0.5
        fine = noise(p, 38, seed + 23) * 0.5 + 0.5
        gold = mix(mix(hexc('#c9731d'), hexc('#f0ac48'), smooth(0.2, 0.8, t)), hexc('#ffe1a0'), 0.6 * smooth(0.5, 0.95, fine))
        gold = mix(gold, hexc('#8a4512'), 0.5 * smooth(0.55, 0.15, t) * smooth(0.5, 0.1, fine))
        c, gloss, trans = core(p, e - edge(p))
        k = smooth(-0.012, 0.016, e - edge(p))
        col = mix(gold, c, k)
        fx = np.stack([mix(0.42, gloss, k)[:, 0] if np.ndim(gloss) else 0.42 * (1 - k) + gloss * k,
                       0.9 * (1 - k) + 0.12 * k, 0.15 * (1 - k) + trans * k], 1)
        return col, fx
    return sdf, color


def soft(d2, core, seed, bump=0.010, bevel=0.05, out=0.012):
    """Pieza lisa (palta, queso, trucha): cortada a cuchillo, con canto redondeado."""
    def sdf(p):
        d = d2(p[:, 0], p[:, 1]) - bump * fbm(p, 5, 3, seed)
        face = DEEP + out + bump * 0.8 * fbm(p, 6, 3, seed + 3)
        return smax(d, np.abs(p[:, 2]) - face, bevel)

    def color(p, n):
        c, gloss, trans = core(p, -d2(p[:, 0], p[:, 1]))
        return c, np.stack([np.full(len(p), gloss), np.full(len(p), 0.10), np.full(len(p), trans)], 1)
    return sdf, color


# ------------------------------------------------------------- corazones
def core_ebi(cx, cy, seed):
    def f(p, e):
        x, y = p[:, 0] - cx, p[:, 1] - cy
        a, r = np.arctan2(y, x), np.hypot(x, y)
        c = mix(hexc('#fff8f0'), hexc('#f6e4d8'), smooth(-0.2, 0.7, fbm(p, 7, 3, seed)))
        streak = smooth(0.05, 0.7, noise(np.stack([a * 2.6, r * 1.2, p[:, 2] * 0.6], 1), 2.4, seed + 1))
        c = mix(c, hexc('#ff9468'), 0.85 * smooth(0.15, 0.02, e) * (0.25 + 0.75 * streak))
        # surcos entre los segmentos del langostino
        for k, off in ((0.15, 0.2), (0.27, 2.4)):
            groove = np.abs(r - k - 0.05 * np.sin(a + off)) + 0.10 * smooth(0.9, 2.2, np.abs(np.angle(np.exp(1j * (a - off)))))
            c = mix(c, hexc('#f2b69d'), 0.65 * smooth(0.03, 0.0, groove))
        return c, 0.74, 0.7
    return f


def core_palta(cx, cy, seed):
    def f(p, e):
        n = fbm(p, 4, 3, seed) * 0.05
        c = mix(hexc('#eadf78'), hexc('#c3d152'), smooth(0.30, 0.17, e + n))
        c = mix(c, hexc('#8fb736'), smooth(0.17, 0.06, e + n))
        c = mix(c, hexc('#5b8a23'), smooth(0.055, 0.0, e + n))
        line = np.abs((p[:, 0] - cx) * 0.94 + (p[:, 1] - cy) * 0.34 + 0.04 * noise(p, 3, seed + 4) - 0.10)
        c = mix(c, hexc('#a9bf3f'), 0.5 * smooth(0.022, 0.0, line))
        return c, 0.55, 0.45
    return f


def core_queso(cx, cy, seed):
    def f(p, e):
        c = mix(hexc('#fffaf0'), hexc('#f1e8d6'), smooth(-0.1, 0.8, fbm(p, 6, 3, seed)))
        return c, 0.42, 0.5
    return f


def core_trucha(cx, cy, seed):
    def f(p, e):
        w = (p[:, 0] - cx) * 0.75 + (p[:, 1] - cy) * 0.9 + 0.10 * noise(p, 2.6, seed)
        s = np.abs(((w * 5.2) % 1.0) - 0.5) * 2
        c = mix(hexc('#ef6a34'), hexc('#fa8d52'), smooth(-0.3, 0.6, fbm(p, 5, 3, seed + 2)))
        c = mix(c, hexc('#ffd2b2'), 0.78 * smooth(0.80, 0.97, s))
        return c, 0.72, 0.5
    return f


def core_lomo(cx, cy, seed):
    """Carne en término medio: fibra marcada, centro rosado y borde dorado."""
    def f(p, e):
        g = noise(np.stack([p[:, 0] * 11, p[:, 1] * 2.4, p[:, 2]], 1), 1.6, seed) * 0.5 + 0.5
        t = fbm(p, 8, 3, seed + 3) * 0.5 + 0.5
        c = mix(hexc('#a86552'), hexc('#7f4234'), smooth(0.25, 0.75, g))
        c = mix(c, hexc('#cf7f6e'), 0.8 * smooth(0.06, 0.26, e) * smooth(0.30, 0.75, t))
        c = mix(c, hexc('#e8b39f'), 0.45 * smooth(0.72, 0.86, g) * smooth(0.05, 0.12, e))
        c = mix(c, hexc('#4e2415'), smooth(0.075, 0.0, e) * 0.75)
        return c, 0.62, 0.25
    return f


def core_platano(cx, cy, seed):
    def f(p, e):
        r = np.hypot(p[:, 0] - cx, p[:, 1] - cy)
        c = mix(hexc('#f7cf5b'), hexc('#eeb53a'), smooth(-0.2, 0.7, fbm(p, 6, 3, seed)))
        c = mix(c, hexc('#d8942b'), 0.6 * smooth(0.13, 0.02, r))
        dots = smooth(0.55, 0.8, noise(p, 24, seed + 3)) * smooth(0.17, 0.06, r)
        c = mix(c, hexc('#5a3413'), 0.75 * dots)
        return c, 0.55, 0.42
    return f


def core_cecina(cx, cy, seed):
    def f(p, e):
        g = fbm(np.stack([p[:, 0] * 3.2, p[:, 1] * 6.5, p[:, 2] * 2], 1), 1.6, 4, seed) * 0.5 + 0.5
        c = mix(hexc('#7a2a1f'), hexc('#bb5440'), smooth(0.25, 0.8, g))
        c = mix(c, hexc('#e0a287'), 0.75 * smooth(0.70, 0.86, g))
        c = mix(c, hexc('#33100c'), smooth(0.05, 0.0, e) * 0.8)
        return c, 0.6, 0.2
    return f


def core_sakana(cx, cy, seed):
    def f(p, e):
        w = (p[:, 0] - cx) * 0.35 + (p[:, 1] - cy) + 0.12 * noise(p, 2.4, seed)
        s = np.abs(((w * 6.0) % 1.0) - 0.5) * 2
        c = mix(hexc('#fbf6ea'), hexc('#efe6d4'), smooth(-0.2, 0.7, fbm(p, 6, 3, seed)))
        c = mix(c, hexc('#d9cdb4'), 0.55 * smooth(0.86, 0.98, s))
        return c, 0.45, 0.5
    return f


KIND = {
    'ebi': (crusted, core_ebi, {}),
    'lomo': (crusted, core_lomo, dict(crust=0.085)),
    'platano': (crusted, core_platano, dict(crust=0.07)),
    'sakana': (crusted, core_sakana, dict(crust=0.095)),
    'palta': (soft, core_palta, dict(bump=0.012)),
    'queso': (soft, core_queso, dict(bump=0.026, bevel=0.07)),
    'trucha': (soft, core_trucha, dict(bump=0.014)),
    'cecina': (crusted, core_cecina, dict(crust=0.08)),
}

FILLS = {
    'ebi-palta': [('ebi', 0.02, 0.95, 0.66), ('palta', -0.02, 1.86, 0.46)],
    'ebi-queso': [('ebi', 0.0, 0.95, 0.68), ('queso', 0.0, 1.86, 0.42)],
    'ebi-queso-palta': [('ebi', 0.0, 0.92, 0.66), ('palta', -0.27, 1.80, 0.44), ('queso', 0.32, 1.76, 0.36)],
    'ebi-trucha-queso-palta': [('ebi', -0.24, 0.80, 0.56), ('trucha', 0.42, 0.98, 0.42),
                               ('palta', -0.22, 1.80, 0.44), ('queso', 0.30, 1.78, 0.34)],
    'sakana-palta': [('sakana', 0.0, 0.95, 0.66), ('palta', 0.0, 1.86, 0.46)],
    'trucha-palta-queso': [('trucha', 0.0, 0.86, 0.60), ('palta', -0.28, 1.72, 0.48), ('queso', 0.32, 1.70, 0.40)],
    'lomo': [('lomo', -0.10, 0.80, 0.56), ('lomo', 0.10, 1.78, 0.50)],
    'lomo-platano': [('lomo', 0.0, 0.92, 0.62), ('platano', 0.0, 1.84, 0.50)],
    'lomo-queso': [('lomo', 0.0, 0.98, 0.68), ('queso', 0.0, 1.88, 0.40)],
    'cecina-platano': [('cecina', 0.0, 0.88, 0.60), ('platano', 0.0, 1.80, 0.54)],
}


def middle(d2, res=0.02):
    """Centro y radios del mayor óvalo que cabe en la celda."""
    X, Y = np.meshgrid(np.arange(-0.8, 0.8, res), np.arange(0.2, 2.5, res), indexing='ij')
    m = d2(X.ravel(), Y.ravel()).reshape(X.shape) < -0.02
    x, y = X[m], Y[m]
    return dict(at=(x.mean(), y.mean()), r=(np.ptp(x) / 2 * 0.80, np.ptp(y) / 2 * 0.80))


def build_fill(name, res=0.026):
    spec = FILLS[name]
    sites = [s[1:] for s in spec]
    out = {}
    for i, (kind, cx, cy, _) in enumerate(spec):
        make, core, kw = KIND[kind]
        d2 = lambda x, y, i=i: cell(sites, i, x, y)
        if make is crusted:
            kw = dict(kw, **middle(d2))
        sdf, color = make(d2, core(cx, cy, 40 + i * 7), 11 + i * 13, **kw)
        p = polygonize(sdf, (-0.86, 0.18, -DEEP - 0.12), (0.86, 2.48, DEEP + 0.12), res, color)
        out[kind] = join([out[kind], p]) if kind in out else p
    # paredes de alga alrededor para que los bordes se asienten
    t = np.linspace(-HALF, HALF, 160)
    x, y, nx, ny = arch_at(t, -RICE - NORI)
    zs = np.array([-DEEP, DEEP])
    V = np.stack([np.repeat(x, 2), np.repeat(y, 2), np.tile(zs, len(t))], 1)
    wall = trimesh.Trimesh(V, grid_faces(len(t), 2), process=False)
    for k, p in out.items():
        bake_ao(p, [q for kk, q in out.items() if kk != k] + [wall], rays=40, dist=0.22, strength=0.95, floor=0.12)
    return out
