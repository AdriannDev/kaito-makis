"""Lo que va encima: brotes, semillas, hilos crocantes, tartar, chicharrones."""
from sculpt import *

Z = T / 2


def frame(a, z, off=0.0):
    """Posición y base (tangente, normal, eje) sobre el lomo."""
    x, y, nx, ny = arch_at(np.array([a]), off)
    n = np.array([nx[0], ny[0], 0.0])
    t = np.array([ny[0], -nx[0], 0.0])
    return np.array([x[0], y[0], z]), np.stack([t, n, np.array([0, 0, 1.0])], 1)


def spots(n, seed, amax=0.62, zmax=Z - 0.08, gap=0.09):
    """Puntos repartidos sin encimarse."""
    r = np.random.default_rng(seed)
    out = []
    for _ in range(n * 40):
        p = np.array([r.uniform(-amax, amax), r.uniform(-zmax, zmax)])
        if all(np.hypot(*(p - q)) > gap for q in out):
            out.append(p)
            if len(out) == n:
                break
    return out


def pill(r3, color, sub=1, fx=(0.6, 0, 0.3), top=None):
    m = trimesh.creation.icosphere(subdivisions=sub, radius=1.0)
    v = m.vertices * np.asarray(r3)
    n = m.vertices / np.asarray(r3); n /= np.linalg.norm(n, axis=1, keepdims=True)
    return Part(v, m.faces, n, np.tile(color, (len(v), 1)), None, fx)


def box(half, color, rad=0.3, fx=(0.6, 0, 0.35)):
    """Cubito con cantos suaves."""
    m = trimesh.creation.box(extents=(2, 2, 2)).subdivide()
    v = m.vertices
    s = v / np.maximum(np.linalg.norm(v, axis=1, keepdims=True), 1e-6)
    v = v * (1 - rad) + s * rad * 1.15
    n = v / np.linalg.norm(v, axis=1, keepdims=True)
    n = np.sign(n) * np.abs(n) ** 1.6; n /= np.linalg.norm(n, axis=1, keepdims=True)
    return Part(v * np.asarray(half), m.faces, n, np.tile(color, (len(v), 1)), None, fx)


# ---------------------------------------------------------------- semillas y hierbas
def negi(n=15, seed=4, amax=0.55, lift=0.03):
    r = np.random.default_rng(seed)
    out = []
    for a, z in spots(n, seed, amax, Z - 0.1, 0.13):
        R, h, th = r.uniform(0.042, 0.066), r.uniform(0.028, 0.05), 0.013
        ang = np.linspace(0, 2 * np.pi, 12, endpoint=False)
        ring = np.stack([np.cos(ang), 0 * ang, np.sin(ang) * r.uniform(0.75, 1)], 1)
        prof = [(R, -h), (R, h), (R - th, h * 1.02), (R - th, -h * 1.02)]
        V = np.concatenate([ring * q + [0, y, 0] for q, y in prof])
        Nn = np.concatenate([ring, ring * 0.3 + [0, 1, 0], -ring * 0.6 + [0, .5, 0], -ring])
        F = []
        for k in range(4):
            for j in range(12):
                a0, a1 = k * 12 + j, k * 12 + (j + 1) % 12
                b0, b1 = ((k + 1) % 4) * 12 + j, ((k + 1) % 4) * 12 + (j + 1) % 12
                F += [[a0, b0, b1], [a0, b1, a1]]
        g = r.uniform(0, 1)
        outer = mix(hexc('#2f7d1f'), hexc('#6fb23a'), np.array([g]))[0]
        C = np.concatenate([np.tile(outer, (24, 1)), np.tile(mix(outer, hexc('#d8ecab'), np.array([0.75]))[0], (24, 1))])
        p = Part(V, np.array(F), Nn / np.linalg.norm(Nn, axis=1, keepdims=True), C, None, (0.62, 0.0, 0.55))
        pos, B = frame(a, z, lift + r.uniform(0, 0.03))
        out.append(orient(p).moved(pos, B @ rand_rot(r, 0.42)))
    return join(out)


def seeds(n=34, seed=2, amax=0.8, dark=0.4, coat=False):
    r = np.random.default_rng(seed)
    out = []
    if coat:
        pts = []
        while len(pts) < n:
            pts.append((r.uniform(-HALF + 0.6, HALF - 0.6), r.uniform(-Z + 0.05, Z - 0.05)))
    else:
        pts = spots(n, seed, amax, Z - 0.06, 0.055)
    for a, z in pts:
        c = hexc('#1c1510') if r.random() < dark else mix(hexc('#f3dfb4'), hexc('#d9a860'), np.array([r.random()]))[0]
        p = pill((0.036, 0.014, 0.022), c, 1, (0.6, 0, 0.2))
        p.v[:, 2] *= 1 - 0.45 * (p.v[:, 0] / 0.036)
        pos, B = frame(a, z, 0.02 if coat else 0.012)
        out.append(p.moved(pos, B @ rot_y(r.uniform(0, 6.28)) @ rot_x(r.uniform(-0.3, 0.3))))
    return join(out)


def flecks(n, seed, colors, size=0.022, amax=0.85, lift=0.012, flat=0.25, gloss=0.4):
    r = np.random.default_rng(seed)
    out = []
    for _ in range(n):
        a, z = r.normal(0, amax * 0.45), r.uniform(-Z + 0.05, Z - 0.05)
        s = size * r.uniform(0.5, 1.3)
        c = hexc(colors[r.integers(len(colors))])
        p = pill((s, s * flat, s * r.uniform(0.4, 1)), c, 0, (gloss, 0, 0.2))
        pos, B = frame(np.clip(a, -amax, amax), z, lift)
        out.append(p.moved(pos, B @ rot_y(r.uniform(0, 6.28)) @ rot_x(r.uniform(-0.5, 0.5))))
    return join(out)


def culantro(n=5, seed=6, lift=0.05):
    r = np.random.default_rng(seed)
    out = []
    for a, z in spots(n, seed, 0.42, Z - 0.16, 0.2):
        q = np.linspace(-np.pi, np.pi, 40, endpoint=False)
        lobes = 0.60 + 0.30 * np.abs(np.cos(1.5 * q)) ** 0.7 + 0.10 * np.abs(np.cos(6.5 * q))
        rad = r.uniform(0.13, 0.18) * lobes * (0.55 + 0.45 * smooth(-1.0, -0.72, -np.abs(q) / np.pi))
        px, pz = np.cos(q) * rad, np.sin(q) * rad
        rings = [0.0, 0.5, 1.0]
        V, C = [[0, 0.02, 0]], [hexc('#6fae3d')]
        for k in rings[1:]:
            for i in range(40):
                u, w = px[i] * k, pz[i] * k
                V.append([u, 0.02 - 1.6 * (u * u + w * w) + 0.012 * np.sin(q[i] * 5) * k, w])
                C.append(mix(hexc('#4c9433'), hexc('#2f7a26'), np.array([k * r.uniform(0.6, 1)]))[0])
        F = [[0, 1 + (i + 1) % 40, 1 + i] for i in range(40)]
        F += [f for i in range(40) for f in ([1 + i, 1 + (i + 1) % 40, 41 + (i + 1) % 40], [1 + i, 41 + (i + 1) % 40, 41 + i])]
        V, F = np.array(V), np.array(F)
        up = np.tile([0, 1.0, 0], (len(V), 1)) + V * [2.5, 0, 2.5]; up /= np.linalg.norm(up, axis=1, keepdims=True)
        leaf = join([orient(Part(V, F, up, C, None, (0.5, 0.1, 0.7))), orient(Part(V - [0, 0.008, 0], F.copy(), -up, C, None, (0.4, 0, 0.7)))])
        stem = tube(np.array([[-0.02, 0.0, 0], [-0.10, -0.01, 0.02], [-0.22, -0.02, 0.0]]), 0.009, 5, hexc('#7fae4a'))
        pos, B = frame(a, z, lift + r.uniform(0, 0.05))
        out.append(join([leaf, stem]).moved(pos, B @ rot_y(r.uniform(0, 6.28)) @ rot_x(r.uniform(-0.45, 0.45)) @ rot_z(r.uniform(-0.2, 0.5))))
    return join(out)


# ---------------------------------------------------------------- hilos crocantes
def nest(n, seed, cols, rad=0.022, length=(0.4, 0.8), high=0.24, spread=0.72, wav=0.035, sides=5, gloss=0.45):
    r = np.random.default_rng(seed)
    out = []
    for i in range(n):
        k = i / n
        a0 = r.normal(0, spread * 0.45) * (1 - 0.35 * k)
        z0 = r.uniform(-Z * 0.72, Z * 0.72)
        d = r.uniform(0, np.pi)
        L = r.uniform(*length)
        u = np.linspace(-0.5, 0.5, 7)
        bend = r.uniform(-0.5, 0.5)
        a = a0 + np.cos(d) * L * u - np.sin(d) * bend * (u ** 2) * L
        z = z0 + np.sin(d) * L * u + np.cos(d) * bend * (u ** 2) * L
        off = 0.012 + high * k ** 1.3 * np.exp(-(a / 0.6) ** 2) + wav * (0.3 + k) * np.sin(u * r.uniform(4, 9) + r.uniform(0, 6))
        x, y, _, _ = arch_at(np.clip(a, -1.6, 1.6), np.maximum(off, 0.012))
        c = mix(hexc(cols[0]), hexc(cols[1]), np.array([r.random()]))[0]
        t = tube(np.stack([x, y, z], 1), rad * r.uniform(0.75, 1.2), sides, c)
        w = np.repeat(np.linspace(-1, 1, 7), sides); w = np.concatenate([w, [-1, 1]])
        t.c = mix(t.c, np.tile(hexc(cols[2]), (len(t.v), 1)), 0.55 * smooth(0.65, 1.0, np.abs(w))).astype(np.float32)
        t.fx[:] = (gloss, 0.12, 0.35)
        out.append(t)
    return join(out)


# ---------------------------------------------------------------- montañas
def mound(seed, chunks, size, high, spread, k, color, res=0.026, rough=0.006, zs=Z - 0.10, bed=0.0):
    r = np.random.default_rng(seed)
    items = []
    for i in range(chunks):
        f = (i / chunks) ** 0.8
        a = r.uniform(-1, 1) * spread * (1 - 0.62 * f)
        z = r.uniform(-1, 1) * zs * (1 - 0.42 * f)
        pos, B = frame(a, z, bed + high * f)
        items.append((pos, B @ rand_rot(r, 1.0), r.uniform(*size, size=3), r.random()))

    def sdf(p):
        d = np.full(len(p), 9.0)
        for pos, R, h, _ in items:
            near = np.abs(p - pos).max(1) < h.max() * 1.9 + k
            if near.any():
                dn = rbox(p[near], pos, h, h.min() * 0.55, R)
                d[near] = smin(d[near], dn, k)
        return d - rough * fbm(p, 12, 2, seed)

    def col(v, n):
        near = np.stack([np.linalg.norm((v - pos) / h.mean(), axis=1) for pos, _, h, _ in items], 1)
        i = near.argmin(1)
        tone = np.array([it[3] for it in items])[i]
        return color(v, n, tone, near.min(1))
    lo = np.min([it[0] for it in items], 0) - 0.3
    hi = np.max([it[0] for it in items], 0) + 0.3
    return polygonize(sdf, lo, hi, res, col)


def tartar():
    def color(v, n, tone, d):
        c = mix(hexc('#e8623c'), hexc('#f58a62'), tone)
        c = mix(c, hexc('#fbb594'), 0.75 * smooth(0.85, 1.35, d + 0.25 * noise(v, 9, 3)))
        c = mix(c, hexc('#fff0e2'), 0.35 * smooth(0.55, 0.9, noise(v, 5, 9)))
        c = mix(c, hexc('#9c2f14'), 0.75 * smooth(0.70, 0.80, noise(v, 22, 5)))
        return c, np.tile([0.86, 0.03, 0.5], (len(v), 1))
    return mound(5, 52, (0.055, 0.115), 0.27, 0.72, 0.075, color, bed=0.005)


def kani():
    """Pulpa de cangrejo deshilachada en salsa picante."""
    def color(v, n, tone, d):
        c = mix(hexc('#ff9450'), hexc('#ffb47c'), noise(v, 5, 2) * .5 + .5)
        return c, np.tile([0.84, 0.02, 0.5], (len(v), 1))
    out = [mound(8, 40, (0.05, 0.10), 0.20, 0.70, 0.085, color, res=0.034)]
    r = np.random.default_rng(3)
    for i in range(74):
        f = r.random() ** 0.8
        a, z = r.uniform(-0.72, 0.72) * (1 - 0.55 * f), r.uniform(-0.42, 0.42)
        d, L = r.uniform(0, np.pi), r.uniform(0.16, 0.34)
        u = np.linspace(-0.5, 0.5, 5)
        off = 0.055 + 0.23 * f * np.exp(-(a / 0.62) ** 2) + 0.03 * np.sin(u * 5 + r.uniform(0, 6))
        x, y, _, _ = arch_at(a + np.cos(d) * L * u, off)
        t = tube(np.stack([x, y, z + np.sin(d) * L * u], 1), 0.024 * r.uniform(0.8, 1.25), 5,
                 hexc('#e8452a') if r.random() < 0.4 else hexc('#fff1e2'))
        t.fx[:] = (0.72, 0.05, 0.5)
        out.append(t)
    return join(out)


def chalaquita():
    """Cebolla, tomate, choclo y culantro picados, brillantes de limón."""
    r = np.random.default_rng(12)
    kinds = [('#f6eaf0', 0.36), ('#c4608f', 0.14), ('#d8402a', 0.27), ('#f7c948', 0.12), ('#4d9438', 0.11)]
    out = []
    n = 104
    for i in range(n):
        f = i / n
        u, acc = r.random(), 0
        for c, w in kinds:
            acc += w
            if u < acc:
                break
        a = np.clip(r.normal(0, 0.42), -1.05, 1.05) * (1 - 0.45 * f)
        pos, B = frame(a, r.uniform(-Z + 0.09, Z - 0.09) * (1 - 0.2 * f), 0.028 + 0.20 * f * np.exp(-(a / 0.6) ** 2))
        s = r.uniform(0.040, 0.070)
        thin = r.uniform(0.35, 0.8)
        out.append(box((s * r.uniform(0.9, 1.5), s * thin, s), mix(hexc(c), hexc('#ffffff'), np.array([0.12 * r.random()]))[0], 0.45,
                       (0.82, 0, 0.6)).moved(pos, B @ rot_y(r.uniform(0, 6.28)) @ rot_x(r.normal(0, 0.45)) @ rot_z(r.normal(0, 0.45))))
    return join(out)


def fried(seed, blobs, tone=('#d98a2b', '#f6c563', '#ffe9b0'), core=None, res=0.026):
    """Chicharrón: cuerpos unidos con costra muy irregular."""
    def body(p):
        d = np.full(len(p), 9.0)
        for b in blobs:
            d = smin(d, b(p), 0.05)
        return d

    def sdf(p):
        return body(p) - 0.055 * fbm(p, 7, 3, seed) - 0.030 * np.abs(noise(p, 17, seed + 2)) + 0.006

    def col(v, n):
        t = fbm(v, 6, 3, seed + 4) * 0.5 + 0.5
        c = mix(hexc(tone[0]), hexc(tone[1]), smooth(0.25, 0.65, t))
        c = mix(c, hexc(tone[2]), 0.7 * smooth(0.45, 0.85, noise(v, 24, seed + 6) * .5 + .5))
        c = mix(c, hexc('#a5601c'), 0.4 * smooth(0.38, 0.1, t))
        if core is not None:
            c = core(v, c)
        return c, np.tile([0.45, 0.7, 0.25], (len(v), 1))
    return polygonize(sdf, (-1.0, 2.0, -Z - 0.2), (1.0, 3.6, Z + 0.2), res, col)


def pota():
    r = np.random.default_rng(31)
    bl = []
    for a, z, h, s in [(-0.46, -0.16, 0.07, 0.20), (-0.06, 0.17, 0.09, 0.22), (0.40, -0.06, 0.08, 0.20), (-0.02, -0.22, 0.20, 0.19), (-0.42, 0.26, 0.08, 0.16), (0.36, 0.28, 0.10, 0.15), (0.72, 0.12, 0.05, 0.13)]:
        pos, B = frame(a, z, h)
        R = B @ rand_rot(r, 1)
        rr = s * r.uniform([0.9, 0.6, 0.7], [1.4, 0.9, 1.1])
        bl.append(lambda p, pos=pos, rr=rr, R=R: ellipsoid(p, pos, rr, R))
    return fried(31, bl)


def calamar():
    r = np.random.default_rng(5)
    bl = []
    for a, z, h, R0, tilt in [(-0.40, 0.03, 0.05, 0.25, (0.15, 0.1)), (0.34, -0.06, 0.06, 0.25, (-0.12, -0.12)), (-0.02, 0.06, 0.19, 0.22, (0.38, 0.55))]:
        pos, B = frame(a, z, h)
        M = B @ rot_x(tilt[0]) @ rot_z(tilt[1])
        bl.append(lambda p, pos=pos, R0=R0, M=M: torus(p, pos, R0, 0.078, M))
    return fried(5, bl, ('#dd9434', '#f8cc6e', '#fff0c4'))


def jalapeno():
    """Jalapeño al fry: rodajas crocantes echadas sobre la salsa, con el verde asomando arriba."""
    r = np.random.default_rng(14)
    bl, cores = [], []
    for a, z, h, tx, tz, s in [(-0.44, 0.10, 0.07, 0.25, 0.35, 1.0), (0.06, -0.12, 0.10, -0.30, -0.20, 1.08), (0.52, 0.14, 0.07, 0.30, -0.35, 0.92)]:
        pos, B = frame(a, z, h)
        M = B @ rot_x(tx) @ rot_z(tz) @ rot_y(r.uniform(0, 3))
        bl.append(lambda p, pos=pos, M=M, s=s: rbox(p, pos, (0.25 * s, 0.085, 0.20 * s), 0.080, M))
        cores.append((pos, M, s))

    def core(v, c):
        for pos, M, s in cores:
            q = (v - pos) @ M
            k = np.hypot(q[:, 0] / (0.25 * s), q[:, 2] / (0.20 * s))
            up = smooth(0.03, 0.085, q[:, 1])
            c = mix(c, hexc('#6fa62f'), up * smooth(0.86, 0.70, k + 0.10 * noise(v, 11, 3)))
            c = mix(c, hexc('#e6eeb0'), up * smooth(0.50, 0.34, k))
            c = mix(c, hexc('#fff3c4'), up * smooth(0.55, 0.8, noise(v, 15, 6)) * smooth(0.44, 0.30, k))
        return c
    return fried(14, bl, ('#c9761f', '#eba63f', '#ffdc96'), core)


def parmesano():
    a = flecks(150, 7, ['#ffe7a6', '#f7c767', '#e39a3a', '#b8671f'], 0.05, 1.0, 0.018, 0.22, 0.55)
    return a


TOPPERS = {
    'negi': negi,
    'sesame': lambda: seeds(38, 2),
    'sesame-coat': lambda: seeds(230, 9, dark=0.55, coat=True),
    'togarashi': lambda: flecks(90, 3, ['#d7331a', '#ef6a1f', '#8d1d0f', '#f2b134', '#2c1a10'], 0.021),
    'oregano': lambda: flecks(80, 8, ['#4c6a24', '#6d7f2e', '#2f4417'], 0.026, 0.95),
    'parmesano': parmesano,
    'culantro': culantro,
    'camote': lambda: nest(92, 11, ('#f0841a', '#ffb545', '#b5560f'), 0.020, (0.4, 0.75)),
    'wantan': lambda: nest(96, 17, ('#fbd982', '#fff0b8', '#e2a53f'), 0.025, (0.3, 0.7), 0.27, 0.78, 0.035, 4),
    'pota': pota, 'calamar': calamar, 'jalapeno': jalapeno,
    'chalaquita': chalaquita, 'kani': kani, 'tartar': tartar,
}


def crunch(seed=19):
    """Empanizado completo: reemplaza el manto de arroz."""
    def sdf(p):
        d = arch(p[:, 0], p[:, 1])
        r = 0.050 * fbm(p, 8, 3, seed) + 0.042 * np.abs(noise(p, 19, seed + 2))
        shell = smax(d - 0.045 - r, -(arch(p[:, 0], p[:, 1], 0.09) + 0.01 * noise(p, 9, seed)), 0.02)
        return smax(shell, np.abs(p[:, 2]) - Z - 0.02 - r * 0.7, 0.03)

    def col(v, n):
        t = fbm(v, 7, 3, seed + 4) * 0.5 + 0.5
        f = noise(v, 30, seed + 6) * .5 + .5
        c = mix(hexc('#c06a18'), hexc('#eba03a'), smooth(0.25, 0.7, t))
        c = mix(c, hexc('#ffdb95'), 0.65 * smooth(0.55, 0.95, f))
        c = mix(c, hexc('#7c3c0e'), 0.5 * smooth(0.45, 0.15, t))
        return c, np.tile([0.42, 0.85, 0.15], (len(v), 1))
    return polygonize(sdf, (-1.25, -0.2, -Z - 0.18), (1.25, 2.9, Z + 0.18), 0.034, col)
