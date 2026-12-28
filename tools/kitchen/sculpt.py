"""Herramientas de esculpido: ruido, SDF a malla, coberturas sobre el maki y oclusión.

El corte de Kaito no es redondo: es un arco alto de base plana. Se define como la envolvente de
tres círculos, igual que en src/stage/profile.ts. Medio ancho = 1, base en y = 0, eje del rollo = Z.
"""
import numpy as np
import fast_simplification
import trimesh
from skimage import measure

T = 0.98                 # grosor de un corte
XB, YB, RB = 0.5, 0.5, 0.5   # círculos de la base
YT, RT = 1.84, 0.80          # círculo del lomo
TOP = YT + RT
RICE = 0.25              # espesor del arroz
NORI = 0.028             # espesor del alga
INNER = RICE + NORI + 0.012  # donde empieza el relleno

rng = np.random.default_rng(11)


# ---------------------------------------------------------------- color
def hexc(h):
    h = h.lstrip('#')
    return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])


def mix(a, b, t):
    t = np.asarray(t)
    if t.ndim == 1:
        t = t[:, None]
    return a * (1 - t) + b * t


def smooth(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0 + 1e-9), 0, 1)
    return t * t * (3 - 2 * t)


# ---------------------------------------------------------------- ruido
def _hash(ix, iy, iz, seed):
    h = (ix.astype(np.int64) * 374761393 + iy.astype(np.int64) * 668265263
         + iz.astype(np.int64) * 1274126177 + seed * 974634777) & 0xFFFFFFFF
    h = ((h ^ (h >> 13)) * 1274126177) & 0xFFFFFFFF
    h = (h ^ (h >> 16)) & 0xFFFFFFFF
    return h / 4294967295.0


def noise(p, scale=1.0, seed=0):
    """Ruido de valor en [-1, 1]."""
    q = p * scale + 100.0
    i = np.floor(q).astype(np.int64)
    f = q - i
    u = f * f * f * (f * (f * 6 - 15) + 10)
    x, y, z = i[:, 0], i[:, 1], i[:, 2]
    ux, uy, uz = u[:, 0], u[:, 1], u[:, 2]
    r = 0
    for dx in (0, 1):
        wx = ux if dx else 1 - ux
        for dy in (0, 1):
            wy = uy if dy else 1 - uy
            for dz in (0, 1):
                wz = uz if dz else 1 - uz
                r = r + wx * wy * wz * _hash(x + dx, y + dy, z + dz, seed)
    return r * 2 - 1


def fbm(p, scale=1.0, octaves=4, seed=0):
    a, s, out, tot = 1.0, scale, 0, 0
    for o in range(octaves):
        out = out + a * noise(p, s, seed + o * 31)
        tot += a
        a *= 0.5
        s *= 2.03
    return out / tot


# ---------------------------------------------------------------- operaciones SDF
def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b * (1 - h) + a * h - k * h * (1 - h)


def smax(a, b, k):
    return -smin(-a, -b, k)


def capsule(p, a, b, ra, rb=None):
    rb = ra if rb is None else rb
    a, b = np.asarray(a, float), np.asarray(b, float)
    pa, ba = p - a, b - a
    h = np.clip((pa @ ba) / (ba @ ba), 0, 1)
    return np.linalg.norm(pa - h[:, None] * ba, axis=1) - (ra * (1 - h) + rb * h)


def ellipsoid(p, c, r, rot=None):
    q = p - np.asarray(c, float)
    if rot is not None:
        q = q @ rot
    r = np.asarray(r, float)
    k0 = np.linalg.norm(q / r, axis=1)
    k1 = np.linalg.norm(q / (r * r), axis=1)
    return k0 * (k0 - 1.0) / np.maximum(k1, 1e-6)


def rbox(p, c, half, rad, rot=None):
    q = p - np.asarray(c, float)
    if rot is not None:
        q = q @ rot
    d = np.abs(q) - (np.asarray(half, float) - rad)
    return np.linalg.norm(np.maximum(d, 0), axis=1) + np.minimum(d.max(axis=1), 0) - rad


def torus(p, c, R, r, rot=None):
    q = p - np.asarray(c, float)
    if rot is not None:
        q = q @ rot
    k = np.linalg.norm(q[:, [0, 2]], axis=1) - R
    return np.sqrt(k * k + q[:, 1] ** 2) - r


def rand_rot(r=rng, tilt=1.0):
    ax = r.normal(size=3)
    ax /= np.linalg.norm(ax)
    ang = r.uniform(-np.pi, np.pi) * tilt
    K = np.array([[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]])
    return np.eye(3) + np.sin(ang) * K + (1 - np.cos(ang)) * K @ K


def rot_y(a):
    c, s = np.cos(a), np.sin(a)
    return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])


def rot_z(a):
    c, s = np.cos(a), np.sin(a)
    return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])


def rot_x(a):
    c, s = np.cos(a), np.sin(a)
    return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])


# ---------------------------------------------------------------- arco del corte
_D = np.hypot(XB, YT - YB)
_PHI = np.arctan2(YB - YT, XB) + np.arccos((RT - RB) / _D)   # normal del costado
_L1 = RT * (np.pi / 2 - _PHI)
_L2 = np.sqrt(_D ** 2 - (RT - RB) ** 2)
_L3 = RB * (_PHI + np.pi / 2)
HALF = _L1 + _L2 + _L3 + XB      # medio perímetro


def _capsule2(x, y, ax, ay, bx, by, ra, rb):
    px, py, bx, by = x - ax, y - ay, bx - ax, by - ay
    h = bx * bx + by * by
    qx = np.abs((px * by - py * bx) / h)
    qy = (px * bx + py * by) / h
    b = ra - rb
    cx = np.sqrt(h - b * b)
    k = cx * qy - b * qx
    m = cx * qx + b * qy
    n = qx * qx + qy * qy
    return np.where(k < 0, np.sqrt(h * n) - ra,
                    np.where(k > cx, np.sqrt(np.maximum(h * (n + 1 - 2 * qy), 0)) - rb, m - ra))


def arch(x, y, inset=0.0):
    """Distancia con signo al arco, metido `inset` hacia adentro."""
    rb, rt = RB - inset, RT - inset
    d = np.minimum(_capsule2(x, y, 0, YT, XB, YB, rt, rb), _capsule2(x, y, 0, YT, -XB, YB, rt, rb))
    d = np.minimum(d, _capsule2(x, y, -XB, YB, XB, YB, rb, rb))
    inside = (y > YB) & (np.abs(x) < XB * (YT - y) / (YT - YB))
    return np.where(inside, np.minimum(d, -0.25), d)


def arch_at(t, off=0.0):
    """Punto del contorno a `t` de arco desde el lomo (positivo a la derecha); off empuja hacia afuera."""
    t = np.asarray(t, float)
    s, a = np.sign(t), np.minimum(np.abs(t), HALF)
    ph = np.pi / 2 - a / RT
    x, y = RT * np.cos(ph), YT + RT * np.sin(ph)
    nx, ny = np.cos(ph), np.sin(ph)
    c, sn = np.cos(_PHI), np.sin(_PHI)
    u = a - _L1
    m = u > 0
    x = np.where(m, RT * c + sn * u, x); y = np.where(m, YT + RT * sn - c * u, y)
    nx = np.where(m, c, nx); ny = np.where(m, sn, ny)
    u = a - _L1 - _L2
    m = u > 0
    p2 = _PHI - u / RB
    x = np.where(m, XB + RB * np.cos(p2), x); y = np.where(m, YB + RB * np.sin(p2), y)
    nx = np.where(m, np.cos(p2), nx); ny = np.where(m, np.sin(p2), ny)
    u = a - _L1 - _L2 - _L3
    m = u > 0
    x = np.where(m, XB - u, x); y = np.where(m, 0.0, y)
    nx = np.where(m, 0.0, nx); ny = np.where(m, -1.0, ny)
    s = np.where(s == 0, 1, s)
    return s * (x + nx * off), y + ny * off, s * nx, ny


# ---------------------------------------------------------------- mallas
class Part:
    """Malla con color, oclusión y fx por vértice. fx = (brillo, relieve, translucidez)."""

    def __init__(self, v, f, n, c, ao=None, fx=(0.5, 0.0, 0.2)):
        self.v = np.asarray(v, np.float32)
        self.f = np.asarray(f, np.uint32)
        self.n = np.asarray(n, np.float32)
        self.c = np.clip(np.asarray(c, np.float32), 0, 1)
        if self.c.ndim == 1:
            self.c = np.tile(self.c, (len(self.v), 1))
        self.ao = np.ones(len(self.v), np.float32) if ao is None else ao
        fx = np.asarray(fx, np.float32)
        self.fx = np.tile(fx, (len(self.v), 1)) if fx.ndim == 1 else fx

    def moved(self, t=(0, 0, 0), rot=None, s=1.0):
        v = self.v * np.asarray(s, np.float32)
        n = self.n
        if rot is not None:
            v = v @ rot.T
            n = n @ rot.T
        return Part(v + np.asarray(t, np.float32), self.f.copy(), n, self.c.copy(), self.ao.copy(), self.fx.copy())

    def tri(self):
        return trimesh.Trimesh(self.v, self.f, process=False)


def join(parts):
    v, f, n, c, a, x, o = [], [], [], [], [], [], 0
    for p in parts:
        v.append(p.v); n.append(p.n); c.append(p.c); a.append(p.ao); x.append(p.fx); f.append(p.f + o)
        o += len(p.v)
    cat = np.concatenate
    return Part(cat(v), cat(f), cat(n), cat(c), cat(a), cat(x))


def polygonize(sdf, lo, hi, res, color, tris=None, chunk=400000):
    lo, hi = np.asarray(lo, float), np.asarray(hi, float)
    dims = np.ceil((hi - lo) / res).astype(int) + 1
    ax = [lo[i] + np.arange(dims[i]) * res for i in range(3)]
    X, Y, Z = np.meshgrid(*ax, indexing='ij')
    P = np.stack([X.ravel(), Y.ravel(), Z.ravel()], 1)
    D = np.concatenate([sdf(P[i:i + chunk]) for i in range(0, len(P), chunk)]).reshape(dims)
    D = np.pad(D, 1, constant_values=1.0)
    v, f, _, _ = measure.marching_cubes(D, 0.0, spacing=(res, res, res))
    v = v + lo - res
    f = f[:, ::-1]
    if tris and len(f) > tris:
        v, f = fast_simplification.simplify(v.astype(np.float32), f.astype(np.int32), target_count=tris, agg=4)
    v = v.astype(float)
    e = res * 0.8
    g = np.stack([sdf(v + np.eye(3)[i] * e) - sdf(v - np.eye(3)[i] * e) for i in range(3)], 1)
    n = g / (np.linalg.norm(g, axis=1, keepdims=True) + 1e-9)
    out = color(v, n)
    c, fx = out if isinstance(out, tuple) else (out, (0.5, 0.0, 0.2))
    return orient(Part(v, f, n, c, None, fx))


def orient(p):
    a, b, c = p.v[p.f[:, 0]], p.v[p.f[:, 1]], p.v[p.f[:, 2]]
    fn = np.cross(b - a, c - a)
    s = np.einsum('ij,ij->i', fn, p.n[p.f].mean(1))
    p.f[s < 0] = p.f[s < 0][:, ::-1]
    return p


def grid_faces(nu, nv, flip=False):
    i = np.arange(nu - 1)[:, None] * nv + np.arange(nv - 1)[None]
    i = i.ravel()
    q = np.stack([i, i + nv, i + nv + 1, i + 1], 1)
    f = np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]])
    return f[:, ::-1] if flip else f


def grid_normals(P):
    du = np.gradient(P, axis=0)
    dv = np.gradient(P, axis=1)
    n = np.cross(du, dv)
    return n / (np.linalg.norm(n, axis=2, keepdims=True) + 1e-9)


def drape(th, color, amax=1.45, zmax=T / 2 + 0.03, nu=150, nv=84, base=0.0, cut=0.002, under=True):
    """Lámina apoyada sobre el lomo del maki: th(a, z, p) da el grosor en cada punto."""
    a = np.linspace(-amax, amax, nu)
    z = np.linspace(-zmax, zmax, nv)
    A, Z = np.meshgrid(a, z, indexing='ij')
    bx, by, _, _ = arch_at(A, 0.0)
    P0 = np.stack([bx, by, Z], 2)
    H = th(A.ravel(), Z.ravel(), P0.reshape(-1, 3)).reshape(A.shape)
    x, y, nx, ny = arch_at(A, base + np.maximum(H, 0))
    P = np.stack([x, y, Z], 2)
    N = grid_normals(P)
    if N[nu // 2, nv // 2, 1] < 0:
        N = -N
    V, Nn = P.reshape(-1, 3), N.reshape(-1, 3)
    F = grid_faces(nu, nv)
    keep = (H.ravel()[F] > cut).any(1)
    F = F[keep]
    C = color(A.ravel(), Z.ravel(), V, np.maximum(H.ravel(), 0))
    top = _compact(Part(V, F, Nn, C))
    parts = [orient(top)]
    if under:
        st = 3
        A2, Z2, H2 = A[::st, ::st], Z[::st, ::st], H[::st, ::st]
        x, y, nx, ny = arch_at(A2, base - 0.012)
        V2 = np.stack([x, y, Z2], 2).reshape(-1, 3)
        N2 = -np.stack([nx, ny, 0 * nx], 2).reshape(-1, 3)
        F2 = grid_faces(*A2.shape)
        F2 = F2[(H2.ravel()[F2] > cut).any(1)]
        C2 = color(A2.ravel(), Z2.ravel(), V2, H2.ravel()) * 0.9
        parts.append(orient(_compact(Part(V2, F2, N2, C2))))
    return join(parts)


def _compact(p):
    used = np.unique(p.f)
    m = np.full(len(p.v), -1, np.int64)
    m[used] = np.arange(len(used))
    return Part(p.v[used], m[p.f], p.n[used], p.c[used], p.ao[used], p.fx[used])


def tube(path, rad, sides=7, color=None, cap=True):
    path = np.asarray(path, float)
    m = len(path)
    rad = np.full(m, rad) if np.isscalar(rad) else np.asarray(rad)
    t = np.gradient(path, axis=0)
    t /= np.linalg.norm(t, axis=1, keepdims=True) + 1e-9
    up = np.array([0.13, 1.0, 0.21])
    b = np.cross(t, up); b /= np.linalg.norm(b, axis=1, keepdims=True) + 1e-9
    n = np.cross(b, t)
    ang = np.linspace(0, 2 * np.pi, sides, endpoint=False)
    d = np.cos(ang)[None, :, None] * b[:, None] + np.sin(ang)[None, :, None] * n[:, None]
    V = (path[:, None] + d * rad[:, None, None]).reshape(-1, 3)
    Nn = d.reshape(-1, 3)
    F = []
    for i in range(m - 1):
        for j in range(sides):
            a0, a1 = i * sides + j, i * sides + (j + 1) % sides
            F += [[a0, a0 + sides, a1 + sides], [a0, a1 + sides, a1]]
    if cap:
        for end, i in ((0, 0), (1, m - 1)):
            V = np.vstack([V, path[i]]); Nn = np.vstack([Nn, -t[i] if end == 0 else t[i]])
            c0 = len(V) - 1
            for j in range(sides):
                F.append([c0, i * sides + j, i * sides + (j + 1) % sides])
    col = np.tile(np.asarray(color if color is not None else [1, 1, 1], float), (len(V), 1))
    return orient(Part(V, np.array(F), Nn, col))


def bake_ao(p, others=(), rays=48, dist=0.45, strength=1.0, floor=0.0, seed=3):
    """Oclusión ambiental por vértice: rayos contra la propia pieza y sus vecinas."""
    from trimesh.ray.ray_pyembree import RayMeshIntersector
    occl = trimesh.util.concatenate([p.tri()] + [o.tri() if isinstance(o, Part) else o for o in others])
    it = RayMeshIntersector(occl)
    r = np.random.default_rng(seed)
    d = r.normal(size=(rays, 3)); d /= np.linalg.norm(d, axis=1, keepdims=True)
    occ = np.zeros(len(p.v)); w = np.zeros(len(p.v))
    o = p.v + p.n * 0.006
    for k in range(rays):
        c = p.n @ d[k]
        dirs = np.where(c[:, None] < 0, -d[k], d[k])
        c = np.abs(c)
        loc, idx, _ = it.intersects_location(o, dirs, multiple_hits=False)
        hit = np.zeros(len(p.v))
        if len(idx):
            hit[idx] = np.clip(1 - np.linalg.norm(loc - o[idx], axis=1) / dist, 0, 1)
        occ += hit * c; w += c
    p.ao = np.clip(1 - strength * occ / np.maximum(w, 1e-6), floor, 1).astype(np.float32)
    return p


def save(folder, name, nodes):
    """Vuelca las piezas en crudo; pack.mjs las simplifica y las pasa a GLB."""
    import json, pathlib
    out = pathlib.Path(folder); out.mkdir(parents=True, exist_ok=True)
    head, blob = [], b''
    for key, p in nodes.items():
        rgba = np.concatenate([p.c, p.ao[:, None]], 1)
        fx = np.concatenate([p.fx, np.zeros((len(p.v), 1), np.float32)], 1)
        head.append(dict(name=key, nv=len(p.v), nf=len(p.f), at=len(blob)))
        for arr in (p.v.astype('<f4'), p.n.astype('<f4'), (np.clip(rgba, 0, 1) * 255 + .5).astype('u1'),
                    (np.clip(fx, 0, 1) * 255 + .5).astype('u1'), p.f.astype('<u4')):
            blob += arr.tobytes()
    (out / f'{name}.json').write_text(json.dumps(head))
    (out / f'{name}.bin').write_bytes(blob)
